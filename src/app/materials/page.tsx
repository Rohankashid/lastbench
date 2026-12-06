import { notFound } from 'next/navigation';
import { catalogBatch, materialPath, publicPdfs } from '@/lib/materialCatalog';

type Props = { searchParams: Promise<{ page?: string }> };
const pagePath = (n: number) => n === 1 ? '/materials' : '/materials?page=' + n;
function pageNumber(value?: string) {
  if (value === undefined) return 1;
  if (!/^[1-9]\d*$/.test(value) || !Number.isSafeInteger(Number(value) * 50)) notFound();
  return Number(value);
}

export async function generateMetadata({ searchParams }: Props) {
  const n = pageNumber((await searchParams).page);
  return { title: n === 1 ? 'Document archive' : 'Document archive – Page ' + n,
    alternates: { canonical: pagePath(n) } };
}

export default async function Page({ searchParams }: Props) {
  const n = pageNumber((await searchParams).page);
  const items = await catalogBatch((n - 1) * 50, 51);
  if (n > 1 && !items.length) notFound();
  const pdfs = n === 1 ? await publicPdfs() : [];
  return <section className="mx-auto max-w-3xl space-y-5 [overflow-wrap:anywhere]">
    <h1 className="archive-heading">Document archive</h1>
    {pdfs.length > 0 && <><h2 className="text-xl font-semibold">PDF guides and solved papers</h2>
      <ul className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white">{pdfs.map(pdf => <li key={pdf.url}><a className="block rounded-lg px-4 py-3 text-sm font-medium text-[#202d62] hover:bg-indigo-50" href={pdf.url}>{pdf.title}</a></li>)}</ul></>}
    <h2 className="text-xl font-semibold">Notes and question papers · Page {n}</h2>
    <ul className="divide-y divide-zinc-100 rounded-xl border border-zinc-200 bg-white">{items.slice(0, 50).map(item =>
      <li key={item.id}><a className="block rounded-lg px-4 py-3 text-sm font-medium text-[#202d62] hover:bg-indigo-50" href={materialPath(item.id)}>{item.title || item.name || 'Study material'}</a></li>)}</ul>
    <nav aria-label="Archive pages" className="flex gap-6">
      {n > 1 && <a href={pagePath(n - 1)}>Previous page</a>}
      {items.length > 50 && <a href={pagePath(n + 1)}>Next page</a>}
    </nav>
  </section>;
}
