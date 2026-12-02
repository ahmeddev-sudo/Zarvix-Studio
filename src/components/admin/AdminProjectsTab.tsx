import React, { useState } from 'react';
import { Check, Edit3, Eye, EyeOff, FolderPlus, ImagePlus, Plus, Trash2, X } from 'lucide-react';
import type { ProjectItem } from '../../types/studio';
import { slugify } from '../../utils/studioLogic';
import { SafeImage } from '../SafeImage';

interface AdminProjectsTabProps {
  projects: ProjectItem[];
  authToken: string;
  onUpdated: (projects: ProjectItem[]) => void;
  openMediaPicker: (cb: (url: string) => void) => void;
  notify: (msg: string) => void;
}

const PROJECT_CATEGORIES = [
  'Website Development',
  'UI/UX Design',
  'Shopify & E-commerce',
  'Branding',
  'Creative Design',
];

const EMPTY_FORM = {
  id: 0,
  title: '',
  slug: '',
  category: 'Website Development',
  shortDescription: '',
  fullDescription: '',
  coverImageUrl: '/src/assets/images/project_fintech_platform_1796215168661.jpg',
  galleryImages: [] as string[],
  projectUrl: '',
  tagsText: '',
  featured: false,
  isDemo: false,
  published: true,
  displayOrder: 1,
};

