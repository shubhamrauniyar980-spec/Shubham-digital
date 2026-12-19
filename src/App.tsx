import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  ADMIN_EMAIL,
  ADMIN_USERNAME,
  MAINTENANCE_MODE,
  OWNER_WHATSAPP,
  firebaseConfig,
} from './config/studioConfig';
import { auth } from './lib/firebase';
import type { ServiceId } from './data/studioData';
import type { AppLanguage } from './i18n/translations';
import { usePWAInstall } from './hooks/usePWAInstall';
import { ErrorBoundary } from './components/ErrorBoundary';
import { IntroVideoOverlay } from './components/IntroVideoOverlay';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { PosterShowcaseSection } from './components/PosterShowcaseSection';
import { ServicesSection } from './components/ServicesSection';
import { WebsiteProfilesSection } from './components/WebsiteProfilesSection';
import { PortfolioSection } from './components/PortfolioSection';
import { PricingSection } from './components/PricingSection';
import { OrderFormSection } from './components/OrderFormSection';
import { OrderStatusSection } from './components/OrderStatusSection';
import { AboutSection } from './components/AboutSection';
import { ReviewsSection } from './components/ReviewsSection';
import { FaqSection, Footer } from './components/FaqAndFooter';
import { AdminPanel } from './components/AdminPanel';
import { InstallAppPrompt } from './components/InstallAppPrompt';
import { MaintenanceScreen } from './components/MaintenanceScreen';

// Top-level reference to EDIT-ME configuration (see src/config/studioConfig.ts for setup README)
export { OWNER_WHATSAPP, ADMIN_USERNAME, ADMIN_EMAIL, firebaseConfig };

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [previewIntroUrl, setPreviewIntroUrl] = useState<string | null>(null);
  const [language, setLanguage] = useState<AppLanguage>('en');
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );
  const [orderConfirmationVisible, setOrderConfirmationVisible] = useState(false);
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);
  const [adminLoginTyping, setAdminLoginTyping] = useState(false);
  const [manualInstallSignal, setManualInstallSignal] = useState(0);

  const pwa = usePWAInstall();

  const [selectedServices, setSelectedServices] = useState<Record<ServiceId, boolean>>({
    poster: false,
    video_10s: true,
    video_30s: false,
    website_business: false,
    website_hotel: false,
    logo: false,
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const handlePopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (targetPath: string) => {
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
      setPathname(targetPath);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const handleSelectAndScroll = (serviceId: ServiceId) => {
    setSelectedServices((prev) => ({
      ...prev,
      [serviceId]: true,
    }));
    const orderEl = document.getElementById('order');
    if (orderEl) {
      orderEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleService = (serviceId: ServiceId) => {
    setSelectedServices((prev) => ({
      ...prev,
      [serviceId]: !prev[serviceId],
    }));
  };

  const onAdminRoute = isAdminPath(pathname);
  const isVerifiedAdmin =
    authReady &&
    Boolean(user) &&
    user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  const isMaintenanceBlocked = MAINTENANCE_MODE && !onAdminRoute && !isVerifiedAdmin;

  // Never overlap order confirmation screen, typing in admin login, or maintenance screen
  const suppressInstallPopup =
    orderConfirmationVisible || adminLoginTyping || isMaintenanceBlocked || !authReady;

  return (
    <ErrorBoundary>
      {onAdminRoute ? (
        <AdminPanel
          user={user}
          authReady={authReady}
          onBackToSite={() => navigateTo('/')}
          onTypingStateChange={setAdminLoginTyping}
        />
      ) : MAINTENANCE_MODE && !authReady ? (
        <div className="min-h-screen bg-[#122E22] text-[#F6F0E1] flex items-center justify-center p-6">
          <p className="font-mono text-xs tracking-wider uppercase text-[#E6CA7E]">
            Loading studio...
          </p>
        </div>
      ) : isMaintenanceBlocked ? (
        <MaintenanceScreen onOpenAdminLogin={() => navigateTo('/admin')} />
      ) : (
        <div className="min-h-screen bg-[#F6F0E1] text-[#15201B] flex flex-col">
          <IntroVideoOverlay
            externalVideoUrl={previewIntroUrl}
            onExternalComplete={() => {
              if (previewIntroUrl) {
                URL.revokeObjectURL(previewIntroUrl);
                setPreviewIntroUrl(null);
              }
            }}
          />

          {MAINTENANCE_MODE && isVerifiedAdmin && (
            <div
              role="status"
              className="bg-[#122E22] text-[#F6F0E1] border-b border-[#C9A44C]/45 px-4 sm:px-8 py-2.5 text-xs flex flex-wrap items-center justify-between gap-3"
            >
              <p className="text-[#F6F0E1]/92">
                <strong className="text-[#E6CA7E] font-semibold">Maintenance Mode Active</strong>
                <span className="mx-2 text-[#C9A44C]/60" aria-hidden="true">
                  ·
                </span>
                Public visitors are blocked. Viewing authenticated owner preview.
              </p>
              <button
                type="button"
                onClick={() => navigateTo('/admin')}
                className="min-h-[30px] px-3 py-1 rounded-md bg-[#C9A44C] text-[#122E22] font-semibold hover:bg-[#E6CA7E] transition-colors cursor-pointer whitespace-nowrap"
              >
                Admin Panel
              </button>
            </div>
          )}

          <Navbar
            language={language}
            onChangeLanguage={setLanguage}
            user={user}
            authReady={authReady}
            isAppInstalled={pwa.isInstalled}
            onInstallAppClick={() => setManualInstallSignal((n) => n + 1)}
          />

          <main className="flex-1">
            <HeroSection />
            <PosterShowcaseSection onSelectService={handleSelectAndScroll} />
            <ServicesSection onSelectService={handleSelectAndScroll} />
            <WebsiteProfilesSection onSelectService={handleSelectAndScroll} />
            <PortfolioSection />
            <PricingSection
              selectedIds={(Object.keys(selectedServices) as ServiceId[]).filter(
                (id) => selectedServices[id]
              )}
              onToggleOrAddService={handleSelectAndScroll}
            />
            <OrderFormSection
              user={user}
              authReady={authReady}
              selectedServices={selectedServices}
              onToggleService={handleToggleService}
              onConfirmationChange={setOrderConfirmationVisible}
              onOrderCreated={setLastOrderId}
            />
            <OrderStatusSection
              user={user}
              authReady={authReady}
              lastOrderId={lastOrderId}
            />
            <AboutSection
              userEmail={user?.email}
              onPreviewIntroFile={(url) => setPreviewIntroUrl(url)}
            />
            <ReviewsSection user={user} />
            <FaqSection />
          </main>

          <Footer
            language={language}
            canInstallApp={!pwa.isInstalled}
            onInstallAppClick={() => setManualInstallSignal((n) => n + 1)}
          />
        </div>
      )}

      {!isMaintenanceBlocked && (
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
