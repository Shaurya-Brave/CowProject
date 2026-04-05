import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Dev proxy: forwards /api → backend origin parsed from VITE_API_URL when it is an absolute URL.
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const apiUrl = env.VITE_API_URL || '';
  let proxyTarget = 'http://127.0.0.1:5000';
  try {
    if (typeof apiUrl === 'string' && apiUrl.startsWith('http')) {
      proxyTarget = new URL(apiUrl).origin;
    }
  } catch {
    /* use default */
  }

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: proxyTarget,
          changeOrigin: true,
        },
      },
    },
  };
});
