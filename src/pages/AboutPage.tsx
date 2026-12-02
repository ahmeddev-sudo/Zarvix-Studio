import React, { useEffect } from 'react';
import { ArrowRight, Clock, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import { useProcessSteps, useSiteSettings, useStudio } from '../context/StudioContext';
import { SafeImage } from '../components/SafeImage';

export const AboutPage: React.FC = () => {
  const { navigate } = useStudio();
  const settings = useSiteSettings();
  const processSteps = useProcessSteps();

  useEffect(() => {
    document.title = `About | ${settings?.agencyName || 'ZARVIX STUDIO'}`;
  }, [settings?.agencyName]);

  return (
    <main className="relative z-10">
      {/* Dark Header Band */}
      <section className="border-b border-white/10 bg-[#020305]/85 py-14 text-white backdrop-blur-sm sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-7">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#009DFF]">ABOUT US</p>
              <h1 className="text-balance font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
                {settings?.aboutHeading || 'More Than Just a Digital Agency.'}
              </h1>
              <p className="max-w-2xl text-sm leading-relaxed text-[#DCE5EF]/85 sm:text-base">
                {settings?.aboutDescription ||
                  'At ZARVIX STUDIO, we combine creativity, technology, and strategy to transform ideas into meaningful digital experiences. We help businesses build a strong digital presence through modern design, powerful development, and creative solutions.'}
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/packages')}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#008CFF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#009DFF]"
                >
                  <span>Explore Packages</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="inline-flex min-h-[42px] items-center rounded-lg border border-white/20 bg-[#05080D] px-5 py-2 text-sm font-semibold text-[#DCE5EF] hover:border-[#008CFF]"
                >
                  Start a Project
                </button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="overflow-hidden rounded-2xl border border-[#008CFF]/35 bg-[#05080D] shadow-[0_0_40px_rgba(0,140,255,0.18)]">
                <div className="aspect-[16/9] w-full">
                  <SafeImage
                    src={
                      settings?.aboutImageUrl ||
                      '/assets/aistudio/Zarvix_Studio_Futuristic_Banner_9ead3d0d.png'
                    }
                    alt="ZARVIX STUDIO Visual Identity"
                    className="h-full w-full object-cover"
                    loading="eager"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Light Band: Core Pillars (2 columns on mobile) */}
      <section className="bg-[#F4F8FC] py-14 text-[#0A1322] sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#008CFF]">STUDIO DNA</p>
            <h2 className="font-display text-2xl font-semibold text-[#0A1322] sm:text-4xl">
              {settings?.aboutWhyHeading || 'Why Brands Choose ZARVIX STUDIO'}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              {settings?.aboutWhyDescription ||
                'Every pixel, interaction, and line of production code is engineered with conversion clarity, clean aesthetics, and measurable performance in mind.'}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-6 md:grid-cols-3">
            {[
              {
                index: '01',
                title: settings?.aboutApproachTitle || 'Our Approach',
                text:
                  settings?.aboutApproachText ||
                  'Creative thinking, strategic planning, and attention to detail.',
              },
              {
                index: '02',
                title: settings?.aboutMissionTitle || 'Our Mission',
                text:
                  settings?.aboutMissionText ||
                  'Helping businesses grow through meaningful digital experiences.',
              },
              {
                index: '03',
                title: settings?.aboutFocusTitle || 'Our Focus',
                text:
                  settings?.aboutFocusText ||
                  'Modern design, performance, usability, and innovation.',
              },
            ].map((pillar, idx) => (
              <motion.div
                key={pillar.index}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className={`rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-6 ${
                  idx === 2 ? 'col-span-2 md:col-span-1' : ''
                }`}
              >
                <span className="font-mono text-xs font-semibold text-[#008CFF] tabular-nums">
                  {pillar.index}
                </span>
                <h3 className="mt-2 font-display text-sm font-semibold text-[#0A1322] sm:text-xl">
                  {pillar.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600 sm:text-sm">
                  {pillar.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Dark Band: 4-Step Process & Availability */}
      <section className="border-t border-white/10 bg-[#05080D]/90 py-14 text-white backdrop-blur-sm sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#009DFF]">WORKFLOW</p>
            <h2 className="font-display text-2xl font-semibold text-white sm:text-4xl">
              {settings?.processHeading || 'How We Work'}
            </h2>
            <p className="text-sm text-[#DCE5EF]/80 sm:text-base">
              {settings?.processSubtitle ||
                'A disciplined four-phase studio workflow from discovery to launch.'}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-5 lg:grid-cols-4">
            {processSteps.map((step) => (
              <div
                key={step.id}
                className="rounded-xl border border-white/10 bg-[#020305] p-3 sm:p-6"
              >
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#008CFF]/50 bg-[#071426] font-mono text-xs font-semibold text-[#BFEAFF] tabular-nums">
                  {step.stepNumber}
                </div>
                <h3 className="mt-3 font-display text-xs font-semibold text-white sm:text-lg">
                  {step.title}
                </h3>
                <p className="mt-1.5 text-[11px] leading-relaxed text-[#DCE5EF]/75 sm:text-sm">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-4 rounded-2xl border border-[#008CFF]/35 bg-[#071426]/65 p-5 sm:grid-cols-2 sm:items-center sm:p-7">
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#BFEAFF]">
                <Clock className="h-4 w-4 text-[#009DFF]" />
                <span>STUDIO AVAILABILITY</span>
              </div>
              <p className="font-display text-lg font-semibold text-white sm:text-xl">
                {settings?.workingDays || '7 Days a Week'} · {settings?.openingTime || '10:00 AM'} –{' '}
                {settings?.closingTime || '2:00 AM'}
              </p>
              <p className="text-xs text-[#DCE5EF]/75">
                {settings?.timezoneLabel || 'Pakistan Standard Time (PKT)'}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 sm:justify-end">
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-300">
                <ShieldCheck className="h-4 w-4" />
                Direct Founder Collaboration
              </span>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#008CFF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#009DFF]"
              >
                <span>Book a Discovery Call</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
