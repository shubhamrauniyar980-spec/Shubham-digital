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
  writeBatch,
  type Timestamp,
} from 'firebase/firestore';
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  Copy,
  ExternalLink,
  KeyRound,
  Lock,
  LogOut,
  MessageCircle,
  Search,
  Send,
  ShieldCheck,
  Star,
  Trash2,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  ADMIN_USERNAME,
  MAINTENANCE_MODE,
  OWNER_WHATSAPP,
} from '../config/studioConfig';
import { LOGO_PATH } from '../data/studioData';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';

export type AdminOrderStatus =
  | 'New'
  | 'Confirmed'
  | 'Contacted'
  | 'In Progress'
  | 'Delivered'
  | 'Cancelled';

const STATUS_OPTIONS: AdminOrderStatus[] = [
  'New',
  'Confirmed',
  'Contacted',
  'In Progress',
  'Delivered',
  'Cancelled',
];

interface AdminOrderItem {
  id: string;
  orderId: string;
  createdAt: Timestamp | null;
  customerName: string;
  customerPhone: string;
  businessName: string;
  deadline: string;
  service: string;
  packageOrPrice: string;
  details: string;
  referenceLink: string;
  customerEmail: string;
  status: AdminOrderStatus;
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

interface AdminPanelProps {
  user: User | null;
  authReady: boolean;
  onBackToSite: () => void;
  onTypingStateChange?: (isTyping: boolean) => void;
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

function formatCustomerWhatsAppNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length === 10 && (digits.startsWith('98') || digits.startsWith('97'))) {
    return `977${digits}`;
  }
  return digits;
}

function sanitizeHttpUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

function formatOrderTimestamp(ts: Timestamp | null): string {
  if (!ts) return 'Just now';
  try {
    const date = ts.toDate();
    return new Intl.DateTimeFormat('en-NP', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }).format(date);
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
    // Audio playback blocked before user gesture
  }
}

