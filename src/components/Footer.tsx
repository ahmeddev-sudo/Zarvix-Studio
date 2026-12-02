import React from 'react';
import { ArrowUp, ExternalLink, Instagram, Mail, MapPin, Phone } from 'lucide-react';
import { usePublicServices, useSiteSettings, useStudio } from '../context/StudioContext';
import { safeUrl } from '../utils/studioLogic';
import { SafeImage } from './SafeImage';

export const Footer: React.FC = () => {
  const { navigate } = useStudio();
  const settings = useSiteSettings();
  const services = usePublicServices();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const physicalAddress = settings?.physicalAddress?.trim();

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#020305]/96 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1 — About ZARVIX */}
          <div className="space-y-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigate('/');
              }}
              className="inline-flex items-center gap-3"
            >
              <div className="h-10 w-10 overflow-hidden rounded-lg border border-[#008CFF]/35">
                <SafeImage
                  src={settings?.footerLogoUrl || '/assets/aistudio/logo_7e87c921.png'}
                  alt={settings?.agencyName || 'ZARVIX STUDIO'}
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="font-display text-lg font-semibold tracking-wider text-white">
                {settings?.agencyName || 'ZARVIX STUDIO'}
              </span>
            </a>
            <p className="text-sm font-medium text-[#BFEAFF]">
              {settings?.tagline || 'Design. Market. Grow.'}
            </p>
            <p className="max-w-xs text-sm leading-relaxed text-[#DCE5EF]/75">
              {settings?.footerDescription ||
                'A creative digital agency crafting futuristic web experiences, high-converting Shopify stores, and enduring visual identities.'}
            </p>
          </div>

          {/* Column 2 — Pages */}
          <div>
            <h3 className="font-display text-sm font-semibold tracking-wide text-white">
              Quick Links
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm text-[#DCE5EF]/80 sm:grid-cols-1">
              {[
                { label: 'Home', to: '/' },
                { label: 'About', to: '/about' },
                { label: 'Packages', to: '/packages' },
                { label: 'UI Kit', to: '/ui-kit' },
                { label: 'Gallery', to: '/gallery' },
                { label: 'Blogs', to: '/blogs' },
                { label: 'Contact', to: '/contact' },
              ].map((link) => (
                <li key={link.label}>
                  <a
                    href={link.to}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(link.to);
                    }}
                    className="inline-block transition-colors duration-150 hover:text-[#009DFF]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="/admin"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate('/admin');
                  }}
                  className="inline-block text-[#DCE5EF]/55 transition-colors duration-150 hover:text-[#BFEAFF]"
                >
                  Admin Dashboard
                </a>
              </li>
            </ul>
          </div>

          {/* Column 3 — Services */}
          <div>
            <h3 className="font-display text-sm font-semibold tracking-wide text-white">
              Services
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#DCE5EF]/80">
              {services.slice(0, 6).map((svc) => (
                <li key={svc.id}>
                  <a
                    href={`/contact?service=${encodeURIComponent(svc.title)}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/contact?service=${encodeURIComponent(svc.title)}`);
                    }}
                    className="inline-block transition-colors duration-150 hover:text-[#009DFF]"
                  >
                    {svc.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4 — Contact & Working Hours */}
          <div className="space-y-6">
            <div>
              <h3 className="font-display text-sm font-semibold tracking-wide text-white">
                Contact Us
              </h3>
              <ul className="mt-4 space-y-3 text-sm text-[#DCE5EF]/85">
                <li>
                  <a
                    href={safeUrl(`tel:${(settings?.phone || '+923034676708').replace(/\s+/g, '')}`)}
                    className="inline-flex items-center gap-2.5 transition-colors hover:text-[#009DFF]"
                  >
                    <Phone className="h-4 w-4 shrink-0 text-[#008CFF]" aria-hidden="true" />
                    <span className="tabular-nums">{settings?.phone || '+92 303 4676708'}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={safeUrl(`mailto:${settings?.email || 'zarvixstudio1@gmail.com'}`)}
                    className="inline-flex items-center gap-2.5 break-all transition-colors hover:text-[#009DFF]"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#008CFF]" aria-hidden="true" />
                    <span>{settings?.email || 'zarvixstudio1@gmail.com'}</span>
                  </a>
                </li>
                <li>
                  <a
                    href={safeUrl(settings?.instagramUrl || 'https://www.instagram.com/_zavrix_studio')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2.5 transition-colors hover:text-[#009DFF]"
                  >
                    <Instagram className="h-4 w-4 shrink-0 text-[#008CFF]" aria-hidden="true" />
                    <span>Instagram (@_zavrix_studio)</span>
                  </a>
                </li>
                {settings?.portfolioUrl && (
                  <li>
                    <a
                      href={safeUrl(settings.portfolioUrl)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2.5 transition-colors hover:text-[#009DFF]"
                    >
                      <ExternalLink className="h-4 w-4 shrink-0 text-[#008CFF]" aria-hidden="true" />
                      <span>External Portfolio</span>
                    </a>
                  </li>
                )}
                {physicalAddress && (
                  <li className="inline-flex items-start gap-2.5 text-[#DCE5EF]/80">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#008CFF]" aria-hidden="true" />
                    <span>{physicalAddress}</span>
                  </li>
                )}
              </ul>
            </div>

            <div className="border-t border-white/10 pt-4">
              <h4 className="font-display text-xs font-semibold tracking-wide text-[#BFEAFF]">
                Working Hours
              </h4>
              <p className="mt-1.5 text-sm text-white">
                {settings?.workingDays || '7 Days a Week'}
              </p>
              <p className="text-sm text-[#DCE5EF]/80 tabular-nums">
                {settings?.openingTime || '10:00 AM'} – {settings?.closingTime || '2:00 AM'}
              </p>
              <p className="text-xs text-[#DCE5EF]/60">
                {settings?.timezoneLabel || 'Pakistan Standard Time (PKT)'}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
          <p className="text-xs text-[#DCE5EF]/65">
            {settings?.copyrightText || '© 2026 ZARVIX STUDIO. All rights reserved.'}
          </p>
          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-[#05080D] px-4 py-2 text-xs font-medium text-[#DCE5EF] transition-colors hover:border-[#008CFF]/60 hover:text-white"
          >
            <span>Back to Top</span>
            <ArrowUp className="h-3.5 w-3.5 text-[#008CFF]" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
};
