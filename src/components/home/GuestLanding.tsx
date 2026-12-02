'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Form from 'next/form';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { useAuthModal } from '@/context/AuthModalContext';
import { BackgroundGrid } from '@/components/ui/BackgroundGrid';
import { InfiniteMarquee } from '@/components/ui/InfiniteMarquee';
import { CountUp } from '@/components/ui/CountUp';
import { AnnotatedText } from '@/components/ui/AnnotatedText';
import { InkStamp } from '@/components/ui/InkStamp';
import { isMilestoneActive, milestoneConfig } from '@/config/milestone';
import { 
  ArrowRight, 
  BookOpen, 
  FileText, 
  UploadCloud, 
  Search, 
  TrendingUp, 
  ShieldCheck, 
  ChevronRight,
  Gift,
  Sparkles,
  Zap,
  Scissors,
  Layers
} from 'lucide-react';


const UniversityLogo = ({ uni }: { uni: { name: string, src: string, invert?: boolean } }) => {
  const [error, setError] = React.useState(false);
  return (
    <div 
      className="flex-none w-24 h-24 sm:w-32 sm:h-32 flex items-center justify-center opacity-60 hover:opacity-100 transition-all duration-300 grayscale hover:grayscale-0 cursor-pointer hover:scale-105 mx-6 sm:mx-10"
      title={uni.name}
    >
      {!error ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img 
          src={uni.src}
          alt={uni.name} 
          width={96}
          height={96}
          loading="lazy"
          decoding="async"
          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
          className={uni.invert ? 'invert' : ''}
          onError={() => setError(true)}
        />
      ) : (
        <div className="w-16 h-16 rounded-full bg-zinc-100 border border-zinc-200 flex items-center justify-center text-zinc-400 font-bold text-xl">
          {uni.name[0]}
        </div>
      )}
    </div>
  );
};

const FOUNDERS_LIMIT = 100;

