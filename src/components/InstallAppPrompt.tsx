import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Download, ExternalLink, PlusSquare, Share, X } from 'lucide-react';
import { UI_COPY, type AppLanguage } from '../i18n/translations';
import { LOGO_PATH } from '../data/studioData';

interface InstallAppPromptProps {
  language: AppLanguage;
  canInstall: boolean;
  canPromptNative: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  isEmbedded?: boolean;
  installedToastVisible: boolean;
  isWithinSkipCooldown: () => boolean;
  dismissForSevenDays: () => void;
  promptInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  suppressPopup: boolean;
  manualOpenSignal: number;
}

export function InstallAppPrompt({
  language,
  canInstall,
  canPromptNative,
  isInstalled,
  isIOS,
  isEmbedded = false,
  installedToastVisible,
  isWithinSkipCooldown,
  dismissForSevenDays,
  promptInstall,
  suppressPopup,
  manualOpenSignal,
}: InstallAppPromptProps) {
  const [visible, setVisible] = useState(false);
  const [manualTriggered, setManualTriggered] = useState(false);
  const [installing, setInstalling] = useState(false);
  const copy = UI_COPY[language];

  // Auto-open after ~3 seconds when eligible and not suppressed
  useEffect(() => {
    if (isInstalled || !canInstall || suppressPopup || isWithinSkipCooldown()) {
      return;
    }

    const timer = window.setTimeout(() => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      const userIsTyping =
        activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select';
      if (!userIsTyping && !suppressPopup && !isWithinSkipCooldown()) {
        setManualTriggered(false);
        setVisible(true);
      }
    }, 3000);

    return () => window.clearTimeout(timer);
  }, [canInstall, isInstalled, isWithinSkipCooldown, suppressPopup]);

  // Hide immediately if order confirmation or admin login typing becomes active
  useEffect(() => {
    if (suppressPopup && visible) {
      setVisible(false);
    }
  }, [suppressPopup, visible]);

  // Allow 3-dot menu or footer "Install app" button to open the prompt manually anytime
  useEffect(() => {
    if (manualOpenSignal > 0 && !isInstalled) {
      if (canPromptNative) {
        void (async () => {
          setInstalling(true);
          const result = await promptInstall();
          setInstalling(false);
          if (result === 'dismissed') {
            setManualTriggered(true);
            setVisible(true);
          }
        })();
      } else {
        setManualTriggered(true);
        setVisible(true);
      }
    }
  }, [manualOpenSignal, isInstalled, canPromptNative, promptInstall]);

  // Escape key closes the prompt cleanly
  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismissForSevenDays();
        setVisible(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, dismissForSevenDays]);

  const handleSkip = () => {
    dismissForSevenDays();
    setVisible(false);
  };

  const handleInstallClick = async () => {
    if (!canPromptNative) {
      dismissForSevenDays();
      setVisible(false);
      return;
    }
    setInstalling(true);
    const result = await promptInstall();
    setInstalling(false);
    if (result === 'accepted') {
      setVisible(false);
    } else {
      dismissForSevenDays();
      setVisible(false);
    }
  };

  const showPromptCard =
    visible && !isInstalled && !suppressPopup && (canInstall || manualTriggered);

  return (
    <>
      <AnimatePresence>
        {showPromptCard && (
          <motion.aside
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            role="dialog"
            aria-modal="false"
            aria-label={copy.pwaTitle}
            className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:right-6 sm:bottom-6 z-40 sm:w-[410px] rounded-2xl bg-[#0b0b0b] text-[#FAF6EC] border border-[#c9a227]/45 shadow-[0_24px_60px_-15px_rgba(0,0,0,0.65)] p-5"
          >
            <button
              type="button"
              onClick={handleSkip}
              aria-label={copy.pwaCloseLabel}
              className="absolute top-3 right-3 min-w-[36px] min-h-[36px] rounded-lg flex items-center justify-center text-[#FAF6EC]/60 hover:text-[#FAF6EC] hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex items-start gap-3.5 pr-7">
              <div className="w-12 h-12 rounded-xl bg-[#FDF9EE] p-1 shrink-0 border border-[#c9a227]/40">
                <img
                  src={LOGO_PATH}
                  alt="Shubham Digital Studio"
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>

              <div className="min-w-0">
                <h3 className="font-display text-base font-bold text-[#FAF6EC] leading-snug">
                  {copy.pwaTitle}
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-[#FAF6EC]/75 leading-relaxed">
                  {copy.pwaSubtitle}
                </p>
              </div>
            </div>

            {!canPromptNative ? (
              <div className="mt-4 pt-3.5 border-t border-white/10 space-y-3">
                <div className="flex items-center gap-2.5 text-xs sm:text-sm text-[#F2C96B] bg-white/5 rounded-xl px-3.5 py-2.5">
                  <Share className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isIOS ? copy.pwaIosStep : copy.pwaBrowserStep}</span>
                  {isIOS && <PlusSquare className="w-4 h-4 shrink-0" aria-hidden="true" />}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5">
                  {isEmbedded ? (
                    <>
                      <button
                        type="button"
                        onClick={handleSkip}
                        className="min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-[#FAF6EC]/70 hover:text-[#FAF6EC] transition-colors cursor-pointer"
                      >
                        {copy.pwaSkip}
                      </button>
                      <a
                        href={typeof window !== 'undefined' ? window.location.href : '/'}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setVisible(false)}
                        className="inline-flex items-center gap-2 min-h-[40px] px-5 py-2 rounded-xl bg-[#c9a227] text-[#0b0b0b] text-xs sm:text-sm font-bold hover:bg-[#e0b93e] transition-colors"
                      >
                        <ExternalLink className="w-4 h-4" aria-hidden="true" />
                        <span>{copy.pwaOpenDirectTab}</span>
                      </a>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={handleSkip}
                      className="min-h-[40px] px-5 py-2 rounded-xl bg-[#c9a227] text-[#0b0b0b] text-xs sm:text-sm font-bold hover:bg-[#e0b93e] transition-colors cursor-pointer"
                    >
                      {copy.pwaGotIt}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-4 pt-3.5 border-t border-white/10 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleSkip}
                  className="min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-[#FAF6EC]/70 hover:text-[#FAF6EC] transition-colors cursor-pointer"
                >
                  {copy.pwaSkip}
                </button>
                <button
                  type="button"
                  onClick={handleInstallClick}
                  disabled={installing}
                  className="inline-flex items-center gap-2 min-h-[40px] px-5 py-2 rounded-xl bg-[#c9a227] text-[#0b0b0b] text-xs sm:text-sm font-bold hover:bg-[#e0b93e] transition-colors cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>{copy.pwaInstall}</span>
                </button>
              </div>
            )}
          </motion.aside>
        )}
      </AnimatePresence>

      {/* "App installed" Toast */}
      <AnimatePresence>
        {installedToastVisible && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#0b0b0b] text-[#FAF6EC] border border-[#c9a227]/60 shadow-lg text-sm font-semibold"
          >
            <CheckCircle2 className="w-4 h-4 text-[#c9a227]" aria-hidden="true" />
            <span>{copy.pwaInstalledToast}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
