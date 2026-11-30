import type { Metadata } from 'next';
import PYQsClient, { PYQ } from './PYQsClient';
import { supabase } from '@/lib/supabase';

type Props = {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

export async function generateMetadata(
  props: Props
): Promise<Metadata> {
  const searchParams = await props.searchParams;
  const v = typeof searchParams.v === 'string' ? searchParams.v.trim() : undefined;
  const q = typeof searchParams.q === 'string' ? searchParams.q.trim() : undefined;

  if (!v || !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    if (q) {
      const qTitle = `${q} PYQs & University Question Papers | LastBench`;
      const qDesc = `Download solved university question papers (PYQs) and model answer schemes for ${q} on LastBench. Free PDF preview, no paywalls.`;
      return {
        title: qTitle,
        description: qDesc,
        alternates: {
          canonical: `/pyqs?q=${encodeURIComponent(q)}`,
        },
        openGraph: {
          title: qTitle,
          description: qDesc,
          url: `https://www.lastbench.online/pyqs?q=${encodeURIComponent(q)}`,
        },
      };
    }
    return {
      title: 'Previous Year Question Papers (PYQs) - LastBench',
      description: 'Find past exam question papers from top engineering universities including SPPU and DBATU.',
      alternates: {
        canonical: '/pyqs',
      },
    };
  }

  const canonical = '/materials/' + encodeURIComponent(v);
  return { alternates: { canonical }, openGraph: { url: canonical } };
}

export default async function Page(props: Props) {
  const searchParams = await props.searchParams;
  const v = typeof searchParams.v === 'string' ? searchParams.v.trim() : undefined;

  let initialPYQs: PYQ[] = [];
  let targetedDoc: PYQ | null = null;

  try {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      // 1. If a specific PYQ is requested via ?v=<id>, fetch it server-side first
      if (v) {
        const { data: docData } = await supabase
          .from('materials')
          .select('id, title, name, category, subject, university, university_short, branch, semester, year, exam_year, download_url, file_url, uploaded_by, uploaded_at')
          .eq('id', v)
          .single();

        if (docData) {
          targetedDoc = {
            id: docData.id,
            title: docData.title || docData.name || '',
            name: docData.name || docData.title || '',
            description: '',
            subject: docData.subject || '',
            semester: docData.semester || '',
            university: docData.university || '',
            branch: docData.branch || '',
            year: docData.year || docData.exam_year || '',
            examYear: docData.exam_year || docData.year || '',
            downloadUrl: docData.download_url || docData.file_url || '',
            fileUrl: docData.file_url || docData.download_url || '',
            uploadedBy: docData.uploaded_by || '',
            uploadedAt: docData.uploaded_at || '',
          };
        }
      }

      // 2. Pre-fetch the latest 20 PYQs for instant SSR feed
      const { data, error } = await supabase
        .from('materials')
        .select('id, title, name, category, subject, university, university_short, branch, semester, year, exam_year, download_url, file_url, uploaded_by, uploaded_at')
        .eq('category', 'pyq')
        .order('uploaded_at', { ascending: false })
        .range(0, 19);

      if (!error && data) {
        initialPYQs = data.map(row => ({
          id: row.id,
          title: row.title || row.name || '',
          name: row.name || row.title || '',
          description: '',
          subject: row.subject || '',
          semester: row.semester || '',
          university: row.university || '',
          branch: row.branch || '',
          year: row.year || '',
          examYear: row.exam_year || row.year || '',
          downloadUrl: row.download_url || row.file_url || '',
          fileUrl: row.file_url || row.download_url || '',
          uploadedBy: row.uploaded_by || '',
          uploadedAt: row.uploaded_at || '',
        }));
      }

      // If targetedDoc exists and isn't already in initialPYQs, prepend it
      if (targetedDoc && !initialPYQs.some(p => p.id === targetedDoc!.id)) {
        initialPYQs = [targetedDoc, ...initialPYQs];
      }
    }
  } catch (err) {
    console.error('Failed to pre-fetch PYQs on server:', err);
  }

  return (
    <>
      <PYQsClient initialPYQs={initialPYQs} />
    </>
  );
}
