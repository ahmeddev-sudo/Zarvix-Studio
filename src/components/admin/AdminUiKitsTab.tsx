import React, { useState } from 'react';
import { Check, Edit3, Eye, EyeOff, ImagePlus, Plus, Trash2, X } from 'lucide-react';
import type { UiKitItem } from '../../types/studio';
import { slugify } from '../../utils/studioLogic';
import { SafeImage } from '../SafeImage';

interface AdminUiKitsTabProps {
  uiKits: UiKitItem[];
  authToken: string;
  onUpdated: (uiKits: UiKitItem[]) => void;
  openMediaPicker: (cb: (url: string) => void) => void;
  notify: (msg: string) => void;
}

const UI_KIT_CATEGORIES = ['SaaS', 'E-commerce', 'Landing Page', 'Design System', 'Mobile App'];

const EMPTY_FORM = {
  id: 0,
  title: '',
  slug: '',
  category: 'SaaS',
  description: '',
  previewImageUrl: '/src/assets/images/project_saas_dashboard_1796215170059.jpg',
  componentsCount: 60,
  formatLabel: 'Figma + React',
  priceLabel: '$79',
  demoUrl: '',
  tagsText: '',
  featured: true,
  isDemo: false,
  published: true,
  displayOrder: 1,
};

export const AdminUiKitsTab: React.FC<AdminUiKitsTabProps> = ({
  uiKits,
  authToken,
  onUpdated,
  openMediaPicker,
  notify,
}) => {
  const [editing, setEditing] = useState<typeof EMPTY_FORM | null>(null);
  const [saving, setSaving] = useState(false);

  const startNew = () => {
    setEditing({ ...EMPTY_FORM, displayOrder: uiKits.length + 1 });
  };

  const startEdit = (kit: UiKitItem) => {
    setEditing({
      id: kit.id,
      title: kit.title,
      slug: kit.slug,
      category: kit.category,
      description: kit.description,
      previewImageUrl: kit.previewImageUrl,
      componentsCount: kit.componentsCount,
      formatLabel: kit.formatLabel,
      priceLabel: kit.priceLabel,
      demoUrl: kit.demoUrl,
      tagsText: kit.tags.join(', '),
      featured: kit.featured,
      isDemo: kit.isDemo,
      published: kit.published,
      displayOrder: kit.displayOrder,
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
        isUpdate ? `/api/admin/ui-kits/${editing.id}` : '/api/admin/ui-kits',
        {
          method: isUpdate ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json()) as { uiKits?: UiKitItem[]; error?: string };
      if (!res.ok || !data.uiKits) {
        notify(data.error || 'Failed to save UI Kit.');
        return;
      }
      onUpdated(data.uiKits);
      setEditing(null);
      notify(isUpdate ? 'UI Kit updated.' : 'UI Kit created.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, title: string) => {
    const res = await fetch(`/api/admin/ui-kits/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = (await res.json()) as { uiKits?: UiKitItem[] };
    if (res.ok && data.uiKits) {
      onUpdated(data.uiKits);
      notify(`Deleted "${title}".`);
    }
  };

  const togglePublish = async (kit: UiKitItem) => {
    const res = await fetch(`/api/admin/ui-kits/${kit.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ ...kit, published: !kit.published }),
    });
    const data = (await res.json()) as { uiKits?: UiKitItem[] };
    if (res.ok && data.uiKits) {
      onUpdated(data.uiKits);
      notify(kit.published ? 'UI Kit hidden.' : 'UI Kit published.');
    }
  };

  if (editing) {
    return (
      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-2xl border border-white/10 bg-[#05080D] p-6"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-4">
          <h2 className="font-display text-xl font-semibold text-white">
            {editing.id ? 'Edit UI Kit' : 'New UI Kit'}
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

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">UI Kit Title *</label>
            <input
              type="text"
              required
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Category</label>
            <select
              value={editing.category}
              onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
            >
              {UI_KIT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Format Label</label>
            <input
              type="text"
              value={editing.formatLabel}
              onChange={(e) => setEditing({ ...editing, formatLabel: e.target.value })}
              className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Price Label</label>
              <input
                type="text"
                value={editing.priceLabel}
                onChange={(e) => setEditing({ ...editing, priceLabel: e.target.value })}
                className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Components</label>
              <input
                type="number"
                value={editing.componentsCount}
                onChange={(e) =>
                  setEditing({ ...editing, componentsCount: Number(e.target.value) })
                }
                className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
              />
            </div>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Description *</label>
          <textarea
            rows={3}
            required
            value={editing.description}
            onChange={(e) => setEditing({ ...editing, description: e.target.value })}
            className="w-full rounded-lg border border-white/15 bg-[#020305] p-3 text-sm text-white"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Preview Image</label>
            <div className="flex items-center gap-3">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-[#020305]">
                <SafeImage
                  src={editing.previewImageUrl}
                  alt="Preview"
                  className="h-full w-full object-cover"
                />
              </div>
              <button
                type="button"
                onClick={() =>
                  openMediaPicker((url) =>
                    setEditing((prev) => (prev ? { ...prev, previewImageUrl: url } : null))
                  )
                }
                className="inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-[#008CFF]/50 bg-[#071426] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#008CFF]"
              >
                <ImagePlus className="h-3.5 w-3.5" />
                <span>Choose Image</span>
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
              className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-4 sm:grid-cols-4">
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
            <span>Featured</span>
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
            <span>Demo Entry</span>
          </label>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#008CFF] px-6 py-2 text-sm font-semibold text-white hover:bg-[#009DFF] disabled:opacity-60"
          >
            <Check className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save UI Kit'}</span>
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">UI Kit Library</h2>
          <p className="text-sm text-[#DCE5EF]/75">
            Manage UI kits showcased on /ui-kit and featured on the homepage.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#008CFF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#009DFF]"
        >
          <Plus className="h-4 w-4" />
          <span>Add UI Kit</span>
        </button>
      </div>

      <div className="space-y-3">
        {uiKits.map((kit) => (
          <div
            key={kit.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#05080D] p-4 sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-4">
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-lg border border-white/10">
                <SafeImage
                  src={kit.previewImageUrl}
                  alt={kit.title}
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#DCE5EF]/70">
                  <span className="font-semibold text-[#BFEAFF]">{kit.category}</span>
                  <span>·</span>
                  <span className="tabular-nums">{kit.componentsCount} components</span>
                  <span>·</span>
                  <span className="font-mono text-white">{kit.priceLabel}</span>
                  <span>·</span>
                  <span className={kit.published ? 'text-emerald-400' : 'text-[#DCE5EF]/50'}>
                    {kit.published ? 'Published' : 'Hidden'}
                  </span>
                </div>
                <h3 className="font-display text-base font-semibold text-white">{kit.title}</h3>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => togglePublish(kit)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-[#DCE5EF] hover:border-[#008CFF]"
              >
                {kit.published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>{kit.published ? 'Hide' : 'Publish'}</span>
              </button>
              <button
                type="button"
                onClick={() => startEdit(kit)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white hover:border-[#008CFF]"
              >
                <Edit3 className="h-3.5 w-3.5 text-[#009DFF]" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(kit.id, kit.title)}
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
