import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Vite build configuration.
 * @see https://vitejs.dev/config/
 */
export default defineConfig({
  plugins: [react()],
});
