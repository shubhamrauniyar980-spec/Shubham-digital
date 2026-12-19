import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  sendEmailVerification,
  signOut,
  updatePassword,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  ArrowUpRight,
  Bell,
  CheckCheck,
  CheckCircle2,
  Download,
  ExternalLink,
  FolderKanban,
  Globe,
  HelpCircle,
  Images,
  Info,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Package,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  User as UserIcon,
  X,
} from 'lucide-react';
import {
  SERVICE_CATEGORIES,
  getCategoryById,
  getLocalizedCategoryDesc,
  getLocalizedCategoryLabel,
  getLocalizedServiceShortDesc,
  getLocalizedServiceTitle,
  type CatalogServiceItem,
  type CategoryCode,
} from '../data/catalogData';
import { LOGO_PATH, type ServiceId } from '../data/studioData';
import {
  LANGUAGE_LABELS,
  LANGUAGE_SHORT_LABELS,
  UI_COPY,
  type AppLanguage,
} from '../i18n/translations';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  ORDER_PROGRESS_STEPS,
  buildWhatsAppUrl,
  getStatusBadgeClasses,
  isOrderActive,
  isOrderPending,
  normalizeOrderStatus,
  sanitizeHttpUrl,
  type OrderStatus,
  type StudioSettingsData,
} from '../lib/orderHelpers';
import { ServiceDetailView } from './ServiceDetailView';
import { ServiceOrderView } from './ServiceOrderView';
import { PosterShowcaseSection } from './PosterShowcaseSection';
import { WebsiteProfilesSection } from './WebsiteProfilesSection';
import { PortfolioSection } from './PortfolioSection';
import { ReviewsSection } from './ReviewsSection';
import { AboutSection } from './AboutSection';
import { FaqSection } from './FaqAndFooter';

export type DashboardView =
  | 'overview'
  | 'services'
  | 'service-detail'
  | 'order'
  | 'portfolio'
  | 'orders'
  | 'notifications'
  | 'profile'
  | 'reviews'
  | 'support';

interface CustomerOrderRecord {
  id: string;
  orderId: string;
  service: string;
  serviceId: string;
  projectTitle: string;
  packageOrPrice: string;
  budget: string;
  details: string;
  referenceLink: string;
  attachmentUrls: string[];
  status: OrderStatus;
  createdAt: Timestamp | null;
}

interface NotificationRecord {
  id: string;
  orderId: string;
  type: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: Timestamp | null;
}

export interface UserProfileRecord {
  displayName: string;
  businessName: string;
  whatsappNumber: string;
  preferredLanguage?: AppLanguage;
}

interface CustomerDashboardProps {
  user: User;
  profile: UserProfileRecord;
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  settings: StudioSettingsData;
  services: CatalogServiceItem[];
  isAppInstalled: boolean;
  onInstallAppClick: () => void;
  isVerifiedAdmin?: boolean;
  onOpenAdmin?: () => void;
}

