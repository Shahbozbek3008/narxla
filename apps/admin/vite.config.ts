import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

const SHARED_UI_DEPS = [
  'class-variance-authority',
  'clsx',
  'lucide-react',
  'motion/react',
  'motion/react-m',
  'radix-ui',
  'react-hook-form',
  'sonner',
  'tailwind-merge',
  'vaul',
];

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  optimizeDeps: { include: SHARED_UI_DEPS },
  server: { port: 5174, strictPort: true },
});
