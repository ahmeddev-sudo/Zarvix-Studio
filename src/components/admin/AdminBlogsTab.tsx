import React, { useState } from 'react';
import { Check, Edit3, FilePlus, ImagePlus, Trash2, X } from 'lucide-react';
import type { BlogPost } from '../../types/studio';
import { slugify } from '../../utils/studioLogic';
import { SafeImage } from '../SafeImage';
import { RichTextEditor } from './RichTextEditor';

interface AdminBlogsTabProps {
  blogs: BlogPost[];
  authToken: string;
  onUpdated: (blogs: BlogPost[]) => void;
  openMediaPicker: (cb: (url: string, alt?: string) => void) => void;
  notify: (msg: string) => void;
}

const BLOG_CATEGORIES = [
  'Website Development',
  'UI/UX Design',
  'Shopify & E-commerce',
  'Branding',
  'Digital Marketing',
  'Creative Design',
];

const EMPTY_BLOG = {
  id: 0,
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  coverImageUrl: '/src/assets/images/blog_ui_architecture_1796215170483.jpg',
  category: 'Website Development',
  tagsText: '',
  publishedAt: new Date().toISOString().slice(0, 10),
  seoTitle: '',
  seoDescription: '',
  status: 'published' as 'draft' | 'published',
  featured: false,
  isDemo: false,
};