function FoundersClubBanner({ onSignUp }: { onSignUp: () => void }) {
  const [claimedCount, setClaimedCount] = useState<number | null>(() => {
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem('lb_founders_claimed');
        if (cached !== null) {
          const num = parseInt(cached, 10);
          if (!isNaN(num)) return num;
        }
      } catch {}
    }
    return 72;
  });
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let timer: NodeJS.Timeout | undefined;

    const fetchCount = async () => {
      try {
        const res = await fetch('/api/founders-count');
        if (res.ok) {
          const data = await res.json();
          const count = Math.min(data.count ?? 0, FOUNDERS_LIMIT);
          if (isMounted) {
            setClaimedCount(count);
          }
          try {
            localStorage.setItem('lb_founders_claimed', String(count));
          } catch {}
        } else {
          if (isMounted) setClaimedCount(prev => (prev === null ? 72 : prev));
        }
      } catch {
        if (isMounted) setClaimedCount(prev => (prev === null ? 72 : prev));
      }
    };

    if (typeof window !== 'undefined') {
      timer = setTimeout(fetchCount, 2000);
    }

    return () => {
      isMounted = false;
      if (timer) clearTimeout(timer);
    };
  }, []);

  const spotsLeft = claimedCount !== null ? Math.max(0, FOUNDERS_LIMIT - claimedCount) : null;
  const isFull = spotsLeft !== null && spotsLeft <= 0;
  const showMilestone = isMilestoneActive();

  if (isFull && !showMilestone) return null;

  return (
    <div className="mb-8">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {!isFull && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-zinc-100 border border-zinc-200 hover:border-zinc-300 transition-colors cursor-pointer"
          >
            <Gift className="w-3.5 h-3.5 text-zinc-600" />
            <span className="text-sm text-zinc-700 font-medium">
              Founders Club
            </span>
            <span
              suppressHydrationWarning
              className="text-xs text-zinc-400 font-mono inline-flex items-center min-w-[72px]"
            >
              {spotsLeft !== null ? (
                <span>{spotsLeft} spots left</span>
              ) : (
                <span className="inline-block w-16 h-3 bg-zinc-200/80 rounded-full animate-pulse" />
              )}
            </span>
            <ChevronRight className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${expanded ? 'rotate-90' : ''}`} />
          </button>
        )}

        {showMilestone && (
          <span className="inline-flex items-center px-4 py-2 rounded-full bg-zinc-100 border border-zinc-200 text-sm text-zinc-700 font-medium">
            {milestoneConfig.userCount} students. Thank you.
          </span>
        )}
      </div>

      {!isFull && expanded && (
        <div className="mt-4 text-left max-w-md mx-auto border border-zinc-200 rounded-xl bg-white p-5">
          <p className="text-xs text-zinc-500 mb-3">Exclusive perks for the first 100 signups</p>
          <div className="space-y-2 mb-4 text-sm text-zinc-600">
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <span>Lifetime ad-free access</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Zap className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <span>Priority PYQ & question paper request within 24hrs</span>
            </div>
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <span>High-frequency sure-shot exam question banks</span>
            </div>
          </div>
          <button
            onClick={onSignUp}
            className="inline-flex items-center gap-2 px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-lg transition-colors"
          >
            Claim your spot
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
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
  const router = useRouter();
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

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/notes?search=${encodeURIComponent(searchQuery.trim())}`);
  };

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
    <div className="relative min-h-screen bg-white">
      <BackgroundGrid variant="dots" className="opacity-40" />

      {/* Hero Section */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 sm:pt-24 pb-20">
        <div className="text-center max-w-3xl mx-auto">
          <div className="transition-opacity duration-300">
            <FoundersClubBanner onSignUp={() => openAuthModal('signup')} />
            
            <h1 className="text-4xl sm:text-6xl font-bold text-zinc-900 tracking-tight mb-6 leading-[1.15]">
              The open archive for <br className="hidden sm:block" />
              <AnnotatedText variant="highlight" color="#FFB02E">
                engineering students.
              </AnnotatedText>
            </h1>
            
            <p className="text-lg sm:text-xl text-zinc-600 mb-10 leading-relaxed max-w-2xl mx-auto">
              Access comprehensive lecture notes, verified past year question papers, and syllabus guides across top universities. Free and accessible anywhere.
            </p>

            {/* Omnibox Search with WebMCP Declarative Tool Support */}
            <Form 
              action="/notes" 
              className="relative max-w-2xl mx-auto group mb-6"
              {...({
                toolname: "search_materials",
                tooldescription: "Search university lecture notes, past year question papers (PYQs), and syllabus guides across engineering branches and universities"
              } as Record<string, string>)}
              data-mcp-tool="search_materials"
              data-mcp-description="Search university lecture notes, past year question papers (PYQs), and syllabus guides across engineering branches and universities"
            >
              <div className="absolute inset-y-0 left-0 pl-5 flex items-center pointer-events-none">
                <Search className="w-5 h-5 text-zinc-400 group-focus-within:text-zinc-900 transition-colors" />
              </div>
              <input
                ref={searchInputRef}
                type="text"
                name="q"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for subjects, topics, or course codes..."
                className="w-full pl-14 pr-32 py-4 sm:py-5 bg-white border-2 border-zinc-200 rounded-2xl text-base text-zinc-900 placeholder:text-zinc-400 focus:outline-none focus:border-zinc-900 focus:ring-4 focus:ring-zinc-900/5 transition-all shadow-sm"
                data-mcp-input="q"
                aria-label="Search study materials"
              />
              <div className="absolute inset-y-2 right-2 flex items-center gap-2">
                <span className="hidden sm:inline-flex items-center gap-0.5 px-2 py-1 text-[11px] font-mono text-zinc-400 bg-zinc-100 rounded-md border border-zinc-200 select-none">
                  <kbd className="font-sans">⌘</kbd>K
                </span>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center px-6 py-2.5 sm:py-3 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-medium rounded-xl transition-colors shadow-sm cursor-pointer"
                >
                  Search
                </button>
              </div>
            </Form>

            {/* Trending */}
            {trendingTopics.length > 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2 text-sm text-zinc-500 min-h-[36px]">
                <TrendingUp className="w-4 h-4 mr-1 shrink-0" />
                <span className="shrink-0 font-medium">Trending:</span>
                {trendingTopics.map((topic) => (
                  <Link
                    key={topic.label}
                    href={`/notes?q=${encodeURIComponent(topic.query)}`}
                    className="px-3 py-1 rounded-md bg-zinc-50 hover:bg-zinc-100 text-zinc-700 transition-colors text-xs sm:text-sm font-medium"
                  >
                    {topic.label}
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* University Marquee */}
      <div className="border-y border-zinc-200/70 bg-zinc-50/60 py-8 overflow-hidden relative min-h-[160px] sm:min-h-[192px]">
        <div className="text-center mb-4">
          <p className="text-[11px] font-mono uppercase tracking-widest text-zinc-400 font-semibold">
            Serving engineering students across 25+ Maharashtra technical universities
          </p>
        </div>
        <InfiniteMarquee
          speed={30}
          pauseOnHover={true}
          gap="2.5rem"
          items={[
            { name: 'Pune University (SPPU)', src: '/logos/Pune.png' },
            { name: 'Mumbai University', src: '/logos/Mumbai.png', invert: true },
            { name: 'Shivaji University', src: '/logos/Shivaji.jpg' },
            { name: 'DBATU', src: '/logos/DBATU.png' },
            { name: 'Nagpur University', src: '/logos/Nagpur.png' },
            { name: 'Amravati University', src: '/logos/Amravati.jpg' },
            { name: 'BAMU', src: '/logos/BAMU.png' },
          ].map((uni, j) => (
            <UniversityLogo key={j} uni={uni} />
          ))}
        />
      </div>

      {/* Platform Impact Stats Section */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 sm:-mt-8 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 p-4 sm:p-6 bg-white/90 backdrop-blur-md border border-zinc-200/90 rounded-2xl shadow-sm">
          <div className="p-3 sm:p-4 text-center">
            <p className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-zinc-950">
              <CountUp to={milestoneConfig.userCount} />
            </p>
            <p className="text-[11px] sm:text-xs text-zinc-500 font-mono mt-1 uppercase tracking-wider">
              Students
            </p>
          </div>
          <div className="p-3 sm:p-4 text-center border-l border-zinc-100">
            <p className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-zinc-950">
              <CountUp to={730} suffix="+" />
            </p>
            <p className="text-[11px] sm:text-xs text-zinc-500 font-mono mt-1 uppercase tracking-wider">
              Verified Materials
            </p>
          </div>
          <div className="p-3 sm:p-4 text-center border-t lg:border-t-0 lg:border-l border-zinc-100">
            <p className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-zinc-950">
              <CountUp to={25} suffix="+" />
            </p>
            <p className="text-[11px] sm:text-xs text-zinc-500 font-mono mt-1 uppercase tracking-wider">
              Universities
            </p>
          </div>
          <div className="p-3 sm:p-4 text-center border-t border-l lg:border-t-0 border-zinc-100">
            <p className="text-2xl sm:text-3xl md:text-4xl font-bold tracking-tight text-zinc-950">
              <CountUp to={100} suffix="%" />
            </p>
            <p className="text-[11px] sm:text-xs text-zinc-500 font-mono mt-1 uppercase tracking-wider">
              Free Access
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-24 space-y-32">
        
        {/* Core Value Props */}
        {/* Bento Grid Features */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-6">
          
          {/* Card 1: Notes (spans 7 cols) */}
          <div className="hidden md:block col-span-1 md:col-span-7 bg-white border border-zinc-200/80 rounded-3xl p-6 sm:p-10 relative overflow-hidden group hover:border-zinc-300 transition-colors shadow-sm">
            <div className="relative z-10 max-w-sm mb-8 md:mb-0">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-zinc-100 flex items-center justify-center mb-5 border border-zinc-200/50">
                <BookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-800" />
              </div>
              <h3 className="text-xl sm:text-2xl font-semibold text-zinc-950 mb-2 sm:mb-3 tracking-tight">Topper-written summaries</h3>
              <p className="text-sm sm:text-base text-zinc-500 leading-relaxed">
                Skip the messy textbook chapters. Access precise, high-yield unit summaries designed specifically for last-minute revision.
              </p>
            </div>
            
            {/* Visual / Mockup inside the card (Visible on both mobile and desktop) */}
            <div className="relative md:absolute md:-right-4 md:top-1/2 md:-translate-y-1/2 w-full md:w-80 mt-auto flex justify-center md:block">
              <div className="w-64 sm:w-80 bg-white rounded-2xl border border-zinc-200 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-4 sm:p-5 transform md:rotate-3 group-hover:-rotate-1 transition-transform duration-500 translate-y-4 md:translate-y-0 relative">
                <div className="flex items-center justify-between mb-4 border-b border-zinc-100 pb-3 sm:pb-4">
                   <span className="text-[9px] sm:text-[10px] font-mono font-medium text-emerald-700 bg-emerald-50 px-2 sm:px-2.5 py-1 rounded-full border border-emerald-100">UNIT 4</span>
                   <span className="text-[9px] sm:text-[10px] font-mono text-zinc-400">PDF DOC</span>
                </div>
                <div className="h-3 sm:h-4 w-3/4 bg-zinc-100 rounded mb-2 sm:mb-3"></div>
                <div className="h-2 sm:h-2.5 w-full bg-zinc-50 rounded mb-2 sm:mb-2.5"></div>
                <div className="h-2 sm:h-2.5 w-5/6 bg-zinc-50 rounded mb-2 sm:mb-2.5"></div>
                <div className="h-2 sm:h-2.5 w-4/6 bg-zinc-50 rounded"></div>
                
                {/* Archival Ink Stamp */}
                <div className="absolute right-3 bottom-3">
                  <InkStamp text="LECTURE NOTES" variant="accent" rotate={-8} size="sm" />
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: PYQs (spans 5 cols) */}
          <div className="hidden md:flex col-span-1 md:col-span-5 bg-white border border-zinc-200/80 rounded-3xl p-6 sm:p-10 relative overflow-hidden hover:border-zinc-300 transition-colors shadow-sm flex-col justify-between">
            <div>
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-zinc-100 flex items-center justify-center mb-5 border border-zinc-200/50">
                <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-zinc-800" />
              </div>
              <h3 className="text-xl sm:text-2xl font-semibold text-zinc-950 mb-2 sm:mb-3 tracking-tight">Identify patterns</h3>
              <p className="text-sm sm:text-base text-zinc-500 leading-relaxed mb-6">
                Master your exams with our structured database of previous year question papers across 30+ universities.
              </p>
            </div>

            {/* Visual Tags - Horizontal Scroll on Mobile */}
            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-2 px-2 sm:mx-0 sm:px-0 sm:flex-wrap">
              {['2023', '2022', '2021', '2020'].map((year, i) => (
                <div key={year} className={`shrink-0 px-3 py-1.5 sm:px-4 sm:py-2 bg-zinc-50 border border-zinc-200 rounded-xl text-[11px] sm:text-xs font-mono text-zinc-600 flex items-center gap-1.5 sm:gap-2 ${i === 0 ? 'ring-1 ring-zinc-950 bg-white shadow-sm' : ''}`}>
                  <FileText className="w-3 h-3 sm:w-3.5 sm:h-3.5 opacity-50" />
                  {year} PYQ
                </div>
              ))}
            </div>
          </div>

          {/* Card 3: Free / Community (spans 12 cols, wide) */}
          <div className="col-span-1 md:col-span-12 bg-zinc-950 rounded-3xl p-6 sm:p-12 relative overflow-hidden flex flex-col md:flex-row items-center justify-between group">
            <div className="max-w-2xl z-10 w-full text-center md:text-left">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/10 text-white text-[10px] sm:text-xs font-medium mb-4 sm:mb-6 backdrop-blur-sm">
                <ShieldCheck className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                <span>Open Educational Utility</span>
              </div>
              <h3 className="text-xl sm:text-3xl font-semibold text-white mb-3 sm:mb-4 tracking-tight">
                100% Free. <AnnotatedText variant="wavy" color="#34d399">No paywalls.</AnnotatedText>
              </h3>
              <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
                LastBench is built by students, for students. We believe educational resources should be universally accessible. No subscriptions, no hidden fees, ever.
              </p>
            </div>
            
            {/* Visual: Avatars */}
            <div className="mt-8 md:mt-0 flex items-center justify-center relative z-10 w-full md:w-auto">
              <div className="flex -space-x-3 sm:-space-x-4">
                {[
                  { initials: 'RK', color: 'from-blue-500 to-cyan-500' },
                  { initials: 'SJ', color: 'from-emerald-400 to-teal-500' },
                  { initials: 'AM', color: 'from-violet-500 to-purple-500' },
                  { initials: 'PR', color: 'from-orange-400 to-rose-500' }
                ].map((user, i) => (
                  <div key={i} className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full border-2 border-zinc-950 flex items-center justify-center transform transition-transform group-hover:-translate-y-1 overflow-hidden relative shadow-md`} style={{ transitionDelay: `${i * 50}ms` }}>
                    <div className={`absolute inset-0 bg-gradient-to-br ${user.color} opacity-90`} />
                    <span className="relative z-10 text-[9px] sm:text-[11px] font-bold text-white tracking-wider">{user.initials}</span>
                  </div>
                ))}
                <div className="h-10 sm:h-12 px-3.5 sm:px-4 rounded-full bg-white text-zinc-950 border-2 border-zinc-950 flex items-center justify-center text-[10px] sm:text-xs font-bold whitespace-nowrap z-20 shadow-xl group-hover:-translate-y-1 transition-transform" style={{ transitionDelay: '200ms' }}>
                  {milestoneConfig.userCount} students
                </div>
              </div>
            </div>
            
            {/* Subtle grid background inside dark card */}
            <div className="absolute inset-0 opacity-[0.04] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
          </div>

          {/* Card 4: LastBench Micros (The 15-Minute Exam Revision Secret) */}
          <div className="col-span-1 md:col-span-12 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black text-white rounded-3xl p-6 sm:p-10 relative overflow-hidden border border-zinc-800 shadow-xl">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-8 relative z-10">
              <div className="max-w-xl text-center lg:text-left space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs font-mono">
                  <Scissors className="w-3.5 h-3.5" />
                  <span>NEW: 4-in-1 & 8-in-1 Micro Pocket Converter</span>
                </div>
                <h3 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white font-sans">
                  The College Micro-Xerox Secret, Re-Engineered.
                </h3>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Turn heavy syllabus notes or your uploaded PDFs into compact, foldable pocket sheets. 
                  Zero unreadable xerox smudges. Built-in cut lines and double-sided print alignment.
                </p>
                <div className="pt-2">
                  <Link
                    href="/micros"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-zinc-950 font-medium text-xs sm:text-sm hover:bg-zinc-100 transition-colors shadow-sm"
                  >
                    <span>Launch Micro Generator</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Visual Mini Pocket Card Demo */}
              <div className="w-full sm:w-auto flex justify-center">
                <div className="bg-zinc-900/90 border border-zinc-700/80 rounded-2xl p-4 shadow-2xl max-w-xs w-full font-mono text-[11px] space-y-3">
                  <div className="flex items-center justify-between text-zinc-400 border-b border-zinc-800 pb-2">
                    <span className="flex items-center gap-1.5 text-zinc-200 font-bold">
                      <Layers className="w-3.5 h-3.5 text-amber-400" />
                      4-in-1 Pocket Quad
                    </span>
                    <span className="text-emerald-400 font-bold">75% Paper Saved</span>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[9px]">
                    <div className="p-2 rounded bg-zinc-800/80 border border-zinc-700/60 text-zinc-300">
                      <p className="font-bold text-white">#1 Formulas</p>
                      <p className="text-zinc-400 truncate mt-0.5">RLC Resonance</p>
                    </div>
                    <div className="p-2 rounded bg-zinc-800/80 border border-zinc-700/60 text-zinc-300">
                      <p className="font-bold text-white">#2 Pinouts</p>
                      <p className="text-zinc-400 truncate mt-0.5">8086 Pins</p>
                    </div>
                    <div className="p-2 rounded bg-zinc-800/80 border border-zinc-700/60 text-zinc-300">
                      <p className="font-bold text-white">#3 Flowcharts</p>
                      <p className="text-zinc-400 truncate mt-0.5">Booth Multiplier</p>
                    </div>
                    <div className="p-2 rounded bg-zinc-800/80 border border-zinc-700/60 text-zinc-300">
                      <p className="font-bold text-white">#4 Differences</p>
                      <p className="text-zinc-400 truncate mt-0.5">SRAM vs DRAM</p>
                    </div>
                  </div>
                  <div className="pt-1 text-center text-zinc-500 text-[10px]">
                    ✂ Includes folding guides for shirt-pocket size
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Curriculum Explorer */}
        <div className="bg-white rounded-[2rem] border border-zinc-200 overflow-hidden shadow-sm">
          <div className="p-8 sm:p-12 border-b border-zinc-100">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <h2 className="text-3xl font-bold text-zinc-900 mb-4">Explore Curriculum</h2>
                <p className="text-lg text-zinc-600 max-w-xl">
                  Find the exact materials for your semester. Organized by branch and subject to save you time.
                </p>
              </div>
              <div className="flex gap-4">
                <Link href="/notes" className="inline-flex items-center justify-center px-6 py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-900 text-sm font-semibold rounded-xl transition-colors">
                  View Notes
                </Link>
                <Link href="/pyqs" className="inline-flex items-center justify-center px-6 py-3 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold rounded-xl transition-colors">
                  View PYQs
                </Link>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="lg:col-span-4 border-r border-zinc-100 p-6 space-y-2 bg-zinc-50/50">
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
                  onClick={() => setActiveBranchTab(tab.id)}
                  className={`w-full text-left px-5 py-4 rounded-xl text-sm font-medium transition-all flex items-center justify-between group ${
                    activeBranchTab === tab.id
                      ? 'bg-white shadow-sm border border-zinc-200/60 text-zinc-900'
                      : 'text-zinc-600 hover:bg-zinc-100/50'
                  }`}
                >
                  {tab.label}
                  <ChevronRight className={`w-4 h-4 ${activeBranchTab === tab.id ? 'text-zinc-900' : 'text-zinc-400 group-hover:text-zinc-600'}`} />
                </button>
              ))}
            </div>
            <div className="lg:col-span-8 p-8 sm:p-12">
              <div className="mb-8 flex items-center justify-between">
                <div>
                  <h3 className="text-2xl font-bold text-zinc-900 mb-2">{activeBranch.title}</h3>
                  <p className="text-zinc-600">{activeBranch.description}</p>
                </div>
                <Link
                  href={`/notes?branch=${encodeURIComponent(activeBranch.branchFilter)}`}
                  className="hidden sm:inline-flex items-center text-sm font-medium text-emerald-600 hover:text-emerald-700"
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
                    <h4 className="font-semibold text-zinc-900 mb-2 group-hover:text-emerald-600 transition-colors">{sub.name}</h4>
                    <p className="text-sm text-zinc-500 line-clamp-2">Units: {sub.topics}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="bg-zinc-900 rounded-[2rem] p-10 sm:p-16 text-center">
          <h2 className="text-3xl sm:text-5xl font-bold text-white mb-6">Built by students, for students.</h2>
          <p className="text-lg text-zinc-400 max-w-2xl mx-auto mb-10">
            Have high-quality notes or recent question papers? Contribute to the archive and help thousands of peers prepare for their exams.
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
              className="w-full sm:w-auto inline-flex items-center justify-center px-8 py-4 bg-zinc-800 text-white text-base font-semibold rounded-xl hover:bg-zinc-700 transition-colors border border-zinc-700"
            >
              Create Free Account
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
