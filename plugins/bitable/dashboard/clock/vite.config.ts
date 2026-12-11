import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  server: { host: '0.0.0.0', allowedHosts: ['host.docker.internal'] },
  preview: { host: '0.0.0.0', allowedHosts: ['host.docker.internal'] },
  build: { target: 'es2022' },
});
