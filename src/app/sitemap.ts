import type { MetadataRoute } from 'next';
import { catalogBatch, materialPath, publicPdfs, siteOrigin } from '@/lib/materialCatalog';

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const routes: MetadataRoute.Sitemap = [
    '', '/materials', '/notes', '/pyqs', '/micros', '/about', '/privacy', '/terms',
    '/contact', '/takedown', '/upload', '/fpl-pyq-guide.html', ...(await publicPdfs()).map(pdf => pdf.url),
  ].map(path => ({ url: siteOrigin + path }));
  let offset = 0;
  while (true) {
    const batch = await catalogBatch(offset, 500);
    if (!batch.length) break;
    for (const item of batch) {
      routes.push({ url: siteOrigin + materialPath(item.id), lastModified: item.uploaded_at || undefined });
    }
    offset += batch.length;
  }
  return routes;
}
