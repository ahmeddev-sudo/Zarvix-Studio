import React, { useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, Clock, Layers } from 'lucide-react';
import { motion } from 'motion/react';
import {
  useProcessSteps,
  usePublicBlogs,
  usePublicPackages,
  usePublicProjects,
  usePublicServices,
  usePublicUiKits,
  useSiteSettings,
  useStudio,
} from '../context/StudioContext';
import { ContactSection } from '../components/ContactSection';
import { SafeImage } from '../components/SafeImage';
import { ServiceIcon } from '../components/ServiceIcon';

export const HomePage: React.FC = () => {
  const { navigate, loading, error } = useStudio();
  const settings = useSiteSettings();
  const services = usePublicServices();
  const packages = usePublicPackages();
  const uiKits = usePublicUiKits();
  const projects = usePublicProjects();
  const blogs = usePublicBlogs();
  const processSteps = useProcessSteps();

  const [selectedServiceForInquiry] = useState<string | undefined>();

  const featuredProjects = projects.filter((p) => p.featured).slice(0, 4);
  const displayProjects = featuredProjects.length > 0 ? featuredProjects : projects.slice(0, 4);
  const displayBlogs = blogs.slice(0, 4);
  const displayUiKits = uiKits.slice(0, 4);
  const displayPackages = packages.slice(0, 4);

  if (loading && !settings) {
    return (
      <main className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="aspect-[16/9] w-full animate-pulse rounded-2xl bg-white/10" />
      </main>
    );
  }

  if (error && !settings) {
    return (
      <main className="relative z-10 mx-auto max-w-3xl px-4 py-28 text-center">
        <h1 className="font-display text-2xl font-semibold text-white">Unable to Load Studio</h1>
        <p className="mt-3 text-sm text-[#DCE5EF]/75">{error}</p>
      </main>
    );
  }

  return (
    <main className="relative z-10">
      {/* 1. HERO SECTION — Single Pixel-Person Futuristic Poster Only (No Text, No Buttons) */}
      <section
        data-testid="hero-section"
        aria-label="ZARVIX STUDIO Showcase Poster"
        className="relative py-4 sm:py-8 lg:py-10"
      >
        <div className="mx-auto max-w-7xl px-3 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, scale: 0.985 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden rounded-2xl border border-[#008CFF]/40 bg-[#020305] shadow-[0_0_60px_rgba(0,140,255,0.22)]"
          >
            <div className="aspect-[16/9] w-full">
              <SafeImage
                src={
                  settings?.heroImageUrl ||
                  '/assets/aistudio/Zarvix_Studio_Futuristic_Banner_9ead3d0d.png'
                }
                alt="ZARVIX STUDIO — Design. Market. Grow."
                className="h-full w-full object-cover"
                loading="eager"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. LIGHT BAND — ABOUT ZARVIX STUDIO */}
      <section
        id="about"
        className="border-t border-slate-200 bg-[#F4F8FC] py-14 text-[#0A1322] sm:py-20"
        aria-labelledby="about-heading"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-2.5">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#008CFF]">ABOUT US</p>
              <h1
                id="about-heading"
                className="text-balance font-display text-2xl font-semibold tracking-tight text-[#0A1322] sm:text-4xl"
              >
                {settings?.aboutHeading || 'More Than Just a Digital Agency.'}
              </h1>
              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                {settings?.aboutDescription ||
                  'At ZARVIX STUDIO, we combine creativity, technology, and strategy to transform ideas into meaningful digital experiences.'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/about')}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-2 self-start rounded-lg bg-[#0A1322] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#008CFF] sm:text-sm md:self-auto"
            >
              <span>Full About Page</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-5 md:grid-cols-3">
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
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.06 }}
                className={`rounded-xl border border-slate-200/90 bg-white p-3 shadow-sm transition-all hover:border-[#008CFF]/60 sm:p-6 ${
                  idx === 2 ? 'col-span-2 md:col-span-1' : ''
                }`}
              >
                <span className="font-mono text-[11px] font-semibold text-[#008CFF] tabular-nums sm:text-xs">
                  {pillar.index}
                </span>
                <h2 className="mt-1.5 font-display text-sm font-semibold text-[#0A1322] sm:mt-2.5 sm:text-xl">
                  {pillar.title}
                </h2>
                <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:mt-2 sm:text-sm">
                  {pillar.text}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. DARK BAND — PACKAGES & CAPABILITIES */}
      <section
        id="packages"
        className="border-t border-white/10 bg-[#020305]/85 py-14 text-white backdrop-blur-none sm:py-20"
        aria-labelledby="packages-heading"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#009DFF]">
                PACKAGES & SERVICES
              </p>
              <h2
                id="packages-heading"
                className="text-balance font-display text-2xl font-semibold tracking-tight text-white sm:text-4xl"
              >
                Agency Packages Built for Growth
              </h2>
              <p className="text-sm leading-relaxed text-[#DCE5EF]/80 sm:text-base">
                Transparent packages tailored for startups, Shopify brands, and scaling businesses.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/packages')}
              className="inline-flex min-h-[40px] shrink-0 items-center gap-2 self-start rounded-lg border border-[#008CFF]/50 bg-[#071426] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#008CFF] sm:text-sm md:self-auto"
            >
              <span>All Packages</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-5 lg:grid-cols-4">
            {displayPackages.map((pkg) => (
              <article
                key={pkg.id}
                className={`flex flex-col justify-between rounded-xl border p-3 transition-all duration-200 sm:p-5 ${
                  pkg.popular
                    ? 'border-[#008CFF] bg-[#071426]/90 shadow-[0_0_28px_rgba(0,140,255,0.2)]'
                    : 'border-white/12 bg-[#05080D]/90 hover:border-[#008CFF]/60'
                }`}
              >
                <div className="space-y-2 sm:space-y-3">
                  <div className="flex items-start justify-between gap-1">
                    <h3 className="font-display text-xs font-semibold text-white sm:text-base">
                      {pkg.name}
                    </h3>
                    {pkg.popular && (
                      <span className="shrink-0 text-[10px] font-semibold text-[#009DFF] sm:text-xs">
                        Popular
                      </span>
                    )}
                  </div>
                  <div className="font-display text-lg font-bold text-[#BFEAFF] tabular-nums sm:text-2xl">
                    {pkg.priceLabel}
                  </div>
                  <p className="line-clamp-2 text-[11px] leading-snug text-[#DCE5EF]/75 sm:text-xs">
                    {pkg.subtitle}
                  </p>
                  <ul className="hidden space-y-1.5 border-t border-white/10 pt-3 text-xs text-[#DCE5EF]/80 sm:block">
                    {pkg.features.slice(0, 4).map((feat) => (
                      <li key={feat} className="flex items-start gap-1.5">
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#009DFF]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => navigate(`/contact?service=${encodeURIComponent(pkg.name)}`)}
                  className={`mt-3 inline-flex min-h-[34px] w-full items-center justify-center rounded-lg px-2.5 py-1.5 text-[11px] font-semibold transition-colors sm:mt-5 sm:min-h-[40px] sm:text-xs ${
                    pkg.popular
                      ? 'bg-[#008CFF] text-white hover:bg-[#009DFF]'
                      : 'border border-white/20 bg-[#020305] text-white hover:border-[#008CFF]'
                  }`}
                >
                  {pkg.ctaText || 'Select Package'}
                </button>
              </article>
            ))}
          </div>

          {/* Compact Services Strip (2 per row on mobile) */}
          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
            {services.slice(0, 6).map((service) => (
              <div
                key={service.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#05080D]/80 p-3 transition-colors hover:border-[#008CFF]/50 sm:p-4"
              >
                <div className="flex min-w-0 items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-[#008CFF]/30 bg-[#071426] sm:h-10 sm:w-10">
                    <ServiceIcon name={service.iconName} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-xs font-semibold text-white sm:text-sm">
                      {service.title}
                    </h3>
                    <p className="truncate text-[10px] text-[#DCE5EF]/65 sm:text-xs">
                      {service.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. LIGHT BAND — GALLERY SHOWCASE & UI KITS */}
      <section
        className="border-t border-slate-200 bg-[#F8FBFF] py-14 text-[#0A1322] sm:py-20"
        aria-labelledby="gallery-heading"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-semibold tracking-[0.2em] text-[#008CFF]">
                GALLERY & UI KITS
              </p>
              <h2
                id="gallery-heading"
                className="text-balance font-display text-2xl font-semibold tracking-tight text-[#0A1322] sm:text-4xl"
              >
                {settings?.projectsHeading || 'Selected Works & Gallery'}
              </h2>
              <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
                {settings?.projectsSubtitle ||
                  'Explore our featured client builds and production-ready UI kits.'}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate('/gallery')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0A1322] px-4 py-2 text-xs font-semibold text-white hover:bg-[#008CFF] sm:text-sm"
              >
                <span>Open Gallery</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/ui-kit')}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0A1322] hover:border-[#008CFF] sm:text-sm"
              >
                <Layers className="h-3.5 w-3.5 text-[#008CFF]" aria-hidden="true" />
                <span>Explore UI Kits</span>
              </button>
            </div>
          </div>

          {/* 2-Column Mobile Grid for Gallery Projects */}
          <div className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-6 lg:grid-cols-4">
            {displayProjects.map((project) => (
              <article
                key={project.id}
                className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-sm transition-all duration-200 hover:border-[#008CFF]/70 hover:shadow-md"
              >
                <a
                  href={`/projects/${project.slug}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(`/projects/${project.slug}`);
                  }}
                  className="block aspect-[16/10] w-full overflow-hidden bg-slate-100 sm:aspect-[4/3]"
                >
                  <SafeImage
                    src={project.coverImageUrl}
                    alt={project.title}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />
                </a>
                <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-4">
                  <div className="space-y-1">
                    <span className="block truncate text-[10px] font-semibold text-[#008CFF] sm:text-xs">
                      {project.category}
                    </span>
                    <h3 className="line-clamp-1 font-display text-xs font-semibold text-[#0A1322] sm:text-base">
                      {project.title}
                    </h3>
                    <p className="line-clamp-2 text-[11px] leading-snug text-slate-600 sm:text-xs">
                      {project.shortDescription}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/projects/${project.slug}`)}
                    className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#008CFF] hover:text-[#0A1322] sm:mt-3 sm:text-xs"
                  >
                    <span>View</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          {/* 2-Column Mobile Grid for UI Kits Preview */}
          {displayUiKits.length > 0 && (
            <div className="mt-10 border-t border-slate-200 pt-8">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold text-[#0A1322] sm:text-2xl">
                  Featured UI Kits
                </h3>
                <button
                  type="button"
                  onClick={() => navigate('/ui-kit')}
                  className="text-xs font-semibold text-[#008CFF] hover:underline sm:text-sm"
                >
                  View All UI Kits →
                </button>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-6 lg:grid-cols-4">
                {displayUiKits.map((kit) => (
                  <article
                    key={kit.id}
                    className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:border-[#008CFF]/70"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                      <SafeImage
                        src={kit.previewImageUrl}
                        alt={kit.title}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-4">
                      <div>
                        <div className="flex items-center justify-between gap-1 text-[10px] text-slate-500 sm:text-xs">
                          <span className="truncate font-semibold text-[#008CFF]">{kit.category}</span>
                          <span className="shrink-0 font-mono font-semibold text-[#0A1322]">
                            {kit.priceLabel}
                          </span>
                        </div>
                        <h4 className="mt-1 line-clamp-1 font-display text-xs font-semibold text-[#0A1322] sm:text-base">
                          {kit.title}
                        </h4>
                        <p className="mt-0.5 text-[10px] text-slate-500 sm:text-xs">
                          {kit.componentsCount} components · {kit.formatLabel}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate('/ui-kit')}
                        className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#008CFF] sm:text-xs"
                      >
                        <span>Inspect Kit</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 5. DARK BAND — PROCESS & INSIGHTS / BLOGS */}
      <section
        className="border-t border-white/10 bg-[#05080D]/90 py-14 text-white sm:py-20"
        aria-labelledby="blogs-heading"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* 4-Step Studio Process (2 per row on mobile) */}
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#009DFF]">WORKFLOW</p>
            <h2 className="text-balance font-display text-2xl font-semibold tracking-tight text-white sm:text-4xl">
              {settings?.processHeading || 'How We Work'}
            </h2>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2.5 sm:gap-5 lg:grid-cols-4">
            {processSteps.map((step) => (
              <div
                key={step.id}
                className="rounded-xl border border-white/10 bg-[#020305]/85 p-3 transition-colors hover:border-[#008CFF]/50 sm:p-5"
              >
                <div className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#008CFF]/50 bg-[#071426] font-mono text-xs font-semibold text-[#BFEAFF] tabular-nums sm:h-9 sm:w-9">
                  {step.stepNumber}
                </div>
                <h3 className="mt-2.5 font-display text-xs font-semibold text-white sm:mt-4 sm:text-lg">
                  {step.title}
                </h3>
                <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-[#DCE5EF]/75 sm:text-sm">
                  {step.description}
                </p>
              </div>
            ))}
          </div>

          {/* Insights & Blogs Preview (2 per row on mobile) */}
          <div className="mt-14 border-t border-white/10 pt-12">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-2xl space-y-2">
                <p className="text-xs font-semibold tracking-[0.2em] text-[#009DFF]">EDITORIAL</p>
                <h2
                  id="blogs-heading"
                  className="text-balance font-display text-2xl font-semibold tracking-tight text-white sm:text-4xl"
                >
                  {settings?.blogsHeading || 'Insights & Ideas'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('/blogs')}
                className="inline-flex min-h-[38px] shrink-0 items-center gap-2 self-start rounded-lg border border-[#008CFF]/45 bg-[#071426] px-4 py-2 text-xs font-semibold text-white hover:bg-[#008CFF] sm:text-sm md:self-auto"
              >
                <span>All Articles</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-7 grid grid-cols-2 gap-2.5 sm:gap-6 lg:grid-cols-4">
              {displayBlogs.map((post) => (
                <article
                  key={post.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#020305]/90 transition-all hover:border-[#008CFF]/60"
                >
                  <a
                    href={`/blogs/${post.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/blogs/${post.slug}`);
                    }}
                    className="block aspect-[16/10] w-full overflow-hidden bg-[#05080D] sm:aspect-[4/3]"
                  >
                    <SafeImage
                      src={post.coverImageUrl}
                      alt={post.title}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </a>

                  <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-[#DCE5EF]/70 sm:text-xs">
                        <span className="font-medium text-[#BFEAFF]">{post.category}</span>
                        <span aria-hidden="true" className="hidden text-white/30 sm:inline">
                          ·
                        </span>
                        <span className="hidden items-center gap-1 tabular-nums sm:inline-flex">
                          <Clock className="h-3 w-3 text-[#008CFF]" aria-hidden="true" />
                          {post.readingTimeMinutes} min
                        </span>
                      </div>

                      <h3 className="line-clamp-2 font-display text-xs font-semibold leading-snug text-white sm:text-base">
                        <a
                          href={`/blogs/${post.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(`/blogs/${post.slug}`);
                          }}
                          className="hover:text-[#BFEAFF]"
                        >
                          {post.title}
                        </a>
                      </h3>

                      <p className="line-clamp-2 text-[11px] leading-snug text-[#DCE5EF]/75 sm:text-xs">
                        {post.excerpt}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => navigate(`/blogs/${post.slug}`)}
                      className="mt-2.5 inline-flex items-center gap-1 text-[11px] font-semibold text-[#009DFF] hover:text-[#BFEAFF] sm:mt-3 sm:text-xs"
                    >
                      <span>Read</span>
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 6. LIGHT BAND — CONTACT / BOOK A PROJECT */}
      <ContactSection preselectedService={selectedServiceForInquiry} variant="light" />
    </main>
  );
};
