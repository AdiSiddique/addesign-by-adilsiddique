const items = require('../lib/items');
const { siteOrigin, esc } = require('../lib/shell');

module.exports = async (req, res) => {
  const origin = siteOrigin(req);
  // SAFETY_CEILING-sized limit (matches api/data.js) so this never silently
  // truncates the sitemap as the catalog grows past the old 2000 cap.
  const [all, visible] = await Promise.all([items.listPublished(null, 5000), items.getCategoryVisibility()]);
  const visibleCats = items.CAT_IDS.filter(c => visible[c]);
  const staticUrls = ['/'].concat(visibleCats.map(c => '/' + c));
  const publishedItems = all.filter(it => visible[it.cat]);
  const itemUrls = publishedItems.map(it => ({ loc: '/' + it.cat + '/' + encodeURIComponent(it.id), lastmod: it.date }));

  const staticXml = staticUrls.map(u => `<url><loc>${esc(origin + u)}</loc></url>`).join('\n');
  const itemXml = itemUrls.map(u =>
    `<url><loc>${esc(origin + u.loc)}</loc>${u.lastmod ? `<lastmod>${esc(u.lastmod)}</lastmod>` : ''}</url>`).join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticXml}
${itemXml}
</urlset>`;

  res.setHeader('Content-Type', 'application/xml; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=3600, stale-while-revalidate=86400');
  res.status(200).send(xml);
};
