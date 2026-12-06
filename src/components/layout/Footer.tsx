import React from 'react';
import Link from 'next/link';

const Footer = () => {
  return (
    <footer className="border-t border-zinc-200 bg-canvas py-12 text-zinc-600">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-10">
          
          {/* Column 1: Brand & Architecture */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center">
              <span className="text-base font-semibold tracking-tight text-zinc-950">
                Last<span className="text-[#354bc0]">Bench</span>
              </span>
            </div>
            <p className="text-xs text-zinc-500 max-w-sm leading-relaxed">
              Free lecture notes, university exam papers and revision tools for engineering students.
            </p>

          </div>

          {/* Column 2: Navigation */}
          <div className="space-y-3">
            <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-900 font-semibold">
              Resources
            </h4>
            <nav className="flex flex-col space-y-2 text-xs">
              <Link href="/materials" className="hover:underline">Document archive</Link>
              <Link href="/notes" className="text-zinc-500 hover:text-zinc-950 transition-colors">
                Study Notes
              </Link>
              <Link href="/pyqs" className="text-zinc-500 hover:text-zinc-950 transition-colors">
                Previous Year Papers
              </Link>
              <Link href="/upload" className="text-zinc-500 hover:text-zinc-950 transition-colors">
                Share Material
              </Link>
            </nav>
          </div>

          {/* Column 3: Legal */}
          <div className="space-y-3">
            <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-900 font-semibold">
              About & Legal
            </h4>
            <nav className="flex flex-col space-y-2 text-xs">
              <Link href="/about" className="text-zinc-500 hover:text-zinc-950 transition-colors">
                About Us
              </Link>
              <Link href="/privacy" className="text-zinc-500 hover:text-zinc-950 transition-colors">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-zinc-500 hover:text-zinc-950 transition-colors">
                Terms of Service
              </Link>
              <Link href="/takedown" className="text-zinc-500 hover:text-zinc-950 transition-colors">
                DMCA & Takedown
              </Link>
              <Link href="/contact" className="text-zinc-500 hover:text-zinc-950 transition-colors">
                Contact Us
              </Link>
            </nav>
          </div>

          {/* Column 4: Contact & Attribution */}
          <div className="space-y-3">
            <h4 className="font-mono text-[11px] uppercase tracking-wider text-zinc-900 font-semibold">
              Connect
            </h4>
            <div className="space-y-2 text-xs">
              <a 
                href="mailto:contact.lastbench@gmail.com"
                className="max-w-full [overflow-wrap:anywhere] text-zinc-600 hover:text-zinc-950 transition-colors inline-block"
              >
                contact.lastbench@gmail.com
              </a>
              <p className="text-[11px] text-zinc-400 pt-1">
                UI components inspired by{' '}
                <a 
                  href="https://www.rareui.com" 
                  target="_blank" 
                  rel="noopener noreferrer" 
                  className="text-zinc-700 underline underline-offset-2 hover:text-zinc-950 transition-colors font-medium"
                >
                  Rare UI
                </a>
              </p>
            </div>
          </div>

        </div>

        {/* Fair Use / Educational Disclaimer Notice */}
        <div className="py-4 my-6 border-y border-zinc-100 text-[11px] text-zinc-400 leading-relaxed">
          <strong className="text-zinc-600 font-medium">Educational Disclaimer:</strong> LastBench is a student peer-exchange platform. All lecture summaries, university question papers, and study aids are contributed by students for non-commercial educational study, reference, and exam preparation.
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row justify-between items-center gap-2">
          <p className="font-mono text-[11px] text-zinc-400">
            &copy; {new Date().getFullYear()} LastBench
          </p>

        </div>
      </div>
    </footer>
  );
};

export default Footer;