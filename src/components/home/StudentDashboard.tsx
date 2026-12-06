'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Form from 'next/form';
import { User } from 'firebase/auth';
import { collection, query, orderBy, limit, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { FeaturedDocument, StudyResources } from './ArchiveHome';
import { DocumentViewer } from '@/components/ui/DocumentViewer';
import { BookmarkButton } from '@/components/ui/BookmarkButton';
import { useBookmarks } from '@/context/BookmarkContext';
import { trackDocumentDownload } from '@/lib/analytics';
import { 
  Search, 
  Plus, 
  Eye, 
  Download, 
  Flame,
  ArrowUpRight,
  School,
  Bookmark,
  Scissors
} from 'lucide-react';

interface Material {
  id: string;
  title: string;
  name?: string;
  description?: string;
  category: string;
  subject: string;
  semester?: string;
  university?: string;
  branch?: string;
  year?: string;
  examYear?: string;
  downloadUrl?: string;
  fileUrl: string;
  uploadedBy?: string;
  uploadedAt?: string;
}

interface StudentDashboardProps {
  user: User;
}

export function StudentDashboard({ user }: StudentDashboardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [recentMaterials, setRecentMaterials] = useState<Material[]>([]);
  const [feedCategory, setFeedCategory] = useState<'all' | 'note' | 'pyq' | 'saved'>('all');

  useEffect(() => {
    const tab = searchParams.get('tab');
    if (tab === 'saved') {
      setFeedCategory('saved');
    }
  }, [searchParams]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [trendingTopics, setTrendingTopics] = useState<{ label: string; query: string }[]>([]);
  const [userProfile, setUserProfile] = useState<{
    university?: string;
    branch?: string;
    semester?: string;
    isFoundingMember?: boolean;
  } | null>(null);

  const [savedMaterials, setSavedMaterials] = useState<Material[]>([]);
  const [loadingSaved, setLoadingSaved] = useState(false);

  const [previewDoc, setPreviewDoc] = useState<{
    id?: string;
    title: string;
    fileUrl: string;
    metadata?: {
      subject?: string;
      semester?: string;
      university?: string;
      year?: string;
    };
  } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch recent materials
        const q = query(
          collection(db, 'materials'),
          orderBy('uploadedAt', 'desc'),
          limit(40)
        );
        const snapshot = await getDocs(q);
        const items = snapshot.docs.map(doc => {
          const safeData = { ...doc.data() };
          delete safeData.uploadedBy;
          return {
            id: doc.id,
            ...safeData
          };
        }) as Material[];
        setRecentMaterials(items.slice(0, 9));

        // Dynamically compute trending topics based on real uploaded materials in Firestore
        const subjectCounts = new Map<string, number>();
        items.forEach(item => {
          const sub = (item.subject || '').trim();
          if (sub) {
            subjectCounts.set(sub, (subjectCounts.get(sub) || 0) + 1);
          }
        });
        const dynamicTrending = Array.from(subjectCounts.entries())
          .sort((a, b) => b[1] - a[1])
          .slice(0, 6)
          .map(([subj]) => ({ label: subj, query: subj }));
        setTrendingTopics(dynamicTrending);

        // Fetch user academic profile
        if (user.uid) {
          const userSnap = await getDoc(doc(db, 'users', user.uid));
          if (userSnap.exists()) {
            const data = userSnap.data();
            setUserProfile({
              university: data.university,
              branch: data.branch,
              semester: data.semester,
              isFoundingMember: Boolean(data.isFoundingMember),
            });
          }
        }
      } catch (err) {
        console.error('Failed to load dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user.uid]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(`/notes?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  const displayName = user.displayName || user.email?.split('@')[0] || 'Student';

  const { bookmarks, isBookmarked } = useBookmarks();

  useEffect(() => {
    if (feedCategory !== 'saved') return;
    if (bookmarks.length === 0) {
      setSavedMaterials([]);
      setLoadingSaved(false);
      return;
    }

    let isMounted = true;
    const fetchSaved = async () => {
      setLoadingSaved(true);
      try {
        const docs = await Promise.all(
          bookmarks.map(async (id) => {
            try {
              const snap = await getDoc(doc(db, 'materials', id));
              if (!snap.exists()) return null;
              const safeData = { ...snap.data() };
              delete safeData.uploadedBy;
              return { id: snap.id, ...safeData } as Material;
            } catch {
              return null;
            }
          })
        );
        if (isMounted) {
          setSavedMaterials(docs.filter(Boolean) as Material[]);
        }
      } catch (err) {
        console.error('Failed to load saved materials:', err);
      } finally {
        if (isMounted) setLoadingSaved(false);
      }
    };

    fetchSaved();
    return () => {
      isMounted = false;
    };
  }, [feedCategory, bookmarks]);

  const filteredMaterials = feedCategory === 'saved'
    ? savedMaterials.filter(item => isBookmarked(item.id))
    : recentMaterials.filter(item => {
        if (feedCategory === 'all') return true;
        return item.category === feedCategory;
      });

  return (
    <div className="library-home min-h-screen bg-canvas text-zinc-950">
      <section className="founders-band text-white">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-4 px-5 py-5 sm:px-8 lg:flex-row lg:items-center">
          <div>
            <h1 className="break-words text-3xl font-medium tracking-tight sm:text-4xl">
              Welcome back, <span className="archive-serif">{displayName}</span>.
            </h1>
            {userProfile?.isFoundingMember && <p className="mt-1 text-sm text-amber-200">Founders Club member</p>}
          </div>
          {/* Action Controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/micros"
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-white/30 bg-white/10 text-white text-xs font-medium hover:bg-white/20 transition-colors shadow-xs"
            >
              <Scissors className="w-3.5 h-3.5 text-amber-200" />
              <span>Micro Xerox (4-up)</span>
            </Link>
            <Link
              href="/upload"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ffca55] text-[#231f35] text-xs font-semibold hover:bg-white transition-colors shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Share Material</span>
            </Link>
            <Link
              href="/profile"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-zinc-200 bg-white text-zinc-700 text-xs font-medium hover:bg-zinc-50 transition-colors shadow-sm"
            >
              <span>My Profile</span>
            </Link>
          </div>
        </div>
      </section>
      <div className="mx-auto max-w-7xl space-y-6 px-5 py-6 sm:space-y-8 sm:px-8 sm:py-8">
        <section className="grid items-center gap-6 lg:grid-cols-[1.18fr_1fr] lg:gap-12">
          <div className="min-w-0 space-y-4">
            <h2 className="text-3xl font-medium tracking-[-.05em] text-[#202d62] sm:text-5xl">Search the archive</h2>
            <Form
              action="/notes"
              className="archive-search"
              {...({
                toolname: "search_materials",
                tooldescription: "Search across all engineering subjects, semester notes, and past exam papers"
              } as Record<string, string>)}
              data-mcp-tool="search_materials"
              data-mcp-description="Search across all engineering subjects, semester notes, and past exam papers"
            >
              <Search aria-hidden="true" className="size-5 shrink-0 text-zinc-500" />
              <input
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
                <button
                  type="submit"
                  className="archive-primary min-h-11 rounded-lg px-3 sm:px-5 text-sm font-semibold"
                >
                  Search
                </button>
              </div>
            </Form>

            {/* Dynamic Trending Subject Chips */}
            {trendingTopics.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="inline-flex items-center gap-1 text-[11px] text-zinc-600 font-medium">
                  <Flame className="w-3.5 h-3.5 text-amber-500" />
                  <span>Trending:</span>
                </span>
                {trendingTopics.map((topic) => (
                  <Link
                    key={topic.label}
                    href={`/notes?q=${encodeURIComponent(topic.query)}`}
                    className="px-2.5 py-1 rounded-lg border border-zinc-200/80 bg-white hover:bg-zinc-100 text-zinc-700 text-[11px] font-medium transition-colors"
                  >
                    {topic.label}
                  </Link>
                ))}
              </div>
            )}

            {/* Quick Semester Navigation Pills (with direct semester filter routing) */}
            <div className="flex items-center gap-2 pt-1 overflow-x-auto pb-1 scrollbar-none">
              <span className="font-mono text-[10px] uppercase text-zinc-400 mr-1 flex-shrink-0">
                Quick Jump:
              </span>
              {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                <Link
                  key={sem}
                  href={`/notes?semester=${sem}`}
                  className="px-2.5 py-1 rounded-lg border border-zinc-200/80 bg-white hover:border-zinc-400 hover:text-zinc-950 text-zinc-600 text-xs font-mono transition-colors flex-shrink-0"
                >
                  Sem {sem}
                </Link>
              ))}
            </div>
          </div>
          <FeaturedDocument />
        </section>
        <StudyResources />
        {/* Personalized Academic Banner and Past Papers */}
        <div className="grid gap-4 lg:grid-cols-2">
          {userProfile && (userProfile.university || userProfile.branch) ? (
            <div className="p-4 rounded-2xl bg-white border border-zinc-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-zinc-100 flex items-center justify-center text-zinc-800 shrink-0">
                  <School className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-semibold text-zinc-950">
                    {userProfile.university || 'Maharashtra Engineering'}
                  </div>
                  <div className="text-[11px] text-zinc-500 mt-0.5">
                    {userProfile.branch || 'Engineering Stream'}
                    {userProfile.semester ? ` • Semester ${userProfile.semester}` : ''}
                  </div>
                </div>
              </div>

              {userProfile.branch && (
                <Link
                  href={`/notes?branch=${encodeURIComponent(userProfile.branch)}${userProfile.semester ? `&semester=${userProfile.semester}` : ''}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl archive-primary text-xs font-medium transition-colors"
                >
                  <span>My Branch Vault</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          ) : !loading ? (
            <div className="p-4 rounded-2xl bg-white border border-zinc-200/90 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="text-xs font-semibold text-zinc-950 tracking-tight">
                  Complete your academic profile
                </div>
                <div className="text-[11px] text-zinc-500 mt-0.5 max-w-lg leading-relaxed">
                  Add your University and Branch to instantly filter PYQs and notes tailored perfectly to your curriculum.
                </div>
              </div>
              <Link
                href="/profile"
                className="shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl archive-primary text-xs font-medium transition-colors shadow-sm"
              >
                <span>Update Profile</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          ) : null}

          <div className="rounded-2xl bg-[#202d62] p-6 text-white shadow-xl">
            <h2 className="text-xl font-semibold tracking-tight mb-2">
              University Past Papers
            </h2>
            <p className="text-xs text-zinc-400 leading-relaxed mb-6">
              In-sem midterms, winter/summer end-sem question banks, and answer keys across SPPU, Mumbai University, DBATU, and autonomous colleges.
            </p>

            <div className="space-y-2">
              <Link
                href="/pyqs?uni=sppu"
                className="flex items-center justify-between rounded-xl border border-white/15 bg-white/5 p-2.5 text-xs text-indigo-100 transition-colors hover:bg-white/10 hover:text-white"
              >
                <span>SPPU Pune Exam Papers</span>
                <ArrowUpRight className="w-3 h-3 text-zinc-500" />
              </Link>
              <Link
                href="/pyqs?uni=mu"
                className="flex items-center justify-between rounded-xl border border-white/15 bg-white/5 p-2.5 text-xs text-indigo-100 transition-colors hover:bg-white/10 hover:text-white"
              >
                <span>Mumbai University Papers</span>
                <ArrowUpRight className="w-3 h-3 text-zinc-500" />
              </Link>
            </div>
          </div>
        </div>
        <nav aria-label="Subject and university shortcuts" className="flex flex-wrap gap-x-5 gap-y-3 text-sm text-[#354bc0]">
          <Link href="/notes?search=Mathematics" className="hover:underline">Engineering Maths</Link>
          <Link href="/notes?search=Data%20Structures" className="hover:underline">Core Computing</Link>
          <Link href="/pyqs?university=SPPU" className="hover:underline">SPPU Pune Exam Papers</Link>
          <Link href="/pyqs?university=Mumbai" className="hover:underline">Mumbai University Papers</Link>
        </nav>

        {/* ========================================================================= */}
        {/* Recent Community Uploads Feed with Category Filter Tabs                   */}
        {/* ========================================================================= */}
        <section className="pt-6 border-t border-zinc-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <h2 className="text-xl font-semibold tracking-tight text-zinc-900">
              Latest Shared Materials
            </h2>
            <div role="group" aria-label="Filter materials" className="flex flex-wrap gap-2">
              {([['all', 'All'], ['note', 'Notes'], ['pyq', 'PYQs'], ['saved', 'Saved']] as const).map(([value, label]) => (
                <button key={value} type="button" aria-pressed={feedCategory === value}
                  onClick={() => setFeedCategory(value)}
                  className="inline-flex min-h-11 flex-1 items-center justify-center gap-1 border-b-2 border-transparent px-2 text-sm text-zinc-600 hover:text-zinc-900 aria-pressed:border-[#354bc0] aria-pressed:font-medium aria-pressed:text-[#273da8] sm:px-3">
                  {label}
                  {value === 'saved' && bookmarks.length > 0 && <span className="text-xs">({bookmarks.length})</span>}
                </button>
              ))}
            </div>
          </div>

          {(loading || (feedCategory === 'saved' && loadingSaved)) ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[1, 2, 3].map((n) => (
                <div key={n} className="h-44 bg-white border border-zinc-200 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : filteredMaterials.length === 0 ? (
            <div className="bg-white border border-dashed border-zinc-200 rounded-2xl p-10 text-center">
              {feedCategory === 'saved' ? (
                <>
                  <Bookmark className="w-8 h-8 mx-auto text-zinc-300 mb-3" />
                  <p className="text-xs text-zinc-500 mb-1">No bookmarked materials yet.</p>
                  <p className="text-[11px] text-zinc-400">Click the bookmark icon on any study material to save it here for quick access.</p>
                </>
              ) : (
                <>
                  <p className="text-xs text-zinc-500 mb-3">No study materials found in this category yet.</p>
                  <Link
                    href="/upload"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 archive-primary rounded-lg text-xs font-medium"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Upload First Material</span>
                  </Link>
                </>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMaterials.map((item) => (
                <div
                  key={item.id}
                  className="min-w-0 rounded-xl border border-zinc-200 bg-white px-4 pt-4 pb-1 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <span className="text-xs text-zinc-500">
                        {item.category === 'pyq' ? 'Past paper' : 'Lecture note'}
                      </span>
                      {item.semester && (
                        <span className="text-xs text-zinc-500">
                          SEM {item.semester}
                        </span>
                      )}
                    </div>

                    <h3 title={item.name || item.title} className="truncate text-base font-semibold tracking-tight text-zinc-900">
                      {item.name || item.title}
                    </h3>

                    <p className="mt-1 truncate text-xs text-zinc-600">
                      {[item.examYear, item.university || item.subject].filter(Boolean).join(' · ')}
                    </p>
                  </div>

                  <div className="mt-2 flex items-center gap-3 [&>:last-child]:ml-auto">
                    <button
                      onClick={() => {
                        const targetUrl = item.fileUrl || item.downloadUrl;
                        if (targetUrl) {
                          setPreviewDoc({
                            id: item.id,
                            title: item.name || item.title,
                            fileUrl: targetUrl,
                            metadata: {
                              subject: item.subject,
                              semester: item.semester,
                              university: item.university,
                            },
                          });
                        }
                      }}
                      className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-[#273da8] hover:underline"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Preview</span>
                    </button>
                    <a
                      href={item.fileUrl || item.downloadUrl}
                      download
                      rel="noopener noreferrer"
                      onClick={() => {
                        trackDocumentDownload({
                          id: item.id,
                          title: item.name || item.title,
                          subject: item.subject,
                          semester: item.semester,
                          university: item.university,
                          category: item.category,
                          examYear: item.examYear,
                        });
                      }}
                      className="inline-flex min-h-11 items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-[#273da8] hover:underline"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download</span>
                    </a>
                    <BookmarkButton materialId={item.id} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* ========================================================================= */}
        {/* Document Viewer Modal                                                     */}
        {/* ========================================================================= */}
        <DocumentViewer
          isOpen={Boolean(previewDoc)}
          onClose={() => setPreviewDoc(null)}
          title={previewDoc?.title || ''}
          fileUrl={previewDoc?.fileUrl || ''}
          materialId={previewDoc?.id}
          metadata={previewDoc?.metadata}
        />

      </div>
    </div>
  );
}
