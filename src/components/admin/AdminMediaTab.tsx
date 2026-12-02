import React, { useRef, useState } from 'react';
import { Check, Copy, Loader2, RefreshCw, Trash2, Upload } from 'lucide-react';
import type { MediaAsset } from '../../types/studio';
import { SafeImage } from '../SafeImage';

interface AdminMediaTabProps {
  media: MediaAsset[];
  authToken: string;
  onUpdated: (media: MediaAsset[]) => void;
  notify: (msg: string) => void;
}

export const AdminMediaTab: React.FC<AdminMediaTabProps> = ({
  media,
  authToken,
  onUpdated,
  notify,
}) => {
  const uploadInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [replacingId, setReplacingId] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [altEdits, setAltEdits] = useState<Record<number, string>>({});

  const uploadDataUrl = (file: File, replaceId?: number) => {
    setUploading(true);
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await fetch('/api/admin/media/upload', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            dataUrl: reader.result,
            originalName: file.name,
            altText: file.name.replace(/\.[^.]+$/, ''),
            replaceId,
          }),
        });
        const data = (await res.json()) as { media?: MediaAsset[]; error?: string };
        if (!res.ok || !data.media) {
          notify(data.error || 'Image upload failed.');
          return;
        }
        onUpdated(data.media);
        notify(replaceId ? 'Image replaced.' : 'Image uploaded to media storage.');
      } finally {
        setUploading(false);
        setReplacingId(null);
      }
    };
    reader.readAsDataURL(file);
  };

  const saveAltText = async (asset: MediaAsset) => {
    const nextAlt = altEdits[asset.id] ?? asset.altText;
    const res = await fetch(`/api/admin/media/${asset.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authToken}`,
      },
      body: JSON.stringify({ altText: nextAlt }),
    });
    const data = (await res.json()) as { media?: MediaAsset[] };
    if (res.ok && data.media) {
      onUpdated(data.media);
      notify('Alt text updated.');
    }
  };

  const handleDelete = async (asset: MediaAsset) => {
    const res = await fetch(`/api/admin/media/${asset.id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${authToken}` },
    });
    const data = (await res.json()) as { media?: MediaAsset[]; error?: string };
    if (!res.ok || !data.media) {
      notify(data.error || 'Cannot delete asset.');
      return;
    }
    onUpdated(data.media);
    notify(`Deleted "${asset.filename}".`);
  };

  const copyUrl = async (asset: MediaAsset) => {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopiedId(asset.id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      notify(asset.url);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-semibold text-white">Media Library</h2>
          <p className="text-sm text-[#DCE5EF]/75">
            Upload, preview, replace, manage alt text, or delete persistent studio media assets.
          </p>
        </div>

        <div>
          <input
            ref={uploadInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) uploadDataUrl(f);
              e.target.value = '';
            }}
            className="hidden"
          />
          <input
            ref={replaceInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp,image/gif"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f && replacingId) uploadDataUrl(f, replacingId);
              e.target.value = '';
            }}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => uploadInputRef.current?.click()}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#008CFF] px-4 py-2 text-sm font-semibold text-white hover:bg-[#009DFF] disabled:opacity-60"
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {media.map((asset) => (
          <div
            key={asset.id}
            className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#05080D]"
          >
            <div className="aspect-[4/3] w-full overflow-hidden bg-[#020305]">
              <SafeImage
                src={asset.url}
                alt={asset.altText || asset.filename}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between space-y-3 p-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-xs font-medium text-white">{asset.filename}</span>
                  {asset.isSystemAsset && (
                    <span className="text-[11px] text-[#BFEAFF]">System Asset</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={altEdits[asset.id] ?? asset.altText}
                    onChange={(e) => setAltEdits({ ...altEdits, [asset.id]: e.target.value })}
                    placeholder="Image alt text"
                    aria-label={`Alt text for ${asset.filename}`}
                    className="min-h-[34px] flex-1 rounded border border-white/15 bg-[#020305] px-2.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() => saveAltText(asset)}
                    aria-label={`Save alt text for ${asset.filename}`}
                    className="inline-flex h-[34px] items-center rounded border border-white/15 px-2.5 text-xs text-[#BFEAFF] hover:border-[#008CFF]"
                  >
                    <Check className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                <button
                  type="button"
                  onClick={() => copyUrl(asset)}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded border border-white/15 px-2.5 text-xs text-[#DCE5EF] hover:border-[#008CFF]"
                >
                  {copiedId === asset.id ? (
                    <Check className="h-3 w-3 text-emerald-400" />
                  ) : (
                    <Copy className="h-3 w-3" />
                  )}
                  <span>{copiedId === asset.id ? 'Copied' : 'Copy URL'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setReplacingId(asset.id);
                    replaceInputRef.current?.click();
                  }}
                  className="inline-flex min-h-[32px] items-center gap-1 rounded border border-white/15 px-2.5 text-xs text-[#DCE5EF] hover:border-[#008CFF]"
                >
                  <RefreshCw className="h-3 w-3" />
                  <span>Replace</span>
                </button>

                {!asset.isSystemAsset && (
                  <button
                    type="button"
                    onClick={() => handleDelete(asset)}
                    className="inline-flex min-h-[32px] items-center gap-1 rounded border border-red-500/30 px-2.5 text-xs text-red-300 hover:bg-red-950/40"
                  >
                    <Trash2 className="h-3 w-3" />
                    <span>Delete</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
