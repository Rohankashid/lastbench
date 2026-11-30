import { cache } from 'react';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import { supabase } from './supabase';

export const siteOrigin = 'https://www.lastbench.online';
export const materialPath = (id: string) => '/materials/' + encodeURIComponent(id);

export const getMaterial = cache(async (id: string) => {
  const { data, error } = await supabase.from('materials')
    .select('id, category, title, name, subject, university, branch, semester, exam_year, year, uploaded_at, file_url, download_url')
    .eq('id', id).in('category', ['pyq', 'note']).maybeSingle();
  if (error) throw error;
  return data;
});

export async function catalogBatch(offset: number, size: number) {
  const { data, error } = await supabase.from('materials')
    .select('id, title, name, category, uploaded_at')
    .in('category', ['pyq', 'note']).order('id').range(offset, offset + size - 1);
  if (error) throw error;
  return data;
}

export async function publicPdfs() {
  const files = await readdir(path.join(process.cwd(), 'public', 'documents'));
  return files.filter(file => /\.pdf$/i.test(file)).sort().map(file => ({
    url: '/documents/' + encodeURIComponent(file),
    title: file.slice(0, -4).replaceAll('_', ' '),
  }));
}
