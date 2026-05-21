import { defineConfig } from 'vite';

export default defineConfig({
  resolve: {
    alias: {
      '@game':     '/src/game',
      '@scenes':   '/src/game/scenes',
      '@entities': '/src/game/entities',
      '@systems':  '/src/game/systems',
      '@managers': '/src/game/managers',
      '@services': '/src/game/services',
      '@store':    '/src/game/store',
      '@events':   '/src/game/events',
      '@gtypes':   '/src/game/types',
      '@config':   '/src/game/config',
    },
  },
  server: {
    port: 3000,
    open: true,
  },
  build: {
    target: 'es2020',
    outDir: 'dist',
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        manualChunks: (id: string) => {
          if (id.includes('phaser')) return 'phaser';
          if (id.includes('@supabase')) return 'supabase';
          return undefined;
        },
      },
    },
  },
});