export const AdminProjectsTab: React.FC<AdminProjectsTabProps> = ({
  projects,
  authToken,
  onUpdated,
  openMediaPicker,
  notify,
}) => {
  const [editing, setEditing] = useState<typeof EMPTY_FORM | null>(null);
  const [saving, setSaving] = useState(false);

  const startNew = () => {
    setEditing({ ...EMPTY_FORM, displayOrder: projects.length + 1 });
  };

  const startEdit = (p: ProjectItem) => {
    setEditing({
      id: p.id,
      title: p.title,
      slug: p.slug,
      category: p.category,
      shortDescription: p.shortDescription,
      fullDescription: p.fullDescription,
      coverImageUrl: p.coverImageUrl,
      galleryImages: p.galleryImages,
      projectUrl: p.projectUrl,
      tagsText: p.tags.join(', '),
      featured: p.featured,
      isDemo: p.isDemo,
      published: p.published,
      displayOrder: p.displayOrder,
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
        isUpdate ? `/api/admin/projects/${editing.id}` : '/api/admin/projects',
        {
          method: isUpdate ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json()) as { projects?: ProjectItem[]; error?: string };
      if (!res.ok || !data.projects) {
        notify(data.error || 'Failed to save project.');
        return;
      }
      onUpdated(data.projects);
      setEditing(null);
      notify(isUpdate ? 'Project updated.' : 'Project created.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, title: string) => {
    const res = await fetch(`/api/admin/projects/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = (await res.json()) as { projects?: ProjectItem[] };
    if (res.ok && data.projects) {
      onUpdated(data.projects);
      notify(`Deleted "${title}".`);
    }
  };

  const togglePublish = async (p: ProjectItem) => {
    const res = await fetch(`/api/admin/projects/${p.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ ...p, published: !p.published }),
    });
    const data = (await res.json()) as { projects?: ProjectItem[] };
    if (res.ok && data.projects) {
      onUpdated(data.projects);
      notify(p.published ? 'Project unpublished.' : 'Project published.');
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
            {editing.id ? 'Edit Project' : 'New Project'}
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
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Project Title *</label>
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
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Project Live URL</label>
            <input
              type="url"
              value={editing.projectUrl}
              onChange={(e) => setEditing({ ...editing, projectUrl: e.target.value })}
              placeholder="https://..."
              className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white focus:border-[#008CFF] focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Short Description *</label>
          <textarea
            rows={2}
            required
            value={editing.shortDescription}
            onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
            className="w-full rounded-lg border border-white/15 bg-[#020305] p-3 text-sm text-white focus:border-[#008CFF] focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Full Case Study / Description</label>
          <textarea
            rows={5}
            value={editing.fullDescription}
            onChange={(e) => setEditing({ ...editing, fullDescription: e.target.value })}
            className="w-full rounded-lg border border-white/15 bg-[#020305] p-3 text-sm text-white focus:border-[#008CFF] focus:outline-none"
          />
        </div>

        {/* Cover Image Picker */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Cover Image</label>
            <div className="flex items-center gap-3">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-[#020305]">
                <SafeImage src={editing.coverImageUrl} alt="Cover preview" className="h-full w-full object-cover" />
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
              placeholder="React, Dark UI, Shopify"
              className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white focus:border-[#008CFF] focus:outline-none"
            />
          </div>
        </div>

        {/* Multi-Image Gallery Manager */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <label className="text-xs font-medium text-[#DCE5EF]">
              Gallery Images ({editing.galleryImages.length})
            </label>
            <button
              type="button"
              onClick={() =>
                openMediaPicker((url) =>
                  setEditing((prev) =>
                    prev ? { ...prev, galleryImages: [...prev.galleryImages, url] } : null
                  )
                )
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs font-medium text-[#BFEAFF] hover:border-[#008CFF]"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Gallery Image</span>
            </button>
          </div>
          {editing.galleryImages.length > 0 && (
            <div className="flex flex-wrap gap-3">
              {editing.galleryImages.map((imgUrl, idx) => (
                <div
                  key={imgUrl + idx}
                  className="relative h-20 w-28 overflow-hidden rounded-lg border border-white/15 bg-[#020305]"
                >
                  <SafeImage src={imgUrl} alt={`Gallery ${idx + 1}`} className="h-full w-full object-cover" />
                  <button
                    type="button"
                    aria-label={`Remove gallery image ${idx + 1}`}
                    onClick={() =>
                      setEditing({
                        ...editing,
                        galleryImages: editing.galleryImages.filter((_, i) => i !== idx),
                      })
                    }
                    className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded bg-black/80 text-white hover:bg-red-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-5 sm:grid-cols-4">
          <div>
            <label className="mb-1 block text-xs font-medium text-[#DCE5EF]">Display Order</label>
            <input
              type="number"
              value={editing.displayOrder}
              onChange={(e) => setEditing({ ...editing, displayOrder: Number(e.target.value) })}
              className="min-h-[38px] w-full rounded-lg border border-white/15 bg-[#020305] px-3 text-sm text-white"
            />
          </div>
          <label className="flex items-center gap-2.5 pt-5 text-sm text-[#DCE5EF]">
            <input
              type="checkbox"
              checked={editing.featured}
              onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
              className="h-4 w-4 accent-[#008CFF]"
            />
            <span>Featured on Homepage</span>
          </label>
          <label className="flex items-center gap-2.5 pt-5 text-sm text-[#DCE5EF]">
            <input
              type="checkbox"
              checked={editing.published}
              onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
              className="h-4 w-4 accent-[#008CFF]"
            />
            <span>Published</span>
          </label>
          <label className="flex items-center gap-2.5 pt-5 text-sm text-[#DCE5EF]">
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
            <span>{saving ? 'Saving...' : 'Save Project'}</span>
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">Projects Management</h2>
          <p className="text-sm text-[#DCE5EF]/75">
            Demo projects are marked clearly below so you can replace or unpublish them anytime.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#008CFF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#009DFF]"
        >
          <FolderPlus className="h-4 w-4" />
          <span>Add Project</span>
        </button>
      </div>

      <div className="space-y-3">
        {projects.map((p) => (
          <div
            key={p.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#05080D] p-4 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-4">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-white/10">
                <SafeImage src={p.coverImageUrl} alt={p.title} className="h-full w-full object-cover" />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#DCE5EF]/70">
                  <span className="font-semibold text-[#BFEAFF]">{p.category}</span>
                  <span>·</span>
                  <span>Order #{p.displayOrder}</span>
                  {p.featured && (
                    <>
                      <span>·</span>
                      <span className="text-[#009DFF]">Featured</span>
                    </>
                  )}
                  {p.isDemo && (
                    <>
                      <span>·</span>
                      <span className="text-amber-300">Demo Content</span>
                    </>
                  )}
                  <span>·</span>
                  <span className={p.published ? 'text-emerald-400' : 'text-[#DCE5EF]/50'}>
                    {p.published ? 'Published' : 'Unpublished'}
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-white">{p.title}</h3>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => togglePublish(p)}
                aria-label={p.published ? `Unpublish ${p.title}` : `Publish ${p.title}`}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-[#DCE5EF] hover:border-[#008CFF]"
              >
                {p.published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>{p.published ? 'Hide' : 'Publish'}</span>
              </button>
              <button
                type="button"
                onClick={() => startEdit(p)}
                aria-label={`Edit ${p.title}`}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white hover:border-[#008CFF]"
              >
                <Edit3 className="h-3.5 w-3.5 text-[#009DFF]" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(p.id, p.title)}
                aria-label={`Delete ${p.title}`}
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
