import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import {
  EmailAuthProvider,
  reauthenticateWithCredential,
  signInWithEmailAndPassword,
  signOut,
  updatePassword,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  Copy,
  ExternalLink,
  FolderKanban,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  Save,
  Search,
  Send,
  Settings,
  ShieldCheck,
  Star,
  StickyNote,
  Trash2,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { ADMIN_EMAIL, ADMIN_USERNAME } from '../config/studioConfig';
import {
  DEFAULT_CATALOG_SERVICES,
  SERVICE_CATEGORIES,
  type CatalogServiceItem,
  type CategoryCode,
} from '../data/catalogData';
import { LOGO_PATH } from '../data/studioData';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  DEFAULT_STUDIO_SETTINGS,
  ORDER_STATUS_LIST,
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  cleanWhatsAppDigits,
  getDarkStatusBadgeClasses,
  isOrderActive,
  isOrderPending,
  normalizeOrderStatus,
  sanitizeHttpUrl,
  type OrderStatus,
  type StudioSettingsData,
} from '../lib/orderHelpers';

type AdminTab = 'overview' | 'orders' | 'services' | 'customers' | 'reviews' | 'settings';

interface AdminOrderItem {
  id: string;
  orderId: string;
  customerUid: string;
  createdAt: Timestamp | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  businessName: string;
  deadline: string;
  service: string;
  projectTitle: string;
  packageOrPrice: string;
  budget: string;
  details: string;
  referenceLink: string;
  attachmentUrls: string[];
  status: OrderStatus;
}

interface AdminReviewItem {
  id: string;
  reviewId: string;
  reviewerName: string;
  serviceUsed: string;
  rating: number;
  comment: string;
  createdAt: Timestamp | null;
}

interface AdminCustomerItem {
  id: string;
  uid: string;
  displayName: string;
  email: string;
  whatsappNumber: string;
  businessName: string;
  preferredLanguage: string;
  createdAt: Timestamp | null;
}

interface AdminNotifItem {
  id: string;
  title: string;
  message: string;
  read: boolean;
  createdAt: Timestamp | null;
}

interface AdminPanelProps {
  user: User | null;
  authReady: boolean;
  onBackToSite: () => void;
  onTypingStateChange?: (isTyping: boolean) => void;
  settings: StudioSettingsData;
  services: CatalogServiceItem[];
}

const FAIL_COUNT_KEY = 'sds_admin_fail_count';
const LOCK_UNTIL_KEY = 'sds_admin_lock_until';
const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 60 * 1000;

function readSafeNumber(key: string): number {
  try {
    const val = Number(window.localStorage.getItem(key) ?? '0');
    return Number.isFinite(val) ? val : 0;
  } catch {
    return 0;
  }
}

function writeSafeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage unavailability
  }
}

function formatTs(ts: Timestamp | null): string {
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

function playNotificationChime(): void {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // Audio blocked before gesture
  }
}

const EMPTY_SERVICE_DRAFT: CatalogServiceItem = {
  id: '',
  category: 'ai_video',
  title: '',
  shortDescription: '',
  fullDescription: '',
  features: [],
  suitableFor: '',
  priceLabel: 'Price on request',
  imageUrl: '',
  aspectHint: '16:10',
  enabled: true,
  sortOrder: 80,
};

