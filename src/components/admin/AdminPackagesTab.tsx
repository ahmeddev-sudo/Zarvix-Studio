import React, { useState } from 'react';
import { Check, Edit3, Eye, EyeOff, Plus, Trash2, X } from 'lucide-react';
import type { PackageItem } from '../../types/studio';
import { slugify } from '../../utils/studioLogic';

interface AdminPackagesTabProps {
  packages: PackageItem[];
  authToken: string;
  onUpdated: (packages: PackageItem[]) => void;
  notify: (msg: string) => void;
}

const EMPTY_FORM = {
  id: 0,
  name: '',
  slug: '',
  subtitle: '',
  priceLabel: '$999',
  billingNote: 'One-time',
  featuresText: '',
  ctaText: 'Select Package',
  popular: false,
  published: true,
  displayOrder: 1,
};

export const AdminPackagesTab: React.FC<AdminPackagesTabProps> = ({
  packages,
  authToken,
  onUpdated,
  notify,
}) => {
  const [editing, setEditing] = useState<typeof EMPTY_FORM | null>(null);
  const [saving, setSaving] = useState(false);

  const startNew = () => {
    setEditing({ ...EMPTY_FORM, displayOrder: packages.length + 1 });
  };

  const startEdit = (pkg: PackageItem) => {
    setEditing({
      id: pkg.id,
      name: pkg.name,
      slug: pkg.slug,
      subtitle: pkg.subtitle,
      priceLabel: pkg.priceLabel,
      billingNote: pkg.billingNote,
      featuresText: pkg.features.join('\n'),
      ctaText: pkg.ctaText,
      popular: pkg.popular,
      published: pkg.published,
      displayOrder: pkg.displayOrder,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const payload = {
        ...editing,
        slug: editing.slug.trim() || slugify(editing.name),
        features: editing.featuresText
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean),
      };
      const isUpdate = editing.id > 0;
      const res = await fetch(
        isUpdate ? `/api/admin/packages/${editing.id}` : '/api/admin/packages',
        {
          method: isUpdate ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json()) as { packages?: PackageItem[]; error?: string };
      if (!res.ok || !data.packages) {
        notify(data.error || 'Failed to save package.');
        return;
      }
      onUpdated(data.packages);
      setEditing(null);
      notify(isUpdate ? 'Package updated.' : 'Package created.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    const res = await fetch(`/api/admin/packages/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = (await res.json()) as { packages?: PackageItem[] };
    if (res.ok && data.packages) {
      onUpdated(data.packages);
      notify(`Deleted "${name}".`);
    }
  };

  const togglePublish = async (pkg: PackageItem) => {
    const res = await fetch(`/api/admin/packages/${pkg.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ ...pkg, published: !pkg.published }),
    });
    const data = (await res.json()) as { packages?: PackageItem[] };
    if (res.ok && data.packages) {
      onUpdated(data.packages);
      notify(pkg.published ? 'Package hidden.' : 'Package published.');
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
            {editing.id ? 'Edit Package' : 'New Package'}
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
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Package Name *</label>
            <input
              type="text"
              required
              value={editing.name}
              onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Price Label *</label>
            <input
              type="text"
              required
              value={editing.priceLabel}
              onChange={(e) => setEditing({ ...editing, priceLabel: e.target.value })}
              placeholder="$1,499"
              className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Billing Note</label>
            <input
              type="text"
              value={editing.billingNote}
              onChange={(e) => setEditing({ ...editing, billingNote: e.target.value })}
              placeholder="One-time / Monthly"
              className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">CTA Button Label</label>
            <input
              type="text"
              value={editing.ctaText}
              onChange={(e) => setEditing({ ...editing, ctaText: e.target.value })}
              className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Short Subtitle</label>
          <input
            type="text"
            value={editing.subtitle}
            onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })}
            className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">
            Features (one per line)
          </label>
          <textarea
            rows={5}
            value={editing.featuresText}
            onChange={(e) => setEditing({ ...editing, featuresText: e.target.value })}
            className="w-full rounded-lg border border-white/15 bg-[#020305] p-3 text-sm text-white"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-4 sm:grid-cols-3">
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
              checked={editing.popular}
              onChange={(e) => setEditing({ ...editing, popular: e.target.checked })}
              className="h-4 w-4 accent-[#008CFF]"
            />
            <span>Mark as Popular</span>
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
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#008CFF] px-6 py-2 text-sm font-semibold text-white hover:bg-[#009DFF] disabled:opacity-60"
          >
            <Check className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Package'}</span>
          </button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">Packages Management</h2>
          <p className="text-sm text-[#DCE5EF]/75">
            Create, reorder, price, or highlight studio agency packages shown on /packages and Homepage.
          </p>
        </div>
        <button
          type="button"
          onClick={startNew}
          className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#008CFF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#009DFF]"
        >
          <Plus className="h-4 w-4" />
          <span>Add Package</span>
        </button>
      </div>

      <div className="space-y-3">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#05080D] p-4 sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#DCE5EF]/70">
                <span className="font-semibold text-[#BFEAFF] tabular-nums">{pkg.priceLabel}</span>
                <span>·</span>
                <span>Order #{pkg.displayOrder}</span>
                {pkg.popular && (
                  <>
                    <span>·</span>
                    <span className="text-[#009DFF]">Popular</span>
                  </>
                )}
                <span>·</span>
                <span className={pkg.published ? 'text-emerald-400' : 'text-[#DCE5EF]/50'}>
                  {pkg.published ? 'Published' : 'Hidden'}
                </span>
              </div>
              <h3 className="font-display text-base font-semibold text-white">{pkg.name}</h3>
              <p className="text-xs text-[#DCE5EF]/65">{pkg.subtitle}</p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => togglePublish(pkg)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-[#DCE5EF] hover:border-[#008CFF]"
              >
                {pkg.published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>{pkg.published ? 'Hide' : 'Publish'}</span>
              </button>
              <button
                type="button"
                onClick={() => startEdit(pkg)}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white hover:border-[#008CFF]"
              >
                <Edit3 className="h-3.5 w-3.5 text-[#009DFF]" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(pkg.id, pkg.name)}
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
