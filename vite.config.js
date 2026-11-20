import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Çok sayfalı (multi-page) yapı: portal + her deney ayrı HTML girişi.
export default defineConfig({
  server: { open: '/index.html' },
  build: {
    outDir: 'out',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        portal: resolve(__dirname, 'index.html'),
        kaldirma: resolve(__dirname, 'deneyler/kaldirma-kuvveti.html'),
        alev: resolve(__dirname, 'deneyler/alev-testi.html'),
        osmoz: resolve(__dirname, 'deneyler/osmoz.html'),
        bernoulli: resolve(__dirname, 'deneyler/bernoulli.html'),
        egik: resolve(__dirname, 'deneyler/egik-atis.html'),
        atomgaz: resolve(__dirname, 'deneyler/modern-atom-gazlar.html'),
        sinir: resolve(__dirname, 'deneyler/sinir-impuls.html')
      }
    }
  }
});

