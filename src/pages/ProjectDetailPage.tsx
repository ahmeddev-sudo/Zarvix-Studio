import React, { useEffect, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink, Maximize2, X } from 'lucide-react';
import { usePublicProjects, useStudio } from '../context/StudioContext';
import type { ProjectItem } from '../types/studio';
import { safeUrl } from '../utils/studioLogic';
import { SafeImage } from '../components/SafeImage';

export const ProjectDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { navigate } = useStudio();
  const projects = usePublicProjects();
  const [project, setProject] = useState<ProjectItem | null>(() => {
    return projects.find((p) => p.slug === slug) || null;
  });
  const [loading, setLoading] = useState<boolean>(!project);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    const cached = projects.find((p) => p.slug === slug);
    if (cached) {
      setProject(cached);
      setLoading(false);
      document.title = `${cached.title} | ZARVIX STUDIO`;
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetch(`/api/projects/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { project?: ProjectItem } | null) => {
        if (!cancelled) {
          setProject(data?.project || null);
          if (data?.project) {
            document.title = `${data.project.title} | ZARVIX STUDIO`;
          }
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug, projects]);

  const gallery = React.useMemo(() => {
    if (!project) return [];
    const list = [project.coverImageUrl, ...project.galleryImages].filter(Boolean);
    return Array.from(new Set(list));
  }, [project]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) => (prev === null ? null : (prev + 1) % gallery.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + gallery.length) % gallery.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIndex, gallery.length]);

  if (loading) {
    return (
      <main className="relative z-10 mx-auto max-w-5xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-2xl bg-white/5" />
      </main>
    );
  }

  if (!project) {
    return (
      <main className="relative z-10 mx-auto max-w-3xl px-4 py-28 text-center">
        <h1 className="font-display text-3xl font-semibold text-white">Project Not Found</h1>
        <p className="mt-3 text-sm text-[#DCE5EF]/75">
          The requested project may have been moved or unpublished.
        </p>
        <button
          type="button"
          onClick={() => navigate('/projects')}
          className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#008CFF] px-5 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Projects</span>
        </button>
      </main>
    );
  }

  const externalUrl = safeUrl(project.projectUrl);

  return (
    <main className="relative z-10 py-14 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate('/projects')}
          className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#DCE5EF]/80 transition-colors hover:text-[#BFEAFF]"
        >
          <ArrowLeft className="h-4 w-4 text-[#008CFF]" />
          <span>Back to All Projects</span>
        </button>

        <header className="mt-8 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#BFEAFF]">
            <span className="font-semibold">{project.category}</span>
            {project.tags.map((tag) => (
              <React.Fragment key={tag}>
                <span aria-hidden="true" className="text-white/30">
                  ·
                </span>
                <span className="text-[#DCE5EF]/70">{tag}</span>
              </React.Fragment>
            ))}
          </div>

          <h1 className="text-balance font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            {project.title}
          </h1>

          <p className="max-w-3xl text-base leading-relaxed text-[#DCE5EF]/85 sm:text-lg">
            {project.shortDescription}
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            {externalUrl !== '#' && (
              <a
                href={externalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#008CFF] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_0_24px_rgba(0,140,255,0.35)] transition-colors hover:bg-[#009DFF]"
              >
                <span>Open Live Link</span>
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
            <button
              type="button"
              onClick={() => navigate('/#contact')}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-white/20 bg-[#05080D] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#008CFF]/60"
            >
              Start a Similar Project
            </button>
          </div>
        </header>

        {/* Primary Cover Image with Fullscreen Preview Trigger */}
        <div className="group relative mt-10 overflow-hidden rounded-2xl border border-white/10 bg-[#05080D]">
          <div className="aspect-[16/10] w-full">
            <SafeImage
              src={project.coverImageUrl}
              alt={project.title}
              className="h-full w-full object-cover"
              loading="eager"
            />
          </div>
          <button
            type="button"
            onClick={() => setLightboxIndex(0)}
            aria-label="Open fullscreen image preview"
            className="absolute bottom-4 right-4 inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/20 bg-[#020305]/85 px-3.5 py-2 text-xs font-medium text-white backdrop-blur-md transition-colors hover:border-[#008CFF]"
          >
            <Maximize2 className="h-3.5 w-3.5 text-[#009DFF]" aria-hidden="true" />
            <span>Fullscreen Preview</span>
          </button>
        </div>

        {/* Full Project Description */}
        <section className="mt-12 rounded-2xl border border-white/10 bg-[#05080D]/80 p-6 sm:p-8">
          <h2 className="font-display text-2xl font-semibold text-white">Project Overview</h2>
          <p className="mt-4 whitespace-pre-line text-base leading-relaxed text-[#DCE5EF]/85">
            {project.fullDescription}
          </p>
        </section>

        {/* Multi-image Gallery Grid */}
        {gallery.length > 1 && (
          <section className="mt-12 space-y-5">
            <h2 className="font-display text-2xl font-semibold text-white">Project Gallery</h2>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={imgUrl + idx}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#05080D] text-left transition-colors hover:border-[#008CFF]/60"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <SafeImage
                      src={imgUrl}
                      alt={`${project.title} — View ${idx + 1}`}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Fullscreen Image Lightbox */}
      {lightboxIndex !== null && gallery[lightboxIndex] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen project preview"
          className="fixed inset-0 z-[120] flex items-center justify-center bg-black/92 p-4 backdrop-blur-lg"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close fullscreen preview"
            className="absolute right-5 top-5 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 bg-[#05080D] text-white hover:border-[#008CFF]"
          >
            <X className="h-5 w-5" />
          </button>

          {gallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((prev) =>
                    prev === null ? 0 : (prev - 1 + gallery.length) % gallery.length
                  )
                }
                aria-label="Previous image"
                className="absolute left-4 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 bg-[#05080D] text-white hover:border-[#008CFF]"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((prev) => (prev === null ? 0 : (prev + 1) % gallery.length))
                }
                aria-label="Next image"
                className="absolute right-4 inline-flex h-11 w-11 items-center justify-center rounded-lg border border-white/20 bg-[#05080D] text-white hover:border-[#008CFF]"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <div className="max-h-[85vh] max-w-5xl overflow-hidden rounded-xl border border-white/15 bg-[#020305]">
            <SafeImage
              src={gallery[lightboxIndex]}
              alt={`${project.title} — Preview ${lightboxIndex + 1}`}
              className="max-h-[82vh] w-auto object-contain"
              loading="eager"
            />
          </div>
        </div>
      )}
    </main>
  );
};
