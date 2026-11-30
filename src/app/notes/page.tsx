import type { Metadata } from 'next';
import NotesClient, { Note } from './NotesClient';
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
      const qTitle = `${q} Notes & Exam Question Bank | LastBench`;
      const qDesc = `Download verified university study notes, course packs, and solutions for ${q} on LastBench. Free inline PDF preview, zero paywalls.`;
      return {
        title: qTitle,
        description: qDesc,
        alternates: {
          canonical: `/notes?q=${encodeURIComponent(q)}`,
        },
        openGraph: {
          title: qTitle,
          description: qDesc,
          url: `https://www.lastbench.online/notes?q=${encodeURIComponent(q)}`,
        },
      };
    }
    return {
      title: 'Study Notes Archive - LastBench',
      description: 'Explore comprehensive engineering study notes, lecture digests, and exam guides across universities and branches.',
      alternates: {
        canonical: '/notes',
      },
    };
  }

  const canonical = '/materials/' + encodeURIComponent(v);
  return { alternates: { canonical }, openGraph: { url: canonical } };
}

export default async function Page(props: Props) {
  const searchParams = await props.searchParams;
  const v = typeof searchParams.v === 'string' ? searchParams.v.trim() : undefined;

  let initialNotes: Note[] = [];
  let targetedDoc: Note | null = null;

  try {
    if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
      // 1. If a specific doc is requested via ?v=<id>, fetch it server-side first
      if (v) {
        const { data: docData } = await supabase
          .from('materials')
          .select('id, title, name, category, subject, university, university_short, branch, semester, year, download_url, file_url, uploaded_by, uploaded_at')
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
            year: docData.year || '',
            downloadUrl: docData.download_url || docData.file_url || '',
            fileUrl: docData.file_url || docData.download_url || '',
            uploadedBy: docData.uploaded_by || '',
            uploadedAt: docData.uploaded_at || '',
          };
        }
      }

      // 2. Pre-fetch the latest 20 notes for instant SSR feed
      const { data, error } = await supabase
        .from('materials')
        .select('id, title, name, category, subject, university, university_short, branch, semester, year, download_url, file_url, uploaded_by, uploaded_at')
        .eq('category', 'note')
        .order('uploaded_at', { ascending: false })
        .range(0, 19);

      if (!error && data) {
        initialNotes = data.map(row => ({
          id: row.id,
          title: row.title || row.name || '',
          name: row.name || row.title || '',
          description: '',
          subject: row.subject || '',
          semester: row.semester || '',
          university: row.university || '',
          branch: row.branch || '',
          year: row.year || '',
          downloadUrl: row.download_url || row.file_url || '',
          fileUrl: row.file_url || row.download_url || '',
          uploadedBy: row.uploaded_by || '',
          uploadedAt: row.uploaded_at || '',
        }));
      }

      // If targetedDoc exists and isn't already in initialNotes, prepend it
      if (targetedDoc && !initialNotes.some(n => n.id === targetedDoc!.id)) {
        initialNotes = [targetedDoc, ...initialNotes];
      }
    }
  } catch (err) {
    console.error('Failed to pre-fetch notes on server:', err);
  }

  return (
    <>
      <NotesClient initialNotes={initialNotes} />
    </>
  );
}
