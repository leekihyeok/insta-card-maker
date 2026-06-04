import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    include: [
      '@reduxjs/toolkit',
      'react-redux',
      '@apollo/client',
      '@apollo/client/react',
      'graphql',
      'fabric',
      '@dnd-kit/core',
      '@dnd-kit/sortable',
      '@dnd-kit/utilities',
      'react-colorful',
      'date-fns',
      'file-saver',
      'jszip',
    ],
  },
  resolve: {
    alias: { '@': path.resolve(__dirname, './src') },
  },
  server: {
    port: 5174,
    proxy: {
      '/upload': { target: 'http://localhost:3001', changeOrigin: true },
      '/static': { target: 'http://localhost:3001', changeOrigin: true },
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          if (id.includes('fabric')) return 'fabric';
          if (id.includes('@mui/icons-material')) return 'mui-icons';
          if (id.includes('@mui/material')) return 'mui';
          if (id.includes('@apollo/client') || id.includes('graphql')) return 'apollo';
          if (id.includes('@reduxjs/toolkit') || id.includes('react-redux')) return 'redux';
          if (id.includes('react-dom') || id.includes('react-router-dom')) return 'vendor';
        },
      },
    },
  },
});