function formatDate(ts: Timestamp | null): string {
  if (!ts) return 'Just now';
  try {
    return new Intl.DateTimeFormat('en-NP', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(ts.toDate());
  } catch {
    return 'Recent';
  }
}

function mapLegacyServiceToCatalogId(serviceId: ServiceId): string {
  switch (serviceId) {
    case 'poster':
      return 'promo-product-poster';
    case 'video_10s':
      return 'ai-video-10s';
    case 'video_30s':
      return 'ai-video-30s';
    case 'website_business':
      return 'website-business-pro';
    case 'website_hotel':
      return 'website-hotel-resort';
    case 'logo':
      return 'business-luxury-logo';
  }
}

export function CustomerDashboard({
  user,
  profile,
  language,
  onChangeLanguage,
  settings,
  services,
  isAppInstalled,
  onInstallAppClick,
  isVerifiedAdmin = false,
  onOpenAdmin,
}: CustomerDashboardProps) {
  const copy = UI_COPY[language];
  const [view, setView] = useState<DashboardView>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<'all' | CategoryCode>('all');
  const [serviceSearch, setServiceSearch] = useState('');
  const [activeService, setActiveService] = useState<CatalogServiceItem | null>(null);
  const [orderInitialServiceId, setOrderInitialServiceId] = useState<string | undefined>(undefined);

  const [orders, setOrders] = useState<CustomerOrderRecord[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [orderFilter, setOrderFilter] = useState<'all' | 'pending' | 'completed' | 'cancelled'>('all');

  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [notifLoading, setNotifLoading] = useState(true);

  // Profile form state
  const [editName, setEditName] = useState(profile.displayName || user.displayName || '');
  const [editBusiness, setEditBusiness] = useState(profile.businessName || '');
  const [editWhatsapp, setEditWhatsapp] = useState(profile.whatsappNumber || '');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [verifyMsg, setVerifyMsg] = useState<string | null>(null);

  // Password change state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const isPasswordProvider = user.providerData.some((p) => p.providerId === 'password');

  useEffect(() => {
    setEditName(profile.displayName || user.displayName || '');
    setEditBusiness(profile.businessName || '');
    setEditWhatsapp(profile.whatsappNumber || '');
  }, [profile.displayName, profile.businessName, profile.whatsappNumber, user.displayName]);

  // Live customer orders listener (client-sorted to avoid requiring a composite index)
  useEffect(() => {
    setOrdersLoading(true);
    const q = query(
      collection(db, 'orders'),
      where('customerUid', '==', user.uid),
      limit(100)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: CustomerOrderRecord[] = snap.docs.map((docSnap) => {
          const data = docSnap.data();
          const urls = Array.isArray(data.attachmentUrls)
            ? data.attachmentUrls.filter((u): u is string => typeof u === 'string' && Boolean(sanitizeHttpUrl(u)))
            : [];
          return {
            id: docSnap.id,
            orderId: String(data.orderId ?? docSnap.id),
            service: String(data.service ?? ''),
            serviceId: String(data.serviceId ?? ''),
            projectTitle: String(data.projectTitle ?? ''),
            packageOrPrice: String(data.packageOrPrice ?? ''),
            budget: String(data.budget ?? ''),
            details: String(data.details ?? ''),
            referenceLink: String(data.referenceLink ?? ''),
            attachmentUrls: urls,
            status: normalizeOrderStatus(data.status as string),
            createdAt: (data.createdAt as Timestamp | null) ?? null,
          };
        });
        list.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
        setOrders(list);
        setOrdersLoading(false);
      },
      (err) => {
        setOrdersLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'orders');
      }
    );
    return unsub;
  }, [user.uid]);

  // Live customer notifications listener
  useEffect(() => {
    setNotifLoading(true);
    const q = query(
      collection(db, 'notifications'),
      where('userId', '==', user.uid),
      limit(60)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: NotificationRecord[] = snap.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            orderId: String(data.orderId ?? ''),
            type: String(data.type ?? 'info'),
            title: String(data.title ?? ''),
            message: String(data.message ?? ''),
            read: Boolean(data.read),
            createdAt: (data.createdAt as Timestamp | null) ?? null,
          };
        });
        list.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
        setNotifications(list);
        setNotifLoading(false);
      },
      (err) => {
        setNotifLoading(false);
        handleFirestoreError(err, OperationType.LIST, 'notifications');
      }
    );
    return unsub;
  }, [user.uid]);

  const activeCategories = useMemo(
    () => SERVICE_CATEGORIES.filter((c) => !settings.disabledCategories.includes(c.id)),
    [settings.disabledCategories]
  );

  const visibleServices = useMemo(() => {
    const q = serviceSearch.trim().toLowerCase();
    return services.filter((svc) => {
      if (!svc.enabled) return false;
      if (selectedCategory !== 'all' && svc.category !== selectedCategory) return false;
      if (!q) return true;
      const t = getLocalizedServiceTitle(svc, language).toLowerCase();
      const d = getLocalizedServiceShortDesc(svc, language).toLowerCase();
      const cat = getCategoryById(svc.category);
      const catLabel = cat ? getLocalizedCategoryLabel(cat, language).toLowerCase() : '';
      return (
        t.includes(q) ||
        d.includes(q) ||
        catLabel.includes(q) ||
        svc.suitableFor.toLowerCase().includes(q)
      );
    });
  }, [services, selectedCategory, serviceSearch, language]);

  const orderStats = useMemo(() => {
    let pending = 0;
    let active = 0;
    let completed = 0;
    let cancelled = 0;
    for (const o of orders) {
      if (isOrderPending(o.status)) pending += 1;
      else if (isOrderActive(o.status)) active += 1;
      else if (o.status === 'Completed') completed += 1;
      else if (o.status === 'Cancelled') cancelled += 1;
    }
    return { total: orders.length, pending, active, completed, cancelled };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderFilter === 'pending') return isOrderPending(o.status) || isOrderActive(o.status);
      if (orderFilter === 'completed') return o.status === 'Completed';
      if (orderFilter === 'cancelled') return o.status === 'Cancelled';
      return true;
    });
  }, [orders, orderFilter]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const goTo = (nextView: DashboardView) => {
    setView(nextView);
    setSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openOrderForService = (svcId?: string) => {
    setOrderInitialServiceId(svcId);
    goTo('order');
  };

  const handleLegacyServiceSelect = (serviceId: ServiceId) => {
    openOrderForService(mapLegacyServiceToCatalogId(serviceId));
  };

  const markNotificationRead = async (notif: NotificationRecord) => {
    if (notif.read) return;
    try {
      await updateDoc(doc(db, 'notifications', notif.id), { read: true });
    } catch {
      // Ignore silent failure
    }
  };

  const markAllNotificationsRead = async () => {
    const unread = notifications.filter((n) => !n.read);
    if (unread.length === 0) return;
    try {
      const batch = writeBatch(db);
      for (const item of unread.slice(0, 50)) {
        batch.update(doc(db, 'notifications', item.id), { read: true });
      }
      await batch.commit();
    } catch {
      // Ignore silent failure
    }
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(null);
    setProfileSaving(true);
    try {
      const cleanName = editName.trim().slice(0, 100);
      const cleanBusiness = editBusiness.trim().slice(0, 100);
      const cleanPhone = editWhatsapp.trim().slice(0, 30);

      if (cleanName && cleanName !== user.displayName) {
        await updateProfile(user, { displayName: cleanName });
      }

      await setDoc(
        doc(db, 'users', user.uid),
        {
          uid: user.uid,
          email: user.email || '',
          displayName: cleanName || user.displayName || 'Client',
          businessName: cleanBusiness,
          whatsappNumber: cleanPhone,
          preferredLanguage: language,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      setProfileSuccess(copy.profileSaveSuccess);
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setProfileSaving(false);
    }
  };

  const handleSendVerification = async () => {
    setVerifyMsg(null);
    try {
      await sendEmailVerification(user);
      setVerifyMsg(copy.profileVerifySent);
    } catch (err) {
      setVerifyMsg(err instanceof Error ? err.message : 'Could not send verification email.');
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPwMsg(null);
    if (newPw.length < 6) {
      setPwMsg({ type: 'err', text: copy.authPasswordTooShort });
      return;
    }
    if (newPw !== confirmPw) {
      setPwMsg({ type: 'err', text: copy.authPasswordMismatch });
      return;
    }
    if (!user.email) return;
    setPwSaving(true);
    try {
      const cred = EmailAuthProvider.credential(user.email, currentPw);
      await reauthenticateWithCredential(user, cred);
      await updatePassword(user, newPw);
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
      setPwMsg({ type: 'ok', text: copy.profilePasswordUpdated });
    } catch (err) {
      const text = err instanceof Error ? err.message : 'Could not update password.';
      setPwMsg({
        type: 'err',
        text: text.includes('invalid-credential') || text.includes('wrong-password')
          ? 'Current password is incorrect.'
          : text,
      });
    } finally {
      setPwSaving(false);
    }
  };

  const navItems: Array<{
    id: DashboardView;
    label: string;
    icon: typeof LayoutDashboard;
    badge?: number;
  }> = [
    { id: 'overview', label: copy.dashNavOverview, icon: LayoutDashboard },
    { id: 'services', label: copy.dashNavServices, icon: FolderKanban },
    { id: 'portfolio', label: copy.dashNavPortfolio, icon: Images },
    { id: 'orders', label: copy.dashNavOrders, icon: Package, badge: orderStats.total || undefined },
    { id: 'notifications', label: copy.dashNavNotifications, icon: Bell, badge: unreadCount || undefined },
    { id: 'reviews', label: copy.dashNavReviews, icon: Star },
    { id: 'support', label: copy.dashNavSupport, icon: HelpCircle },
    { id: 'profile', label: copy.dashNavProfile, icon: UserIcon },
  ];

  const greetingName = (profile.displayName || user.displayName || user.email?.split('@')[0] || 'Client').split(' ')[0];

  const renderSidebarContent = () => (
    <div className="h-full flex flex-col bg-[#102F25] text-[#F6F0E1]">
      {/* Brand header */}
      <div className="px-5 py-5 border-b border-[#D4AF37]/20 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => goTo('overview')}
          className="flex items-center gap-3 text-left min-w-0 cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-[#F6F0E1] p-1 border border-[#D4AF37]/50 shrink-0">
            <img
              src={LOGO_PATH}
              alt={settings.studioName}
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-[#F6F0E1] truncate leading-tight">
              {settings.studioName}
            </p>
            <p className="text-[11px] text-[#E8CE78] truncate">{settings.location}</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Close navigation"
          className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-[#F6F0E1]/75 hover:bg-white/10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Nav links */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1" aria-label="Dashboard navigation">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            view === item.id ||
            (item.id === 'services' && (view === 'service-detail' || view === 'order'));
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => goTo(item.id)}
              className={`w-full min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center justify-between gap-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                isActive
                  ? 'bg-[#1F4D3A] text-[#F6F0E1] border border-[#D4AF37]/45 shadow-sm'
                  : 'text-[#F6F0E1]/78 hover:bg-[#1F4D3A]/45 hover:text-[#F6F0E1] border border-transparent'
              }`}
            >
              <span className="flex items-center gap-3 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#D4AF37]' : 'text-[#F6F0E1]/65'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{item.label}</span>
              </span>
              {item.badge !== undefined && item.badge > 0 && (
                <span
                  className={`min-w-[22px] h-5 px-1.5 rounded-full text-[11px] font-mono font-bold flex items-center justify-center tabular-nums ${
                    item.id === 'notifications'
                      ? 'bg-[#82DD13] text-[#102F25]'
                      : 'bg-[#D4AF37]/20 text-[#E8CE78]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {isVerifiedAdmin && onOpenAdmin && (
          <button
            type="button"
            onClick={onOpenAdmin}
            className="w-full mt-3 min-h-[44px] px-3.5 py-2.5 rounded-xl flex items-center gap-3 text-sm font-bold bg-[#D4AF37]/15 text-[#E8CE78] border border-[#D4AF37]/40 hover:bg-[#D4AF37]/25 transition-colors cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Admin Panel</span>
          </button>
        )}
      </nav>

      {/* Bottom account strip */}
      <div className="p-3.5 border-t border-[#D4AF37]/20 space-y-2.5 bg-[#0B231B]">
        {!isAppInstalled && (
          <button
            type="button"
            onClick={onInstallAppClick}
            className="w-full min-h-[40px] px-3 py-2 rounded-xl border border-[#D4AF37]/40 text-xs font-semibold text-[#E8CE78] hover:bg-[#D4AF37]/15 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{copy.installAppBtn}</span>
          </button>
        )}

        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-full bg-[#1F4D3A] border border-[#D4AF37]/50 text-[#E8CE78] font-display text-sm font-bold flex items-center justify-center shrink-0">
              {greetingName[0]?.toUpperCase() || 'C'}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[#F6F0E1] truncate">
                {profile.displayName || user.displayName || 'Client'}
              </p>
              <p className="text-[11px] text-[#F6F0E1]/60 truncate">{user.email}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void signOut(auth)}
            aria-label={copy.signOutBtn}
            title={copy.signOutBtn}
            className="w-9 h-9 rounded-lg flex items-center justify-center text-[#F6F0E1]/70 hover:text-[#FECDD3] hover:bg-[#E11D48]/15 transition-colors cursor-pointer shrink-0"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F6F0E1] text-[#102F25] flex">
      {/* Desktop Fixed Left Sidebar */}
      <aside className="hidden lg:block lg:w-72 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen border-r border-[#D4AF37]/25">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Drawer Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-2xl">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Header */}
        <header className="sticky top-0 z-30 bg-[#FCF9F1]/95 backdrop-blur-md border-b border-[#1F4D3A]/12 h-16 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-10 h-10 rounded-xl bg-[#102F25] text-[#F6F0E1] flex items-center justify-center shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-bold text-[#102F25] truncate">
                {navItems.find((n) => n.id === view)?.label ||
                  (view === 'service-detail'
                    ? copy.viewDetailsBtn
                    : view === 'order'
                    ? copy.orderPageTitle
                    : copy.dashNavOverview)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* 3-Language Switcher */}
            <div
              className="inline-flex items-center gap-0.5 p-1 rounded-xl bg-[#EAE1CA] border border-[#1F4D3A]/15"
              role="group"
              aria-label={copy.languageLabel}
            >
              <Globe className="w-3.5 h-3.5 text-[#1F4D3A] ml-1.5 mr-0.5 hidden sm:block" aria-hidden="true" />
              {(['en', 'ne', 'ro'] as AppLanguage[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLanguage(code)}
                  className={`min-h-[30px] px-2 sm:px-2.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    language === code
                      ? 'bg-[#1F4D3A] text-[#F6F0E1]'
                      : 'text-[#1F4D3A]/75 hover:text-[#102F25]'
                  }`}
                >
                  {LANGUAGE_SHORT_LABELS[code]}
                </button>
              ))}
            </div>

            {/* Notification Bell */}
            <button
              type="button"
              onClick={() => goTo('notifications')}
              aria-label={copy.dashNavNotifications}
              className="relative w-10 h-10 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/15 hover:border-[#D4AF37] flex items-center justify-center text-[#102F25] transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#102F25] text-[#82DD13] border border-[#82DD13]/60 text-[10px] font-mono font-bold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => openOrderForService()}
              className="hidden sm:inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[#1F4D3A] text-[#F6F0E1] text-xs font-bold hover:bg-[#102F25] border border-[#D4AF37]/40 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
              <span>{copy.orderNowBtn}</span>
            </button>
          </div>
        </header>

        {/* Studio Announcement Banner */}
        {settings.announcement.trim() && (
          <div className="bg-[#102F25] text-[#F6F0E1] border-b border-[#D4AF37]/30 px-4 sm:px-8 py-2.5 text-xs sm:text-sm flex items-center justify-center gap-2 text-center">
            <span className="w-2 h-2 rounded-full bg-[#82DD13] shrink-0" aria-hidden="true" />
            <span className="font-semibold text-[#E8CE78]">{copy.dashAnnouncementLabel}:</span>
            <span>{settings.announcement}</span>
          </div>
        )}

        {/* Active View Content */}
        <main className="flex-1 pb-24">
          {view === 'portfolio' ? (
            <div>
              <PosterShowcaseSection onSelectService={handleLegacyServiceSelect} />
              <WebsiteProfilesSection onSelectService={handleLegacyServiceSelect} />
              <PortfolioSection />
            </div>
          ) : view === 'reviews' ? (
            <ReviewsSection user={user} />
          ) : view === 'support' ? (
            <div>
              <section className="py-10 sm:py-14 px-4 sm:px-8 max-w-[1280px] mx-auto space-y-8">
                <div>
                  <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#8A6A12] mb-2">
                    {copy.dashNavSupport}
                  </p>
                  <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#102F25]">
                    {copy.supportTitle}
                  </h1>
                  <p className="text-sm sm:text-base text-[#1F4D3A]/80 mt-2 max-w-2xl">
                    {copy.supportSubtitle}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div className="rounded-2xl bg-[#102F25] text-[#F6F0E1] border border-[#D4AF37]/45 p-6 space-y-4">
                    <MessageCircle className="w-7 h-7 text-[#D4AF37]" aria-hidden="true" />
                    <div>
                      <h2 className="font-display text-lg font-bold">
                        {copy.supportWhatsappCardTitle}
                      </h2>
                      <p className="text-xs text-[#F6F0E1]/75 mt-1 leading-relaxed">
                        {copy.supportWhatsappCardDesc}
                      </p>
                      <p className="font-mono text-sm font-bold text-[#E8CE78] mt-3 tabular-nums">
                        +{settings.whatsappNumber}
                      </p>
                    </div>
                    <a
                      href={buildWhatsAppUrl(settings.whatsappNumber, copy.whatsappDefaultGreeting)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#D4AF37] text-[#102F25] text-xs font-bold hover:bg-[#E8CE78] transition-colors inline-flex items-center justify-center gap-2"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>{copy.supportChatBtn}</span>
                    </a>
                  </div>

                  <div className="rounded-2xl bg-[#FCF9F1] border border-[#1F4D3A]/15 p-6 space-y-3">
                    <Mail className="w-7 h-7 text-[#1F4D3A]" aria-hidden="true" />
                    <h2 className="font-display text-lg font-bold text-[#102F25]">
                      {copy.supportEmailCardTitle}
                    </h2>
                    <p className="text-sm text-[#1F4D3A] break-all font-medium">
                      {settings.contactEmail}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-[#FCF9F1] border border-[#1F4D3A]/15 p-6 space-y-3">
                    <MapPin className="w-7 h-7 text-[#1F4D3A]" aria-hidden="true" />
                    <h2 className="font-display text-lg font-bold text-[#102F25]">
                      {copy.supportLocationCardTitle}
                    </h2>
                    <p className="text-sm text-[#1F4D3A] font-medium">{settings.location}</p>
                    <p className="text-xs text-[#1F4D3A]/70">{settings.tagline}</p>
                  </div>
                </div>
              </section>
              <AboutSection userEmail={user.email} />
              <FaqSection />
            </div>
          ) : (
            <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 py-7 sm:py-9 space-y-8">
              {/* OVERVIEW */}
              {view === 'overview' && (
                <>
                  {/* Luxury Welcome Hero */}
                  <section className="rounded-3xl bg-[#102F25] text-[#F6F0E1] border border-[#D4AF37]/35 p-6 sm:p-9 lg:p-11 relative overflow-hidden shadow-[0_22px_50px_-24px_rgba(16,47,37,0.5)]">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-16 -top-16 w-72 h-72 rounded-full bg-[#1F4D3A]/60 blur-3xl"
                    />
                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                      <div className="max-w-2xl space-y-3">
                        <p className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#E8CE78]">
                          <span className="w-2 h-2 rounded-full bg-[#82DD13]" aria-hidden="true" />
                          <span>{settings.studioName}</span>
                        </p>
                        <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight">
                          {copy.dashWelcomePrefix},{' '}
                          <span className="text-[#E8CE78]">{greetingName}.</span>
                        </h1>
                        <p className="text-sm sm:text-base text-[#F6F0E1]/80 leading-relaxed">
                          {copy.dashWelcomeSub}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => goTo('services')}
                          className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#D4AF37] text-[#102F25] text-sm font-bold hover:bg-[#E8CE78] transition-colors inline-flex items-center gap-2 cursor-pointer"
                        >
                          <span>{copy.exploreServicesBtn}</span>
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => openOrderForService()}
                          className="min-h-[46px] px-6 py-2.5 rounded-xl border border-[#F6F0E1]/25 text-[#F6F0E1] text-sm font-semibold hover:border-[#D4AF37] transition-colors cursor-pointer"
                        >
                          {copy.orderNowBtn}
                        </button>
                      </div>
                    </div>
                  </section>

                  {/* KPI Stats */}
                  <section className="grid grid-cols-2 lg:grid-cols-5 gap-3.5 sm:gap-4">
                    {[
                      { label: copy.statTotalOrders, value: orderStats.total, accent: 'text-[#102F25]' },
                      { label: copy.statPendingOrders, value: orderStats.pending, accent: 'text-[#8A6A12]' },
                      { label: copy.statActiveOrders, value: orderStats.active, accent: 'text-[#1F4D3A]' },
                      { label: copy.statCompletedOrders, value: orderStats.completed, accent: 'text-[#166534]' },
                      { label: copy.statCancelledOrders, value: orderStats.cancelled, accent: 'text-[#9F1239]' },
                    ].map((card) => (
                      <button
                        key={card.label}
                        type="button"
                        onClick={() => goTo('orders')}
                        className="text-left rounded-2xl bg-[#FCF9F1] border border-[#1F4D3A]/14 hover:border-[#D4AF37] p-5 transition-colors cursor-pointer"
                      >
                        <p className="text-xs font-semibold text-[#1F4D3A]/72">{card.label}</p>
                        <p className={`font-mono text-3xl font-bold mt-2 tabular-nums ${card.accent}`}>
                          {card.value}
                        </p>
                      </button>
                    ))}
                  </section>

                  {/* 7 Service Categories Grid */}
                  <section className="space-y-4">
                    <div className="flex flex-wrap items-end justify-between gap-4">
                      <div>
                        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102F25]">
                          {copy.quickCategoriesTitle}
                        </h2>
                        <p className="text-sm text-[#1F4D3A]/78 mt-1">{copy.quickCategoriesSub}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedCategory('all');
                          goTo('services');
                        }}
                        className="text-xs sm:text-sm font-bold text-[#1F4D3A] hover:text-[#8A6A12] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <span>{copy.servicesTitle}</span>
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {activeCategories.map((cat) => (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => {
                            setSelectedCategory(cat.id);
                            goTo('services');
                          }}
                          className="group text-left rounded-2xl bg-[#FCF9F1] border border-[#1F4D3A]/14 hover:border-[#D4AF37] overflow-hidden transition-all hover:-translate-y-0.5 shadow-sm cursor-pointer flex flex-col"
                        >
                          <div className="aspect-[16/10] bg-[#102F25] overflow-hidden">
                            <img
                              src={cat.image}
                              alt={getLocalizedCategoryLabel(cat, language)}
                              className={`w-full h-full transition-transform duration-500 group-hover:scale-105 ${
                                cat.image.includes('/posters/') ? 'object-contain p-2' : 'object-cover'
                              }`}
                              loading="lazy"
                              referrerPolicy="no-referrer"
                            />
                          </div>
                          <div className="p-4 flex-1 flex flex-col justify-between gap-2">
                            <div>
                              <p className="text-[11px] font-mono font-bold text-[#8A6A12]">
                                {cat.code}
                              </p>
                              <h3 className="font-display text-base font-bold text-[#102F25] mt-0.5">
                                {getLocalizedCategoryLabel(cat, language)}
                              </h3>
                              <p className="text-xs text-[#1F4D3A]/75 mt-1 line-clamp-2 leading-relaxed">
                                {getLocalizedCategoryDesc(cat, language)}
                              </p>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </section>

                  {/* Recent Orders */}
                  <section className="rounded-3xl bg-[#FCF9F1] border border-[#1F4D3A]/14 p-6 sm:p-7 space-y-4">
                    <div className="flex items-center justify-between gap-3">
                      <h2 className="font-display text-xl font-bold text-[#102F25]">
                        {copy.recentOrdersTitle}
                      </h2>
                      <button
                        type="button"
                        onClick={() => goTo('orders')}
                        className="text-xs font-bold text-[#1F4D3A] hover:text-[#8A6A12] cursor-pointer"
                      >
                        {copy.viewAllOrders}
                      </button>
                    </div>

                    {ordersLoading ? (
                      <p className="text-sm text-[#1F4D3A]/65">{copy.loadingLabel}</p>
                    ) : orders.length === 0 ? (
                      <div className="rounded-2xl bg-[#F6F0E1] p-6 text-center space-y-3">
                        <p className="text-sm text-[#1F4D3A]/78">{copy.recentOrdersEmpty}</p>
                        <button
                          type="button"
                          onClick={() => goTo('services')}
                          className="min-h-[40px] px-5 py-2 rounded-xl bg-[#1F4D3A] text-[#F6F0E1] text-xs font-bold hover:bg-[#102F25] transition-colors cursor-pointer"
                        >
                          {copy.exploreServicesBtn}
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {orders.slice(0, 4).map((ord) => (
                          <button
                            key={ord.id}
                            type="button"
                            onClick={() => goTo('orders')}
                            className="w-full text-left rounded-2xl bg-[#F6F0E1] border border-[#1F4D3A]/10 hover:border-[#D4AF37] p-4 flex flex-wrap items-center justify-between gap-3 transition-colors cursor-pointer"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2 text-xs">
                                <span className="font-mono font-bold text-[#8A6A12] tabular-nums">
                                  {ord.orderId}
                                </span>
                                <span className="text-[#1F4D3A]/40">·</span>
                                <span className="text-[#1F4D3A]/70">{formatDate(ord.createdAt)}</span>
                              </div>
                              <p className="font-display text-sm sm:text-base font-bold text-[#102F25] truncate mt-0.5">
                                {ord.projectTitle || ord.service}
                              </p>
                              <p className="text-xs text-[#1F4D3A]/75 truncate">{ord.service}</p>
                            </div>
                            <span
                              className={`px-3 py-1 rounded-lg border text-xs font-bold whitespace-nowrap ${getStatusBadgeClasses(
                                ord.status
                              )}`}
                            >
                              {copy.statusLabels[ord.status]}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </section>
                </>
              )}

              {/* SERVICES CATALOGUE */}
              {view === 'services' && (
                <section className="space-y-6">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div className="max-w-2xl">
                      <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-[#102F25]">
                        {copy.servicesTitle}
                      </h1>
                      <p className="text-sm text-[#1F4D3A]/80 mt-1.5">{copy.servicesSubtitle}</p>
                    </div>

                    <div className="relative w-full md:w-80">
                      <Search
                        className="w-4 h-4 text-[#1F4D3A]/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        type="search"
                        value={serviceSearch}
                        onChange={(e) => setServiceSearch(e.target.value)}
                        placeholder={copy.servicesSearchPlaceholder}
                        className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-[#FCF9F1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                  </div>

                  {/* Category Filter Tabs */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory('all')}
                      className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                        selectedCategory === 'all'
                          ? 'bg-[#102F25] text-[#E8CE78]'
                          : 'bg-[#FCF9F1] text-[#1F4D3A] border border-[#1F4D3A]/15 hover:border-[#D4AF37]'
                      }`}
                    >
                      {copy.serviceCategoryAll}
                    </button>
                    {activeCategories.map((cat) => (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setSelectedCategory(cat.id)}
                        className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          selectedCategory === cat.id
                            ? 'bg-[#102F25] text-[#E8CE78]'
                            : 'bg-[#FCF9F1] text-[#1F4D3A] border border-[#1F4D3A]/15 hover:border-[#D4AF37]'
                        }`}
                      >
                        {cat.code}. {getLocalizedCategoryLabel(cat, language)}
                      </button>
                    ))}
                  </div>

                  {/* Services Grid */}
                  {visibleServices.length === 0 ? (
                    <div className="rounded-2xl bg-[#FCF9F1] border border-[#1F4D3A]/14 p-10 text-center text-sm text-[#1F4D3A]/75">
                      {copy.servicesEmpty}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                      {visibleServices.map((svc) => {
                        const cat = getCategoryById(svc.category);
                        const isPoster = svc.aspectHint === '4:5';
                        return (
                          <article
                            key={svc.id}
                            className="rounded-2xl bg-[#FCF9F1] border border-[#1F4D3A]/14 hover:border-[#D4AF37] overflow-hidden flex flex-col justify-between transition-all hover:-translate-y-0.5 shadow-sm"
                          >
                            <div>
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveService(svc);
                                  goTo('service-detail');
                                }}
                                className={`w-full bg-[#102F25] overflow-hidden block cursor-pointer ${
                                  isPoster ? 'aspect-[4/5] p-3' : 'aspect-[16/10]'
                                }`}
                              >
                                <img
                                  src={svc.imageUrl}
                                  alt={getLocalizedServiceTitle(svc, language)}
                                  className={`w-full h-full ${isPoster ? 'object-contain rounded-lg' : 'object-cover'}`}
                                  loading="lazy"
                                  referrerPolicy="no-referrer"
                                />
                              </button>

                              <div className="p-5 space-y-2.5">
                                <div className="flex items-center justify-between gap-2 text-xs">
                                  {cat && (
                                    <span className="font-mono font-bold text-[#8A6A12] truncate">
                                      {cat.code}. {getLocalizedCategoryLabel(cat, language)}
                                    </span>
                                  )}
                                  <span className="font-mono font-bold text-[#102F25] shrink-0 tabular-nums">
                                    {svc.priceLabel || copy.servicePriceOnRequest}
                                  </span>
                                </div>

                                <h2 className="font-display text-lg sm:text-xl font-bold text-[#102F25] leading-snug">
                                  {getLocalizedServiceTitle(svc, language)}
                                </h2>

                                <p className="text-xs sm:text-sm text-[#1F4D3A]/80 leading-relaxed line-clamp-2">
                                  {getLocalizedServiceShortDesc(svc, language)}
                                </p>
                              </div>
                            </div>

                            <div className="px-5 pb-5 pt-3 border-t border-[#1F4D3A]/10 flex items-center gap-2.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setActiveService(svc);
                                  goTo('service-detail');
                                }}
                                className="flex-1 min-h-[40px] px-3.5 py-2 rounded-xl border border-[#1F4D3A]/20 text-xs font-bold text-[#102F25] hover:border-[#D4AF37] transition-colors cursor-pointer"
                              >
                                {copy.viewDetailsBtn}
                              </button>
                              <button
                                type="button"
                                onClick={() => openOrderForService(svc.id)}
                                className="flex-1 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#1F4D3A] text-[#F6F0E1] text-xs font-bold hover:bg-[#102F25] transition-colors cursor-pointer"
                              >
                                {copy.orderNowBtn}
                              </button>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* SERVICE DETAIL */}
              {view === 'service-detail' && activeService && (
                <ServiceDetailView
                  service={activeService}
                  language={language}
                  whatsappNumber={settings.whatsappNumber}
                  onBack={() => goTo('services')}
                  onOrderNow={(svc) => openOrderForService(svc.id)}
                />
              )}

              {/* ORDER PLACEMENT */}
              {view === 'order' && (
                <ServiceOrderView
                  user={user}
                  userWhatsapp={profile.whatsappNumber}
                  userBusinessName={profile.businessName}
                  language={language}
                  whatsappNumber={settings.whatsappNumber}
                  services={services}
                  initialServiceId={orderInitialServiceId}
                  onBack={() => goTo('services')}
                  onGoToOrders={() => goTo('orders')}
                />
              )}

              {/* MY ORDERS */}
              {view === 'orders' && (
                <section className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#102F25]">
                        {copy.ordersPageTitle}
                      </h1>
                      <p className="text-sm text-[#1F4D3A]/80 mt-1">{copy.ordersPageSubtitle}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openOrderForService()}
                      className="min-h-[42px] px-5 py-2 rounded-xl bg-[#1F4D3A] text-[#F6F0E1] text-xs sm:text-sm font-bold hover:bg-[#102F25] transition-colors cursor-pointer shrink-0"
                    >
                      {copy.orderNowBtn}
                    </button>
                  </div>

                  {/* Filter tabs */}
                  <div className="flex flex-wrap gap-2">
                    {(
                      [
                        { id: 'all', label: copy.ordersFilterAll },
                        { id: 'pending', label: copy.ordersFilterPending },
                        { id: 'completed', label: copy.ordersFilterCompleted },
                        { id: 'cancelled', label: copy.ordersFilterCancelled },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setOrderFilter(tab.id)}
                        className={`min-h-[38px] px-4 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                          orderFilter === tab.id
                            ? 'bg-[#102F25] text-[#E8CE78]'
                            : 'bg-[#FCF9F1] text-[#1F4D3A] border border-[#1F4D3A]/15 hover:border-[#D4AF37]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {ordersLoading ? (
                    <div className="rounded-2xl bg-[#FCF9F1] p-10 text-center text-sm text-[#1F4D3A]/70">
                      {copy.loadingLabel}
                    </div>
                  ) : filteredOrders.length === 0 ? (
                    <div className="rounded-2xl bg-[#FCF9F1] border border-[#1F4D3A]/14 p-10 text-center space-y-3">
                      <Package className="w-8 h-8 text-[#8A6A12] mx-auto" aria-hidden="true" />
                      <h2 className="font-display text-lg font-bold text-[#102F25]">
                        {copy.ordersEmptyTitle}
                      </h2>
                      <p className="text-sm text-[#1F4D3A]/75">{copy.ordersEmptySub}</p>
                      <button
                        type="button"
                        onClick={() => goTo('services')}
                        className="min-h-[42px] px-5 py-2 rounded-xl bg-[#1F4D3A] text-[#F6F0E1] text-xs font-bold hover:bg-[#102F25] cursor-pointer"
                      >
                        {copy.exploreServicesBtn}
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {filteredOrders.map((ord) => {
                        const currentStepIdx = ORDER_PROGRESS_STEPS.indexOf(ord.status);
                        const safeRef = sanitizeHttpUrl(ord.referenceLink);
                        const waInquiry = buildWhatsAppUrl(
                          settings.whatsappNumber,
                          `Hello Shubham Digital Studio, I have a question regarding my Order ID: ${ord.orderId} (${ord.service}).`
                        );
                        return (
                          <article
                            key={ord.id}
                            className="rounded-3xl bg-[#FCF9F1] border border-[#1F4D3A]/14 p-5 sm:p-6 space-y-4 shadow-sm"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-3">
                              <div>
                                <div className="flex flex-wrap items-center gap-2 text-xs">
                                  <span className="font-mono font-bold text-[#8A6A12] tabular-nums">
                                    {ord.orderId}
                                  </span>
                                  <span className="text-[#1F4D3A]/35">·</span>
                                  <span className="text-[#1F4D3A]/70">
                                    {copy.orderSubmittedOn}: {formatDate(ord.createdAt)}
                                  </span>
                                </div>
                                <h2 className="font-display text-lg sm:text-xl font-bold text-[#102F25] mt-1">
                                  {ord.projectTitle || ord.service}
                                </h2>
                                <p className="text-xs sm:text-sm text-[#1F4D3A]/80 font-medium">
                                  {ord.service} · {ord.budget || ord.packageOrPrice}
                                </p>
                              </div>

                              <span
                                className={`px-3 py-1.5 rounded-xl border text-xs font-bold whitespace-nowrap ${getStatusBadgeClasses(
                                  ord.status
                                )}`}
                              >
                                {copy.statusLabels[ord.status]}
                              </span>
                            </div>

                            {/* Status Progress Stepper */}
                            {ord.status !== 'Cancelled' && (
                              <div className="grid grid-cols-5 gap-1.5 pt-1">
                                {ORDER_PROGRESS_STEPS.map((step, idx) => {
                                  const reached = currentStepIdx >= idx;
                                  return (
                                    <div key={step} className="space-y-1.5">
                                      <div
                                        className={`h-1.5 rounded-full transition-colors ${
                                          reached ? 'bg-[#1F4D3A]' : 'bg-[#1F4D3A]/12'
                                        }`}
                                      />
                                      <p
                                        className={`text-[10px] sm:text-[11px] font-semibold leading-tight truncate ${
                                          reached ? 'text-[#102F25]' : 'text-[#1F4D3A]/45'
                                        }`}
                                      >
                                        {copy.statusLabels[step]}
                                      </p>
                                    </div>
                                  );
                                })}
                              </div>
                            )}

                            <p className="text-xs sm:text-sm text-[#102F25]/82 bg-[#F6F0E1] rounded-2xl p-4 whitespace-pre-line leading-relaxed">
                              {ord.details}
                            </p>

                            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                {safeRef && (
                                  <a
                                    href={safeRef}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F6F0E1] border border-[#1F4D3A]/15 text-[#1F4D3A] font-semibold hover:border-[#D4AF37]"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    <span>{copy.orderRefLink}</span>
                                  </a>
                                )}
                                {ord.attachmentUrls.map((url, idx) => (
                                  <a
                                    key={url}
                                    href={url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F6F0E1] border border-[#1F4D3A]/15 text-[#1F4D3A] font-semibold hover:border-[#D4AF37]"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                    <span>
                                      {copy.orderOpenFileLabel} {idx + 1}
                                    </span>
                                  </a>
                                ))}
                              </div>

                              <a
                                href={waInquiry}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-xl bg-[#102F25] text-[#E8CE78] text-xs font-bold hover:bg-[#1F4D3A] transition-colors"
                              >
                                <MessageCircle className="w-3.5 h-3.5" />
                                <span>{copy.askOnWhatsappBtn}</span>
                              </a>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  )}
                </section>
              )}

              {/* NOTIFICATIONS */}
              {view === 'notifications' && (
                <section className="space-y-6 max-w-3xl">
                  <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#102F25]">
                        {copy.notifTitle}
                      </h1>
                      <p className="text-sm text-[#1F4D3A]/80 mt-1">{copy.notifSubtitle}</p>
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={() => void markAllNotificationsRead()}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-1.5 rounded-xl bg-[#FCF9F1] border border-[#1F4D3A]/20 text-xs font-bold text-[#102F25] hover:border-[#D4AF37] cursor-pointer"
                      >
                        <CheckCheck className="w-4 h-4 text-[#1F4D3A]" />
                        <span>{copy.notifMarkAllRead}</span>
                      </button>
                    )}
                  </div>

                  <div className="rounded-xl bg-[#FCF9F1] border border-[#D4AF37]/35 px-4 py-3 text-xs text-[#1F4D3A] flex items-start gap-2.5">
                    <Info className="w-4 h-4 text-[#8A6A12] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{copy.notifHonestNotice}</span>
                  </div>

                  {notifLoading ? (
                    <div className="rounded-2xl bg-[#FCF9F1] p-10 text-center text-sm text-[#1F4D3A]/70">
                      {copy.loadingLabel}
                    </div>
                  ) : notifications.length === 0 ? (
                    <div className="rounded-2xl bg-[#FCF9F1] border border-[#1F4D3A]/14 p-10 text-center text-sm text-[#1F4D3A]/75">
                      {copy.notifEmpty}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {notifications.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => void markNotificationRead(item)}
                          className={`w-full text-left rounded-2xl border p-5 transition-colors cursor-pointer ${
                            item.read
                              ? 'bg-[#FCF9F1] border-[#1F4D3A]/12'
                              : 'bg-[#FCF9F1] border-[#D4AF37] shadow-sm'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0 space-y-1">
                              <div className="flex items-center gap-2">
                                {!item.read && (
                                  <span className="w-2 h-2 rounded-full bg-[#82DD13] shrink-0" aria-hidden="true" />
                                )}
                                <p className="font-display text-base font-bold text-[#102F25]">
                                  {item.title}
                                </p>
                              </div>
                              <p className="text-sm text-[#1F4D3A]/85 leading-relaxed">
                                {item.message}
                              </p>
                            </div>
                            <span className="font-mono text-[11px] text-[#1F4D3A]/60 shrink-0">
                              {formatDate(item.createdAt)}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </section>
              )}

              {/* PROFILE & LANGUAGE */}
              {view === 'profile' && (
                <section className="space-y-6 max-w-3xl">
                  <div>
                    <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#102F25]">
                      {copy.profileTitle}
                    </h1>
                    <p className="text-sm text-[#1F4D3A]/80 mt-1">{copy.profileSubtitle}</p>
                  </div>

                  {/* Language Selector */}
                  <div className="rounded-3xl bg-[#FCF9F1] border border-[#1F4D3A]/14 p-6 space-y-4">
                    <div className="flex items-center gap-2.5">
                      <Globe className="w-5 h-5 text-[#1F4D3A]" aria-hidden="true" />
                      <div>
                        <h2 className="font-display text-lg font-bold text-[#102F25]">
                          {copy.profileLanguageTitle}
                        </h2>
                        <p className="text-xs text-[#1F4D3A]/75">{copy.profileLanguageSub}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {(['en', 'ne', 'ro'] as AppLanguage[]).map((code) => {
                        const active = language === code;
                        return (
                          <button
                            key={code}
                            type="button"
                            onClick={() => onChangeLanguage(code)}
                            className={`min-h-[48px] px-4 py-3 rounded-xl border text-sm font-bold transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#102F25] text-[#E8CE78] border-[#D4AF37]'
                                : 'bg-[#F6F0E1] text-[#102F25] border-[#1F4D3A]/15 hover:border-[#D4AF37]'
                            }`}
                          >
                            {LANGUAGE_LABELS[code]}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Profile Details Form */}
                  <form
                    onSubmit={handleSaveProfile}
                    className="rounded-3xl bg-[#FCF9F1] border border-[#1F4D3A]/14 p-6 space-y-4"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="prof-name" className="block text-xs font-semibold text-[#102F25] mb-1.5">
                          {copy.authFullNameLabel}
                        </label>
                        <input
                          id="prof-name"
                          type="text"
                          required
                          maxLength={100}
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>

                      <div>
                        <label htmlFor="prof-phone" className="block text-xs font-semibold text-[#102F25] mb-1.5">
                          {copy.authWhatsappLabel}
                        </label>
                        <input
                          id="prof-phone"
                          type="tel"
                          maxLength={30}
                          value={editWhatsapp}
                          onChange={(e) => setEditWhatsapp(e.target.value)}
                          className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="prof-biz" className="block text-xs font-semibold text-[#102F25] mb-1.5">
                        {copy.profileBusinessName}
                      </label>
                      <input
                        id="prof-biz"
                        type="text"
                        maxLength={100}
                        placeholder={copy.profileBusinessPlaceholder}
                        value={editBusiness}
                        onChange={(e) => setEditBusiness(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>

                    <div className="rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/12 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <div>
                        <p className="font-semibold text-[#102F25]">{copy.profileEmailVerification}</p>
                        <p className="text-[#1F4D3A]/75 mt-0.5">
                          {user.email} ·{' '}
                          <strong className={user.emailVerified ? 'text-[#166534]' : 'text-[#8A6A12]'}>
                            {user.emailVerified ? copy.profileVerifiedLabel : copy.profileNotVerifiedLabel}
                          </strong>
                        </p>
                      </div>
                      {!user.emailVerified && (
                        <button
                          type="button"
                          onClick={() => void handleSendVerification()}
                          className="min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[#1F4D3A] text-[#F6F0E1] font-bold hover:bg-[#102F25] cursor-pointer"
                        >
                          {copy.profileSendVerifyBtn}
                        </button>
                      )}
                    </div>

                    {verifyMsg && <p className="text-xs text-[#1F4D3A]">{verifyMsg}</p>}
                    {profileError && <p className="text-xs text-[#991B1B]">{profileError}</p>}
                    {profileSuccess && (
                      <p className="text-xs font-semibold text-[#166534] flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{profileSuccess}</span>
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={profileSaving}
                      className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#1F4D3A] text-[#F6F0E1] text-sm font-bold hover:bg-[#102F25] border border-[#D4AF37]/40 transition-colors inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                    >
                      {profileSaving && <Loader2 className="w-4 h-4 animate-spin" />}
                      <span>{profileSaving ? copy.savingLabel : copy.saveLabel}</span>
                    </button>
                  </form>

                  {/* Password Change */}
                  <div className="rounded-3xl bg-[#FCF9F1] border border-[#1F4D3A]/14 p-6 space-y-4">
                    <div className="flex items-center gap-2.5">
                      <KeyRound className="w-5 h-5 text-[#1F4D3A]" aria-hidden="true" />
                      <h2 className="font-display text-lg font-bold text-[#102F25]">
                        {copy.profilePasswordTitle}
                      </h2>
                    </div>

                    {!isPasswordProvider ? (
                      <p className="text-sm text-[#1F4D3A]/78">{copy.profileGoogleAccountNote}</p>
                    ) : (
                      <form onSubmit={handleChangePassword} className="space-y-3.5">
                        <input
                          type="password"
                          required
                          placeholder={copy.profileCurrentPassword}
                          value={currentPw}
                          onChange={(e) => setCurrentPw(e.target.value)}
                          className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
                        />
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <input
                            type="password"
                            required
                            minLength={6}
                            placeholder={copy.profileNewPassword}
                            value={newPw}
                            onChange={(e) => setNewPw(e.target.value)}
                            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
                          />
                          <input
                            type="password"
                            required
                            minLength={6}
                            placeholder={copy.profileConfirmNewPassword}
                            value={confirmPw}
                            onChange={(e) => setConfirmPw(e.target.value)}
                            className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
                          />
                        </div>

                        {pwMsg && (
                          <p
                            className={`text-xs font-semibold ${
                              pwMsg.type === 'ok' ? 'text-[#166534]' : 'text-[#991B1B]'
                            }`}
                          >
                            {pwMsg.text}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={pwSaving}
                          className="min-h-[44px] px-6 py-2 rounded-xl bg-[#102F25] text-[#E8CE78] text-sm font-bold hover:bg-[#1F4D3A] transition-colors cursor-pointer disabled:opacity-60"
                        >
                          {copy.profileUpdatePasswordBtn}
                        </button>
                      </form>
                    )}
                  </div>
                </section>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
