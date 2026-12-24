import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { THEME_IDS } from './src/lib/themes/meta';
import { allHostedCovers } from './src/lib/forgeArt';
import { generateHostedThemeAssets } from './src/lib/svgAssets';

export default defineConfig({
  base: '/readmeforge/',
  plugins: [react(), {
    name: 'readmeforge-public-art',
    generateBundle() {
      for (const art of allHostedCovers()) this.emitFile({type:'asset',fileName:'art/v3/'+art.filename,source:art.svg});
      for (const id of THEME_IDS) for (const art of generateHostedThemeAssets(id)) {
        this.emitFile({type:'asset',fileName:'art/v2.1/'+art.filename,source:art.svg});
      }
    },
  }],
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
  },
});
