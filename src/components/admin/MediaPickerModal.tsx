import React, { useRef, useState } from 'react';
import { Check, Loader2, Upload, X } from 'lucide-react';
import type { MediaAsset } from '../../types/studio';
import { SafeImage } from '../SafeImage';

interface MediaPickerModalProps {
  open: boolean;
  onClose: () => void;
  media: MediaAsset[];
  authToken: string;
  onSelect: (url: string, alt?: string) => void;
  onMediaUpdated: (media: MediaAsset[]) => void;
}

export const MediaPickerModal: React.FC<MediaPickerModalProps> = ({
  open,
  onClose,
  media,
  authToken,
  onSelect,
  onMediaUpdated,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError(null);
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
          }),
        });
        const data = (await res.json()) as { url?: string; media?: MediaAsset[]; error?: string };
        if (!res.ok || !data.url) {
          setUploadError(data.error || 'Upload failed.');
          return;
        }
        if (data.media) onMediaUpdated(data.media);
        onSelect(data.url, file.name);
        onClose();
      } catch {
        setUploadError('Network error while uploading image.');
      } finally {
        setUploading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Select or Upload Media"
      className="fixed inset-0 z-[130] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
    >
      <div className="flex max-h-[85vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#05080D]">
        <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
          <h2 className="font-display text-lg font-semibold text-white">Media Library</h2>
          <div className="flex items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-[38px] items-center gap-2 rounded-lg bg-[#008CFF] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[#009DFF] disabled:opacity-60"
            >
              {uploading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              <span>{uploading ? 'Uploading...' : 'Upload New Image'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close media picker"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-[#DCE5EF] hover:border-[#008CFF]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {uploadError && (
          <div className="border-b border-red-500/30 bg-red-950/40 px-6 py-2.5 text-xs text-red-200">
            {uploadError}
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 overflow-y-auto p-6 sm:grid-cols-3 md:grid-cols-4">
          {media.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelect(item.url, item.altText || item.filename);
                onClose();
              }}
              className="group relative overflow-hidden rounded-xl border border-white/10 bg-[#020305] text-left transition-colors hover:border-[#008CFF]"
            >
              <div className="aspect-[4/3] w-full overflow-hidden">
                <SafeImage
                  src={item.url}
                  alt={item.altText || item.filename}
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between gap-2 px-2.5 py-2">
                <span className="truncate text-xs text-[#DCE5EF]/80">{item.filename}</span>
                <Check className="h-3.5 w-3.5 shrink-0 text-[#008CFF] opacity-0 transition-opacity group-hover:opacity-100" />
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
