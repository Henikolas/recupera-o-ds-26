import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { apiSqlite } from './server/plugin';

export default defineConfig({
  plugins: [react(), apiSqlite()],
});
