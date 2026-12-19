import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  query,
  where,
  type Timestamp,
} from 'firebase/firestore';
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  MessageCircle,
  PackageCheck,
  Search,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { OWNER_WHATSAPP } from '../config/studioConfig';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export type TrackedOrderStatus =
  | 'New'
  | 'Confirmed'
  | 'Contacted'
  | 'In Progress'
  | 'Delivered'
  | 'Cancelled';

interface TrackedOrderSummary {
  orderId: string;
  service: string;
  packageOrPrice: string;
  status: TrackedOrderStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

interface CustomerFullOrder {
  id: string;
  orderId: string;
  customerName: string;
  customerPhone: string;
  businessName: string;
  deadline: string;
  service: string;
  packageOrPrice: string;
  details: string;
  status: TrackedOrderStatus;
  createdAt: Timestamp | null;
}

interface OrderStatusSectionProps {
  user: User | null;
  authReady: boolean;
  lastOrderId: string | null;
}

const PROGRESS_STEPS: TrackedOrderStatus[] = [
  'New',
  'Confirmed',
  'Contacted',
  'In Progress',
  'Delivered',
];

function normalizeStatus(raw: unknown): TrackedOrderStatus {
  const s = String(raw ?? 'New');
  const valid: TrackedOrderStatus[] = [
    'New',
    'Confirmed',
    'Contacted',
    'In Progress',
    'Delivered',
    'Cancelled',
  ];
  return valid.includes(s as TrackedOrderStatus) ? (s as TrackedOrderStatus) : 'New';
}

function formatDateTime(ts: Timestamp | null): string {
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

function getStatusBadgeClasses(status: TrackedOrderStatus): string {
  switch (status) {
    case 'Confirmed':
      return 'bg-[#D4A13E]/20 text-[#9A6B16] border-[#D4A13E]/50';
    case 'Contacted':
      return 'bg-[#111111]/8 text-[#111111] border-[#111111]/20';
    case 'In Progress':
      return 'bg-[#B87E14] text-[#FAF6EC] border-[#B87E14]';
    case 'Delivered':
      return 'bg-[#15803D]/15 text-[#166534] border-[#15803D]/35';
    case 'Cancelled':
      return 'bg-[#E11D48]/12 text-[#BE123C] border-[#E11D48]/35';
    default:
      return 'bg-[#FAF6EC] text-[#9A6B16] border-[#D4A13E]/40';
  }
}

export function OrderStatusSection({ user, authReady, lastOrderId }: OrderStatusSectionProps) {
  const [lookupInput, setLookupInput] = useState<string>(() => {
    if (lastOrderId) return lastOrderId;
    try {
      return window.localStorage.getItem('sds_last_order_id') || '';
    } catch {
      return '';
    }
  });
  const [activeOrderId, setActiveOrderId] = useState<string>(() => {
    if (lastOrderId) return lastOrderId;
    try {
      return window.localStorage.getItem('sds_last_order_id') || '';
    } catch {
      return '';
    }
  });

  const [trackedSummary, setTrackedSummary] = useState<TrackedOrderSummary | null>(null);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupNotFound, setLookupNotFound] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const [accountOrders, setAccountOrders] = useState<CustomerFullOrder[]>([]);
  const [loadingAccountOrders, setLoadingAccountOrders] = useState(false);

  // Sync automatically whenever customer places a fresh order
  useEffect(() => {
    if (lastOrderId) {
      setLookupInput(lastOrderId);
      setActiveOrderId(lastOrderId);
    }
  }, [lastOrderId]);

  // Live listener for Order ID status lookup (non-PII /order_statuses/{orderId})
  useEffect(() => {
    const cleanId = activeOrderId.trim();
    if (!cleanId) {
      setTrackedSummary(null);
      setLookupNotFound(false);
      setLookupError(null);
      return;
    }

    if (!/^[a-zA-Z0-9_-]{6,40}$/.test(cleanId)) {
      setTrackedSummary(null);
      setLookupNotFound(false);
      setLookupError('Please enter a valid Order ID (e.g., SDS-20261216-1234).');
      return;
    }

    setLookupLoading(true);
    setLookupError(null);
    setLookupNotFound(false);

    const statusDocRef = doc(db, 'order_statuses', cleanId);
    const unsubscribe = onSnapshot(
      statusDocRef,
      (snap) => {
        setLookupLoading(false);
        if (!snap.exists()) {
          setTrackedSummary(null);
          setLookupNotFound(true);
          return;
        }
        const data = snap.data();
        setLookupNotFound(false);
        setTrackedSummary({
          orderId: String(data.orderId ?? snap.id),
          service: String(data.service ?? ''),
          packageOrPrice: String(data.packageOrPrice ?? ''),
          status: normalizeStatus(data.status),
          createdAt: (data.createdAt as Timestamp | null) ?? null,
          updatedAt: (data.updatedAt as Timestamp | null) ?? null,
        });
      },
      (err) => {
        setLookupLoading(false);
        setLookupError('Unable to check order status right now. Please try again.');
        console.warn('Order status lookup error:', err);
      }
    );

    return unsubscribe;
  }, [activeOrderId]);

  // Live listener for signed-in customer's own full orders
  useEffect(() => {
    if (!authReady || !user) {
      setAccountOrders([]);
      setLoadingAccountOrders(false);
      return;
    }

    setLoadingAccountOrders(true);
    const myOrdersQuery = query(
      collection(db, 'orders'),
      where('customerUid', '==', user.uid),
      limit(25)
    );

    const unsubscribe = onSnapshot(
      myOrdersQuery,
      (snapshot) => {
        const items: CustomerFullOrder[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            orderId: String(data.orderId ?? docSnap.id),
            customerName: String(data.customerName ?? ''),
            customerPhone: String(data.customerPhone ?? ''),
            businessName: String(data.businessName ?? ''),
            deadline: String(data.deadline ?? ''),
            service: String(data.service ?? ''),
            packageOrPrice: String(data.packageOrPrice ?? ''),
            details: String(data.details ?? ''),
            status: normalizeStatus(data.status),
            createdAt: (data.createdAt as Timestamp | null) ?? null,
          };
        });
        items.sort((a, b) => {
          const aTime = a.createdAt ? a.createdAt.toMillis() : 0;
          const bTime = b.createdAt ? b.createdAt.toMillis() : 0;
          return bTime - aTime;
        });
        setAccountOrders(items);
        setLoadingAccountOrders(false);
      },
      (err) => {
        setLoadingAccountOrders(false);
        handleFirestoreError(err, OperationType.LIST, 'orders');
      }
    );

    return unsubscribe;
  }, [authReady, user]);

  const handleLookupSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = lookupInput.trim();
    setActiveOrderId(trimmed);
    if (trimmed) {
      try {
        window.localStorage.setItem('sds_last_order_id', trimmed);
      } catch {
        // Optional cache
      }
    }
  };

  const currentStepIndex = useMemo(() => {
    if (!trackedSummary || trackedSummary.status === 'Cancelled') return -1;
    return PROGRESS_STEPS.indexOf(trackedSummary.status);
  }, [trackedSummary]);

  return (
    <section id="track-order" className="py-16 sm:py-24 border-t border-[#1F4D3A]/12 bg-[#FCF9F1]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-mono font-semibold text-[#8C681B] mb-2">
              Live Order Tracking
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#122E22] text-balance">
              Check your{' '}
              <span className="gold-text-highlight">order status anytime.</span>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#15201B]/78 max-w-md leading-relaxed">
            Enter your <span className="text-mark-gold font-medium text-[#122E22]">Order ID (SDS-...)</span>{' '}
            or sign in with the account you used to place an order to see real-time progress updates.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 6 Columns: Track by Order ID */}
          <div className="lg:col-span-6 bg-[#F6F0E1] border border-[#1F4D3A]/12 rounded-2xl p-6 sm:p-7 space-y-5">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#1F4D3A] text-[#E6CA7E] flex items-center justify-center shrink-0">
                <Search className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-[#122E22]">
                  Track by Order ID
                </h3>
                <p className="text-xs text-[#15201B]/65">
                  Instant live status updates from Shubham Digital Studio
                </p>
              </div>
            </div>

            <form onSubmit={handleLookupSubmit} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={lookupInput}
                onChange={(e) => setLookupInput(e.target.value)}
                placeholder="Enter Order ID (e.g. SDS-20261216-0042)"
                aria-label="Order ID"
                className="flex-1 min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FCF9F1] border border-[#1F4D3A]/18 font-mono text-xs sm:text-sm text-[#15201B] placeholder:text-[#15201B]/40 focus:outline-none focus:border-[#1F4D3A]"
              />
              <button
                type="submit"
                className="min-h-[44px] px-5 py-2.5 rounded-lg bg-[#1F4D3A] text-[#F6F0E1] text-xs sm:text-sm font-bold hover:bg-[#122E22] transition-colors cursor-pointer whitespace-nowrap"
              >
                Track Status
              </button>
            </form>

            {lookupLoading && (
              <div className="rounded-xl bg-[#FCF9F1] border border-[#1F4D3A]/10 p-5 text-xs sm:text-sm text-[#15201B]/65 flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#8C681B] animate-pulse" aria-hidden="true" />
                <span>Checking live status for {activeOrderId}...</span>
              </div>
            )}

            {lookupError && (
              <p
                role="alert"
                className="rounded-xl bg-[#E11D48]/10 border border-[#E11D48]/35 px-4 py-3 text-xs sm:text-sm text-[#BE123C]"
              >
                {lookupError}
              </p>
            )}

            {!lookupLoading && !lookupError && lookupNotFound && activeOrderId && (
              <div className="rounded-xl bg-[#FCF9F1] border border-[#1F4D3A]/12 p-5 text-xs sm:text-sm text-[#15201B]/72">
                No order record found for <span className="font-mono font-bold">{activeOrderId}</span>.
                Please double-check your Order ID or contact us on WhatsApp.
              </div>
            )}

            {!lookupLoading && trackedSummary && (
              <div className="rounded-2xl bg-[#FCF9F1] border border-[#C9A44C]/45 p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#1F4D3A]/10">
                  <div>
                    <p className="font-mono text-sm font-bold text-[#8C681B]">
                      {trackedSummary.orderId}
                    </p>
                    <p className="text-xs text-[#15201B]/60">
                      Updated: {formatDateTime(trackedSummary.updatedAt)}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-lg border text-xs font-bold ${getStatusBadgeClasses(
                      trackedSummary.status
                    )}`}
                  >
                    {trackedSummary.status}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div>
                    <p className="text-[11px] text-[#15201B]/55">Service</p>
                    <p className="font-semibold text-[#122E22]">{trackedSummary.service}</p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#15201B]/55">Estimated Price</p>
                    <p className="font-mono font-semibold text-[#8C681B] tabular-nums">
                      {trackedSummary.packageOrPrice}
                    </p>
                  </div>
                </div>

                {trackedSummary.status === 'Cancelled' ? (
                  <div className="rounded-xl bg-[#E11D48]/10 border border-[#E11D48]/30 p-3 flex items-center gap-2 text-xs text-[#BE123C]">
                    <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>This order was marked as Cancelled. Message us on WhatsApp for help.</span>
                  </div>
                ) : (
                  <div className="pt-2">
                    <div className="grid grid-cols-5 gap-1.5">
                      {PROGRESS_STEPS.map((step, idx) => {
                        const completed = idx <= currentStepIndex;
                        return (
                          <div key={step} className="space-y-1.5 text-center">
                            <div
                              className={`h-2 rounded-full transition-colors ${
                                completed ? 'bg-[#C9A44C]' : 'bg-[#1F4D3A]/15'
                              }`}
                            />
                            <p
                              className={`text-[10px] sm:text-[11px] font-semibold leading-tight ${
                                completed ? 'text-[#122E22]' : 'text-[#15201B]/45'
                              }`}
                            >
                              {step}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="pt-2 border-t border-[#1F4D3A]/10 flex justify-end">
                  <a
                    href={`https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(
                      `Hello Shubham Digital Studio, I am checking the status of my order ${trackedSummary.orderId} (${trackedSummary.service}).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1F4D3A] hover:underline"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Ask about {trackedSummary.orderId} on WhatsApp</span>
                  </a>
                </div>
              </div>
            )}
          </div>

          {/* Right 6 Columns: Signed-in Customer's Orders History */}
          <div className="lg:col-span-6 bg-[#122E22] text-[#F6F0E1] border border-[#C9A44C]/40 rounded-2xl p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#C9A44C] text-[#122E22] flex items-center justify-center shrink-0">
                  <ClipboardList className="w-4 h-4" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#F6F0E1]">
                    My Account Orders
                  </h3>
                  <p className="text-xs text-[#F6F0E1]/68">
                    {user
                      ? `Signed in as ${user.displayName || user.email}`
                      : 'Sign in via the ⋮ menu or Order Form to sync your order history'}
                  </p>
                </div>
              </div>
            </div>

            {!authReady ? (
              <p className="text-xs text-[#F6F0E1]/68">Checking account...</p>
            ) : !user ? (
              <div className="rounded-xl bg-[#0D2219] border border-[#F6F0E1]/10 p-5 text-xs sm:text-sm text-[#F6F0E1]/78 space-y-2">
                <p>
                  Guests can track any order above using their Order ID (
                  <span className="font-mono text-[#E6CA7E]">SDS-...</span>).
                </p>
                <p className="text-xs text-[#F6F0E1]/62">
                  When signed in with Google or an email account, all orders you place automatically
                  appear here with full details and live confirmation status.
                </p>
              </div>
            ) : loadingAccountOrders ? (
              <p className="text-xs sm:text-sm text-[#F6F0E1]/68">Loading your orders...</p>
            ) : accountOrders.length === 0 ? (
              <div className="rounded-xl bg-[#0D2219] border border-[#F6F0E1]/10 p-5 text-xs sm:text-sm text-[#F6F0E1]/78 flex items-start gap-3">
                <Sparkles className="w-4 h-4 text-[#E6CA7E] shrink-0 mt-0.5" aria-hidden="true" />
                <span>
                  No orders saved under this account yet. Submit the Order Form above while signed in
                  and your orders will stay tracked here automatically.
                </span>
              </div>
            ) : (
              <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
                {accountOrders.map((ord) => (
                  <article
                    key={ord.id}
                    className="rounded-xl bg-[#0D2219] border border-[#F6F0E1]/12 p-4 space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-mono text-xs font-bold text-[#E6CA7E]">
                          {ord.orderId}
                        </span>
                        <p className="text-[11px] text-[#F6F0E1]/58">
                          {formatDateTime(ord.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold ${getStatusBadgeClasses(
                          ord.status
                        )}`}
                      >
                        {ord.status === 'Confirmed' && (
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                        )}
                        {ord.status === 'Delivered' && (
                          <PackageCheck className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span>{ord.status}</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#F6F0E1]">{ord.service}</span>
                      <span className="font-mono text-[#E6CA7E] tabular-nums">
                        {ord.packageOrPrice}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#F6F0E1]/10">
                      <button
                        type="button"
                        onClick={() => {
                          setLookupInput(ord.orderId);
                          setActiveOrderId(ord.orderId);
                        }}
                        className="text-xs font-semibold text-[#F6F0E1]/82 hover:text-[#E6CA7E] transition-colors cursor-pointer"
                      >
                        View progress timeline
                      </button>

                      <a
                        href={`https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(
                          `Hello Shubham Digital Studio, checking my order ${ord.orderId} (${ord.service}). Current status: ${ord.status}.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#E6CA7E] hover:underline"
                      >
                        <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
