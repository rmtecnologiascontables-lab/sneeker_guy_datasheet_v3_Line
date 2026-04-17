import { defineConfig } from 'vite';
import fs from 'fs';
import path from 'path';

// ID del deployment de producción (tu último deploy)
const GAS_DEPLOYMENT_ID = 'AKfycbzJXY3sWBbrW5Anb2DqfpRc-Jww5YnHkC7wuh-iXh_rq6DoB5lzxzL4mQpKt2Ye3Ih_';

export default defineConfig({
  plugins: [{
    name: 'gas-include-transformer',
    transformIndexHtml(html) {
      // Reemplaza <?!= include('xxx'); ?> con el contenido real del archivo xxx.html
      return html.replace(/<\?!= include\(['"]([^'"]*)['"]\); \?>/g, (match, filename) => {
        const filePath = path.resolve(__dirname, `${filename}.html`);
        try {
          return fs.readFileSync(filePath, 'utf-8');
        }
        catch (e) {
          return `<!-- Error: ${filename}.html no encontrado en ${filePath} -->`;
        }
      });
    }
  }],
  server: {
    port: 5173,
    open: false,
    strictPort: true
  },
  proxy: {
    '/exec': {
      target: `https://script.google.com/macros/s/${GAS_DEPLOYMENT_ID}`,
      changeOrigin: true,
      rewrite: (path) => path.replace('/exec', '/exec')
    }
  }
});