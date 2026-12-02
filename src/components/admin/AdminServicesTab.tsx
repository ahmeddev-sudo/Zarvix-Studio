import React, { useState } from 'react';
import { Check, Edit3, Eye, EyeOff, Plus, Trash2, X } from 'lucide-react';
import type { ProcessStep, ServiceItem } from '../../types/studio';
import { SERVICE_ICON_OPTIONS, ServiceIcon } from '../ServiceIcon';

interface AdminServicesTabProps {
  services: ServiceItem[];
  processSteps: ProcessStep[];
  authToken: string;
  onServicesUpdated: (services: ServiceItem[]) => void;
  onProcessUpdated: (steps: ProcessStep[]) => void;
  notify: (msg: string) => void;
}

const EMPTY_SERVICE = {
  id: 0,
  title: '',
  description: '',
  deliverablesText: '',
  iconName: 'Globe',
  displayOrder: 1,
  published: true,
};

export const AdminServicesTab: React.FC<AdminServicesTabProps> = ({
  services,
  processSteps,
  authToken,
  onServicesUpdated,
  onProcessUpdated,
  notify,
}) => {
  const [editing, setEditing] = useState<typeof EMPTY_SERVICE | null>(null);
  const [saving, setSaving] = useState(false);
  const [stepDrafts, setStepDrafts] = useState<ProcessStep[]>(processSteps);

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const payload = {
        ...editing,
        deliverables: editing.deliverablesText
          .split('\n')
          .map((d) => d.trim())
          .filter(Boolean),
      };
      const isUpdate = editing.id > 0;
      const res = await fetch(
        isUpdate ? `/api/admin/services/${editing.id}` : '/api/admin/services',
        {
          method: isUpdate ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify(payload),
        }
      );
      const data = (await res.json()) as { services?: ServiceItem[]; error?: string };
      if (!res.ok || !data.services) {
        notify(data.error || 'Failed to save service.');
        return;
      }
      onServicesUpdated(data.services);
      setEditing(null);
      notify(isUpdate ? 'Service updated.' : 'Service created.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteService = async (id: number, title: string) => {
    const res = await fetch(`/api/admin/services/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = (await res.json()) as { services?: ServiceItem[] };
    if (res.ok && data.services) {
      onServicesUpdated(data.services);
      notify(`Deleted service "${title}".`);
    }
  };

  const togglePublish = async (s: ServiceItem) => {
    const res = await fetch(`/api/admin/services/${s.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ ...s, published: !s.published }),
    });
    const data = (await res.json()) as { services?: ServiceItem[] };
    if (res.ok && data.services) {
      onServicesUpdated(data.services);
      notify(s.published ? 'Service unpublished.' : 'Service published.');
    }
  };

  const saveStep = async (step: ProcessStep) => {
    const res = await fetch(`/api/admin/process/${step.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify(step),
    });
    const data = (await res.json()) as { processSteps?: ProcessStep[] };
    if (res.ok && data.processSteps) {
      setStepDrafts(data.processSteps);
      onProcessUpdated(data.processSteps);
      notify(`Updated process step ${step.stepNumber}.`);
    }
  };

  return (
    <div className="space-y-10">
      {/* Services CRUD */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">Services Management</h2>
            <p className="text-sm text-[#DCE5EF]/75">
              Add, edit, reorder, or publish services shown across the homepage and inquiry selector.
            </p>
          </div>
          {!editing && (
            <button
              type="button"
              onClick={() => setEditing({ ...EMPTY_SERVICE, displayOrder: services.length + 1 })}
              className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#008CFF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#009DFF]"
            >
              <Plus className="h-4 w-4" />
              <span>Add Service</span>
            </button>
          )}
        </div>

        {editing ? (
          <form
            onSubmit={handleSaveService}
            className="space-y-5 rounded-2xl border border-white/10 bg-[#05080D] p-6"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="font-display text-lg font-semibold text-white">
                {editing.id ? 'Edit Service' : 'New Service'}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-[#DCE5EF]"
              >
                <X className="h-3.5 w-3.5" />
                <span>Cancel</span>
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
              <div className="md:col-span-2">
                <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Service Title *</label>
                <input
                  type="text"
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Display Order</label>
                <input
                  type="number"
                  value={editing.displayOrder}
                  onChange={(e) => setEditing({ ...editing, displayOrder: Number(e.target.value) })}
                  className="min-h-[42px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Icon</label>
              <div className="flex flex-wrap gap-2">
                {SERVICE_ICON_OPTIONS.map((icon) => (
                  <button
                    key={icon}
                    type="button"
                    onClick={() => setEditing({ ...editing, iconName: icon })}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs ${
                      editing.iconName === icon
                        ? 'border-[#008CFF] bg-[#071426] text-white'
                        : 'border-white/15 bg-[#020305] text-[#DCE5EF]/75'
                    }`}
                  >
                    <ServiceIcon name={icon} className="h-3.5 w-3.5 text-[#009DFF]" />
                    <span>{icon}</span>
                  </button>
                ))}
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

            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">
                Key Deliverables (one per line)
              </label>
              <textarea
                rows={3}
                value={editing.deliverablesText}
                onChange={(e) => setEditing({ ...editing, deliverablesText: e.target.value })}
                placeholder="Custom Architecture&#10;SEO Optimization&#10;Responsive Layout"
                className="w-full rounded-lg border border-white/15 bg-[#020305] p-3 text-sm text-white"
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm text-[#DCE5EF]">
              <input
                type="checkbox"
                checked={editing.published}
                onChange={(e) => setEditing({ ...editing, published: e.target.checked })}
                className="h-4 w-4 accent-[#008CFF]"
              />
              <span>Published on website</span>
            </label>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#008CFF] px-6 py-2 text-sm font-semibold text-white hover:bg-[#009DFF]"
              >
                <Check className="h-4 w-4" />
                <span>{saving ? 'Saving...' : 'Save Service'}</span>
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-3">
            {services.map((svc) => (
              <div
                key={svc.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#05080D] p-4 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#008CFF]/35 bg-[#071426]">
                    <ServiceIcon name={svc.iconName} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#DCE5EF]/70">
                      <span>Order #{svc.displayOrder}</span>
                      <span>·</span>
                      <span className={svc.published ? 'text-emerald-400' : 'text-[#DCE5EF]/50'}>
                        {svc.published ? 'Published' : 'Unpublished'}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-semibold text-white">{svc.title}</h3>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => togglePublish(svc)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-[#DCE5EF] hover:border-[#008CFF]"
                  >
                    {svc.published ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{svc.published ? 'Hide' : 'Publish'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        id: svc.id,
                        title: svc.title,
                        description: svc.description,
                        deliverablesText: svc.deliverables.join('\n'),
                        iconName: svc.iconName,
                        displayOrder: svc.displayOrder,
                        published: svc.published,
                      })
                    }
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-white hover:border-[#008CFF]"
                  >
                    <Edit3 className="h-3.5 w-3.5 text-[#009DFF]" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteService(svc.id, svc.title)}
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-red-500/30 px-3 py-1.5 text-xs text-red-300 hover:bg-red-950/50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Our Process 4-Step Editor */}
      <div className="space-y-4 border-t border-white/10 pt-8">
        <div>
          <h3 className="font-display text-xl font-semibold text-white">Our Process Steps</h3>
          <p className="text-sm text-[#DCE5EF]/75">Edit the four studio workflow phases shown on the homepage.</p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {stepDrafts.map((step, idx) => (
            <div key={step.id} className="space-y-3 rounded-xl border border-white/10 bg-[#05080D] p-4">
              <div className="grid grid-cols-3 gap-3">
                <input
                  type="text"
                  value={step.stepNumber}
                  onChange={(e) => {
                    const copy = [...stepDrafts];
                    copy[idx] = { ...step, stepNumber: e.target.value };
                    setStepDrafts(copy);
                  }}
                  aria-label={`Step ${idx + 1} number`}
                  className="min-h-[38px] rounded-lg border border-white/15 bg-[#020305] px-3 font-mono text-xs text-[#BFEAFF]"
                />
                <input
                  type="text"
                  value={step.title}
                  onChange={(e) => {
                    const copy = [...stepDrafts];
                    copy[idx] = { ...step, title: e.target.value };
                    setStepDrafts(copy);
                  }}
                  aria-label={`Step ${idx + 1} title`}
                  className="col-span-2 min-h-[38px] rounded-lg border border-white/15 bg-[#020305] px-3 text-sm font-medium text-white"
                />
              </div>
              <textarea
                rows={2}
                value={step.description}
                onChange={(e) => {
                  const copy = [...stepDrafts];
                  copy[idx] = { ...step, description: e.target.value };
                  setStepDrafts(copy);
                }}
                aria-label={`Step ${idx + 1} description`}
                className="w-full rounded-lg border border-white/15 bg-[#020305] p-3 text-xs text-[#DCE5EF]"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => saveStep(stepDrafts[idx])}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg bg-[#071426] px-3 py-1.5 text-xs font-medium text-[#BFEAFF] hover:bg-[#008CFF] hover:text-white"
                >
                  <Check className="h-3.5 w-3.5" />
                  <span>Save Step</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
