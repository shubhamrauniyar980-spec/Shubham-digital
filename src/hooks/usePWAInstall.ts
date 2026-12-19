/**
 * ============================================================================
 * PWA INSTALL HOOK & README
 * ============================================================================
 * HOW TO TEST INSTALLABILITY:
 * 1. Serve the site over HTTPS in production (localhost also works for dev).
 * 2. Ensure `sw.js` and `manifest.webmanifest` are served from the site root
 *    (`/sw.js` and `/manifest.webmanifest`).
 * 3. In Chrome DevTools:
 *    - Application -> Manifest: verify name, short_name, icons, and start_url.
 *    - Application -> Service Workers: confirm `sw.js` is activated & running.
 *    - Lighthouse -> Run "Progressive Web App" / "Installable" audit.
 * ============================================================================
 */

import { useCallback, useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

const SKIP_STORAGE_KEY = 'sds_pwa_skip_until';
const INSTALLED_STORAGE_KEY = 'sds_pwa_installed';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function safeGetStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function checkStandaloneMode(): boolean {
  if (typeof window === 'undefined') return false;
  const standaloneMedia = window.matchMedia?.('(display-mode: standalone)').matches ?? false;
  const iosStandalone =
    (window.navigator as unknown as { standalone?: boolean }).standalone === true;
  return standaloneMedia || iosStandalone;
}

function checkIsIosSafari(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = window.navigator.userAgent.toLowerCase();
  const isIosDevice = /iphone|ipad|ipod/.test(ua);
  const isSafari = /safari/.test(ua) && !/crios|fxios|edgios|opr/.test(ua);
  return isIosDevice && isSafari;
}

function checkIsEmbeddedIframe(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.self !== window.top;
  } catch {
    return true;
  }
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(() => {
    if (typeof window !== 'undefined' && window.__sdsDeferredInstallPrompt) {
      return window.__sdsDeferredInstallPrompt as BeforeInstallPromptEvent;
    }
    return null;
  });
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    return checkStandaloneMode() || safeGetStorage(INSTALLED_STORAGE_KEY) === '1';
  });
  const [isStandalone, setIsStandalone] = useState<boolean>(() => checkStandaloneMode());
  const [isIOS, setIsIOS] = useState<boolean>(() => checkIsIosSafari());
  const [isEmbedded, setIsEmbedded] = useState<boolean>(() => checkIsEmbeddedIframe());
  const [installedToastVisible, setInstalledToastVisible] = useState(false);

  useEffect(() => {
    setIsStandalone(checkStandaloneMode());
    setIsIOS(checkIsIosSafari());
    setIsEmbedded(checkIsEmbeddedIframe());

    if (checkStandaloneMode()) {
      setIsInstalled(true);
    }

    if (window.__sdsDeferredInstallPrompt) {
      setDeferredPrompt(window.__sdsDeferredInstallPrompt as BeforeInstallPromptEvent);
    }

    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      window.__sdsDeferredInstallPrompt = event;
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };

    const handleAppInstalled = () => {
      safeSetStorage(INSTALLED_STORAGE_KEY, '1');
      window.__sdsDeferredInstallPrompt = null;
      setIsInstalled(true);
      setDeferredPrompt(null);
      setInstalledToastVisible(true);
      setTimeout(() => setInstalledToastVisible(false), 4000);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const isWithinSkipCooldown = useCallback((): boolean => {
    const raw = safeGetStorage(SKIP_STORAGE_KEY);
    if (!raw) return false;
    const until = Number(raw);
    return Number.isFinite(until) && Date.now() < until;
  }, []);

  const dismissForSevenDays = useCallback(() => {
    safeSetStorage(SKIP_STORAGE_KEY, String(Date.now() + SEVEN_DAYS_MS));
  }, []);

  const promptInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | 'unavailable'> => {
    const promptEvent =
      deferredPrompt ?? (window.__sdsDeferredInstallPrompt as BeforeInstallPromptEvent | null);
    if (!promptEvent) return 'unavailable';
    await promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === 'accepted') {
      safeSetStorage(INSTALLED_STORAGE_KEY, '1');
      window.__sdsDeferredInstallPrompt = null;
      setIsInstalled(true);
      setDeferredPrompt(null);
      setInstalledToastVisible(true);
      setTimeout(() => setInstalledToastVisible(false), 4000);
      return 'accepted';
    }
    return 'dismissed';
  }, [deferredPrompt]);

  const canInstall = !isInstalled && !isStandalone && (Boolean(deferredPrompt) || isIOS);

  return {
    canInstall,
    canPromptNative: Boolean(deferredPrompt),
    isInstalled: isInstalled || isStandalone,
    isIOS,
    isEmbedded,
    installedToastVisible,
    isWithinSkipCooldown,
    dismissForSevenDays,
    promptInstall,
  };
}
