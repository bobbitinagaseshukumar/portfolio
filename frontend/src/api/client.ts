/**
 * Centralized API Client:
 * Handles HTTP requests with typed responses, custom headers, timeout handling,
 * and robust error normalization.
 */

export interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  status: number;
}

export interface HealthResponse {
  status: string;
  timestamp: string;
  service: string;
  environment?: string;
  uptime?: number;
}

export class ApiError extends Error {
  public status: number;
  public details?: any;

  constructor(message: string, status: number = 500, details?: any) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.details = details;
  }
}

class ApiClient {
  private baseURL: string;
  private defaultTimeout: number;

  constructor() {
    const envUrl = (import.meta as any).env?.VITE_API_BASE_URL;
    if (envUrl && typeof envUrl === 'string' && envUrl.trim().length > 0) {
      this.baseURL = envUrl.trim().replace(/\/+$/, '');
    } else if (typeof window !== 'undefined') {
      const isLocal = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1';
      this.baseURL = isLocal ? 'http://localhost:5000/api' : 'https://portfolio-3v5j.onrender.com/api';
    } else {
      this.baseURL = 'https://portfolio-3v5j.onrender.com/api';
    }
    this.defaultTimeout = 60000;
  }

  public setBaseURL(url: string) {
    this.baseURL = url.trim().replace(/\/+$/, '');
  }

  public getBaseURL(): string {
    return this.baseURL;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit & { timeout?: number } = {}
  ): Promise<T> {
    const { timeout = this.defaultTimeout, signal: externalSignal, ...customOptions } = options;
    const controller = new AbortController();
    let timedOut = false;
    const onExternalAbort = () => controller.abort();
    if (externalSignal) {
      if (externalSignal.aborted) {
        controller.abort();
      } else {
        externalSignal.addEventListener('abort', onExternalAbort, { once: true });
      }
    }
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, timeout);

    const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
    const url = endpoint.startsWith('http') ? endpoint : `${this.baseURL}${cleanEndpoint}`;

    const token =
      typeof window !== 'undefined'
        ? sessionStorage.getItem('portfolio_admin_token') || localStorage.getItem('portfolio_admin_token')
        : null;

    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(customOptions.headers as Record<string, string>),
    };

    try {
      const response = await fetch(url, {
        ...customOptions,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);

      if (!response.ok) {
        let errorMessage = `HTTP ${response.status} ${response.statusText}`;
        let details = null;
        try {
          const errorJson = await response.json();
          errorMessage = errorJson.message || errorJson.error || errorMessage;
          details = errorJson;
        } catch {
          // Response body was not JSON
        }
        throw new ApiError(errorMessage, response.status, details);
      }

      return (await response.json()) as T;
    } catch (err: any) {
      clearTimeout(timeoutId);
      if (externalSignal) externalSignal.removeEventListener('abort', onExternalAbort);
      if (err.name === 'AbortError') {
        if (!timedOut) {
          throw new ApiError('Request aborted', 499);
        }
        throw new ApiError(
          `Request timeout: The server took longer than ${Math.round(timeout / 1000)}s to respond. Please check your connection and try again.`,
          408
        );
      }
      if (err instanceof ApiError) {
        throw err;
      }
      throw new ApiError(err.message || 'Network request failed', 0, err);
    }
  }

  public async get<T>(endpoint: string, options?: RequestInit & { timeout?: number }): Promise<T> {
    return this.request<T>(endpoint, { method: 'GET', ...options });
  }

  public async post<T>(endpoint: string, body?: any, options?: RequestInit & { timeout?: number }): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
      ...options,
    });
  }

  public async put<T>(endpoint: string, body?: any, options?: RequestInit & { timeout?: number }): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
      ...options,
    });
  }

  public async patch<T>(endpoint: string, body?: any, options?: RequestInit & { timeout?: number }): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: body ? JSON.stringify(body) : undefined,
      ...options,
    });
  }

  public async delete<T>(endpoint: string, options?: RequestInit & { timeout?: number }): Promise<T> {
    return this.request<T>(endpoint, { method: 'DELETE', ...options });
  }

  /**
   * Health Check: calls GET /health or /api/health
   */
  public async checkHealth(): Promise<HealthResponse> {
    return this.get<HealthResponse>('/health');
  }
}

export const apiClient = new ApiClient();
export default apiClient;
