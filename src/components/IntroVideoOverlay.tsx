import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { SkipForward } from 'lucide-react';

interface IntroVideoOverlayProps {
  externalVideoUrl?: string | null;
  onExternalComplete?: () => void;
}

export function IntroVideoOverlay({
  externalVideoUrl = null,
  onExternalComplete,
}: IntroVideoOverlayProps) {
  const [videoSrc, setVideoSrc] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (externalVideoUrl) {
      setVideoSrc(externalVideoUrl);
      setVisible(true);
      return;
    }

    const alreadyPlayed = sessionStorage.getItem('sds_intro_played') === 'true';
    if (alreadyPlayed) return;

    let cancelled = false;
    async function checkIntroVideo() {
      const candidates = ['/intro.mp4', '/intro.webm'];
      for (const candidate of candidates) {
        try {
          const response = await fetch(candidate, { method: 'HEAD' });
          const contentType = response.headers.get('content-type') ?? '';
          if (response.ok && contentType.startsWith('video/')) {
            if (!cancelled) {
              setVideoSrc(candidate);
              setVisible(true);
            }
            return;
          }
        } catch {
          // No intro video present; continue cleanly to main site
        }
      }
    }

    void checkIntroVideo();
    return () => {
      cancelled = true;
    };
  }, [externalVideoUrl]);

  const handleDismiss = () => {
    if (!externalVideoUrl) {
      sessionStorage.setItem('sds_intro_played', 'true');
    }
    if (videoRef.current) {
      videoRef.current.pause();
    }
    setVisible(false);
    onExternalComplete?.();
  };

  return (
    <AnimatePresence>
      {visible && videoSrc && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="fixed inset-0 z-50 bg-[#0D0D0D] flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label="Studio intro video"
        >
          <video
            ref={videoRef}
            src={videoSrc}
            muted
            autoPlay
            playsInline
            onEnded={handleDismiss}
            onError={handleDismiss}
            className="w-full h-full max-w-6xl max-h-[90vh] object-contain rounded-lg"
          />

          <button
            type="button"
            onClick={handleDismiss}
            className="fixed top-5 right-5 sm:top-8 sm:right-8 inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#FAF6EC] text-[#111111] text-sm font-semibold shadow-lg hover:bg-[#D4A13E] transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4A13E]"
          >
            <span>Skip</span>
            <SkipForward className="w-4 h-4" aria-hidden="true" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
