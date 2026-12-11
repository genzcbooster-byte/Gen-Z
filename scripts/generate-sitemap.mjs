import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

// Automatically adapts when migrating from genzverse.space -> genzverse.in via VITE_SITE_URL
const SITE_URL = (process.env.VITE_SITE_URL || 'https://genzverse.space').replace(/\/+$/, '');
const TODAY = new Date().toISOString().slice(0, 10);

const STATIC_ROUTES = [
  { loc: '/', changefreq: 'weekly', priority: '1.0', lastmod: TODAY },
  { loc: '/work', changefreq: 'weekly', priority: '0.9', lastmod: TODAY },
  { loc: '/blog', changefreq: 'weekly', priority: '0.9', lastmod: TODAY },
  { loc: '/students', changefreq: 'weekly', priority: '0.8', lastmod: TODAY },
  { loc: '/payouts', changefreq: 'weekly', priority: '0.7', lastmod: TODAY },
  { loc: '/contact', changefreq: 'monthly', priority: '0.7', lastmod: TODAY },
  { loc: '/privacy', changefreq: 'yearly', priority: '0.3', lastmod: TODAY },
  { loc: '/terms', changefreq: 'yearly', priority: '0.3', lastmod: TODAY },
  { loc: '/ambassador-code', changefreq: 'yearly', priority: '0.3', lastmod: TODAY },
];

const articlesDir = path.join(ROOT, 'src', 'content', 'articles');
const articleEntries = [];

if (fs.existsSync(articlesDir)) {
  const files = fs.readdirSync(articlesDir).filter((f) => f.endsWith('.md')).sort();
  for (const file of files) {
    const raw = fs.readFileSync(path.join(articlesDir, file), 'utf-8');
    const slugMatch = raw.match(/^slug:\s*["']?([^"'\r\n]+)["']?/m);
    const dateMatch = raw.match(/^date:\s*["']?(\d{4}-\d{2}-\d{2})["']?/m);
    const slug = slugMatch ? slugMatch[1].trim() : file.replace(/\.md$/, '');
    const lastmod = dateMatch ? dateMatch[1].trim() : TODAY;
    articleEntries.push({
      loc: `/blog/${slug}`,
      changefreq: 'monthly',
      priority: '0.7',
      lastmod,
    });
  }
}

const allEntries = [...STATIC_ROUTES, ...articleEntries];

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...allEntries.map(
    (u) => `  <url>
    <loc>${SITE_URL}${u.loc}</loc>
    <lastmod>${u.lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  ),
  '</urlset>',
  '',
].join('\n');

const outputPath = path.join(ROOT, 'public', 'sitemap.xml');
fs.writeFileSync(outputPath, xml, 'utf-8');
console.log(`[generate-sitemap] Wrote ${allEntries.length} URLs (${articleEntries.length} blog articles) to ${outputPath}`);
