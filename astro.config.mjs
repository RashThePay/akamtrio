import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';
import { scan } from './functions/api/gallery.js';
function setup(server) {
  const env = loadEnv('development', process.cwd(), 'CLOUDINARY_');
  let expires = 0, pending;
  server.middlewares.use('/api/gallery', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!env.CLOUDINARY_API_KEY || !env.CLOUDINARY_API_SECRET) {
      res.statusCode = 503; res.end('Set both server variables in .env to enable live photos.'); return;
    }
    try {
      if (!pending || Date.now() > expires) { expires = Date.now() + 60000; pending = scan(env) }
      const groups = await pending;
      res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(groups));
    } catch (error) { console.warn(error.message); res.statusCode = 503; res.end('Gallery unavailable') }
  });
}
export default defineConfig({
  build: {
    inlineStylesheets: 'always',
  },
  vite: { plugins: [{ name: 'akam-dev-gallery', configureServer: setup, configurePreviewServer: setup }] }
});
