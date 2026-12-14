import { defineConfig, loadEnv } from 'vite';
import sheetHandler from './api/sheet.js';

// In local dev, serve /api/sheet the same way Vercel does in production.
export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''));
  return {
    plugins: [
      {
        name: 'local-api-sheet',
        configureServer(server) {
          server.middlewares.use('/api/sheet', (req, res) => sheetHandler(req, res));
        },
      },
    ],
  };
});