export function AdminPanel({
  user,
  authReady,
  onBackToSite,
  onTypingStateChange,
  settings,
  services,
}: AdminPanelProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loginBusy, setLoginBusy] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [accessDeniedMessage, setAccessDeniedMessage] = useState<string | null>(null);

  const [failedAttempts, setFailedAttempts] = useState<number>(() =>
    readSafeNumber(FAIL_COUNT_KEY)
  );
  const [lockUntil, setLockUntil] = useState<number>(() => readSafeNumber(LOCK_UNTIL_KEY));
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  const [adminTab, setAdminTab] = useState<AdminTab>('overview');
  const [orders, setOrders] = useState<AdminOrderItem[]>([]);
  const [reviews, setReviews] = useState<AdminReviewItem[]>([]);
  const [customers, setCustomers] = useState<AdminCustomerItem[]>([]);
  const [adminNotifs, setAdminNotifs] = useState<AdminNotifItem[]>([]);
  const [internalNotes, setInternalNotes] = useState<Record<string, string>>({});
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [savingNoteId, setSavingNoteId] = useState<string | null>(null);
  const [savingPriceId, setSavingPriceId] = useState<string | null>(null);

  const [loadingOrders, setLoadingOrders] = useState(true);
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | OrderStatus>('All');
  const [customerFilterUid, setCustomerFilterUid] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [highlightedIds, setHighlightedIds] = useState<Record<string, boolean>>({});

  // Service Editor state
  const [editingService, setEditingService] = useState<CatalogServiceItem | null>(null);
  const [featuresText, setFeaturesText] = useState('');
  const [serviceBusy, setServiceBusy] = useState(false);

  // Settings form state
  const [settingsDraft, setSettingsDraft] = useState<StudioSettingsData>(settings);
  const [settingsSaving, setSettingsSaving] = useState(false);

  // Security modal
  const [securityOpen, setSecurityOpen] = useState(false);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmNewPw, setConfirmNewPw] = useState('');
  const [pwBusy, setPwBusy] = useState(false);
  const [pwError, setPwError] = useState<string | null>(null);
  const [pwSuccess, setPwSuccess] = useState<string | null>(null);

  const knownOrderIdsRef = useRef<Set<string> | null>(null);

  const isVerifiedAdmin =
    authReady &&
    Boolean(user) &&
    user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

  useEffect(() => {
    setSettingsDraft(settings);
  }, [settings]);

  // Countdown timer for lockout
  useEffect(() => {
    const updateRemaining = () => {
      const diffMs = lockUntil - Date.now();
      if (diffMs > 0) {
        setSecondsLeft(Math.ceil(diffMs / 1000));
      } else {
        setSecondsLeft(0);
        if (lockUntil > 0) {
          setLockUntil(0);
          setFailedAttempts(0);
          writeSafeStorage(LOCK_UNTIL_KEY, '0');
          writeSafeStorage(FAIL_COUNT_KEY, '0');
        }
      }
    };
    updateRemaining();
    if (lockUntil <= Date.now()) return;
    const id = window.setInterval(updateRemaining, 500);
    return () => window.clearInterval(id);
  }, [lockUntil]);

  // Sign out non-admin accounts visiting /admin
  useEffect(() => {
    if (!authReady || !user) return;
    if (user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      setAccessDeniedMessage('Access denied');
      void signOut(auth);
    } else {
      setAccessDeniedMessage(null);
    }
  }, [authReady, user]);

  // Orders listener
  useEffect(() => {
    if (!isVerifiedAdmin) {
      setOrders([]);
      knownOrderIdsRef.current = null;
      return;
    }

    setLoadingOrders(true);
    const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(200));
    const unsub = onSnapshot(
      q,
      (snapshot) => {
        const nextOrders: AdminOrderItem[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const urls = Array.isArray(data.attachmentUrls)
            ? data.attachmentUrls.filter(
                (u): u is string => typeof u === 'string' && Boolean(sanitizeHttpUrl(u))
              )
            : [];
          return {
            id: docSnap.id,
            orderId: String(data.orderId ?? docSnap.id),
            customerUid: String(data.customerUid ?? ''),
            createdAt: (data.createdAt as Timestamp | null) ?? null,
            customerName: String(data.customerName ?? ''),
            customerPhone: String(data.customerPhone ?? ''),
            customerEmail: String(data.customerEmail ?? ''),
            businessName: String(data.businessName ?? ''),
            deadline: String(data.deadline ?? ''),
            service: String(data.service ?? ''),
            projectTitle: String(data.projectTitle ?? ''),
            packageOrPrice: String(data.packageOrPrice ?? ''),
            budget: String(data.budget ?? ''),
            details: String(data.details ?? ''),
            referenceLink: String(data.referenceLink ?? ''),
            attachmentUrls: urls,
            status: normalizeOrderStatus(data.status as string),
          };
        });

        if (knownOrderIdsRef.current === null) {
          knownOrderIdsRef.current = new Set(nextOrders.map((o) => o.id));
        } else {
          const freshIds: string[] = [];
          for (const item of nextOrders) {
            if (!knownOrderIdsRef.current.has(item.id)) {
              freshIds.push(item.id);
              knownOrderIdsRef.current.add(item.id);
            }
          }
          if (freshIds.length > 0) {
            setHighlightedIds((prev) => {
              const copy = { ...prev };
              for (const fid of freshIds) copy[fid] = true;
              return copy;
            });
            if (soundEnabled) playNotificationChime();
            window.setTimeout(() => {
              setHighlightedIds((prev) => {
                const copy = { ...prev };
                for (const fid of freshIds) delete copy[fid];
                return copy;
              });
            }, 8000);
          }
        }

        setOrders(nextOrders);
        setLoadingOrders(false);
      },
      (err) => {
        setLoadingOrders(false);
        handleFirestoreError(err, OperationType.LIST, 'orders');
      }
    );
    return unsub;
  }, [isVerifiedAdmin, soundEnabled]);

  // Admin private internal notes listener (/admin_order_notes)
  useEffect(() => {
    if (!isVerifiedAdmin) return;
    const unsub = onSnapshot(
      query(collection(db, 'admin_order_notes'), limit(200)),
      (snap) => {
        const next: Record<string, string> = {};
        for (const docSnap of snap.docs) {
          next[docSnap.id] = String(docSnap.data().note ?? '');
        }
        setInternalNotes(next);
      },
      () => {
        // Non-blocking
      }
    );
    return unsub;
  }, [isVerifiedAdmin]);

  // Customers listener (/users)
  useEffect(() => {
    if (!isVerifiedAdmin) return;
    const unsub = onSnapshot(
      query(collection(db, 'users'), limit(200)),
      (snap) => {
        const list: AdminCustomerItem[] = snap.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            uid: String(data.uid ?? docSnap.id),
            displayName: String(data.displayName ?? 'Client'),
            email: String(data.email ?? ''),
            whatsappNumber: String(data.whatsappNumber ?? ''),
            businessName: String(data.businessName ?? ''),
            preferredLanguage: String(data.preferredLanguage ?? 'en'),
            createdAt: (data.createdAt as Timestamp | null) ?? null,
          };
        });
        list.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
        setCustomers(list);
      },
      () => {
        // Non-blocking
      }
    );
    return unsub;
  }, [isVerifiedAdmin]);

  // Reviews listener
  useEffect(() => {
    if (!isVerifiedAdmin) return;
    const unsub = onSnapshot(
      query(collection(db, 'reviews'), orderBy('createdAt', 'desc'), limit(100)),
      (snap) => {
        const list: AdminReviewItem[] = snap.docs.map((docSnap) => {
          const data = docSnap.data();
          const rawRating = Number(data.rating ?? 5);
          return {
            id: docSnap.id,
            reviewId: String(data.reviewId ?? docSnap.id),
            reviewerName: String(data.reviewerName ?? ''),
            serviceUsed: String(data.serviceUsed ?? ''),
            rating: Number.isInteger(rawRating) && rawRating >= 1 && rawRating <= 5 ? rawRating : 5,
            comment: String(data.comment ?? ''),
            createdAt: (data.createdAt as Timestamp | null) ?? null,
          };
        });
        setReviews(list);
      },
      () => {
        // Non-blocking
      }
    );
    return unsub;
  }, [isVerifiedAdmin]);

  // Admin notifications listener
  useEffect(() => {
    if (!isVerifiedAdmin) return;
    const q = query(collection(db, 'notifications'), limit(50));
    const unsub = onSnapshot(
      q,
      (snap) => {
        const list: AdminNotifItem[] = snap.docs
          .filter((d) => d.data().userId === 'admin')
          .map((d) => ({
            id: d.id,
            title: String(d.data().title ?? ''),
            message: String(d.data().message ?? ''),
            read: Boolean(d.data().read),
            createdAt: (d.data().createdAt as Timestamp | null) ?? null,
          }));
        list.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
        setAdminNotifs(list);
      },
      () => {
        // Non-blocking
      }
    );
    return unsub;
  }, [isVerifiedAdmin]);

  const showNotice = (msg: string) => {
    setActionSuccess(msg);
    setActionError(null);
    window.setTimeout(() => setActionSuccess(null), 3500);
  };

  const recordFailedAttempt = () => {
    const nextCount = failedAttempts + 1;
    setFailedAttempts(nextCount);
    writeSafeStorage(FAIL_COUNT_KEY, String(nextCount));
    if (nextCount >= MAX_ATTEMPTS) {
      const nextLockUntil = Date.now() + LOCKOUT_MS;
      setLockUntil(nextLockUntil);
      writeSafeStorage(LOCK_UNTIL_KEY, String(nextLockUntil));
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (secondsLeft > 0) return;
    setLoginError(null);
    setAccessDeniedMessage(null);

    if (username.trim() !== ADMIN_USERNAME || !password) {
      recordFailedAttempt();
      setLoginError('Wrong username or password');
      return;
    }

    setLoginBusy(true);
    try {
      const credential = await signInWithEmailAndPassword(auth, ADMIN_EMAIL, password);
      if (credential.user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
        await signOut(auth);
        setAccessDeniedMessage('Access denied');
        return;
      }
      setFailedAttempts(0);
      setLockUntil(0);
      writeSafeStorage(FAIL_COUNT_KEY, '0');
      writeSafeStorage(LOCK_UNTIL_KEY, '0');
      setPassword('');
    } catch {
      recordFailedAttempt();
      setLoginError('Wrong username or password');
    } finally {
      setLoginBusy(false);
    }
  };

  const handleStatusChange = async (order: AdminOrderItem, nextStatus: OrderStatus) => {
    setActionError(null);
    setUpdatingId(order.id);
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'orders', order.id), { status: nextStatus });

      const statusRef = doc(db, 'order_statuses', order.id);
      const statusSnap = await getDoc(statusRef);
      if (statusSnap.exists()) {
        batch.update(statusRef, { status: nextStatus, updatedAt: serverTimestamp() });
      } else {
        batch.set(statusRef, {
          orderId: order.orderId,
          service: order.service,
          packageOrPrice: order.packageOrPrice,
          status: nextStatus,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      if (order.customerUid) {
        const notifId = `${order.id}_status_${Date.now()}`;
        const notifType =
          nextStatus === 'Confirmed'
            ? 'order_confirmed'
            : nextStatus === 'Completed'
            ? 'order_completed'
            : nextStatus === 'Cancelled'
            ? 'order_cancelled'
            : 'status_updated';
        batch.set(doc(db, 'notifications', notifId), {
          userId: order.customerUid,
          orderId: order.orderId,
          type: notifType,
          title: `Order ${order.orderId}: ${nextStatus}`,
          message: `Your order "${order.projectTitle || order.service}" status has been updated to ${nextStatus}.`,
          read: false,
          createdAt: serverTimestamp(),
        });
      }

      await batch.commit();
      showNotice(`Order ${order.orderId} updated to "${nextStatus}".`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update order status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleSaveQuotedPrice = async (order: AdminOrderItem) => {
    const nextPrice = (priceDrafts[order.id] ?? order.packageOrPrice).trim().slice(0, 80);
    if (!nextPrice) return;
    setSavingPriceId(order.id);
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'orders', order.id), { packageOrPrice: nextPrice });
      batch.set(
        doc(db, 'order_statuses', order.id),
        { packageOrPrice: nextPrice, updatedAt: serverTimestamp() },
        { merge: true }
      );
      await batch.commit();
      showNotice(`Quoted price saved for ${order.orderId}.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to update price.');
    } finally {
      setSavingPriceId(null);
    }
  };

  const handleSaveInternalNote = async (orderId: string) => {
    const note = (noteDrafts[orderId] ?? internalNotes[orderId] ?? '').trim().slice(0, 2000);
    setSavingNoteId(orderId);
    try {
      await setDoc(doc(db, 'admin_order_notes', orderId), {
        orderId,
        note,
        updatedAt: serverTimestamp(),
      });
      showNotice('Private internal note saved.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to save internal note.');
    } finally {
      setSavingNoteId(null);
    }
  };

  const handleSaveService = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingService) return;
    const rawId =
      editingService.id.trim() ||
      editingService.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 50) ||
      `service-${Date.now()}`;

    setServiceBusy(true);
    setActionError(null);
    try {
      const features = featuresText
        .split('\n')
        .map((f) => f.trim())
        .filter(Boolean)
        .slice(0, 12);

      await setDoc(doc(db, 'services', rawId), {
        id: rawId,
        category: editingService.category,
        title: editingService.title.trim().slice(0, 120),
        shortDescription: editingService.shortDescription.trim().slice(0, 400),
        fullDescription: (editingService.fullDescription || editingService.shortDescription).trim().slice(0, 1800),
        features,
        suitableFor: editingService.suitableFor.trim().slice(0, 300),
        priceLabel: editingService.priceLabel.trim().slice(0, 80) || 'Price on request',
        imageUrl: editingService.imageUrl.trim().slice(0, 500),
        aspectHint: editingService.aspectHint || '16:10',
        enabled: editingService.enabled,
        sortOrder: Number.isFinite(Number(editingService.sortOrder))
          ? Number(editingService.sortOrder)
          : 50,
        updatedAt: serverTimestamp(),
      });
      setEditingService(null);
      showNotice('Service saved to catalogue.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to save service.');
    } finally {
      setServiceBusy(false);
    }
  };

  const handleToggleServiceEnabled = async (svc: CatalogServiceItem) => {
    try {
      await setDoc(
        doc(db, 'services', svc.id),
        {
          id: svc.id,
          category: svc.category,
          title: svc.title,
          shortDescription: svc.shortDescription,
          fullDescription: svc.fullDescription,
          features: svc.features,
          suitableFor: svc.suitableFor,
          priceLabel: svc.priceLabel,
          imageUrl: svc.imageUrl,
          aspectHint: svc.aspectHint || '16:10',
          enabled: !svc.enabled,
          sortOrder: svc.sortOrder,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      showNotice(`${svc.title} ${!svc.enabled ? 'enabled' : 'disabled'}.`);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to toggle service.');
    }
  };

  const handleImportDefaults = async () => {
    setServiceBusy(true);
    try {
      const batch = writeBatch(db);
      for (const svc of DEFAULT_CATALOG_SERVICES) {
        batch.set(
          doc(db, 'services', svc.id),
          {
            id: svc.id,
            category: svc.category,
            title: svc.title,
            shortDescription: svc.shortDescription,
            fullDescription: svc.fullDescription,
            features: svc.features,
            suitableFor: svc.suitableFor,
            priceLabel: svc.priceLabel,
            imageUrl: svc.imageUrl,
            aspectHint: svc.aspectHint || '16:10',
            enabled: svc.enabled,
            sortOrder: svc.sortOrder,
            updatedAt: serverTimestamp(),
          },
          { merge: true }
        );
      }
      await batch.commit();
      showNotice('Default 7-category catalogue synced to Firestore.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Could not import defaults.');
    } finally {
      setServiceBusy(false);
    }
  };

  const handleDeleteService = async (serviceId: string) => {
    try {
      await deleteDoc(doc(db, 'services', serviceId));
      showNotice('Service override deleted.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete service.');
    }
  };

  const handleSaveSettings = async (e: FormEvent) => {
    e.preventDefault();
    setSettingsSaving(true);
    setActionError(null);
    try {
      const cleanWa = cleanWhatsAppDigits(settingsDraft.whatsappNumber) || DEFAULT_STUDIO_SETTINGS.whatsappNumber;
      await setDoc(doc(db, 'settings', 'studio'), {
        whatsappNumber: cleanWa,
        studioName: settingsDraft.studioName.trim().slice(0, 100) || DEFAULT_STUDIO_SETTINGS.studioName,
        tagline: settingsDraft.tagline.trim().slice(0, 180),
        contactEmail: settingsDraft.contactEmail.trim().slice(0, 160),
        location: settingsDraft.location.trim().slice(0, 120),
        defaultLanguage: settingsDraft.defaultLanguage,
        announcement: settingsDraft.announcement.trim().slice(0, 300),
        disabledCategories: settingsDraft.disabledCategories,
        updatedAt: serverTimestamp(),
      });
      showNotice('Studio settings saved and synced live.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to save settings.');
    } finally {
      setSettingsSaving(false);
    }
  };

  const handleToggleCategoryDisabled = (catId: CategoryCode) => {
    setSettingsDraft((prev) => {
      const exists = prev.disabledCategories.includes(catId);
      return {
        ...prev,
        disabledCategories: exists
          ? prev.disabledCategories.filter((id) => id !== catId)
          : [...prev.disabledCategories, catId],
      };
    });
  };

  const handleMarkAdminNotifsRead = async () => {
    const unread = adminNotifs.filter((n) => !n.read);
    if (unread.length === 0) return;
    try {
      await Promise.all(
        unread.slice(0, 20).map((n) => updateDoc(doc(db, 'notifications', n.id), { read: true }))
      );
    } catch {
      // Ignore
    }
  };

  const handleDeleteReview = async (reviewDocId: string) => {
    setDeletingReviewId(reviewDocId);
    try {
      await deleteDoc(doc(db, 'reviews', reviewDocId));
      showNotice('Review deleted.');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Unable to delete review.');
    } finally {
      setDeletingReviewId(null);
    }
  };

  const handleChangeAdminPassword = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !user.email) return;
    setPwError(null);
    setPwSuccess(null);
    if (newPw.length < 8) {
      setPwError('New password must be at least 8 characters long.');
      return;
    }
    if (newPw !== confirmNewPw) {
      setPwError('New password and confirmation do not match.');
      return;
    }
    setPwBusy(true);
    try {
      const cred = EmailAuthProvider.credential(user.email, currentPw);
      await reauthenticateWithCredential(user, cred);
      await updatePassword(user, newPw);
      setCurrentPw('');
      setNewPw('');
      setConfirmNewPw('');
      setPwSuccess('Admin password updated successfully.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      setPwError(
        msg.includes('invalid-credential') || msg.includes('wrong-password')
          ? 'Current password is incorrect.'
          : msg || 'Could not update password.'
      );
    } finally {
      setPwBusy(false);
    }
  };

  const stats = useMemo(() => {
    let newCount = 0;
    let pendingCount = 0;
    let activeCount = 0;
    let completedCount = 0;
    for (const o of orders) {
      if (o.status === 'New Order') newCount += 1;
      if (isOrderPending(o.status)) pendingCount += 1;
      if (isOrderActive(o.status)) activeCount += 1;
      if (o.status === 'Completed') completedCount += 1;
    }
    return {
      total: orders.length,
      newCount,
      pendingCount,
      activeCount,
      completedCount,
      customersCount: customers.length,
    };
  }, [orders, customers.length]);

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (customerFilterUid && order.customerUid !== customerFilterUid) return false;
      if (statusFilter !== 'All' && order.status !== statusFilter) return false;
      if (!q) return true;
      return (
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.toLowerCase().includes(q) ||
        order.orderId.toLowerCase().includes(q) ||
        order.service.toLowerCase().includes(q) ||
        order.projectTitle.toLowerCase().includes(q)
      );
    });
  }, [orders, searchQuery, statusFilter, customerFilterUid]);

  const unreadAdminNotifs = adminNotifs.filter((n) => !n.read).length;

  const handleCopySummary = async (order: AdminOrderItem) => {
    const msg = buildWhatsAppOrderMessage({
      orderId: order.orderId,
      customerName: order.customerName,
      customerPhone: order.customerPhone,
      service: order.service,
      projectTitle: order.projectTitle,
      description: order.details,
      budget: order.budget || order.packageOrPrice,
      referenceLink: order.referenceLink || order.attachmentUrls[0] || '',
    });
    try {
      await navigator.clipboard.writeText(msg);
      setCopiedOrderId(order.id);
      window.setTimeout(() => setCopiedOrderId(null), 2200);
    } catch {
      // Optional
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#102F25] text-[#F6F0E1] flex items-center justify-center p-6">
        <p className="font-mono text-sm text-[#E8CE78]">Verifying admin session...</p>
      </div>
    );
  }

  if (!isVerifiedAdmin) {
    return (
      <div className="min-h-screen bg-[#102F25] text-[#F6F0E1] flex flex-col justify-between p-5 sm:p-8">
        <div>
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-[#D4AF37]/35 text-xs sm:text-sm font-medium text-[#F6F0E1]/85 hover:text-[#E8CE78] hover:border-[#D4AF37] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Website</span>
          </button>
        </div>

        <main className="w-full max-w-md mx-auto my-auto py-8">
          <div className="bg-[#0B231B] border border-[#D4AF37]/40 rounded-2xl p-7 sm:p-8 shadow-2xl">
            <div className="flex items-center gap-3.5 mb-6 pb-5 border-b border-[#F6F0E1]/10">
              <div className="w-12 h-12 rounded-xl bg-[#F6F0E1] p-1 shrink-0">
                <img
                  src={LOGO_PATH}
                  alt="Shubham Digital Studio"
                  className="w-full h-full object-contain"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div>
                <p className="text-xs font-mono text-[#D4AF37]">Private Owner Access</p>
                <h1 className="font-display text-xl font-bold text-[#F6F0E1]">Admin Login</h1>
              </div>
            </div>

            {accessDeniedMessage && (
              <div
                role="alert"
                className="mb-5 rounded-xl bg-[#E11D48]/15 border border-[#E11D48]/45 px-4 py-3 text-sm text-[#FECDD3]"
              >
                {accessDeniedMessage}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="admin-username" className="block text-xs font-semibold text-[#F6F0E1]/85 mb-1.5">
                  Username
                </label>
                <input
                  id="admin-username"
                  type="text"
                  required
                  autoComplete="username"
                  value={username}
                  onFocus={() => onTypingStateChange?.(true)}
                  onBlur={() => onTypingStateChange?.(false)}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#071813] border border-white/15 text-sm text-[#F6F0E1] placeholder:text-[#F6F0E1]/35 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-xs font-semibold text-[#F6F0E1]/85 mb-1.5">
                  Password
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  autoComplete="current-password"
                  value={password}
                  onFocus={() => onTypingStateChange?.(true)}
                  onBlur={() => onTypingStateChange?.(false)}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#071813] border border-white/15 text-sm text-[#F6F0E1] placeholder:text-[#F6F0E1]/35 focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              {loginError && (
                <div role="alert" className="rounded-xl bg-[#E11D48]/15 border border-[#E11D48]/40 px-4 py-2.5 text-xs sm:text-sm text-[#FECDD3]">
                  {loginError}
                </div>
              )}

              {secondsLeft > 0 && (
                <div role="status" className="rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 px-4 py-2.5 text-xs text-[#E8CE78]">
                  Too many failed attempts. Please wait {secondsLeft}s before trying again.
                </div>
              )}

              <button
                type="submit"
                disabled={loginBusy || secondsLeft > 0}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#D4AF37] text-[#102F25] text-sm font-bold hover:bg-[#E8CE78] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
                <span>{loginBusy ? 'Signing in...' : secondsLeft > 0 ? `Locked (${secondsLeft}s)` : 'Login'}</span>
              </button>
            </form>
          </div>
        </main>

        <footer className="text-center text-xs text-[#F6F0E1]/45">
          Shubham Digital Studio · Protected Studio Admin Portal
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B231B] text-[#F6F0E1] flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 bg-[#102F25]/95 backdrop-blur-md border-b border-[#D4AF37]/30">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[#F6F0E1] p-1 shrink-0">
              <img
                src={LOGO_PATH}
                alt="Shubham Digital Studio"
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="min-w-0">
              <p className="font-display text-sm sm:text-base font-bold text-[#F6F0E1] truncate">
                {settings.studioName} — Admin
              </p>
              <p className="text-[10px] font-mono text-[#82DD13] hidden sm:flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-[#82DD13]" />
                <span>Live Console</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSecurityOpen(true);
                setPwError(null);
                setPwSuccess(null);
              }}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl border border-[#D4AF37]/40 text-xs font-semibold text-[#E8CE78] hover:bg-[#D4AF37]/12 cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Security</span>
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
              className="min-h-[38px] min-w-[38px] rounded-xl border border-white/15 text-[#F6F0E1]/85 hover:border-[#D4AF37] inline-flex items-center justify-center cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl border border-[#D4AF37]/45 bg-[#1F4D3A] text-xs font-semibold text-[#F6F0E1] hover:border-[#E8CE78] cursor-pointer whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Customer Portal</span>
            </button>

            <button
              type="button"
              onClick={() => void signOut(auth)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[#D4AF37] text-[#102F25] text-xs font-bold hover:bg-[#E8CE78] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-[1440px] w-full mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6 flex-1">
        {/* Tabs */}
        <nav className="flex flex-wrap gap-2 p-1.5 rounded-2xl bg-[#102F25] border border-[#D4AF37]/25" aria-label="Admin sections">
          {(
            [
              { id: 'overview', label: 'Overview', icon: LayoutDashboard },
              { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
              { id: 'services', label: `Services (${services.length})`, icon: FolderKanban },
              { id: 'customers', label: `Customers (${customers.length})`, icon: Users },
              { id: 'reviews', label: `Reviews (${reviews.length})`, icon: Star },
              { id: 'settings', label: 'Settings', icon: Settings },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = adminTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setAdminTab(t.id);
                  if (t.id !== 'orders') setCustomerFilterUid(null);
                }}
                className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#D4AF37] text-[#102F25]'
                    : 'text-[#F6F0E1]/80 hover:text-[#F6F0E1] hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>

        {actionError && (
          <div role="alert" className="rounded-xl bg-[#E11D48]/15 border border-[#E11D48]/40 px-4 py-3 text-sm text-[#FECDD3]">
            {actionError}
          </div>
        )}
        {actionSuccess && (
          <div role="status" className="rounded-xl bg-[#82DD13]/15 border border-[#82DD13]/45 px-4 py-3 text-sm text-[#D9F99D] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{actionSuccess}</span>
          </div>
        )}

        {/* OVERVIEW */}
        {adminTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[
                { label: 'Total Orders', value: stats.total, color: 'text-[#F6F0E1]' },
                { label: 'New Orders', value: stats.newCount, color: 'text-[#E8CE78]' },
                { label: 'Pending', value: stats.pendingCount, color: 'text-[#D4AF37]' },
                { label: 'Active Projects', value: stats.activeCount, color: 'text-[#82DD13]' },
                { label: 'Completed', value: stats.completedCount, color: 'text-[#86EFAC]' },
                { label: 'Total Customers', value: stats.customersCount, color: 'text-[#F6F0E1]' },
              ].map((s) => (
                <div key={s.label} className="rounded-2xl bg-[#102F25] border border-[#D4AF37]/25 p-5">
                  <p className="text-xs font-mono text-[#F6F0E1]/68">{s.label}</p>
                  <p className={`font-mono text-3xl font-bold mt-2 tabular-nums ${s.color}`}>
                    {s.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Recent Orders */}
              <div className="lg:col-span-7 rounded-2xl bg-[#102F25] border border-[#D4AF37]/25 p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-bold">Recent Orders</h2>
                  <button
                    type="button"
                    onClick={() => setAdminTab('orders')}
                    className="text-xs font-bold text-[#E8CE78] hover:underline cursor-pointer"
                  >
                    Manage All Orders
                  </button>
                </div>
                {orders.slice(0, 5).length === 0 ? (
                  <p className="text-sm text-[#F6F0E1]/60">No orders yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {orders.slice(0, 5).map((o) => (
                      <div
                        key={o.id}
                        className="rounded-xl bg-[#071813] border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <p className="font-mono text-xs font-bold text-[#E8CE78]">{o.orderId}</p>
                          <p className="font-display text-sm font-bold truncate">
                            {o.customerName} — {o.service}
                          </p>
                        </div>
                        <span className={`px-2.5 py-1 rounded-lg border text-xs font-semibold ${getDarkStatusBadgeClasses(o.status)}`}>
                          {o.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Admin Notifications */}
              <div className="lg:col-span-5 rounded-2xl bg-[#102F25] border border-[#D4AF37]/25 p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-lg font-bold inline-flex items-center gap-2">
                    <Bell className="w-4 h-4 text-[#D4AF37]" />
                    <span>Alerts {unreadAdminNotifs > 0 ? `(${unreadAdminNotifs})` : ''}</span>
                  </h2>
                  {unreadAdminNotifs > 0 && (
                    <button
                      type="button"
                      onClick={() => void handleMarkAdminNotifsRead()}
                      className="text-xs font-semibold text-[#82DD13] hover:underline cursor-pointer"
                    >
                      Mark Read
                    </button>
                  )}
                </div>
                {adminNotifs.length === 0 ? (
                  <p className="text-sm text-[#F6F0E1]/60">No order alerts yet.</p>
                ) : (
                  <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                    {adminNotifs.slice(0, 12).map((n) => (
                      <div
                        key={n.id}
                        className={`rounded-xl p-3.5 border text-xs space-y-1 ${
                          n.read ? 'bg-[#071813] border-white/10' : 'bg-[#1F4D3A]/55 border-[#D4AF37]/50'
                        }`}
                      >
                        <p className="font-bold text-[#E8CE78]">{n.title}</p>
                        <p className="text-[#F6F0E1]/82">{n.message}</p>
                        <p className="text-[10px] font-mono text-[#F6F0E1]/50">{formatTs(n.createdAt)}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ORDERS MANAGEMENT */}
        {adminTab === 'orders' && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-[#102F25] border border-[#D4AF37]/25 p-4 sm:p-5 flex flex-col lg:flex-row gap-4 justify-between">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-[#F6F0E1]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, phone, service, or Order ID..."
                  className="w-full min-h-[42px] pl-10 pr-4 rounded-xl bg-[#071813] border border-white/15 text-sm text-[#F6F0E1] focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {customerFilterUid && (
                  <button
                    type="button"
                    onClick={() => setCustomerFilterUid(null)}
                    className="min-h-[36px] px-3 rounded-lg bg-[#E11D48]/20 border border-[#E11D48]/45 text-xs font-bold text-[#FECDD3] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Clear Customer Filter</span>
                  </button>
                )}
                {(['All', ...ORDER_STATUS_LIST] as const).map((status) => (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setStatusFilter(status)}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold cursor-pointer ${
                      statusFilter === status
                        ? 'bg-[#D4AF37] text-[#102F25]'
                        : 'bg-[#071813] text-[#F6F0E1]/75 border border-white/12 hover:border-[#D4AF37]/60'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>

            {loadingOrders ? (
              <div className="rounded-2xl bg-[#102F25] p-10 text-center text-sm text-[#F6F0E1]/65">
                Loading live orders...
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="rounded-2xl bg-[#102F25] border border-white/10 p-10 text-center text-sm text-[#F6F0E1]/65">
                No matching orders found.
              </div>
            ) : (
              <div className="space-y-4">
                {filteredOrders.map((order) => {
                  const isHl = Boolean(highlightedIds[order.id]);
                  const safeRef = sanitizeHttpUrl(order.referenceLink);
                  const waMessage = buildWhatsAppOrderMessage({
                    orderId: order.orderId,
                    customerName: order.customerName,
                    customerPhone: order.customerPhone,
                    service: order.service,
                    projectTitle: order.projectTitle,
                    description: order.details,
                    budget: order.budget || order.packageOrPrice,
                    referenceLink: safeRef || order.attachmentUrls[0] || '',
                  });
                  const waToStudio = buildWhatsAppUrl(settings.whatsappNumber, waMessage);
                  const waToCustomer = cleanWhatsAppDigits(order.customerPhone)
                    ? buildWhatsAppUrl(order.customerPhone, waMessage)
                    : null;
                  const noteVal = noteDrafts[order.id] ?? internalNotes[order.id] ?? '';
                  const priceVal = priceDrafts[order.id] ?? order.packageOrPrice;

                  return (
                    <article
                      key={order.id}
                      className={`rounded-2xl border p-5 sm:p-6 space-y-4 ${
                        isHl
                          ? 'bg-[#173D2F] border-[#D4AF37] shadow-[0_0_0_1px_#D4AF37]'
                          : 'bg-[#102F25] border-[#D4AF37]/25'
                      }`}
                    >
                      <div className="flex flex-col xl:flex-row justify-between gap-6">
                        <div className="flex-1 min-w-0 space-y-3">
                          <div className="flex flex-wrap items-center gap-2.5 text-xs">
                            <span className="font-mono font-bold text-[#E8CE78] tabular-nums">
                              {order.orderId}
                            </span>
                            <span className="text-white/30">·</span>
                            <span className="text-[#F6F0E1]/68">{formatTs(order.createdAt)}</span>
                            <span className={`px-2.5 py-0.5 rounded-lg border font-semibold ${getDarkStatusBadgeClasses(order.status)}`}>
                              {order.status}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
                            <div>
                              <p className="text-[11px] text-[#F6F0E1]/50">Customer</p>
                              <p className="font-display font-bold">{order.customerName}</p>
                              {order.customerEmail && (
                                <p className="text-xs text-[#F6F0E1]/65 truncate">{order.customerEmail}</p>
                              )}
                            </div>
                            <div>
                              <p className="text-[11px] text-[#F6F0E1]/50">WhatsApp / Phone</p>
                              <p className="font-mono tabular-nums">{order.customerPhone}</p>
                              {order.businessName && (
                                <p className="text-xs text-[#E8CE78] truncate">{order.businessName}</p>
                              )}
                            </div>
                            <div>
                              <p className="text-[11px] text-[#F6F0E1]/50">Service / Project</p>
                              <p className="font-semibold">{order.service}</p>
                              {order.projectTitle && (
                                <p className="text-xs text-[#F6F0E1]/75">{order.projectTitle}</p>
                              )}
                            </div>
                            <div>
                              <p className="text-[11px] text-[#F6F0E1]/50">Quote / Budget</p>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <input
                                  type="text"
                                  value={priceVal}
                                  onChange={(e) =>
                                    setPriceDrafts((prev) => ({ ...prev, [order.id]: e.target.value }))
                                  }
                                  className="w-full min-h-[32px] px-2.5 rounded-lg bg-[#071813] border border-white/15 text-xs font-mono text-[#E8CE78] focus:outline-none focus:border-[#D4AF37]"
                                />
                                <button
                                  type="button"
                                  disabled={savingPriceId === order.id}
                                  onClick={() => void handleSaveQuotedPrice(order)}
                                  aria-label="Save quote"
                                  className="min-h-[32px] px-2.5 rounded-lg bg-[#1F4D3A] border border-[#D4AF37]/40 text-[#E8CE78] hover:bg-[#D4AF37] hover:text-[#102F25] cursor-pointer"
                                >
                                  <Save className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>

                          <div className="rounded-xl bg-[#071813] border border-white/10 p-4 text-xs sm:text-sm text-[#F6F0E1]/85 whitespace-pre-line leading-relaxed">
                            {order.details}
                          </div>

                          {(safeRef || order.attachmentUrls.length > 0) && (
                            <div className="flex flex-wrap gap-2 text-xs">
                              {safeRef && (
                                <a
                                  href={safeRef}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#071813] border border-[#D4AF37]/35 text-[#E8CE78] hover:underline"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span>Reference Link</span>
                                </a>
                              )}
                              {order.attachmentUrls.map((url, idx) => (
                                <a
                                  key={url}
                                  href={url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#071813] border border-[#82DD13]/35 text-[#D9F99D] hover:underline"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  <span>Attachment {idx + 1}</span>
                                </a>
                              ))}
                            </div>
                          )}

                          {/* Private Admin Internal Notes */}
                          <div className="rounded-xl bg-[#071813] border border-[#D4AF37]/25 p-3.5 space-y-2">
                            <p className="text-[11px] font-mono text-[#E8CE78] flex items-center gap-1.5">
                              <StickyNote className="w-3.5 h-3.5" />
                              <span>Private Internal Notes (Admin Only — hidden from customer)</span>
                            </p>
                            <div className="flex flex-col sm:flex-row gap-2">
                              <input
                                type="text"
                                value={noteVal}
                                onChange={(e) =>
                                  setNoteDrafts((prev) => ({ ...prev, [order.id]: e.target.value }))
                                }
                                placeholder="Add private studio note, payment status, or draft link..."
                                className="flex-1 min-h-[38px] px-3 rounded-lg bg-[#102F25] border border-white/15 text-xs text-[#F6F0E1] focus:outline-none focus:border-[#D4AF37]"
                              />
                              <button
                                type="button"
                                disabled={savingNoteId === order.id}
                                onClick={() => void handleSaveInternalNote(order.id)}
                                className="min-h-[38px] px-4 rounded-lg bg-[#1F4D3A] border border-[#D4AF37]/40 text-xs font-bold text-[#F6F0E1] hover:bg-[#D4AF37] hover:text-[#102F25] cursor-pointer shrink-0"
                              >
                                {savingNoteId === order.id ? 'Saving...' : 'Save Note'}
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Right Actions Column */}
                        <div className="xl:w-64 shrink-0 space-y-2.5 flex flex-col">
                          {order.status !== 'Confirmed' && order.status !== 'Completed' && order.status !== 'Cancelled' && (
                            <button
                              type="button"
                              disabled={updatingId === order.id}
                              onClick={() => void handleStatusChange(order, 'Confirmed')}
                              className="w-full min-h-[42px] px-4 rounded-xl bg-[#82DD13] text-[#102F25] text-xs font-bold hover:brightness-105 cursor-pointer inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Confirm Order</span>
                            </button>
                          )}

                          <select
                            aria-label={`Change status for ${order.orderId}`}
                            value={order.status}
                            disabled={updatingId === order.id}
                            onChange={(e) =>
                              void handleStatusChange(order, e.target.value as OrderStatus)
                            }
                            className="w-full min-h-[42px] px-3 rounded-xl bg-[#071813] border border-[#D4AF37]/40 text-xs font-bold text-[#F6F0E1] focus:outline-none focus:border-[#D4AF37]"
                          >
                            {ORDER_STATUS_LIST.map((st) => (
                              <option key={st} value={st}>
                                {st}
                              </option>
                            ))}
                          </select>

                          <a
                            href={waToStudio}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full min-h-[42px] px-4 rounded-xl bg-[#D4AF37] text-[#102F25] text-xs font-bold hover:bg-[#E8CE78] inline-flex items-center justify-center gap-2"
                          >
                            <MessageCircle className="w-4 h-4" />
                            <span>Send to WhatsApp</span>
                          </a>

                          {waToCustomer && (
                            <a
                              href={waToCustomer}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full min-h-[40px] px-4 rounded-xl bg-[#1F4D3A] border border-[#D4AF37]/35 text-[#F6F0E1] text-xs font-semibold hover:border-[#D4AF37] inline-flex items-center justify-center gap-2"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>Message Customer</span>
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => void handleCopySummary(order)}
                            className="w-full min-h-[38px] px-4 rounded-xl border border-white/15 text-xs font-semibold text-[#F6F0E1]/85 hover:border-[#D4AF37] inline-flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <Copy className="w-3.5 h-3.5" />
                            <span>{copiedOrderId === order.id ? 'Copied!' : 'Copy Brief'}</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* SERVICES MANAGEMENT */}
        {adminTab === 'services' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold">Service Catalogue Management</h2>
                <p className="text-xs text-[#F6F0E1]/70">
                  Add new services, edit pricing labels, images, and toggle availability live.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={serviceBusy}
                  onClick={() => void handleImportDefaults()}
                  className="min-h-[40px] px-4 rounded-xl border border-[#D4AF37]/45 text-xs font-bold text-[#E8CE78] hover:bg-[#D4AF37]/12 cursor-pointer"
                >
                  Sync Default Catalogue
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingService({ ...EMPTY_SERVICE_DRAFT });
                    setFeaturesText('');
                  }}
                  className="min-h-[40px] px-4 rounded-xl bg-[#D4AF37] text-[#102F25] text-xs font-bold hover:bg-[#E8CE78] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Service</span>
                </button>
              </div>
            </div>

            {editingService && (
              <form
                onSubmit={handleSaveService}
                className="rounded-2xl bg-[#102F25] border border-[#D4AF37]/45 p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold text-[#E8CE78]">
                    {editingService.id ? `Edit: ${editingService.title}` : 'Create New Service'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditingService(null)}
                    className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <input
                    required
                    placeholder="Service Title"
                    value={editingService.title}
                    onChange={(e) => setEditingService({ ...editingService, title: e.target.value })}
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#071813] border border-white/15 text-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                  <select
                    value={editingService.category}
                    onChange={(e) =>
                      setEditingService({ ...editingService, category: e.target.value as CategoryCode })
                    }
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#071813] border border-white/15 text-sm focus:outline-none focus:border-[#D4AF37]"
                  >
                    {SERVICE_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.code}. {c.label.en}
                      </option>
                    ))}
                  </select>
                  <input
                    placeholder="Price label (e.g., Price on request)"
                    value={editingService.priceLabel}
                    onChange={(e) =>
                      setEditingService({ ...editingService, priceLabel: e.target.value })
                    }
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#071813] border border-white/15 text-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <input
                    placeholder="Image URL"
                    value={editingService.imageUrl}
                    onChange={(e) =>
                      setEditingService({ ...editingService, imageUrl: e.target.value })
                    }
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#071813] border border-white/15 text-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                  <input
                    placeholder="Suitable for (customer category)"
                    value={editingService.suitableFor}
                    onChange={(e) =>
                      setEditingService({ ...editingService, suitableFor: e.target.value })
                    }
                    className="min-h-[42px] px-3.5 rounded-xl bg-[#071813] border border-white/15 text-sm focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>

                <textarea
                  rows={2}
                  required
                  placeholder="Short description"
                  value={editingService.shortDescription}
                  onChange={(e) =>
                    setEditingService({ ...editingService, shortDescription: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#071813] border border-white/15 text-sm focus:outline-none focus:border-[#D4AF37]"
                />

                <textarea
                  rows={3}
                  placeholder="Features / Deliverables (one per line)"
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#071813] border border-white/15 text-sm focus:outline-none focus:border-[#D4AF37]"
                />

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingService.enabled}
                      onChange={(e) =>
                        setEditingService({ ...editingService, enabled: e.target.checked })
                      }
                      className="accent-[#D4AF37]"
                    />
                    <span>Enabled on Customer Portal</span>
                  </label>

                  <button
                    type="submit"
                    disabled={serviceBusy}
                    className="min-h-[42px] px-6 rounded-xl bg-[#D4AF37] text-[#102F25] text-xs font-bold hover:bg-[#E8CE78] cursor-pointer inline-flex items-center gap-2"
                  >
                    {serviceBusy && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>Save Service</span>
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {services.map((svc) => (
                <article
                  key={svc.id}
                  className="rounded-2xl bg-[#102F25] border border-[#D4AF37]/25 p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-[#E8CE78]">{svc.category}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                          svc.enabled
                            ? 'bg-[#82DD13]/15 text-[#82DD13]'
                            : 'bg-[#E11D48]/15 text-[#FECDD3]'
                        }`}
                      >
                        {svc.enabled ? 'Active' : 'Disabled'}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold">{svc.title}</h3>
                    <p className="text-xs font-mono text-[#D4AF37]">{svc.priceLabel}</p>
                    <p className="text-xs text-[#F6F0E1]/72 line-clamp-2">{svc.shortDescription}</p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-3 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingService({ ...svc });
                        setFeaturesText(svc.features.join('\n'));
                      }}
                      className="flex-1 min-h-[36px] px-3 rounded-lg bg-[#1F4D3A] text-xs font-bold hover:bg-[#276049] cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleToggleServiceEnabled(svc)}
                      className="flex-1 min-h-[36px] px-3 rounded-lg border border-[#D4AF37]/40 text-xs font-bold text-[#E8CE78] hover:bg-[#D4AF37]/15 cursor-pointer"
                    >
                      {svc.enabled ? 'Disable' : 'Enable'}
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteService(svc.id)}
                      aria-label={`Delete ${svc.title}`}
                      className="min-h-[36px] px-2.5 rounded-lg border border-[#E11D48]/40 text-[#FECDD3] hover:bg-[#E11D48]/20 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        )}

        {/* CUSTOMERS */}
        {adminTab === 'customers' && (
          <div className="space-y-4">
            <h2 className="font-display text-xl font-bold">Registered Customers ({customers.length})</h2>
            {customers.length === 0 ? (
              <div className="rounded-2xl bg-[#102F25] border border-white/10 p-10 text-center text-sm text-[#F6F0E1]/65">
                No registered customers saved yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {customers.map((cust) => {
                  const custOrdersCount = orders.filter((o) => o.customerUid === cust.uid).length;
                  return (
                    <article
                      key={cust.id}
                      className="rounded-2xl bg-[#102F25] border border-[#D4AF37]/25 p-5 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="font-display text-base font-bold truncate">{cust.displayName}</p>
                          <p className="text-xs text-[#F6F0E1]/70 truncate">{cust.email}</p>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-[#1F4D3A] text-[10px] font-mono uppercase text-[#E8CE78]">
                          {cust.preferredLanguage}
                        </span>
                      </div>
                      <div className="text-xs text-[#F6F0E1]/78 space-y-1">
                        {cust.whatsappNumber && <p>WhatsApp: {cust.whatsappNumber}</p>}
                        {cust.businessName && <p>Business: {cust.businessName}</p>}
                        <p className="font-mono text-[#E8CE78]">Orders placed: {custOrdersCount}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomerFilterUid(cust.uid);
                          setAdminTab('orders');
                        }}
                        className="w-full min-h-[36px] rounded-xl bg-[#1F4D3A] border border-[#D4AF37]/35 text-xs font-bold hover:bg-[#D4AF37] hover:text-[#102F25] transition-colors cursor-pointer"
                      >
                        View Customer Orders
                      </button>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* REVIEWS */}
        {adminTab === 'reviews' && (
          reviews.length === 0 ? (
            <div className="rounded-2xl bg-[#102F25] border border-white/10 p-10 text-center text-sm text-[#F6F0E1]/65">
              No customer reviews yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="rounded-2xl bg-[#102F25] border border-[#D4AF37]/25 p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-[#D4AF37]">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`w-4 h-4 ${idx < rev.rating ? 'fill-current' : 'text-white/20'}`}
                          />
                        ))}
                      </div>
                      <span className="font-mono text-xs text-[#F6F0E1]/55">{formatTs(rev.createdAt)}</span>
                    </div>
                    <p className="text-sm text-[#F6F0E1]/85 leading-relaxed whitespace-pre-line">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>
                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold truncate">{rev.reviewerName}</p>
                      <p className="text-xs text-[#D4AF37] truncate">{rev.serviceUsed}</p>
                    </div>
                    <button
                      type="button"
                      disabled={deletingReviewId === rev.id}
                      onClick={() => void handleDeleteReview(rev.id)}
                      className="min-h-[36px] px-3 rounded-xl border border-[#E11D48]/40 text-xs font-semibold text-[#FECDD3] hover:bg-[#E11D48]/20 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )
        )}

        {/* SETTINGS */}
        {adminTab === 'settings' && (
          <form
            onSubmit={handleSaveSettings}
            className="rounded-2xl bg-[#102F25] border border-[#D4AF37]/30 p-6 sm:p-8 max-w-3xl space-y-5"
          >
            <div>
              <h2 className="font-display text-xl font-bold">Studio Settings</h2>
              <p className="text-xs text-[#F6F0E1]/70 mt-1">
                Changes save to Firestore and update WhatsApp buttons, branding, and visible categories live.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#E8CE78] mb-1.5">
                  WhatsApp Number (country code + number)
                </label>
                <input
                  type="text"
                  required
                  value={settingsDraft.whatsappNumber}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, whatsappNumber: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#071813] border border-white/15 text-sm font-mono focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#E8CE78] mb-1.5">
                  Studio Name
                </label>
                <input
                  type="text"
                  required
                  value={settingsDraft.studioName}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, studioName: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#071813] border border-white/15 text-sm focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#E8CE78] mb-1.5">
                  Contact Email
                </label>
                <input
                  type="email"
                  value={settingsDraft.contactEmail}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, contactEmail: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#071813] border border-white/15 text-sm focus:outline-none focus:border-[#D4AF37]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#E8CE78] mb-1.5">
                  Location
                </label>
                <input
                  type="text"
                  value={settingsDraft.location}
                  onChange={(e) =>
                    setSettingsDraft({ ...settingsDraft, location: e.target.value })
                  }
                  className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#071813] border border-white/15 text-sm focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#E8CE78] mb-1.5">
                Studio Tagline
              </label>
              <input
                type="text"
                value={settingsDraft.tagline}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, tagline: e.target.value })
                }
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#071813] border border-white/15 text-sm focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#E8CE78] mb-1.5">
                Default Language
              </label>
              <select
                value={settingsDraft.defaultLanguage}
                onChange={(e) =>
                  setSettingsDraft({
                    ...settingsDraft,
                    defaultLanguage: e.target.value as 'en' | 'ne' | 'ro',
                  })
                }
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#071813] border border-white/15 text-sm focus:outline-none focus:border-[#D4AF37]"
              >
                <option value="en">English</option>
                <option value="ne">नेपाली (Nepali)</option>
                <option value="ro">Roman Nepali</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#E8CE78] mb-1.5">
                Dashboard Announcement Banner (optional)
              </label>
              <input
                type="text"
                maxLength={300}
                placeholder="Leave blank to hide banner"
                value={settingsDraft.announcement}
                onChange={(e) =>
                  setSettingsDraft({ ...settingsDraft, announcement: e.target.value })
                }
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#071813] border border-white/15 text-sm focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div className="space-y-2.5 pt-2 border-t border-white/10">
              <p className="text-xs font-semibold text-[#E8CE78]">Active Service Categories</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SERVICE_CATEGORIES.map((cat) => {
                  const enabled = !settingsDraft.disabledCategories.includes(cat.id);
                  return (
                    <label
                      key={cat.id}
                      className="flex items-center gap-2.5 rounded-xl bg-[#071813] border border-white/10 px-3.5 py-2.5 text-xs cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={enabled}
                        onChange={() => handleToggleCategoryDisabled(cat.id)}
                        className="accent-[#D4AF37]"
                      />
                      <span>
                        {cat.code}. {cat.label.en}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <button
              type="submit"
              disabled={settingsSaving}
              className="min-h-[46px] px-7 rounded-xl bg-[#D4AF37] text-[#102F25] text-sm font-bold hover:bg-[#E8CE78] inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {settingsSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>{settingsSaving ? 'Saving...' : 'Save Studio Settings'}</span>
            </button>
          </form>
        )}
      </main>

      {/* Change Admin Password Modal */}
      {securityOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#102F25] border border-[#D4AF37]/45 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
                <div>
                  <h2 className="font-display text-base font-bold">Admin Account Security</h2>
                  <p className="text-[11px] font-mono text-[#E8CE78]">Username: {ADMIN_USERNAME}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSecurityOpen(false)}
                className="w-8 h-8 rounded-lg hover:bg-white/10 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleChangeAdminPassword} className="space-y-3.5">
              <input
                type="password"
                required
                placeholder="Current Password"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#071813] border border-white/15 text-sm focus:outline-none focus:border-[#D4AF37]"
              />
              <input
                type="password"
                required
                minLength={8}
                placeholder="New Password (min 8 chars)"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#071813] border border-white/15 text-sm focus:outline-none focus:border-[#D4AF37]"
              />
              <input
                type="password"
                required
                minLength={8}
                placeholder="Confirm New Password"
                value={confirmNewPw}
                onChange={(e) => setConfirmNewPw(e.target.value)}
                className="w-full min-h-[42px] px-3.5 rounded-xl bg-[#071813] border border-white/15 text-sm focus:outline-none focus:border-[#D4AF37]"
              />
              {pwError && <p className="text-xs text-[#FECDD3]">{pwError}</p>}
              {pwSuccess && <p className="text-xs text-[#82DD13]">{pwSuccess}</p>}
              <button
                type="submit"
                disabled={pwBusy}
                className="w-full min-h-[44px] rounded-xl bg-[#D4AF37] text-[#102F25] text-sm font-bold hover:bg-[#E8CE78] cursor-pointer"
              >
                {pwBusy ? 'Updating...' : 'Update Admin Password'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
