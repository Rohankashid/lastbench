import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getMaterial, materialPath, siteOrigin } from '@/lib/materialCatalog';
import { MaterialViewerClient } from './MaterialViewerClient';

type Props = { params: Promise<{ id: string }> };

async function documentDetails(params: Props['params']) {
  const { id } = await params;
  const doc = await getMaterial(id);
  if (!doc) notFound();
  const kind = doc.category === 'pyq' ? 'Previous year question paper' : 'Study notes';
  const title = doc.title || doc.name || [doc.subject, kind].filter(Boolean).join(' — ');
  const facts = [
    ['Subject', doc.subject], ['University', doc.university], ['Branch', doc.branch],
    ['Semester', doc.semester], ['Academic year', doc.year], ['Exam year', doc.exam_year],
  ].filter(([, value]) => value);
  const description = [kind, ...facts.map(([label, value]) => label + ': ' + value)].join(' · ');
  const url = siteOrigin + materialPath(id);
  return { doc, title, kind, facts, description, url };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { title, description, url } = await documentDetails(params);
  return { title, description, alternates: { canonical: url },
    openGraph: { title, description, url, type: 'article', siteName: 'LastBench' },
    twitter: { card: 'summary', title, description } };
}

export default async function Page({ params }: Props) {
  const { doc, title, kind, facts, description, url } = await documentDetails(params);
  const archive = doc.category === 'pyq' ? '/pyqs' : '/notes';
  const fileUrl = doc.file_url || doc.download_url;
  const preview = fileUrl && '/api/preview?url=' + encodeURIComponent(fileUrl);
  const schema = { '@context': 'https://schema.org', '@type': 'LearningResource',
    name: title, description, url, about: doc.subject || undefined, learningResourceType: kind,
    provider: { '@type': 'Organization', name: 'LastBench', url: siteOrigin } };
  return <article className="mx-auto max-w-3xl space-y-6 rounded-xl border border-zinc-200 bg-white p-8">
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />
    <a href="/materials" className="underline">Document archive</a>
    <p>{kind}</p>
    <h1 className="archive-heading [overflow-wrap:anywhere]">{title}</h1>
    <dl className="space-y-2">{facts.map(([label, value]) =>
      <div key={label}><dt className="inline font-semibold">{label} </dt><dd className="inline">{value}</dd></div>)}</dl>
    {fileUrl ? (
      <MaterialViewerClient
        title={title}
        fileUrl={fileUrl}
        materialId={doc.id}
        archivePath={archive}
        metadata={{
          subject: doc.subject || undefined,
          semester: doc.semester ? String(doc.semester) : undefined,
          university: doc.university || undefined,
          year: doc.year ? String(doc.year) : undefined,
          category: doc.category || undefined,
        }}
      />
    ) : (
      preview && <a className="block underline" href={archive + '?v=' + encodeURIComponent(doc.id)}>Open document viewer</a>
    )}
  </article>;
}
