import React, { useState } from 'react';
import { Check, ImagePlus, KeyRound } from 'lucide-react';
import type { SiteSettings } from '../../types/studio';
import { SafeImage } from '../SafeImage';

interface AdminSettingsTabProps {
  mode: 'appearance' | 'contact';
  settings: SiteSettings;
  authToken: string;
  onUpdated: (settings: SiteSettings) => void;
  openMediaPicker: (cb: (url: string) => void) => void;
  notify: (msg: string) => void;
}

export const AdminSettingsTab: React.FC<AdminSettingsTabProps> = ({
  mode,
  settings,
  authToken,
  onUpdated,
  openMediaPicker,
  notify,
}) => {
  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  const setField = <K extends keyof SiteSettings>(key: K, val: SiteSettings[K]) => {
    setForm((prev) => ({ ...prev, [key]: val }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { settings?: SiteSettings; error?: string };
      if (!res.ok || !data.settings) {
        notify(data.error || 'Failed to save settings.');
        return;
      }
      onUpdated(data.settings);
      notify('Settings saved and published to live website.');
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordUpdate = async () => {
    if (newPassword.length < 8) {
      notify('New password must be at least 8 characters.');
      return;
    }
    setUpdatingPassword(true);
    try {
      const res = await fetch('/api/admin/account', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        notify(data.error || 'Unable to update password.');
        return;
      }
      setCurrentPassword('');
      setNewPassword('');
      notify(data.message || 'Admin password updated.');
    } finally {
      setUpdatingPassword(false);
    }
  };

  const renderImageField = (label: string, key: keyof SiteSettings) => (
    <div className="rounded-xl border border-white/10 bg-[#020305] p-4">
      <label className="mb-2 block text-xs font-medium text-[#DCE5EF]">{label}</label>
      <div className="flex items-center gap-3">
        <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-white/15 bg-[#05080D]">
          <SafeImage src={String(form[key] || '')} alt={label} className="h-full w-full object-cover" />
        </div>
        <button
          type="button"
          onClick={() => openMediaPicker((url) => setField(key, url as SiteSettings[typeof key]))}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#008CFF]/45 bg-[#071426] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#008CFF]"
        >
          <ImagePlus className="h-3.5 w-3.5" />
          <span>Change</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <form onSubmit={handleSave} className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-white">
              {mode === 'appearance' ? 'Appearance & Brand Copy' : 'Contact, Notifications & SEO Settings'}
            </h2>
            <p className="text-sm text-[#DCE5EF]/75">
              {mode === 'appearance'
                ? 'Manage logos, hero poster banner, about visuals, and section copy.'
                : 'Manage contact channels, WhatsApp webhook notifications, live viewers badge, and SEO.'}
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#008CFF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#009DFF] disabled:opacity-60"
          >
            <Check className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
        </div>

        {mode === 'appearance' ? (
          <div className="space-y-8">
            <div className="rounded-2xl border border-white/10 bg-[#05080D] p-6 space-y-4">
              <h3 className="font-display text-lg font-semibold text-white">Brand Visuals & Images</h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
                {renderImageField('Main Website Logo', 'logoUrl')}
                {renderImageField('Footer Logo', 'footerLogoUrl')}
                {renderImageField('Favicon', 'faviconUrl')}
                {renderImageField('Homepage Hero Poster Banner', 'heroImageUrl')}
                {renderImageField('Cover Image', 'coverImageUrl')}
                {renderImageField('About Section Image', 'aboutImageUrl')}
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#05080D] p-6 space-y-5">
              <h3 className="font-display text-lg font-semibold text-white">About & Section Headings</h3>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">About Heading</label>
                <input
                  type="text"
                  value={form.aboutHeading}
                  onChange={(e) => setField('aboutHeading', e.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">About Description</label>
                <textarea
                  rows={3}
                  value={form.aboutDescription}
                  onChange={(e) => setField('aboutDescription', e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#020305] p-3 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Our Approach</label>
                  <textarea
                    rows={2}
                    value={form.aboutApproachText}
                    onChange={(e) => setField('aboutApproachText', e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-[#020305] p-3 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Our Mission</label>
                  <textarea
                    rows={2}
                    value={form.aboutMissionText}
                    onChange={(e) => setField('aboutMissionText', e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-[#020305] p-3 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Our Focus</label>
                  <textarea
                    rows={2}
                    value={form.aboutFocusText}
                    onChange={(e) => setField('aboutFocusText', e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-[#020305] p-3 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-8">
            <div className="rounded-2xl border border-white/10 bg-[#05080D] p-6 space-y-5">
              <h3 className="font-display text-lg font-semibold text-white">Agency Contact & WhatsApp Alerts</h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Agency Name</label>
                  <input
                    type="text"
                    value={form.agencyName}
                    onChange={(e) => setField('agencyName', e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Gmail / Contact Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setField('email', e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Phone Number</label>
                  <input
                    type="text"
                    value={form.phone}
                    onChange={(e) => setField('phone', e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">WhatsApp Number</label>
                  <input
                    type="text"
                    value={form.whatsappNumber}
                    onChange={(e) => setField('whatsappNumber', e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">WhatsApp URL</label>
                  <input
                    type="url"
                    value={form.whatsappLink}
                    onChange={(e) => setField('whatsappLink', e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">
                    WhatsApp Webhook URL (optional automated server relay)
                  </label>
                  <input
                    type="url"
                    value={form.whatsappWebhookUrl || ''}
                    onChange={(e) => setField('whatsappWebhookUrl', e.target.value)}
                    placeholder="https://hooks.example.com/whatsapp-relay"
                    className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Instagram URL</label>
                  <input
                    type="url"
                    value={form.instagramUrl}
                    onChange={(e) => setField('instagramUrl', e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Portfolio URL</label>
                  <input
                    type="url"
                    value={form.portfolioUrl}
                    onChange={(e) => setField('portfolioUrl', e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">
                    Physical Address (kept hidden on public site while blank)
                  </label>
                  <input
                    type="text"
                    value={form.physicalAddress}
                    onChange={(e) => setField('physicalAddress', e.target.value)}
                    placeholder="Leave blank to keep hidden"
                    className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#05080D] p-6 space-y-5">
              <h3 className="font-display text-lg font-semibold text-white">Working Hours</h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Working Days</label>
                  <input
                    type="text"
                    value={form.workingDays}
                    onChange={(e) => setField('workingDays', e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Opening Time</label>
                  <input
                    type="text"
                    value={form.openingTime}
                    onChange={(e) => setField('openingTime', e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Closing Time</label>
                  <input
                    type="text"
                    value={form.closingTime}
                    onChange={(e) => setField('closingTime', e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Timezone Label</label>
                  <input
                    type="text"
                    value={form.timezoneLabel}
                    onChange={(e) => setField('timezoneLabel', e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3 text-sm text-white"
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#05080D] p-6 space-y-5">
              <h3 className="font-display text-lg font-semibold text-white">SEO, Live Viewers & Toggles</h3>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Website SEO Title</label>
                  <input
                    type="text"
                    value={form.seoTitle}
                    onChange={(e) => setField('seoTitle', e.target.value)}
                    className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">
                    Top Announcement Notice (optional)
                  </label>
                  <input
                    type="text"
                    value={form.announcementNotice}
                    onChange={(e) => setField('announcementNotice', e.target.value)}
                    placeholder="Leave blank to hide notice bar"
                    className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Meta Description</label>
                <textarea
                  rows={2}
                  value={form.seoDescription}
                  onChange={(e) => setField('seoDescription', e.target.value)}
                  className="w-full rounded-lg border border-white/15 bg-[#020305] p-3 text-sm text-white"
                />
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Footer Description</label>
                  <textarea
                    rows={2}
                    value={form.footerDescription}
                    onChange={(e) => setField('footerDescription', e.target.value)}
                    className="w-full rounded-lg border border-white/15 bg-[#020305] p-3 text-sm text-white"
                  />
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">Copyright Text</label>
                    <input
                      type="text"
                      value={form.copyrightText}
                      onChange={(e) => setField('copyrightText', e.target.value)}
                      className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
                    />
                  </div>
                  <label className="flex items-center gap-2.5 text-sm text-[#DCE5EF]">
                    <input
                      type="checkbox"
                      checked={form.contactFormEnabled}
                      onChange={(e) => setField('contactFormEnabled', e.target.checked)}
                      className="h-4 w-4 accent-[#008CFF]"
                    />
                    <span>Enable public contact inquiry form</span>
                  </label>
                  <label className="flex items-center gap-2.5 text-sm text-[#DCE5EF]">
                    <input
                      type="checkbox"
                      checked={form.liveViewersEnabled !== false}
                      onChange={(e) => setField('liveViewersEnabled', e.target.checked)}
                      className="h-4 w-4 accent-[#008CFF]"
                    />
                    <span>Show live viewers counter on public website</span>
                  </label>
                </div>
              </div>
              {renderImageField('Social Sharing OG Image', 'socialShareImageUrl')}
            </div>
          </div>
        )}
      </form>

      {/* Admin Security Card (only shown in settings mode) */}
      {mode === 'contact' && (
        <div className="rounded-2xl border border-white/10 bg-[#05080D] p-6 space-y-4">
          <div className="flex items-center gap-2 text-white">
            <KeyRound className="h-4 w-4 text-[#009DFF]" />
            <h3 className="font-display text-lg font-semibold">Admin Account Password</h3>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:items-end">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">
                Current Password
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#DCE5EF]">
                New Password (min 8 chars)
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="min-h-[40px] w-full rounded-lg border border-white/15 bg-[#020305] px-3.5 text-sm text-white"
              />
            </div>
            <button
              type="button"
              onClick={handlePasswordUpdate}
              disabled={updatingPassword}
              className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-[#008CFF]/60 bg-[#071426] px-4 text-xs font-semibold text-white hover:bg-[#008CFF]"
            >
              {updatingPassword ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
