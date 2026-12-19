import { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  ADMIN_EMAIL,
  ADMIN_USERNAME,
  OWNER_WHATSAPP,
  firebaseConfig,
} from './config/studioConfig';
import {
  mergeCatalogServices,
  type CatalogServiceItem,
} from './data/catalogData';
import {
  readStoredLanguage,
  saveStoredLanguage,
  type AppLanguage,
} from './i18n/translations';
import { auth, db } from './lib/firebase';
import {
  DEFAULT_STUDIO_SETTINGS,
  type StudioSettingsData,
} from './lib/orderHelpers';
import { usePWAInstall } from './hooks/usePWAInstall';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthPortal } from './components/AuthPortal';
import { CustomerDashboard, type UserProfileRecord } from './components/CustomerDashboard';
import { AdminPanel } from './components/AdminPanel';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
import { InstallAppPrompt } from './components/InstallAppPrompt';

export { OWNER_WHATSAPP, ADMIN_USERNAME, ADMIN_EMAIL, firebaseConfig };

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

const EMPTY_PROFILE: UserProfileRecord = {
  displayName: '',
  businessName: '',
  whatsappNumber: '',
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [language, setLanguage] = useState<AppLanguage>(() => readStoredLanguage());
  const [profile, setProfile] = useState<UserProfileRecord>(EMPTY_PROFILE);
  const [settings, setSettings] = useState<StudioSettingsData>({
    ...DEFAULT_STUDIO_SETTINGS,
    whatsappNumber: OWNER_WHATSAPP,
  });
  const [serviceOverrides, setServiceOverrides] = useState<Partial<CatalogServiceItem>[]>([]);

  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [adminLoginTyping, setAdminLoginTyping] = useState(false);
  const [manualInstallSignal, setManualInstallSignal] = useState(0);

  const pwa = usePWAInstall();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
      if (!firebaseUser) {
        setProfile(EMPTY_PROFILE);
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const handlePopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Load live Studio Settings (/settings/studio)
  useEffect(() => {
    const unsub = onSnapshot(
      doc(db, 'settings', 'studio'),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        const nextLang =
          data.defaultLanguage === 'ne' || data.defaultLanguage === 'ro'
            ? data.defaultLanguage
            : 'en';
        setSettings({
          whatsappNumber: String(data.whatsappNumber || OWNER_WHATSAPP),
          studioName: String(data.studioName || DEFAULT_STUDIO_SETTINGS.studioName),
          tagline: String(data.tagline || DEFAULT_STUDIO_SETTINGS.tagline),
          contactEmail: String(data.contactEmail || DEFAULT_STUDIO_SETTINGS.contactEmail),
          location: String(data.location || DEFAULT_STUDIO_SETTINGS.location),
          defaultLanguage: nextLang,
          announcement: String(data.announcement || ''),
          disabledCategories: Array.isArray(data.disabledCategories)
            ? data.disabledCategories.filter((c): c is string => typeof c === 'string')
            : [],
        });
      },
      () => {
        // Fallback to defaults silently if settings doc doesn't exist yet
      }
    );
    return unsub;
  }, []);

  // Load live Catalog Service overrides (/services)
  useEffect(() => {
    const unsub = onSnapshot(
      query(collection(db, 'services'), limit(100)),
      (snap) => {
        const list: Partial<CatalogServiceItem>[] = snap.docs.map((docSnap) => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setServiceOverrides(list);
      },
      () => {
        // Fallback to defaults cleanly
      }
    );
    return unsub;
  }, []);

  // Sync customer profile & preferredLanguage when signed in
  useEffect(() => {
    if (!user) return;
    const unsub = onSnapshot(
      doc(db, 'users', user.uid),
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data();
        const pref = data.preferredLanguage;
        setProfile({
          displayName: String(data.displayName || user.displayName || ''),
          businessName: String(data.businessName || ''),
          whatsappNumber: String(data.whatsappNumber || ''),
          preferredLanguage:
            pref === 'en' || pref === 'ne' || pref === 'ro' ? pref : undefined,
        });
        if (pref === 'en' || pref === 'ne' || pref === 'ro') {
          setLanguage(pref);
          saveStoredLanguage(pref);
        }
      },
      () => {
        // Non-blocking
      }
    );
    return unsub;
  }, [user]);

  const handleChangeLanguage = (nextLang: AppLanguage) => {
    setLanguage(nextLang);
    saveStoredLanguage(nextLang);
    if (user) {
      void setDoc(
        doc(db, 'users', user.uid),
        {
          uid: user.uid,
          email: user.email || '',
          displayName: profile.displayName || user.displayName || 'Client',
          preferredLanguage: nextLang,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      ).catch(() => {
        // Local persistence still works immediately
      });
    }
  };

  const navigateTo = (targetPath: string) => {
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
      setPathname(targetPath);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const catalogServices = useMemo(
    () => mergeCatalogServices(serviceOverrides, settings.disabledCategories),
    [serviceOverrides, settings.disabledCategories]
  );

  const onAdminRoute = isAdminPath(pathname);
  const isVerifiedAdmin =
    authReady &&
    Boolean(user) &&
    user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const suppressInstallPopup = adminLoginTyping || !authReady || onAdminRoute;

  return (
    <ErrorBoundary>
      {onAdminRoute ? (
        <AdminPanel
          user={user}
          authReady={authReady}
          onBackToSite={() => navigateTo('/')}
          onTypingStateChange={setAdminLoginTyping}
          settings={settings}
          services={catalogServices}
        />
      ) : !authReady ? (
        <div className="min-h-screen bg-[#102F25] text-[#F6F0E1] flex items-center justify-center p-6">
          <p className="font-mono text-xs tracking-wider uppercase text-[#E8CE78]">
            Loading Shubham Digital Studio...
          </p>
        </div>
      ) : !user ? (
        <AuthPortal
          language={language}
          onChangeLanguage={handleChangeLanguage}
          settings={settings}
        />
      ) : (
        <>
          <CustomerDashboard
            user={user}
            profile={profile}
            language={language}
            onChangeLanguage={handleChangeLanguage}
            settings={settings}
            services={catalogServices}
            isAppInstalled={pwa.isInstalled}
            onInstallAppClick={() => setManualInstallSignal((n) => n + 1)}
            isVerifiedAdmin={isVerifiedAdmin}
            onOpenAdmin={() => navigateTo('/admin')}
          />

          <FloatingWhatsAppButton
            whatsappNumber={settings.whatsappNumber}
            language={language}
          />
        </>
      )}

      {!onAdminRoute && (
        <InstallAppPrompt
          language={language}
          canInstall={pwa.canInstall}
          canPromptNative={pwa.canPromptNative}
          isInstalled={pwa.isInstalled}
          isIOS={pwa.isIOS}
          isEmbedded={pwa.isEmbedded}
          installedToastVisible={pwa.installedToastVisible}
          isWithinSkipCooldown={pwa.isWithinSkipCooldown}
          dismissForSevenDays={pwa.dismissForSevenDays}
          promptInstall={pwa.promptInstall}
          suppressPopup={suppressInstallPopup}
          manualOpenSignal={manualInstallSignal}
        />
      )}
    </ErrorBoundary>
  );
}
