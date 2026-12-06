'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { FeaturedDocument, StudyResources } from './ArchiveHome';
import Form from 'next/form';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuthModal } from '@/context/AuthModalContext';
import { isMilestoneActive, milestoneConfig } from '@/config/milestone';
import { 
  ArrowRight, 
  UploadCloud, 
  Search, 
  TrendingUp, 
  ShieldCheck, 
  ChevronRight,
  Sparkles,
  Zap,
} from 'lucide-react';


const FOUNDERS_LIMIT = 100;

function FoundersClubBanner({ onSignUp }: { onSignUp: () => void }) {
  const [claimedCount, setClaimedCount] = useState<number | null>(null);
  const [hasLoadedCount, setHasLoadedCount] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const fetchCount = async () => {
      try {
        const res = await fetch('/api/founders-count');
        if (!res.ok) {
          throw new Error(`Founders count request failed with status ${res.status}`);
        }

        const { count }: { count: unknown } = await res.json();
        if (typeof count !== 'number' || !Number.isInteger(count) || count < 0) {
          throw new Error('Founders count response was invalid');
        }
        if (!isMounted) return;

        const claimed = Math.max(0, Math.min(count, FOUNDERS_LIMIT));
        setClaimedCount(claimed);
      } catch (error) {
        console.error('Failed to load founders count:', error);
      } finally {
        if (isMounted) setHasLoadedCount(true);
      }
    };

    void fetchCount();

    return () => {
      isMounted = false;
    };
  }, []);

  const spotsLeft = claimedCount !== null ? Math.max(0, FOUNDERS_LIMIT - claimedCount) : null;
  const isFull = spotsLeft !== null && spotsLeft <= 0;
  const showMilestone = isMilestoneActive();

  if (!hasLoadedCount || claimedCount === null || isFull) {
    if (!showMilestone) return null;
    return (
      <div className="mx-auto max-w-7xl px-5 py-3 sm:px-8">
        <p className="inline-flex items-center rounded-full border border-zinc-200 bg-white px-4 py-2 text-sm text-zinc-700">
          {milestoneConfig.userCount} students. Thank you.
        </p>
      </div>
    );
  }

  return (
    <section aria-labelledby="founders-heading" className="founders-band text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-4 px-5 py-5 sm:px-8 lg:grid-cols-[1fr_auto_auto] lg:gap-12 lg:py-6">
        <div>
          <h2 id="founders-heading" className="text-3xl font-semibold tracking-[-.045em] sm:text-4xl">Founders Club</h2>
          <p className="mt-1 text-sm text-indigo-50">Membership for the first {FOUNDERS_LIMIT} students who sign up.</p>
          {showMilestone && <p className="mt-2 text-sm text-indigo-100">{milestoneConfig.userCount} students. Thank you.</p>}
        </div>
        <ul className="grid gap-2 text-sm">
          <li className="flex items-center gap-3"><ShieldCheck aria-hidden="true" className="size-4 shrink-0 text-indigo-200" />Lifetime ad-free access</li>
          <li className="flex items-center gap-3"><Zap aria-hidden="true" className="size-4 shrink-0 text-indigo-200" />Priority paper requests within 24 hours</li>
          <li className="flex items-center gap-3"><Sparkles aria-hidden="true" className="size-4 shrink-0 text-indigo-200" />Question banks covering frequently tested topics</li>
        </ul>
        <div className="flex flex-wrap items-center gap-3 lg:border-l lg:border-white/25 lg:pl-8 lg:flex-col">
          <button type="button" onClick={onSignUp} className="inline-flex min-h-11 items-center justify-center gap-3 rounded-full bg-[#ffca55] px-5 text-sm font-semibold text-[#231f35] transition-colors hover:bg-white focus-visible:outline-white">
            Claim your spot <ArrowRight aria-hidden="true" className="size-4" />
          </button>
          {spotsLeft !== null && <span className="text-sm text-indigo-100">{spotsLeft} {spotsLeft === 1 ? 'spot' : 'spots'} left</span>}
        </div>
      </div>
    </section>
  );
}

const DEFAULT_TRENDING: { label: string; query: string }[] = [
  { label: 'Basic Electrical Engineering', query: 'Basic Electrical Engineering' },
  { label: 'Computer Organisation and Architecture', query: 'Computer Organisation and Architecture' },
  { label: 'Engineering Chemistry', query: 'Engineering Chemistry' },
  { label: 'Engineering Mathematics I', query: 'Engineering Mathematics I' },
  { label: 'Engineering Physics', query: 'Engineering Physics' },
];

