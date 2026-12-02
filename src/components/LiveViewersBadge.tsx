import React from 'react';
import { Eye } from 'lucide-react';
import { useSiteSettings, useStudio } from '../context/StudioContext';

export const LiveViewersBadge: React.FC = () => {
  const { activeViewers } = useStudio();
  const settings = useSiteSettings();

  if (settings && settings.liveViewersEnabled === false) {
    return null;
  }

  return (
    <div
      data-testid="live-viewers-badge"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-40 inline-flex items-center gap-2 rounded-lg border border-[#008CFF]/35 bg-[#05080D]/92 px-3 py-1.5 text-xs font-medium text-[#DCE5EF] shadow-[0_8px_24px_rgba(0,0,0,0.45)] backdrop-blur-md"
    >
      <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
      <Eye className="h-3.5 w-3.5 text-[#009DFF]" aria-hidden="true" />
      <span className="tabular-nums text-white font-semibold">{activeViewers}</span>
      <span className="text-[#BFEAFF]">
        {activeViewers === 1 ? 'Live Viewer' : 'Live Viewers'}
      </span>
    </div>
  );
};
