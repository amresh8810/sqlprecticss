import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';

function resolveProductionSiteUrl(): string {
  const candidates = [
    process.env.VITE_SITE_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : '',
    process.env.APP_URL,
  ];
  for (const raw of candidates) {
    const trimmed = (raw || '').trim().replace(/\/+$/, '');
    if (trimmed && trimmed !== 'MY_APP_URL' && /^https?:\/\/[^/\s]+/i.test(trimmed)) {
      return trimmed;
    }
  }
  return '';
}

function escapeHtmlAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export default defineConfig(() => {
  const siteUrl = resolveProductionSiteUrl();
  const googleVerification = (process.env.VITE_GOOGLE_SITE_VERIFICATION || '').trim();

  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'seo-domain-rewrite',
        transformIndexHtml(html: string): string {
          let next = html;
          if (siteUrl) {
            const safeSite = escapeHtmlAttr(siteUrl);
            next = next
              .replace(/content="\/og-card\.svg"/g, `content="${safeSite}/og-card.svg"`)
              .replace(/"url": "\/"/g, `"url": "${safeSite}/"`);
          }
          if (googleVerification && !next.includes('name="google-site-verification"')) {
            next = next.replace(
              '</head>',
              `    <meta name="google-site-verification" content="${escapeHtmlAttr(googleVerification)}" />\n  </head>`
            );
          }
          return next;
        },
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error || !siteUrl) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const sitemapPath = path.join(distDir, 'sitemap.xml');
          if (fs.existsSync(sitemapPath)) {
            const xml = fs.readFileSync(sitemapPath, 'utf8');
            fs.writeFileSync(sitemapPath, xml.replace(/<loc>\//g, `<loc>${siteUrl}/`), 'utf8');
          }
          const robotsPath = path.join(distDir, 'robots.txt');
          if (fs.existsSync(robotsPath)) {
            const txt = fs.readFileSync(robotsPath, 'utf8');
            fs.writeFileSync(
              robotsPath,
              txt.replace(/^Sitemap:\s*\/sitemap\.xml/m, `Sitemap: ${siteUrl}/sitemap.xml`),
              'utf8'
            );
          }
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
