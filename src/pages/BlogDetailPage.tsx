import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Clock, Share2 } from 'lucide-react';
import { usePublicBlogs, useStudio } from '../context/StudioContext';
import type { BlogPost } from '../types/studio';
import { ArticleRenderer } from '../components/ArticleRenderer';
import { SafeImage } from '../components/SafeImage';

export const BlogDetailPage: React.FC<{ slug: string }> = ({ slug }) => {
  const { navigate } = useStudio();
  const blogs = usePublicBlogs();
  const [post, setPost] = useState<BlogPost | null>(() => blogs.find((b) => b.slug === slug) || null);
  const [loading, setLoading] = useState<boolean>(!post);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const cached = blogs.find((b) => b.slug === slug);
    if (cached) {
      setPost(cached);
      setLoading(false);
      document.title = cached.seoTitle || `${cached.title} | ZARVIX STUDIO`;
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetch(`/api/blogs/${encodeURIComponent(slug)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { post?: BlogPost } | null) => {
        if (!cancelled) {
          setPost(data?.post || null);
          if (data?.post) {
            document.title = data.post.seoTitle || `${data.post.title} | ZARVIX STUDIO`;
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
  }, [slug, blogs]);

  const related = useMemo(() => {
    if (!post) return [];
    return blogs
      .filter((b) => b.slug !== post.slug)
      .sort((a, b) => (a.category === post.category ? -1 : b.category === post.category ? 1 : 0))
      .slice(0, 3);
  }, [blogs, post]);

  const shareUrl = typeof window !== 'undefined' ? window.location.href : '';

  const copyArticleUrl = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  if (loading) {
    return (
      <main className="relative z-10 mx-auto max-w-4xl px-4 py-24 sm:px-6 lg:px-8">
        <div className="h-80 animate-pulse rounded-2xl bg-white/5" />
      </main>
    );
  }

  if (!post) {
    return (
      <main className="relative z-10 mx-auto max-w-3xl px-4 py-28 text-center">
        <h1 className="font-display text-3xl font-semibold text-white">Article Not Found</h1>
        <p className="mt-3 text-sm text-[#DCE5EF]/75">
          This article may have been moved or saved as a draft.
        </p>
        <button
          type="button"
          onClick={() => navigate('/blogs')}
          className="mt-6 inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#008CFF] px-5 py-2 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Blogs</span>
        </button>
      </main>
    );
  }

  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(post.title);

  return (
    <main className="relative z-10 py-14 sm:py-20">
      <article className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => navigate('/blogs')}
          className="inline-flex min-h-[40px] items-center gap-2 text-sm font-medium text-[#DCE5EF]/80 transition-colors hover:text-[#BFEAFF]"
        >
          <ArrowLeft className="h-4 w-4 text-[#008CFF]" />
          <span>Back to Insights & Ideas</span>
        </button>

        <header className="mt-8 space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#DCE5EF]/75">
            <span className="font-semibold text-[#BFEAFF]">{post.category}</span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span className="tabular-nums">{post.publishedAt}</span>
            <span aria-hidden="true" className="text-white/30">
              ·
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="h-3.5 w-3.5 text-[#008CFF]" aria-hidden="true" />
              {post.readingTimeMinutes} min read
            </span>
          </div>

          <h1 className="text-balance font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
            {post.title}
          </h1>

          <p className="max-w-3xl text-base leading-relaxed text-[#DCE5EF]/85 sm:text-lg">
            {post.excerpt}
          </p>
        </header>

        <div className="mt-10 overflow-hidden rounded-2xl border border-white/10 bg-[#05080D]">
          <div className="aspect-[16/9] w-full">
            <SafeImage
              src={post.coverImageUrl}
              alt={post.title}
              className="h-full w-full object-cover"
              loading="eager"
            />
          </div>
        </div>

        <div className="mt-12 rounded-2xl border border-white/10 bg-[#05080D]/85 p-6 sm:p-10">
          <ArticleRenderer content={post.content} />

          {post.tags.length > 0 && (
            <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-white/10 pt-6 text-xs text-[#DCE5EF]/70">
              <span className="font-semibold text-white">Topics:</span>
              {post.tags.map((tag, idx) => (
                <React.Fragment key={tag}>
                  {idx > 0 && <span aria-hidden="true">·</span>}
                  <span>{tag}</span>
                </React.Fragment>
              ))}
            </div>
          )}

          {/* Social Share Controls */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-6">
            <span className="inline-flex items-center gap-2 text-sm font-medium text-white">
              <Share2 className="h-4 w-4 text-[#008CFF]" aria-hidden="true" />
              Share Article
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={copyArticleUrl}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#020305] px-3.5 py-1.5 text-xs font-medium text-[#DCE5EF] hover:border-[#008CFF]"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : null}
                <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
              </button>
              <a
                href={`https://wa.me/?text=${encodedTitle}%20${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center rounded-lg border border-white/15 bg-[#020305] px-3.5 py-1.5 text-xs font-medium text-[#DCE5EF] hover:border-[#008CFF]"
              >
                WhatsApp
              </a>
              <a
                href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center rounded-lg border border-white/15 bg-[#020305] px-3.5 py-1.5 text-xs font-medium text-[#DCE5EF] hover:border-[#008CFF]"
              >
                LinkedIn
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center rounded-lg border border-white/15 bg-[#020305] px-3.5 py-1.5 text-xs font-medium text-[#DCE5EF] hover:border-[#008CFF]"
              >
                X
              </a>
            </div>
          </div>
        </div>
      </article>

      {/* Related Articles */}
      {related.length > 0 && (
        <section className="mx-auto mt-20 max-w-7xl border-t border-white/10 px-4 pt-16 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-semibold text-white">Related Articles</h2>
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {related.map((item) => (
              <article
                key={item.id}
                className="group flex flex-col justify-between rounded-xl border border-white/10 bg-[#05080D]/85 p-5 transition-colors hover:border-[#008CFF]/60"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs text-[#DCE5EF]/70">
                    <span className="text-[#BFEAFF]">{item.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.readingTimeMinutes} min read</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-white">
                    <a
                      href={`/blogs/${item.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(`/blogs/${item.slug}`);
                      }}
                      className="hover:text-[#BFEAFF]"
                    >
                      {item.title}
                    </a>
                  </h3>
                  <p className="line-clamp-2 text-xs leading-relaxed text-[#DCE5EF]/75">
                    {item.excerpt}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate(`/blogs/${item.slug}`)}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#009DFF] hover:text-[#BFEAFF]"
                >
                  <span>Read Article</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </article>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};
