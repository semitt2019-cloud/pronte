import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { SITE } from './src/config';

/** html_handling ของ Workers ส่ง 307 เสมอ จึงเขียนกฎ 301 ของทุกหน้าโฟลเดอร์ลง _redirects ตอน build */
function trailingSlash301() {
  return {
    name: 'trailing-slash-301',
    hooks: {
      'astro:build:done': ({ dir }: { dir: URL }) => {
        const root = fileURLToPath(dir);
        const paths: string[] = [];
        const walk = (dirPath: string) => {
          for (const name of readdirSync(dirPath)) {
            if (name.startsWith('.')) continue;
            const p = join(dirPath, name);
            if (statSync(p).isDirectory()) walk(p);
            else if (name === 'index.html') {
              const rel = relative(root, dirPath).split('\\').join('/');
              if (rel) paths.push('/' + rel);
            }
          }
        };
        walk(root);
        const file = join(root, '_redirects');
        let existing = '';
        try { existing = readFileSync(file, 'utf8'); } catch { /* ยังไม่มีไฟล์ */ }
        const sources = new Set(
          existing.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')).map((l) => l.split(/\s+/)[0]),
        );
        const extra = paths.filter((p) => !sources.has(p)).sort().map((p) => `${p} ${p}/ 301`);
        if (!extra.length) return;
        const body = (existing.endsWith('\n') || existing === '' ? existing : existing + '\n') + extra.join('\n') + '\n';
        writeFileSync(file, body);
      },
    },
  };
}

/** หน้าที่ไม่ใช่เนื้อหา ไม่ให้เข้า sitemap */
function indexable(page: string): boolean {
  try {
    const path = new URL(page).pathname;
    return path !== '/sw.js' && path !== '/sw.js/' && path !== '/404' && path !== '/404/';
  } catch {
    return true;
  }
}

// โดเมนจริงแก้ที่ src/config.ts (SITE.url) ที่เดียว
export default defineConfig({
  site: SITE.url,
  trailingSlash: 'always',
  integrations: [sitemap({ filter: indexable }), trailingSlash301()],
});
