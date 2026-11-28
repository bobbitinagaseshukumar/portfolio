process.env.NODE_ENV = 'test';

import type { Server } from 'http';
import { createApp } from '../src/app';

export interface TestServer {
  server: Server;
  url: string;
  close: () => Promise<void>;
}

export const startTestServer = async (): Promise<TestServer> => {
  const app = createApp();

  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      const address = server.address() as any;
      const url = `http://127.0.0.1:${address.port}`;
      resolve({
        server,
        url,
        close: () =>
          new Promise((res) => {
            server.close(() => res());
          }),
      });
    });
  });
};
