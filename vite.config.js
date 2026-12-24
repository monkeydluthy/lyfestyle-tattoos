import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
const snapshotPath = path.resolve('src/generated/featured.json');

const contentPath = path.resolve('src/generated/content.json');

function ensureSnapshot() {
  mkdirSync(path.dirname(snapshotPath), { recursive: true });
  if (!existsSync(snapshotPath)) {
    writeFileSync(snapshotPath, `${JSON.stringify({ pieces: [], grid: [] }, null, 2)}\n`);
  }
  if (!existsSync(contentPath)) {
    writeFileSync(contentPath, `${JSON.stringify({}, null, 2)}\n`);
  }
}

function readSnapshot() {
  try {
    const parsed = JSON.parse(readFileSync(snapshotPath, 'utf8'));
    return {
      pieces: Array.isArray(parsed.pieces) ? parsed.pieces : [],
      grid: Array.isArray(parsed.grid) ? parsed.grid : [],
    };
  } catch {
    return { pieces: [], grid: [] };
  }
}

function escapeAttr(value) {
  return String(value).replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

const HERO_PRELOAD =
  '<link rel="preload" as="image" type="image/webp" fetchpriority="high" href="/resources/images/tampa-hero-1024.webp" imagesrcset="/resources/images/tampa-hero-640.webp 640w, /resources/images/tampa-hero-1024.webp 1024w, /resources/images/tampa-hero-1600.webp 1600w, /resources/images/tampa-hero-2000.webp 2000w" imagesizes="100vw">';

function featuredHints() {
  return {
    name: 'featured-hints',
    transformIndexHtml(html) {
      const snapshot = readSnapshot();
      const first =
        snapshot.grid.find((piece) => piece.thumb_url) ||
        snapshot.pieces.find((piece) => piece.thumb_url);
      let origin = '';
      if (first?.thumb_url) {
        try {
          origin = new URL(first.thumb_url).origin;
        } catch {
          origin = '';
        }
      }
      if (!origin) {
        const fromProcess = (process.env.VITE_SUPABASE_URL || '').trim();
        const fromFile = (loadEnv('', process.cwd(), 'VITE_').VITE_SUPABASE_URL || '').trim();
        const raw = fromProcess || fromFile;
        if (raw) {
          try {
            origin = new URL(raw).origin;
          } catch {
            origin = '';
          }
        }
      }
      const tags = [HERO_PRELOAD];
      if (origin) {
        tags.push(`<link rel="preconnect" href="${escapeAttr(origin)}" crossorigin>`);
      }
      return html.replace('<head>', `<head>\n    ${tags.join('\n    ')}`);
    },
  };
}

ensureSnapshot();

export default defineConfig({
  plugins: [react(), featuredHints()],
  build: {
    outDir: 'build',
    modulePreload: false,
  },
});