export function AdminPanel({
  user,
  authReady,
  onBackToSite,
  onTypingStateChange,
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

  const [orders, setOrders] = useState<AdminOrderItem[]>([]);
  const [reviews, setReviews] = useState<AdminReviewItem[]>([]);
  const [adminTab, setAdminTab] = useState<'orders' | 'reviews'>('orders');
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [deletingReviewId, setDeletingReviewId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | AdminOrderStatus>('All');
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [copiedOrderId, setCopiedOrderId] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [highlightedIds, setHighlightedIds] = useState<Record<string, boolean>>({});

  // Security / Change Password modal state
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

  // Countdown timer for 60s lockout after 5 failed attempts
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

  // If signed in on /admin as a non-admin account, sign out immediately & show Access denied
  useEffect(() => {
    if (!authReady || !user) return;
    if (user.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      setAccessDeniedMessage('Access denied');
      void signOut(auth);
    } else {
      setAccessDeniedMessage(null);
    }
  }, [authReady, user]);

  // Real-time orders subscription ONLY when verified admin check passes
  useEffect(() => {
    if (!isVerifiedAdmin) {
      setOrders([]);
      knownOrderIdsRef.current = null;
      return;
    }

    setLoadingOrders(true);
    const ordersQuery = query(
      collection(db, 'orders'),
      orderBy('createdAt', 'desc'),
      limit(200)
    );

    const unsubscribe = onSnapshot(
      ordersQuery,
      (snapshot) => {
        const nextOrders: AdminOrderItem[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const rawStatus = String(data.status ?? 'New');
          const validStatus: AdminOrderStatus = STATUS_OPTIONS.includes(
            rawStatus as AdminOrderStatus
          )
            ? (rawStatus as AdminOrderStatus)
            : 'New';

          return {
            id: docSnap.id,
            orderId: String(data.orderId ?? docSnap.id),
            createdAt: (data.createdAt as Timestamp | null) ?? null,
            customerName: String(data.customerName ?? ''),
            customerPhone: String(data.customerPhone ?? ''),
            businessName: String(data.businessName ?? ''),
            deadline: String(data.deadline ?? ''),
            service: String(data.service ?? ''),
            packageOrPrice: String(data.packageOrPrice ?? ''),
            details: String(data.details ?? ''),
            referenceLink: String(data.referenceLink ?? ''),
            customerEmail: String(data.customerEmail ?? ''),
            status: validStatus,
          };
        });

        // Detect newly arriving real-time orders after initial snapshot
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
            if (soundEnabled) {
              playNotificationChime();
            }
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
      (error) => {
        setLoadingOrders(false);
        handleFirestoreError(error, OperationType.LIST, 'orders');
      }
    );

    return unsubscribe;
  }, [isVerifiedAdmin, soundEnabled]);

  // Real-time reviews subscription for verified admin moderation
  useEffect(() => {
    if (!isVerifiedAdmin) {
      setReviews([]);
      return;
    }

    const reviewsQuery = query(
      collection(db, 'reviews'),
      orderBy('createdAt', 'desc'),
      limit(100)
    );

    const unsubscribe = onSnapshot(
      reviewsQuery,
      (snapshot) => {
        const nextReviews: AdminReviewItem[] = snapshot.docs.map((docSnap) => {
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
        setReviews(nextReviews);
      },
      (error) => {
        handleFirestoreError(error, OperationType.LIST, 'reviews');
      }
    );

    return unsubscribe;
  }, [isVerifiedAdmin]);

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

    const trimmedUsername = username.trim();
    if (trimmedUsername !== ADMIN_USERNAME) {
      recordFailedAttempt();
      setLoginError('Wrong username or password');
      return;
    }

    if (!password) {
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

  const handleLogout = async () => {
    setActionError(null);
    await signOut(auth);
  };

  const handleStatusChange = async (order: AdminOrderItem, nextStatus: AdminOrderStatus) => {
    setActionError(null);
    setUpdatingId(order.id);
    try {
      const batch = writeBatch(db);
      const orderRef = doc(db, 'orders', order.id);
      const statusRef = doc(db, 'order_statuses', order.id);

      batch.update(orderRef, {
        status: nextStatus,
      });

      const statusSnap = await getDoc(statusRef);
      if (statusSnap.exists()) {
        batch.update(statusRef, {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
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

      await batch.commit();
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to update order status.'
      );
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    } finally {
      setUpdatingId(null);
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
      const credential = EmailAuthProvider.credential(user.email, currentPw);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPw);
      setCurrentPw('');
      setNewPw('');
      setConfirmNewPw('');
      setPwSuccess('Admin password updated successfully.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.includes('invalid-credential') || msg.includes('wrong-password')) {
        setPwError('Current password is incorrect.');
      } else {
        setPwError(msg || 'Could not update password right now.');
      }
    } finally {
      setPwBusy(false);
    }
  };

  const buildFormattedWhatsAppMessage = (order: AdminOrderItem): string => {
    const safeRefUrl = sanitizeHttpUrl(order.referenceLink);
    return [
      '*SHUBHAM DIGITAL STUDIO — Order Summary*',
      `Order ID: ${order.orderId}`,
      `Status: ${order.status}`,
      '',
      '*Customer Information*',
      `Name: ${order.customerName}`,
      `Phone / WhatsApp: ${order.customerPhone}`,
      order.customerEmail ? `Email: ${order.customerEmail}` : '',
      order.businessName ? `Business / Brand: ${order.businessName}` : '',
      order.deadline ? `Target Deadline: ${order.deadline}` : '',
      '',
      '*Order & Pricing*',
      `Selected Service: ${order.service}`,
      `Estimated Price (NPR): ${order.packageOrPrice}`,
      safeRefUrl ? `Reference Link: ${safeRefUrl}` : '',
      '',
      '*Requirements & Details*',
      order.details,
    ]
      .filter(Boolean)
      .join('\n');
  };

  const handleCopyOrderSummary = async (order: AdminOrderItem) => {
    try {
      await navigator.clipboard.writeText(buildFormattedWhatsAppMessage(order));
      setCopiedOrderId(order.id);
      window.setTimeout(() => setCopiedOrderId(null), 2500);
    } catch {
      // Clipboard optional
    }
  };

  const handleDeleteReview = async (reviewDocId: string) => {
    setActionError(null);
    setDeletingReviewId(reviewDocId);
    try {
      await deleteDoc(doc(db, 'reviews', reviewDocId));
    } catch (err) {
      setActionError(
        err instanceof Error ? err.message : 'Unable to delete review.'
      );
      handleFirestoreError(err, OperationType.DELETE, `reviews/${reviewDocId}`);
    } finally {
      setDeletingReviewId(null);
    }
  };

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== 'All' && order.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.toLowerCase().includes(q) ||
        order.orderId.toLowerCase().includes(q) ||
        order.service.toLowerCase().includes(q)
      );
    });
  }, [orders, searchQuery, statusFilter]);

  const newOrderCount = useMemo(
    () => orders.filter((o) => o.status === 'New').length,
    [orders]
  );

  const confirmedOrderCount = useMemo(
    () => orders.filter((o) => o.status === 'Confirmed').length,
    [orders]
  );

  // Never render order data before verified admin check passes
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#122E22] text-[#F6F0E1] flex items-center justify-center p-6">
        <p className="font-mono text-sm text-[#E6CA7E]">Verifying session...</p>
      </div>
    );
  }

  if (!isVerifiedAdmin) {
    return (
      <div className="min-h-screen bg-[#122E22] text-[#F6F0E1] flex flex-col justify-between p-5 sm:p-8">
        <div>
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-xl border border-[#C9A44C]/35 text-xs sm:text-sm font-medium text-[#F6F0E1]/85 hover:text-[#E6CA7E] hover:border-[#C9A44C] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Website</span>
          </button>
        </div>

        <main className="w-full max-w-md mx-auto my-auto py-8">
          <div className="bg-[#0D2219] border border-[#C9A44C]/40 rounded-2xl p-7 sm:p-8 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)]">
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
                <p className="text-xs font-mono text-[#c9a227]">Studio Portal</p>
                <h1 className="font-display text-xl font-bold text-[#FAF6EC]">Admin Login</h1>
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
                <label
                  htmlFor="admin-username"
                  className="block text-xs font-semibold text-[#FAF6EC]/80 mb-1.5"
                >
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
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0b0b0b] border border-white/15 text-sm text-[#FAF6EC] placeholder:text-[#FAF6EC]/35 focus:outline-none focus:border-[#c9a227]"
                />
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-[#FAF6EC]/80 mb-1.5"
                >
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
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0b0b0b] border border-white/15 text-sm text-[#FAF6EC] placeholder:text-[#FAF6EC]/35 focus:outline-none focus:border-[#c9a227]"
                />
              </div>

              {loginError && (
                <div
                  role="alert"
                  className="rounded-xl bg-[#E11D48]/15 border border-[#E11D48]/40 px-4 py-2.5 text-xs sm:text-sm text-[#FECDD3]"
                >
                  {loginError}
                </div>
              )}

              {secondsLeft > 0 && (
                <div
                  role="status"
                  className="rounded-xl bg-[#c9a227]/15 border border-[#c9a227]/40 px-4 py-2.5 text-xs sm:text-sm text-[#F2C96B]"
                >
                  Too many failed attempts. Please wait {secondsLeft}s before trying again.
                </div>
              )}

              <button
                type="submit"
                disabled={loginBusy || secondsLeft > 0}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#c9a227] text-[#0b0b0b] text-sm font-bold hover:bg-[#e0b93e] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Lock className="w-4 h-4" aria-hidden="true" />
                <span>
                  {loginBusy
                    ? 'Signing in...'
                    : secondsLeft > 0
                    ? `Locked (${secondsLeft}s)`
                    : 'Login'}
                </span>
              </button>
            </form>
          </div>
        </main>

        <footer className="text-center text-xs text-[#FAF6EC]/45">
          Shubham Digital Studio · Protected Studio Access
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0E241A] text-[#F6F0E1]">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-30 bg-[#122E22]/95 backdrop-blur-md border-b border-[#C9A44C]/30">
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
                Shubham Digital Studio — Admin
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setSecurityOpen(true);
                setPwError(null);
                setPwSuccess(null);
              }}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3 py-2 rounded-xl border border-[#C9A44C]/40 text-xs font-semibold text-[#E6CA7E] hover:border-[#E6CA7E] hover:bg-[#C9A44C]/12 transition-colors cursor-pointer"
            >
              <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Security</span>
            </button>

            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              aria-label={soundEnabled ? 'Mute new order sound' : 'Enable new order sound'}
              className="min-h-[40px] min-w-[40px] px-2.5 rounded-xl border border-[#F6F0E1]/15 text-[#F6F0E1]/85 hover:border-[#C9A44C] hover:text-[#E6CA7E] transition-colors inline-flex items-center justify-center cursor-pointer"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={onBackToSite}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-xl border border-[#C9A44C]/45 bg-[#1F4D3A]/60 text-xs font-semibold text-[#F6F0E1] hover:border-[#E6CA7E] hover:text-[#E6CA7E] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{MAINTENANCE_MODE ? 'Private Preview' : 'Website'}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl bg-[#C9A44C] text-[#122E22] text-xs sm:text-sm font-bold hover:bg-[#E6CA7E] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </header>

      {/* Change Admin Password / Security Modal */}
      {securityOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Admin security settings"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md rounded-2xl bg-[#141414] border border-[#c9a227]/40 p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#c9a227]" aria-hidden="true" />
                <div>
                  <h2 className="font-display text-base font-bold text-[#FAF6EC]">
                    Admin Account Security
                  </h2>
                  <p className="text-[11px] font-mono text-[#c9a227]">
                    Username: {ADMIN_USERNAME}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSecurityOpen(false)}
                aria-label="Close security modal"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#FAF6EC]/65 hover:text-[#FAF6EC] hover:bg-white/5 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleChangeAdminPassword} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#FAF6EC]/80 mb-1">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPw}
                  onChange={(e) => setCurrentPw(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#0b0b0b] border border-white/15 text-sm text-[#FAF6EC] focus:outline-none focus:border-[#c9a227]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#FAF6EC]/80 mb-1">
                  New Password (min 8 chars)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPw}
                  onChange={(e) => setNewPw(e.target.value)}
                  placeholder="Enter new password"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#0b0b0b] border border-white/15 text-sm text-[#FAF6EC] focus:outline-none focus:border-[#c9a227]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#FAF6EC]/80 mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmNewPw}
                  onChange={(e) => setConfirmNewPw(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#0b0b0b] border border-white/15 text-sm text-[#FAF6EC] focus:outline-none focus:border-[#c9a227]"
                />
              </div>

              {pwError && (
                <p
                  role="alert"
                  className="rounded-xl bg-[#E11D48]/15 border border-[#E11D48]/40 px-3.5 py-2 text-xs text-[#FECDD3]"
                >
                  {pwError}
                </p>
              )}
              {pwSuccess && (
                <p
                  role="status"
                  className="rounded-xl bg-[#15803D]/20 border border-[#22C55E]/40 px-3.5 py-2 text-xs text-[#BBF7D0]"
                >
                  {pwSuccess}
                </p>
              )}

              <button
                type="submit"
                disabled={pwBusy}
                className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#c9a227] text-[#0b0b0b] text-sm font-bold hover:bg-[#e0b93e] transition-colors cursor-pointer disabled:opacity-60"
              >
                {pwBusy ? 'Updating Password...' : 'Update Admin Password'}
              </button>
            </form>
          </div>
        </div>
      )}

      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-8 space-y-6">
        {MAINTENANCE_MODE && (
          <div
            role="status"
            className="rounded-xl bg-[#1F4D3A]/65 border border-[#C9A44C]/40 px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs sm:text-sm text-[#F6F0E1]"
          >
            <div>
              <strong className="text-[#E6CA7E] font-semibold">Maintenance mode is ON</strong>
              <span className="mx-2 text-[#C9A44C]/60" aria-hidden="true">
                ·
              </span>
              <span>
                Public visitors see the upgrade notice and cannot browse unfinished pages.
              </span>
            </div>
            <button
              type="button"
              onClick={onBackToSite}
              className="min-h-[36px] px-4 py-1.5 rounded-lg bg-[#C9A44C] text-[#122E22] font-semibold hover:bg-[#E6CA7E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Open Private Preview
            </button>
          </div>
        )}

        {/* Top Counters */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          <div className="bg-[#141414] border border-[#c9a227]/40 rounded-2xl p-5">
            <p className="text-xs font-mono text-[#c9a227] mb-1">New Orders</p>
            <p className="font-mono text-3xl font-bold text-[#FAF6EC] tabular-nums">
              {newOrderCount}
            </p>
          </div>

          <div className="bg-[#141414] border border-[#c9a227]/25 rounded-2xl p-5">
            <p className="text-xs font-mono text-[#F2C96B] mb-1">Confirmed</p>
            <p className="font-mono text-3xl font-bold text-[#FAF6EC] tabular-nums">
              {confirmedOrderCount}
            </p>
          </div>

          <div className="bg-[#141414] border border-white/12 rounded-2xl p-5">
            <p className="text-xs font-mono text-[#FAF6EC]/65 mb-1">Total Orders</p>
            <p className="font-mono text-3xl font-bold text-[#FAF6EC] tabular-nums">
              {orders.length}
            </p>
          </div>

          <div className="bg-[#141414] border border-white/12 rounded-2xl p-5">
            <p className="text-xs font-mono text-[#FAF6EC]/65 mb-1">Delivered</p>
            <p className="font-mono text-3xl font-bold text-[#FAF6EC] tabular-nums">
              {orders.filter((o) => o.status === 'Delivered').length}
            </p>
          </div>

          <div className="bg-[#141414] border border-white/12 rounded-2xl p-5 col-span-2 sm:col-span-1">
            <p className="text-xs font-mono text-[#FAF6EC]/65 mb-1">Customer Reviews</p>
            <p className="font-mono text-3xl font-bold text-[#FAF6EC] tabular-nums">
              {reviews.length}
            </p>
          </div>
        </div>

        {/* Orders / Reviews Tab Switcher */}
        <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#141414] border border-white/12">
          <button
            type="button"
            onClick={() => setAdminTab('orders')}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              adminTab === 'orders'
                ? 'bg-[#c9a227] text-[#0b0b0b]'
                : 'text-[#FAF6EC]/75 hover:text-[#FAF6EC]'
            }`}
          >
            Orders ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setAdminTab('reviews')}
            className={`min-h-[40px] px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
              adminTab === 'reviews'
                ? 'bg-[#c9a227] text-[#0b0b0b]'
                : 'text-[#FAF6EC]/75 hover:text-[#FAF6EC]'
            }`}
          >
            Reviews ({reviews.length})
          </button>
        </div>

        {adminTab === 'reviews' ? (
          reviews.length === 0 ? (
            <div className="bg-[#141414] border border-white/12 rounded-2xl p-10 text-center text-sm text-[#FAF6EC]/65">
              No customer reviews yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="bg-[#141414] border border-white/12 rounded-2xl p-5 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-0.5 text-[#c9a227]">
                        {Array.from({ length: 5 }).map((_, idx) => (
                          <Star
                            key={idx}
                            className={`w-4 h-4 ${
                              idx < rev.rating ? 'fill-current' : 'text-white/20'
                            }`}
                            aria-hidden="true"
                          />
                        ))}
                      </div>
                      <span className="font-mono text-xs text-[#FAF6EC]/55">
                        {formatOrderTimestamp(rev.createdAt)}
                      </span>
                    </div>
                    <p className="text-sm text-[#FAF6EC]/85 leading-relaxed whitespace-pre-line">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-[#FAF6EC] truncate">
                        {rev.reviewerName}
                      </p>
                      <p className="text-xs text-[#c9a227] truncate">{rev.serviceUsed}</p>
                    </div>
                    <button
                      type="button"
                      disabled={deletingReviewId === rev.id}
                      onClick={() => void handleDeleteReview(rev.id)}
                      className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 rounded-xl border border-[#E11D48]/40 text-xs font-semibold text-[#FECDD3] hover:bg-[#E11D48]/20 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Delete</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )
        ) : (
          <>
            {/* Search & Status Filter Toolbar */}
            <div className="bg-[#141414] border border-white/12 rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search
              className="w-4 h-4 text-[#FAF6EC]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, phone, or Order ID (SDS-...)"
              aria-label="Search orders"
              className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-[#0b0b0b] border border-white/15 text-sm text-[#FAF6EC] placeholder:text-[#FAF6EC]/40 focus:outline-none focus:border-[#c9a227]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['All', ...STATUS_OPTIONS] as const).map((status) => {
              const active = statusFilter === status;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#c9a227] text-[#0b0b0b]'
                      : 'bg-[#0b0b0b] text-[#FAF6EC]/75 border border-white/12 hover:border-[#c9a227]/60'
                  }`}
                >
                  {status}
                </button>
              );
            })}
          </div>
        </div>

        {actionError && (
          <div
            role="alert"
            className="rounded-xl bg-[#E11D48]/15 border border-[#E11D48]/40 px-4 py-3 text-sm text-[#FECDD3]"
          >
            {actionError}
          </div>
        )}

        {/* Live Orders List */}
        {loadingOrders ? (
          <div className="bg-[#141414] border border-white/12 rounded-2xl p-10 text-center text-sm text-[#FAF6EC]/65">
            Loading live studio orders...
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="bg-[#141414] border border-white/12 rounded-2xl p-10 text-center text-sm text-[#FAF6EC]/65">
            {orders.length === 0
              ? 'No orders yet. New customer orders will appear here in real time.'
              : 'No orders match your current search or filter.'}
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => {
              const isHighlighted = Boolean(highlightedIds[order.id]);
              const cleanPhone = formatCustomerWhatsAppNumber(order.customerPhone);
              const fullFormattedWaMessage = buildFormattedWhatsAppMessage(order);
              const waCustomerUrl = cleanPhone
                ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(fullFormattedWaMessage)}`
                : null;
              const waStudioForwardUrl = `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(
                fullFormattedWaMessage
              )}`;
              const safeRefUrl = sanitizeHttpUrl(order.referenceLink);

              return (
                <article
                  key={order.id}
                  className={`rounded-2xl border p-5 sm:p-6 transition-colors ${
                    isHighlighted
                      ? 'bg-[#1b170c] border-[#c9a227] shadow-[0_0_0_1px_#c9a227]'
                      : 'bg-[#141414] border-white/12'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                    <div className="space-y-3 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                        <span className="font-mono font-bold text-[#c9a227] tabular-nums">
                          {order.orderId}
                        </span>
                        <span className="text-white/30" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[#FAF6EC]/65">
                          {formatOrderTimestamp(order.createdAt)}
                        </span>
                        <span className="text-white/30" aria-hidden="true">
                          ·
                        </span>
                        <span className="px-2 py-0.5 rounded bg-[#c9a227]/15 border border-[#c9a227]/40 font-semibold text-[#F2C96B]">
                          {order.status}
                        </span>
                        {isHighlighted && (
                          <>
                            <span className="text-white/30" aria-hidden="true">
                              ·
                            </span>
                            <span className="inline-flex items-center gap-1 text-[#F2C96B] font-semibold">
                              <Bell className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Just received</span>
                            </span>
                          </>
                        )}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                        <div>
                          <p className="text-[11px] text-[#FAF6EC]/50">Customer</p>
                          <p className="font-display text-sm sm:text-base font-bold text-[#FAF6EC]">
                            {order.customerName}
                          </p>
                          {order.businessName && (
                            <p className="text-xs text-[#F2C96B] truncate">
                              {order.businessName}
                            </p>
                          )}
                          {order.customerEmail && (
                            <p className="text-xs text-[#FAF6EC]/60 truncate">
                              {order.customerEmail}
                            </p>
                          )}
                        </div>

                        <div>
                          <p className="text-[11px] text-[#FAF6EC]/50">Phone / WhatsApp</p>
                          <p className="font-mono text-sm text-[#FAF6EC] tabular-nums">
                            {order.customerPhone}
                          </p>
                          {order.deadline && (
                            <p className="text-xs text-[#FAF6EC]/65 mt-0.5">
                              Deadline: {order.deadline}
                            </p>
                          )}
                        </div>

                        <div>
                          <p className="text-[11px] text-[#FAF6EC]/50">Selected Service</p>
                          <p className="text-sm font-semibold text-[#FAF6EC]">{order.service}</p>
                        </div>

                        <div>
                          <p className="text-[11px] text-[#FAF6EC]/50">Price (NPR)</p>
                          <p className="font-mono text-sm font-semibold text-[#F2C96B] tabular-nums">
                            {order.packageOrPrice}
                          </p>
                        </div>
                      </div>

                      <div className="bg-[#0b0b0b] border border-white/10 rounded-xl p-3.5 text-xs sm:text-sm text-[#FAF6EC]/80 whitespace-pre-line leading-relaxed">
                        <p className="text-[11px] font-mono text-[#c9a227] mb-1.5">
                          Requirements &amp; Message
                        </p>
                        {order.details}
                      </div>

                      {safeRefUrl && (
                        <div className="text-xs">
                          <span className="text-[#FAF6EC]/55 mr-2">Reference link:</span>
                          <a
                            href={safeRefUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#c9a227] hover:underline break-all"
                          >
                            <span>{safeRefUrl}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Right Action Controls: Confirm Order + Status Dropdown + Formatted WhatsApp Actions */}
                    <div className="flex flex-col gap-2.5 lg:w-60 shrink-0">
                      {order.status === 'New' && (
                        <button
                          type="button"
                          disabled={updatingId === order.id}
                          onClick={() => void handleStatusChange(order, 'Confirmed')}
                          className="w-full min-h-[44px] px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs sm:text-sm font-bold hover:bg-[#166534] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                        >
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>
                            {updatingId === order.id ? 'Confirming...' : 'Confirm Order'}
                          </span>
                        </button>
                      )}

                      <div>
                        <label
                          htmlFor={`status-${order.id}`}
                          className="block text-[11px] text-[#FAF6EC]/55 mb-1"
                        >
                          Order Status
                        </label>
                        <select
                          id={`status-${order.id}`}
                          value={order.status}
                          disabled={updatingId === order.id}
                          onChange={(e) =>
                            void handleStatusChange(order, e.target.value as AdminOrderStatus)
                          }
                          className="w-full min-h-[42px] px-3 py-2 rounded-xl bg-[#0b0b0b] border border-[#c9a227]/40 text-sm font-semibold text-[#FAF6EC] focus:outline-none focus:border-[#c9a227] disabled:opacity-60 cursor-pointer"
                        >
                          {STATUS_OPTIONS.map((st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          ))}
                        </select>
                      </div>

                      {waCustomerUrl && (
                        <a
                          href={waCustomerUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[42px] px-4 py-2 rounded-xl bg-[#c9a227] text-[#0b0b0b] text-xs sm:text-sm font-bold hover:bg-[#e0b93e] transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap"
                        >
                          <MessageCircle className="w-4 h-4" aria-hidden="true" />
                          <span>Send on WhatsApp</span>
                        </a>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        <a
                          href={waStudioForwardUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-[#c9a227]/35 text-[11px] font-semibold text-[#F2C96B] hover:bg-[#c9a227]/10 transition-colors inline-flex items-center justify-center gap-1 whitespace-nowrap"
                          title="Send formatted order summary to Studio WhatsApp"
                        >
                          <Send className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Studio WA</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => void handleCopyOrderSummary(order)}
                          className="min-h-[38px] px-2.5 py-1.5 rounded-xl border border-white/15 text-[11px] font-semibold text-[#FAF6EC]/80 hover:border-[#c9a227] transition-colors inline-flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{copiedOrderId === order.id ? 'Copied' : 'Copy Brief'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
          </>
        )}
      </main>
    </div>
  );
}
