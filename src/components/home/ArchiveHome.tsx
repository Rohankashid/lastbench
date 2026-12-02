import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, BookOpen, FileText, Scissors } from 'lucide-react';

export function FeaturedDocument() {
  return (
    <a href="/documents/COA_Unit_1_Basic_Structure_Buses_and_Performance.pdf" className="featured-document group">
      <div className="document-stage" aria-hidden="true">
        <div className="document-sheet">
          <Image src="/images/computer-architecture-preview.jpg" width={552} height={780} sizes="(min-width: 1024px) 250px, 52vw" alt="" />
        </div>
        <div className="course-cover">
          <span className="text-xs font-semibold tracking-tight">LastBench</span>
          <span className="course-title">Computer<br />Organisation<br />&amp; Architecture</span>
          <span className="mt-auto border-t border-white/40 pt-2 font-mono text-[10px] tracking-wide">Unit 1 · Lecture notes</span>
        </div>
      </div>
      <div className="flex items-center justify-between gap-4 border-t border-[#d6d7e2] bg-white px-5 py-4">
        <div>
          <p className="mb-1 text-xs font-medium text-[#555d83]">Featured lecture notes · PDF</p>
          <h2 className="text-lg font-semibold leading-tight tracking-tight">Computer Organisation &amp; Architecture</h2>
        </div>
        <ArrowRight aria-hidden="true" className="size-9 shrink-0 rounded-full border border-[#d6d7e2] p-2 transition-colors group-hover:bg-indigo-100" />
      </div>
    </a>
  );
}

export function StudyResources() {
  return (
    <nav aria-label="Study resources" className="grid gap-2 sm:grid-cols-3 sm:gap-4">
      {[
        { href: '/notes', label: 'Lecture notes', detail: 'Unit summaries and subject guides', Icon: BookOpen },
        { href: '/pyqs', label: 'Past exam papers', detail: 'University question papers', Icon: FileText },
        { href: '/micros', label: 'Revision sheets', detail: 'Print compact study packs', Icon: Scissors },
      ].map(({ href, label, detail, Icon }) => (
        <Link key={href} href={href} className="resource-tile group flex items-center gap-4 rounded-xl border border-[#dcdde5] bg-white px-4 py-4 lg:p-5">
          <Icon aria-hidden="true" className="size-11 shrink-0 rounded-xl bg-[#edf0ff] p-3 text-[#354bc0]" />
          <div><span className="block font-semibold">{label}</span><span className="text-sm text-zinc-600">{detail}</span></div>
          <ArrowRight aria-hidden="true" className="ml-auto size-4 shrink-0 self-center text-zinc-500" />
        </Link>
      ))}
    </nav>
  );
}
