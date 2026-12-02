import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Clock, Search } from 'lucide-react';
import { motion } from 'motion/react';
import { usePublicBlogs, useSiteSettings, useStudio } from '../context/StudioContext';
import { SafeImage } from '../components/SafeImage';
import { filterBlogs } from '../utils/studioLogic';

export const BlogsPage: React.FC = () => {
  const { navigate } = useStudio();
  const settings = useSiteSettings();
  const blogs = usePublicBlogs();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    document.title = `Blogs & Insights | ${settings?.agencyName || 'ZARVIX STUDIO'}`;
  }, [settings?.agencyName]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(blogs.map((b) => b.category)));
    return ['All', ...unique];
  }, [blogs]);

  const filtered = useMemo(
    () => filterBlogs(blogs, selectedCategory, searchQuery),
    [blogs, selectedCategory, searchQuery]
  );

  return (
    <main className="relative z-10">
      {/* Dark Header Band */}
      <section className="border-b border-white/10 bg-[#020305]/85 py-14 text-white backdrop-blur-sm sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#009DFF]">EDITORIAL</p>
            <h1 className="text-balance font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              {settings?.blogsHeading || 'Insights & Ideas'}
            </h1>
            <p className="text-sm leading-relaxed text-[#DCE5EF]/80 sm:text-base">
              {settings?.blogsSubtitle ||
                'Explore thoughts, trends, guides, and creative insights from the digital world.'}
            </p>
          </div>
        </div>
      </section>

      {/* Light Band: Filter + 2-Column Mobile Blog Cards */}
      <section className="bg-[#F4F8FC] py-12 text-[#0A1322] sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div
              className="flex flex-wrap items-center gap-1.5"
              role="group"
              aria-label="Filter articles by category"
            >
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      active
                        ? 'bg-[#008CFF] text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-[#008CFF]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                aria-label="Search articles"
                className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm text-[#0A1322] placeholder-slate-400 focus:border-[#008CFF] focus:outline-none focus:ring-1 focus:ring-[#008CFF]"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
              <p className="font-display text-xl font-semibold text-[#0A1322]">No articles found</p>
              <p className="mt-2 text-sm text-slate-600">
                Adjust your search keyword or reset the category filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="mt-5 inline-flex min-h-[40px] items-center rounded-lg bg-[#0A1322] px-4 py-2 text-xs font-semibold text-white hover:bg-[#008CFF]"
              >
                Show All Articles
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-6 lg:grid-cols-3">
              {filtered.map((post, idx) => (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: Math.min(idx * 0.04, 0.2) }}
                  className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:border-[#008CFF]/70 hover:shadow-md"
                >
                  <a
                    href={`/blogs/${post.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      navigate(`/blogs/${post.slug}`);
                    }}
                    className="block aspect-[16/10] w-full overflow-hidden bg-slate-100 sm:aspect-[4/3]"
                  >
                    <SafeImage
                      src={post.coverImageUrl}
                      alt={post.title}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </a>

                  <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-5">
                    <div className="space-y-1.5 sm:space-y-2.5">
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-slate-500 sm:text-xs">
                        <span className="font-semibold text-[#008CFF]">{post.category}</span>
                        <span aria-hidden="true" className="hidden text-slate-300 sm:inline">
                          ·
                        </span>
                        <span className="hidden tabular-nums sm:inline">{post.publishedAt}</span>
                        <span aria-hidden="true" className="hidden text-slate-300 sm:inline">
                          ·
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="h-3 w-3 text-[#008CFF]" aria-hidden="true" />
                          {post.readingTimeMinutes} min
                        </span>
                      </div>

                      <h2 className="line-clamp-2 font-display text-xs font-semibold leading-snug text-[#0A1322] sm:text-lg">
                        <a
                          href={`/blogs/${post.slug}`}
                          onClick={(e) => {
                            e.preventDefault();
                            navigate(`/blogs/${post.slug}`);
                          }}
                          className="transition-colors hover:text-[#008CFF]"
                        >
                          {post.title}
                        </a>
                      </h2>

                      <p className="line-clamp-2 text-[11px] leading-snug text-slate-600 sm:text-sm">
                        {post.excerpt}
                      </p>
                    </div>

                    <div className="mt-2.5 pt-1 sm:mt-4">
                      <button
                        type="button"
                        onClick={() => navigate(`/blogs/${post.slug}`)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#008CFF] transition-colors hover:text-[#0A1322] sm:text-sm"
                      >
                        <span>Read Article</span>
                        <ArrowRight
                          className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>
    </main>
  );
};