export function GuestLanding() {
  const { openAuthModal } = useAuthModal();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeBranchTab, setActiveBranchTab] = useState<'comp' | 'it' | 'aids' | 'entc' | 'mech' | 'fe'>('comp');
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        if (
          document.activeElement?.tagName === 'INPUT' &&
          document.activeElement !== searchInputRef.current
        ) {
          return;
        }
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const [trendingTopics, setTrendingTopics] = useState<{ label: string; query: string }[]>(DEFAULT_TRENDING);

  useEffect(() => {
    let isMounted = true;
    const fetchTrending = async () => {
      try {
        const q = query(
          collection(db, 'materials'),
          orderBy('uploadedAt', 'desc'),
          limit(40)
        );
        const snapshot = await getDocs(q);
        if (!isMounted) return;
        const subjectCounts = new Map<string, number>();
        snapshot.docs.forEach((doc) => {
          const data = doc.data();
          const sub = (data.subject || '').trim();
          if (sub) {
            subjectCounts.set(sub, (subjectCounts.get(sub) || 0) + 1);
          }
        });
        const dynamicTrending = Array.from(subjectCounts.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([subj]) => ({ label: subj, query: subj }));
        
        if (dynamicTrending.length > 0 && isMounted) {
          setTrendingTopics(dynamicTrending);
        }
      } catch (err) {
        console.error('Failed to load trending subjects:', err);
      }
    };

    let idleHandle: number | undefined;
    let timer: NodeJS.Timeout | undefined;

    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      idleHandle = (window as Window & { requestIdleCallback: (cb: () => void, opts?: { timeout: number }) => number }).requestIdleCallback(
        () => fetchTrending(),
        { timeout: 3500 }
      );
    } else if (typeof window !== 'undefined') {
      timer = setTimeout(fetchTrending, 2500);
    }

    return () => {
      isMounted = false;
      if (idleHandle !== undefined && 'cancelIdleCallback' in window) {
        (window as Window & { cancelIdleCallback: (id: number) => void }).cancelIdleCallback(idleHandle);
      }
      if (timer) clearTimeout(timer);
    };
  }, []);

  

  const branchData: Record<string, { title: string; description: string; branchFilter: string; subjects: { name: string, topics: string }[] }> = {
    comp: {
      title: 'Computer Engineering',
      description: 'Core algorithms, software architecture, and systems.',
      branchFilter: 'Computer Engineering',
      subjects: [
        { name: 'Data Structures & Algorithms', topics: 'Arrays, Trees, Graphs, Sorting' },
        { name: 'Operating Systems', topics: 'Processes, Memory, Deadlocks' },
        { name: 'Database Management Systems', topics: 'SQL, Normalization, ACID' },
        { name: 'Theory of Computation', topics: 'DFA, Grammars, Turing Machines' },
      ],
    },
    it: {
      title: 'Information Technology',
      description: 'Web architecture, security, and cloud systems.',
      branchFilter: 'Information Technology (IT)',
      subjects: [
        { name: 'Computer Networks', topics: 'TCP/IP, Routing, Security' },
        { name: 'Web Application Development', topics: 'APIs, Full-stack, Auth' },
        { name: 'Software Engineering', topics: 'Design Patterns, SDLC' },
        { name: 'Cloud Computing', topics: 'AWS, Microservices, Docker' },
      ],
    },
    aids: {
      title: 'AI & Data Science',
      description: 'Machine learning fundamentals and neural networks.',
      branchFilter: 'Artificial Intelligence & Data Science (AI & DS)',
      subjects: [
        { name: 'Machine Learning', topics: 'Regression, Classification' },
        { name: 'Probability & Statistics', topics: 'Bayes, Distributions' },
        { name: 'Deep Learning', topics: 'CNNs, RNNs, Transformers' },
        { name: 'Big Data Analytics', topics: 'Hadoop, PySpark' },
      ],
    },
    entc: {
      title: 'Electronics & Telecom',
      description: 'Signal processing, microcontrollers, and embedded systems.',
      branchFilter: 'Electronics & Telecommunication Engineering (ENTC)',
      subjects: [
        { name: 'Signals & Systems', topics: 'Fourier, Laplace, Z-Transform' },
        { name: 'Digital Signal Processing', topics: 'FIR/IIR, DFT, FFT' },
        { name: 'Microcontrollers', topics: 'ARM, 8051, Timers' },
        { name: 'Electromagnetics', topics: 'Maxwell, Waveguides' },
      ],
    },
    mech: {
      title: 'Mechanical Engineering',
      description: 'Thermodynamics, fluid mechanics, and CAD/CAM.',
      branchFilter: 'Mechanical Engineering',
      subjects: [
        { name: 'Thermodynamics', topics: 'Carnot Cycles, Entropy' },
        { name: 'Strength of Materials', topics: 'Stress-Strain, Bending' },
        { name: 'Fluid Mechanics', topics: 'Bernoulli, Turbines' },
        { name: 'Theory of Machines', topics: 'Gears, Cams, Vibrations' },
      ],
    },
    fe: {
      title: 'First Year (Common)',
      description: 'Foundational mathematics and basic sciences.',
      branchFilter: 'First Year Engineering (Common)',
      subjects: [
        { name: 'Engineering Mathematics', topics: 'Calculus, Matrices' },
        { name: 'Engineering Mechanics', topics: 'Statics, Kinetics' },
        { name: 'Basic Electrical Engineering', topics: 'Kirchhoff Laws, AC' },
        { name: 'Basic Electronics Engineering', topics: 'Diodes, Op-Amps, Sensors' },
      ],
    },
  };

  const activeBranch = branchData[activeBranchTab];

  return (
    <div className="library-home min-h-screen bg-canvas text-zinc-950">
      <FoundersClubBanner onSignUp={() => openAuthModal('signup')} />
      <section className="mx-auto grid max-w-7xl items-center gap-7 px-5 py-8 sm:px-8 sm:py-12 lg:grid-cols-[1.18fr_1fr] lg:gap-12 lg:py-14">
        <div className="min-w-0">
            <h1 className="text-[clamp(2.7rem,5.1vw,4.7rem)] font-medium leading-[1.02] tracking-[-0.065em]">
              The open archive for{' '}<br className="hidden sm:block" />
              <span className="archive-serif text-[#354bc0]">engineering students.</span>
            </h1>
            <p className="my-5 max-w-lg text-base leading-relaxed text-zinc-600 sm:my-6 sm:text-lg">
              Search free lecture notes and past exam papers from engineering courses across Maharashtra.
            </p>

            {/* Omnibox Search with WebMCP Declarative Tool Support */}
            <Form 
              action="/notes" 
              className="archive-search mb-4"
              {...({
                toolname: "search_materials",
                tooldescription: "Search university lecture notes, past year question papers (PYQs), and syllabus guides across engineering branches and universities"
              } as Record<string, string>)}
              data-mcp-tool="search_materials"
              data-mcp-description="Search university lecture notes, past year question papers (PYQs), and syllabus guides across engineering branches and universities"
            >
              <Search aria-hidden="true" className="size-5 shrink-0 text-zinc-500" />
              <input
                ref={searchInputRef}
                type="text"
                name="q"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Subject or topic"
                className="min-w-0 flex-1 bg-transparent py-2 text-base text-zinc-950 placeholder:text-zinc-500 focus-visible:outline-none"
                data-mcp-input="q"
                aria-label="Search study materials"
              />
              <div className="flex shrink-0 items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-0.5 px-2 py-1 text-[11px] font-mono text-zinc-400 bg-zinc-100 rounded-md border border-zinc-200 select-none">
                  <kbd className="font-sans">⌘</kbd>K
                </span>
                <button
                  type="submit"
                  className="archive-primary min-h-11 rounded-lg px-3 sm:px-5 text-sm font-semibold"
                >
                  Search
                </button>
              </div>
            </Form>

            {/* Trending */}
            {trendingTopics.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-sm text-zinc-500">
                <TrendingUp className="w-4 h-4 mr-1 shrink-0" />
                <span className="shrink-0 font-medium">Trending:</span>
                {trendingTopics.map((topic) => (
                  <Link
                    key={topic.label}
                    href={`/notes?q=${encodeURIComponent(topic.query)}`}
                    className="rounded-sm text-xs sm:text-sm text-zinc-700 underline decoration-[#bcc1d4] underline-offset-4 hover:decoration-[#354bc0] hover:text-[#202d62] px-1 py-1"
                  >
                    {topic.label}
                  </Link>
                ))}
              </div>
            )}
        </div>
        <FeaturedDocument />
      </section>

      <div className="mx-auto max-w-7xl px-5 pb-12 sm:px-8 space-y-8 sm:space-y-12">
        <StudyResources />
        {/* Curriculum Explorer */}
        <div className="bg-white rounded-2xl border border-zinc-200 overflow-hidden shadow-sm">
          <div className="p-5 sm:p-9 border-b border-zinc-100">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h2 className="text-3xl sm:text-4xl font-medium tracking-[-.05em] text-zinc-900 mb-2">Browse by branch</h2>
                <p className="text-lg text-zinc-600 max-w-xl">
                  Choose your branch to explore subjects and lecture notes.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link href="/notes" className="inline-flex items-center justify-center px-6 py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 text-sm font-semibold rounded-xl transition-colors">
                  View Notes
                </Link>
                <Link href="/pyqs" className="inline-flex items-center justify-center px-6 py-3 archive-primary text-sm font-semibold rounded-xl transition-colors">
                  View PYQs
                </Link>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-4 grid grid-cols-2 content-start gap-2 border-b border-zinc-100 bg-zinc-50 p-3 sm:grid-cols-3 lg:grid-cols-1 lg:border-r lg:p-5">
              {([
                { id: 'comp' as const, label: 'Computer Engineering' },
                { id: 'it' as const, label: 'Information Tech' },
                { id: 'aids' as const, label: 'AI & Data Science' },
                { id: 'entc' as const, label: 'Electronics & Telecom' },
                { id: 'mech' as const, label: 'Mechanical' },
                { id: 'fe' as const, label: 'First Year (FE)' },
              ]).map((tab) => (
                <button
                  key={tab.id}
                  aria-pressed={activeBranchTab === tab.id}
                  onClick={() => setActiveBranchTab(tab.id)}
                  className={`w-full text-left px-3 py-3 rounded-xl text-sm font-medium transition-all flex items-center justify-between group ${
                    activeBranchTab === tab.id
                      ? 'bg-[#e8edff] text-[#202d62]'
                      : 'text-zinc-600 hover:bg-zinc-100/50'
                  }`}
                >
                  {tab.label}
                  <ChevronRight className={`w-4 h-4 ${activeBranchTab === tab.id ? 'text-zinc-900' : 'text-zinc-400 group-hover:text-zinc-600'}`} />
                </button>
              ))}
            </div>
            <div className="lg:col-span-8 p-5 sm:p-9">
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-bold text-zinc-900 mb-2">{activeBranch.title}</h3>
                  <p className="text-zinc-600">{activeBranch.description}</p>
                </div>
                <Link
                  href={`/notes?branch=${encodeURIComponent(activeBranch.branchFilter)}`}
                  className="inline-flex items-center text-sm font-medium text-indigo-800 hover:text-indigo-700"
                >
                  View full branch <ArrowRight className="ml-1 w-4 h-4" />
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {activeBranch.subjects.map((sub, idx) => (
                  <Link
                    key={idx}
                    href={`/notes?q=${encodeURIComponent(sub.name)}`}
                    className="p-5 rounded-2xl border border-zinc-200 bg-white hover:border-zinc-300 hover:shadow-sm transition-all group cursor-pointer block"
                  >
                    <h4 className="font-semibold text-zinc-900 mb-2 group-hover:text-indigo-800 transition-colors">{sub.name}</h4>
                    <p className="text-sm text-zinc-500 line-clamp-2">Units: {sub.topics}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Contribution and account actions */}
        <div className="bg-[#202d62] rounded-2xl px-5 py-9 sm:p-16 text-center">
          <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6">Contribute to the archive</h2>
          <p className="text-base text-indigo-50 max-w-2xl mx-auto mb-10">
            Share a set of notes or a past paper with students taking the same course.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => openAuthModal('signin', { redirectUrl: '/upload' })}
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-white text-zinc-900 text-base font-semibold rounded-xl hover:bg-zinc-100 transition-colors"
            >
              <UploadCloud className="w-5 h-5 mr-2" />
              Upload Material
            </button>
            <button
              onClick={() => openAuthModal('signup')}
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-transparent text-white text-base font-semibold rounded-xl hover:bg-zinc-700 transition-colors border border-white/40"
            >
              Create Free Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
