import React, { useEffect } from 'react';
import { ContactSection } from '../components/ContactSection';
import { useSiteSettings } from '../context/StudioContext';

export const ContactPage: React.FC = () => {
  const settings = useSiteSettings();

  useEffect(() => {
    document.title = `Contact | ${settings?.agencyName || 'ZARVIX STUDIO'}`;
  }, [settings?.agencyName]);

  return (
    <main className="relative z-10">
      {/* Dark Header Band */}
      <section className="border-b border-white/10 bg-[#020305]/85 py-12 text-white backdrop-blur-sm sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-2.5">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#009DFF]">CONTACT STUDIO</p>
            <h1 className="text-balance font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              Start Your Next Digital Project
            </h1>
            <p className="text-sm leading-relaxed text-[#DCE5EF]/80 sm:text-base">
              Submit your inquiry below to trigger an instant studio notification and WhatsApp dispatch.
            </p>
          </div>
        </div>
      </section>

      <ContactSection variant="light" />
    </main>
  );
};
