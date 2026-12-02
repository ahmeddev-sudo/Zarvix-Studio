import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

export const IntroLoader: React.FC<{ logoUrl?: string }> = ({
  logoUrl = '/assets/aistudio/logo_7e87c921.png',
}) => {
  const [visible, setVisible] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return false;
    if (window.location.pathname.startsWith('/admin')) return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return true;
  });

  useEffect(() => {
    if (!visible) return;
    const timer = window.setTimeout(() => setVisible(false), 620);
    return () => window.clearTimeout(timer);
  }, [visible]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#020305]"
          aria-hidden="true"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center gap-4"
          >
            <div className="h-20 w-20 overflow-hidden rounded-xl border border-[#008CFF]/35 shadow-[0_0_32px_rgba(0,140,255,0.28)]">
              <img
                src={logoUrl}
                alt="ZARVIX STUDIO"
                className="h-full w-full object-cover"
                referrerPolicy="no-referrer"
              />
            </div>
            <span className="font-display text-sm font-semibold tracking-[0.28em] text-[#DCE5EF]">
              ZARVIX STUDIO
            </span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
