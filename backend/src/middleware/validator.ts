import { Request, Response, NextFunction } from 'express';
import { sendError } from '../utils/response';

export type ValidationRule = (value: any) => string | null;

export interface ValidationSchema {
  body?: Record<string, ((val: any) => string | null)[]>;
  params?: Record<string, ((val: any) => string | null)[]>;
  query?: Record<string, ((val: any) => string | null)[]>;
}

// Built-in validation helper rules
export const Rules = {
  required: (field: string) => (val: any) => {
    if (val === undefined || val === null || val === '') {
      return `${field} is required.`;
    }
    return null;
  },
  isEmail: (field: string) => (val: any) => {
    if (!val) return null; // Use required for existence check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (typeof val !== 'string' || !emailRegex.test(val)) {
      return `${field} must be a valid email address.`;
    }
    return null;
  },
  minLength: (field: string, min: number) => (val: any) => {
    if (!val) return null;
    if (typeof val !== 'string' || val.trim().length < min) {
      return `${field} must be at least ${min} characters long.`;
    }
    return null;
  },
  maxLength: (field: string, max: number) => (val: any) => {
    if (!val) return null;
    if (typeof val === 'string' && val.length > max) {
      return `${field} must not exceed ${max} characters.`;
    }
    return null;
  },
};

/**
 * Reusable request validator middleware factory.
 */
export const validate = (schema: ValidationSchema) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const errors: Record<string, string[]> = {};

    // Validate Body
    if (schema.body) {
      for (const [field, rules] of Object.entries(schema.body)) {
        const val = req.body?.[field];
        for (const rule of rules) {
          const err = rule(val);
          if (err) {
            errors[field] = errors[field] || [];
            errors[field].push(err);
          }
        }
      }
    }

    // Validate Params
    if (schema.params) {
      for (const [field, rules] of Object.entries(schema.params)) {
        const val = req.params?.[field];
        for (const rule of rules) {
          const err = rule(val);
          if (err) {
            errors[field] = errors[field] || [];
            errors[field].push(err);
          }
        }
      }
    }

    // Validate Query
    if (schema.query) {
      for (const [field, rules] of Object.entries(schema.query)) {
        const val = req.query?.[field];
        for (const rule of rules) {
          const err = rule(val);
          if (err) {
            errors[field] = errors[field] || [];
            errors[field].push(err);
          }
        }
      }
    }

    if (Object.keys(errors).length > 0) {
      sendError(res, 'Request validation failed', 'VALIDATION_ERROR', 400, errors);
      return;
    }

    next();
  };
};
