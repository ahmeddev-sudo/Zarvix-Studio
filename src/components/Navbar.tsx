import React, { useEffect, useState } from 'react';
import { Eye, Menu, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useSiteSettings, useStudio } from '../context/StudioContext';
import { MagneticButton } from './CustomCursor';
import { SafeImage } from './SafeImage';

export const Navbar: React.FC = () => {
  const { currentPath, navigate, activeViewers } = useStudio();
  const settings = useSiteSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { label: 'About', to: '/about' },
    { label: 'Packages', to: '/packages' },
    { label: 'Blogs', to: '/blogs' },
    { label: 'UI Kit', to: '/ui-kit' },
    { label: 'Gallery', to: '/gallery' },
    { label: 'Contact', to: '/contact' },
  ];

  const handleLinkClick = (to: string) => {
    setMobileOpen(false);
    navigate(to);
  };

  const isActive = (to: string) => {
    if (to === '/gallery') {
      return currentPath === '/gallery' || currentPath.startsWith('/projects');
    }
    if (to === '/ui-kit') {
      return currentPath === '/ui-kit' || currentPath === '/ui-kits';
    }
    return currentPath === to || currentPath.startsWith(`${to}/`);
  };

  const notice = settings?.announcementNotice?.trim();

  return (
    <header className="sticky top-0 z-50 w-full">
      {notice && (
        <div className="border-b border-[#008CFF]/25 bg-[#071426]/90 px-4 py-1.5 text-center text-xs text-[#BFEAFF] backdrop-blur-md">
          {notice}
        </div>
      )}
      <div
        className={`border-b transition-colors duration-200 ${
          scrolled
            ? 'border-white/10 bg-[#020305]/92 shadow-[0_8px_32px_rgba(0,0,0,0.65)] backdrop-blur-xl'
            : 'border-white/8 bg-[#020305]/72 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          {/* Zone 1: Brand wordmark + preserved square logo */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('/');
            }}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008CFF]"
          >
            <div className="h-9 w-9 shrink-0 overflow-hidden rounded-lg border border-[#008CFF]/35 bg-[#05080D]">
              <SafeImage
                src={settings?.logoUrl || '/assets/aistudio/logo_7e87c921.png'}
                alt={settings?.agencyName || 'ZARVIX STUDIO'}
                className="h-full w-full object-cover"
                loading="eager"
              />
            </div>
            <span className="font-display text-base font-semibold tracking-wider text-white whitespace-nowrap sm:text-lg">
              {settings?.agencyName || 'ZARVIX STUDIO'}
            </span>
          </a>

          {/* Zone 2: Single-line links for all dedicated pages */}
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary Navigation">
            {navItems.map((item) => {
              const active = isActive(item.to);
              return (
                <a
                  key={item.label}
                  href={item.to}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.to);
                  }}
                  className={`group relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#008CFF] ${
                    active ? 'text-[#BFEAFF]' : 'text-[#DCE5EF]/85 hover:text-white'
                  }`}
                >
                  {item.label}
                  <span
                    className={`absolute bottom-0 left-0 h-[1.5px] bg-[#008CFF] transition-all duration-200 ${
                      active ? 'w-full' : 'w-0 group-hover:w-full'
                    }`}
                  />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: Live viewer indicator (all screens) + 1 Primary CTA + Mobile Hamburger */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            {settings?.liveViewersEnabled !== false && (
              <div
                data-testid="live-viewers-badge"
                aria-live="polite"
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#008CFF]/35 bg-[#071426]/85 px-2.5 py-1.5 text-[11px] font-medium text-[#DCE5EF] sm:text-xs"
                title="Active visitors browsing right now"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
                <Eye className="h-3.5 w-3.5 text-[#009DFF]" aria-hidden="true" />
                <span className="tabular-nums font-semibold text-white">{activeViewers}</span>
                <span className="text-[#BFEAFF]">
                  <span className="sm:hidden">Live</span>
                  <span className="hidden sm:inline">
                    {activeViewers === 1 ? 'Live Viewer' : 'Live Viewers'}
                  </span>
                </span>
              </div>
            )}

            <MagneticButton
              type="button"
              onClick={() => handleLinkClick('/contact')}
              className="hidden min-h-[40px] items-center justify-center rounded-lg border border-[#008CFF]/50 bg-[#008CFF] px-4 py-2 text-sm font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_0_24px_rgba(0,140,255,0.35)] transition-all duration-150 hover:bg-[#009DFF] hover:shadow-[0_0_30px_rgba(0,157,255,0.55)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#BFEAFF] sm:inline-flex"
            >
              Start a Project
            </MagneticButton>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/15 bg-[#05080D]/80 text-white transition-colors hover:border-[#008CFF]/60 lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Panel */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Mobile Navigation"
            className="border-b border-white/10 bg-[#020305]/96 px-4 pb-6 pt-4 backdrop-blur-2xl lg:hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick('/');
                }}
                className={`flex min-h-[44px] items-center rounded-lg border px-3 text-sm font-medium transition-colors ${
                  currentPath === '/'
                    ? 'border-[#008CFF]/60 bg-[#071426] text-white'
                    : 'border-white/10 text-[#DCE5EF] hover:bg-[#071426] hover:text-white'
                }`}
              >
                Home
              </a>
              {navItems.map((item) => (
                <a
                  key={item.label}
                  href={item.to}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.to);
                  }}
                  className={`flex min-h-[44px] items-center rounded-lg border px-3 text-sm font-medium transition-colors ${
                    isActive(item.to)
                      ? 'border-[#008CFF]/60 bg-[#071426] text-white'
                      : 'border-white/10 text-[#DCE5EF] hover:bg-[#071426] hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              ))}
            </div>
            <button
              type="button"
              onClick={() => handleLinkClick('/contact')}
              className="mt-3 flex min-h-[46px] w-full items-center justify-center rounded-lg bg-[#008CFF] px-5 py-3 text-sm font-semibold text-white shadow-[0_0_24px_rgba(0,140,255,0.35)] hover:bg-[#009DFF]"
            >
              Start a Project
            </button>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