export const AdminBlogsTab: React.FC<AdminBlogsTabProps> = ({
  blogs,
  authToken,
  onUpdated,
  openMediaPicker,
  notify,
}) => {
  const [editing, setEditing] = useState<typeof EMPTY_BLOG | null>(null);
  const [saving, setSaving] = useState(false);

  const startNew = () => {
    setEditing({ ...EMPTY_BLOG, publishedAt: new Date().toISOString().slice(0, 10) });
  };

  const startEdit = (b: BlogPost) => {
    setEditing({
      id: b.id,
      title: b.title,
      slug: b.slug,
      excerpt: b.excerpt,
      content: b.content,
      coverImageUrl: b.coverImageUrl,
      category: b.category,
      tagsText: b.tags.join(', '),
      publishedAt: b.publishedAt,
      seoTitle: b.seoTitle,
      seoDescription: b.seoDescription,
      status: b.status,
      featured: b.featured,
      isDemo: b.isDemo,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const payload = {
        ...editing,
        slug: editing.slug.trim() || slugify(editing.title),
        tags: editing.tagsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };
      const isUpdate = editing.id > 0;
      const res = await fetch(
        isUpdate ? `/api/admin/blogs/${editing.id}` : '/api/admin/blogs',
        {
          method: isUpdate ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json()) as { blogs?: BlogPost[]; error?: string };
      if (!res.ok || !data.blogs) {
        notify(data.error || 'Failed to save article.');
        return;
      }
      onUpdated(data.blogs);
      setEditing(null);
      notify(isUpdate ? 'Article updated.' : 'Article created.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, title: string) => {
    const res = await fetch(`/api/admin/blogs/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = (await res.json()) as { blogs?: BlogPost[] };
    if (res.ok && data.blogs) {
      onUpdated(data.blogs);
      notify(`Deleted "${title}".`);
    }
  };

  if (editing) {
    return (
      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-2xl border border-white/10 bg-[#05080D] p-6"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <h2 className="font-display text-xl font-semibold text-white">
            {editing.id ? 'Edit Blog Article' : 'New Blog Article'}
          </h2>
          <button
            type="button"
            onClick={() => setEditing(null)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-[#DCE5EF] hover:border-[#008CFF]"
          >
            <X className="h-3.5 w-3.5" />
            <span>Cancel</span>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Article Title *</label>
            <input
              type="text"
              required
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white focus:border-[#008CFF] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">URL Slug</label>
            <input
              type="text"
              value={editing.slug}
              onChange={(e) => setEditing({ ...editing, slug: e.target.value })}
              placeholder="auto-generated-from-title"
              className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white focus:border-[#008CFF] focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Category</label>
            <select
              value={editing.category}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white focus:border-[#008CFF] focus:outline-none"
            >
              {BLOG_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Publication Date</label>
            <input
              type="date"
              value={editing.publishedAt}
              onChange={(e) => setEditing({ ...editing, publishedAt: e.target.value })}
              className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white focus:border-[#008CFF] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Excerpt</label>
          <textarea
            rows={2}
            value={editing.excerpt}
            onChange={(e) => setEditing({ ...editing, excerpt: e.target.value })}
            className="w-full rounded-lg border border-white/15 bg-[#020305] p-3 text-sm text-white focus:border-[#008CFF] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Article Content *</label>
          <RichTextEditor
            value={editing.content}
            onChange={(val) => setEditing({ ...editing, content: val })}
            onRequestInsertImage={(cb) => openMediaPicker(cb)}
          />
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Cover Image</label>
            <div className="flex items-center gap-3">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-[#020305]">
                <SafeImage src={editing.coverImageUrl} alt="Article cover" className="h-full w-full object-cover" />
              </div>
              <button
                type="button"
                onClick={() =>
                  openMediaPicker((url) => setEditing((prev) => (prev ? { ...prev, coverImageUrl: url } : null)))
                }
                className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#008CFF]/50 bg-[#071426] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#008CFF]"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                <span>Choose / Upload Cover</span>
              </button>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">
              Tags (comma separated)
            </label>
            <input
              type="text"
              value={editing.tagsText}
              onChange={(e) => setEditing({ ...editing, tagsText: e.target.value })}
              placeholder="UI/UX, Growth, Shopify"
              className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white focus:border-[#008CFF] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 border-t border-white/10 pt-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">SEO Title</label>
            <input
              type="text"
              value={editing.seoTitle}
              onChange={(e) => setEditing({ ...editing, seoTitle: e.target.value })}
              className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">SEO Meta Description</label>
            <input
              type="text"
              value={editing.seoDescription}
              onChange={(e) => setEditing({ ...editing, seoDescription: e.target.value })}
              className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-4 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#DCE5EF]">Status</label>
            <select
              value={editing.status}
              onChange={(e) =>
                setEditing({ ...editing, status: e.target.value === 'draft' ? 'draft' : 'published' })
              }
              className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3 text-sm text-white"
            >
              <option value="published">Published</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <label className="flex items-center gap-2.5 pt-6 text-sm text-[#DCE5EF]">
            <input
              type="checkbox"
              checked={editing.featured}
              onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
              className="h-4 w-4 accent-[#008CFF]"
            />
            <span>Featured Article</span>
          </label>
          <label className="flex items-center gap-2.5 pt-6 text-sm text-[#DCE5EF]">
            <input
              type="checkbox"
              checked={editing.isDemo}
              onChange={(e) => setEditing({ ...editing, isDemo: e.target.checked })}
              className="h-4 w-4 accent-[#008CFF]"
            />
            <span>Mark as Demo Entry</span>
          </label>
        </div>

        <div className="flex justify-end gap-3">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#008CFF] px-6 py-2 text-sm font-semibold text-white hover:bg-[#009DFF] disabled:opacity-60"
          >
            <Check className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Article'}</span>
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">Blog Management</h2>
          <p className="text-sm text-[#DCE5EF]/75">
            Create, format, draft, publish, and optimize articles with inline media insertion.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#008CFF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#009DFF]"
        >
          <FilePlus className="h-4 w-4" />
          <span>New Article</span>
        </button>
      </div>

      <div className="space-y-3">
        {blogs.map((b) => (
          <div
            key={b.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#05080D] p-4 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-4">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-white/10">
                <SafeImage src={b.coverImageUrl} alt={b.title} className="h-full w-full object-cover" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#DCE5EF]/70">
                  <span className="font-semibold text-[#BFEAFF]">{b.category}</span>
                  <span>·</span>
                  <span className="tabular-nums">{b.publishedAt}</span>
                  <span>·</span>
                  <span className="tabular-nums">{b.readingTimeMinutes} min read</span>
                  {b.isDemo && (
                    <>
                      <span>·</span>
                      <span className="text-amber-300">Demo Entry</span>
                    </>
                  )}
                  <span>·</span>
                  <span className={b.status === 'published' ? 'text-emerald-400' : 'text-[#DCE5EF]/50'}>
                    {b.status === 'published' ? 'Published' : 'Draft'}
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-white">{b.title}</h3>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => startEdit(b)}
                aria-label={`Edit ${b.title}`}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white hover:border-[#008CFF]"
              >
                <Edit3 className="h-3.5 w-3.5 text-[#009DFF]" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(b.id, b.title)}
                aria-label={`Delete ${b.title}`}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-1.5 text-xs text-red-300 hover:bg-red-950/50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
