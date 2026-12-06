'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/hooks/useAuth';
import { useAuthModal } from '@/context/AuthModalContext';
import { usePathname } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Bookmark, ChevronRight, X, LogOut, User } from 'lucide-react';
import { useBookmarks } from '@/context/BookmarkContext';

export default function Navbar() {
  const { user, signOut, loading } = useAuth();
  const { openAuthModal } = useAuthModal();
  const { bookmarks } = useBookmarks();
  const pathname = usePathname();
  const isHomePage = pathname === '/';
  const [isAdmin, setIsAdmin] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const menuRef = useRef<HTMLDialogElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const checkAdminStatus = async () => {
      if (user) {
        try {
          const userDoc = await getDoc(doc(db, 'users', user.uid));
          if (userDoc.exists()) {
            setIsAdmin(userDoc.data().role === 'admin');
          }
        } catch (error) {
          console.error('Error checking admin status:', error);
        }
      }
    };

    checkAdminStatus();
  }, [user]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isMobileMenuOpen) return;
    const menu = menuRef.current;
    const desktop = window.matchMedia('(min-width: 768px)');
    const closeOnDesktop = () => { if (desktop.matches) setIsMobileMenuOpen(false); };
    menu?.showModal();
    document.body.style.overflow = 'hidden';
    desktop.addEventListener('change', closeOnDesktop);
    return () => {
      menu?.close();
      document.body.style.overflow = '';
      desktop.removeEventListener('change', closeOnDesktop);
    };
  }, [isMobileMenuOpen]);

  const isActive = (path: string) => pathname === path;

  const navLinks = [
    { name: 'Home', path: '/' },
    { name: 'Notes', path: '/notes' },
    { name: 'Past papers', path: '/pyqs' },
    { name: 'Micros', path: '/micros' },
    ...(user ? [{ name: 'Upload', path: '/upload' }] : []),
  ];

  const getInitials = (name: string | null | undefined) => {
    if (!name) return 'U';
    return name.charAt(0).toUpperCase();
  };

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b border-zinc-200/80 bg-canvas/90 backdrop-blur-md transition-colors">
        <div className={`max-w-7xl mx-auto ${isHomePage ? 'px-5 sm:px-8' : 'px-4 sm:px-6 lg:px-8'}`}>
          <div className="flex justify-between items-center h-16">
            
            <div className="flex items-center">
              <Link href="/" className="flex items-center gap-2.5 group">
                <Image src="/icon.png" alt="" width={32} height={32} />
                <span className="flex flex-col leading-none">
                  <span className="text-[1.125rem] font-bold tracking-[-0.045em] text-zinc-950">
                    Last<span className="text-[#354bc0]">Bench</span>
                  </span>
                  <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-zinc-500">
                    Engineering archive
                  </span>
                </span>
              </Link>
            </div>

            {/* Gooey / Spring Animated Desktop Nav (Rare UI Style) */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => {
                const active = isActive(link.path);
                return (
                  <Link
                    key={link.name}
                    href={link.path}
                    aria-current={active ? 'page' : undefined}
                    className={`relative px-3 py-2 rounded-md text-sm font-medium transition-colors duration-200 ${
                      active ? 'bg-indigo-50 text-[#202d62] font-semibold' : 'text-zinc-500 hover:text-zinc-900'
                    }`}
                  >
                    <span className="relative z-10 flex items-center gap-1.5">
                      {link.name}
                    </span>
                  </Link>
                );
              })}
            </nav>

            {/* Desktop Action Area */}
            <div className="hidden md:flex items-center space-x-3">
              {user ? (
                <div className="relative" ref={dropdownRef}>
                  <button
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="flex items-center gap-2 p-1.5 pr-2.5 rounded-full border border-zinc-200/80 hover:bg-zinc-50 transition-colors focus:outline-none"
                  >
                    <div className="w-6 h-6 rounded-full bg-zinc-900 text-white font-mono text-xs flex items-center justify-center font-medium">
                      {getInitials(user.displayName || user.email)}
                    </div>
                    <span className="text-xs font-medium text-zinc-700 max-w-[100px] truncate">
                      {user.displayName || user.email?.split('@')[0]}
                    </span>
                    <svg 
                      className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} 
                      fill="none" 
                      viewBox="0 0 24 24" 
                      stroke="currentColor" 
                      strokeWidth={2}
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {isDropdownOpen && (
                    <div
                      className="absolute right-0 mt-2 w-48 rounded-xl bg-white shadow-xl border border-zinc-200 p-1 overflow-hidden z-50 animate-zoom-in"
                    >
                      <div className="px-3 py-2 border-b border-zinc-100">
                        <p className="text-[11px] font-mono uppercase text-zinc-400">Account</p>
                        <p className="text-xs font-medium text-zinc-800 truncate">{user.email}</p>
                      </div>
                      <div className="py-1">
                        <Link
                          href="/?tab=saved"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center justify-between px-3 py-1.5 text-xs text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            <Bookmark className="w-3.5 h-3.5 text-zinc-400" />
                            <span>Saved Materials</span>
                          </span>
                          {bookmarks.length > 0 && (
                            <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-zinc-100 text-zinc-600 font-medium">
                              {bookmarks.length}
                            </span>
                          )}
                        </Link>
                        <Link
                          href="/profile"
                          onClick={() => setIsDropdownOpen(false)}
                          className="flex items-center px-3 py-1.5 text-xs text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors"
                        >
                          Profile Settings
                        </Link>
                        {isAdmin && (
                          <Link
                            href="/admin"
                            onClick={() => setIsDropdownOpen(false)}
                            className="flex items-center px-3 py-1.5 text-xs text-zinc-700 hover:bg-zinc-100 rounded-lg transition-colors"
                          >
                            Admin Dashboard
                          </Link>
                        )}
                        <div className="border-t border-zinc-100 my-1"></div>
                        <button
                          onClick={() => {
                            setIsDropdownOpen(false);
                            signOut();
                          }}
                          className="w-full text-left flex items-center px-3 py-1.5 text-xs text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                        >
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : mounted && loading && typeof document !== 'undefined' && document.cookie.includes('lb_auth=1') ? (
                <div className="flex items-center gap-2 p-1.5">
                  <div className="w-8 h-8 rounded-full bg-zinc-200 animate-pulse" />
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openAuthModal('signin')}
                    className="text-xs font-medium text-zinc-600 hover:text-zinc-950 px-3 py-2 transition-colors cursor-pointer"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => openAuthModal('signup')}
                    className="archive-primary inline-flex min-h-10 items-center justify-center rounded-lg px-4 text-xs font-semibold shadow-sm cursor-pointer"
                  >
                    Create Account
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Hamburger Button */}
            <div className="flex md:hidden items-center">
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                aria-expanded={isMobileMenuOpen}
                aria-haspopup="dialog"
                className="grid size-11 place-items-center rounded-xl bg-indigo-50 text-[#273da8] hover:bg-indigo-100"
                aria-label="Open menu"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {isMobileMenuOpen && (
        <dialog ref={menuRef} aria-labelledby="mobile-menu-title"
          onCancel={() => setIsMobileMenuOpen(false)}
          onClick={event => {
            if (event.target === event.currentTarget) setIsMobileMenuOpen(false);
          }}
          className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-sm overflow-y-auto rounded-2xl bg-white p-0 shadow-2xl backdrop:bg-[#131a40]/55 backdrop:backdrop-blur-sm"
        >
          <div>
            <div className="founders-band flex items-center justify-between px-5 py-3 text-white">
              <h2 id="mobile-menu-title" className="text-xl font-semibold tracking-tight">Menu</h2>
              <button type="button" aria-label="Close navigation" onClick={() => setIsMobileMenuOpen(false)}
                className="grid size-11 place-items-center rounded-xl bg-white/10 hover:bg-white/20 focus-visible:outline-white">
                <X className="size-5" />
              </button>
            </div>
            <div className="p-4">
              <nav aria-label="Mobile navigation" className="grid gap-1">
                {navLinks.map(item => (
                  <Link key={item.path} href={item.path}
                    aria-current={isActive(item.path) ? 'page' : undefined}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex min-h-11 items-center justify-between rounded-lg px-3 text-base font-medium text-[#202d62] hover:bg-indigo-50 aria-[current=page]:bg-indigo-50 aria-[current=page]:font-semibold aria-[current=page]:text-[#273da8]">
                    {item.name}
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </Link>
                ))}
              </nav>
              {/* Bottom Auth / User Section */}
              {user ? (
                <div className="mt-5 pt-4 border-t border-zinc-200/80 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2.5 truncate mr-2">
                      <div className="w-7 h-7 rounded-full bg-[#273da8] text-white font-mono text-xs flex items-center justify-center font-medium shrink-0">
                        {getInitials(user.displayName || user.email)}
                      </div>
                      <div className="truncate">
                        <p className="text-xs font-semibold text-zinc-900 truncate">
                          {user.displayName || user.email?.split('@')[0]}
                        </p>
                        <p className="text-[10px] text-zinc-400 font-mono truncate">{user.email}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        setIsMobileMenuOpen(false);
                        signOut();
                      }}
                      className="text-xs font-medium text-rose-600 hover:text-rose-700 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <Link
                      href="/?tab=saved"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#273da8] text-xs font-medium transition-colors"
                    >
                      <Bookmark className="w-3.5 h-3.5 text-zinc-500" />
                      <span>Saved ({bookmarks.length})</span>
                    </Link>
                    <Link
                      href="/profile"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-[#273da8] text-xs font-medium transition-colors"
                    >
                      <User className="w-3.5 h-3.5 text-zinc-500" />
                      <span>Profile</span>
                    </Link>
                  </div>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block text-center py-2 px-3 rounded-xl border border-zinc-200 text-zinc-700 text-xs font-medium hover:bg-zinc-50 transition-colors"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                </div>
              ) : (
                <div className="mt-5 pt-4 border-t border-zinc-200/80 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      openAuthModal('signin');
                    }}
                    className="flex-1 py-3 text-center text-xs font-medium text-zinc-900 border border-zinc-200 rounded-xl hover:bg-zinc-50 transition-colors cursor-pointer"
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsMobileMenuOpen(false);
                      openAuthModal('signup');
                    }}
                    className="flex-1 py-3 text-center text-xs font-medium archive-primary rounded-xl transition-colors shadow-sm cursor-pointer"
                  >
                    Create Account
                  </button>
                </div>
              )}
            </div>
          </div>
        </dialog>
        )}
    </>
  );
}