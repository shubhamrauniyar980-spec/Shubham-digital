import { useEffect, useMemo, useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { signInWithPopup, signInWithRedirect, signOut } from 'firebase/auth';
import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  ExternalLink,
  Loader2,
  LogIn,
  LogOut,
  MessageCircle,
  Minus,
  Plus,
  RefreshCw,
} from 'lucide-react';
import { OWNER_WHATSAPP } from '../config/studioConfig';
import {
  BUSINESS_FEATURE_OPTIONS,
  BUSINESS_SECTOR_OPTIONS,
  HOTEL_FACILITY_OPTIONS,
  HOTEL_PROPERTY_OPTIONS,
  HOTEL_ROOM_OPTIONS,
  LOGO_STYLE_OPTIONS,
  POSTER_SIZE_OPTIONS,
  STUDIO_SERVICES,
  VIDEO_ASPECT_OPTIONS,
  VIDEO_VOICEOVER_OPTIONS,
  WEBSITE_PAGE_OPTIONS,
  type ServiceId,
} from '../data/studioData';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';

export interface SelectedServiceConfig {
  quantity: number;
  posterSize: string;
  videoAspect: string;
  videoVoiceover: string;
  websitePages: string;
  businessSector: string;
  businessFeatures: string[];
  hotelPropertyType: string;
  hotelRoomScope: string;
  hotelFacilities: string[];
  logoStyle: string;
}

interface OrderFormSectionProps {
  user: User | null;
  authReady: boolean;
  selectedServices: Record<ServiceId, boolean>;
  onToggleService: (serviceId: ServiceId) => void;
  onConfirmationChange?: (visible: boolean) => void;
  onOrderCreated?: (orderId: string) => void;
}

function createDefaultConfig(): SelectedServiceConfig {
  return {
    quantity: 1,
    posterSize: POSTER_SIZE_OPTIONS[0],
    videoAspect: VIDEO_ASPECT_OPTIONS[0],
    videoVoiceover: VIDEO_VOICEOVER_OPTIONS[0],
    websitePages: WEBSITE_PAGE_OPTIONS[1],
    businessSector: BUSINESS_SECTOR_OPTIONS[0],
    businessFeatures: [BUSINESS_FEATURE_OPTIONS[0], BUSINESS_FEATURE_OPTIONS[3]],
    hotelPropertyType: HOTEL_PROPERTY_OPTIONS[0],
    hotelRoomScope: HOTEL_ROOM_OPTIONS[0],
    hotelFacilities: [
      HOTEL_FACILITY_OPTIONS[0],
      HOTEL_FACILITY_OPTIONS[1],
      HOTEL_FACILITY_OPTIONS[5],
    ],
    logoStyle: LOGO_STYLE_OPTIONS[0],
  };
}

function formatNpr(value: number): string {
  return value.toLocaleString('en-IN');
}

function generateReadableOrderId(): string {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `SDS-${yyyy}${mm}${dd}-${suffix}`;
}

export function OrderFormSection({
  user,
  authReady,
  selectedServices,
  onToggleService,
  onConfirmationChange,
  onOrderCreated,
}: OrderFormSectionProps) {
  const [configs, setConfigs] = useState<Record<ServiceId, SelectedServiceConfig>>({
    poster: createDefaultConfig(),
    video_10s: createDefaultConfig(),
    video_30s: createDefaultConfig(),
    website_business: createDefaultConfig(),
    website_hotel: createDefaultConfig(),
    logo: createDefaultConfig(),
  });

  const [customerName, setCustomerName] = useState('');
  const [businessName, setBusinessName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [deadline, setDeadline] = useState('');
  const [referenceLink, setReferenceLink] = useState('');
  const [description, setDescription] = useState('');
  const [confirmedTerms, setConfirmedTerms] = useState(false);

  const [authBusy, setAuthBusy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [canRetrySave, setCanRetrySave] = useState(false);

  const [confirmedOrderId, setConfirmedOrderId] = useState<string | null>(null);
  const [submittedWhatsappUrl, setSubmittedWhatsappUrl] = useState<string | null>(null);
  const [submittedMessageText, setSubmittedMessageText] = useState<string | null>(null);
  const [copiedMessage, setCopiedMessage] = useState(false);

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  useEffect(() => {
    onConfirmationChange?.(Boolean(confirmedOrderId));
  }, [confirmedOrderId, onConfirmationChange]);

  // Sync customer Google profile convenience defaults when signed in
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) {
      return;
    }

    const activeUser = user;
    if (!customerName && activeUser.displayName) {
      setCustomerName(activeUser.displayName.slice(0, 100));
    }

    let cancelled = false;

    async function syncProfile() {
      const userDocRef = doc(db, 'users', activeUser.uid);
      try {
        const snapshot = await getDoc(userDocRef);
        if (snapshot.exists()) {
          const data = snapshot.data();
          if (!cancelled) {
            if (typeof data.businessName === 'string' && !businessName) {
              setBusinessName(data.businessName.slice(0, 120));
            }
            if (typeof data.whatsappNumber === 'string' && !whatsappNumber) {
              setWhatsappNumber(data.whatsappNumber.slice(0, 30));
            }
          }
        } else if (activeUser.email && activeUser.emailVerified) {
          await setDoc(userDocRef, {
            uid: activeUser.uid,
            displayName: (activeUser.displayName || 'Client').slice(0, 100),
            email: activeUser.email.slice(0, 150),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        // Non-blocking if admin account or unverified user visits public form
        console.warn('Profile sync skipped:', err);
      }
    }

    void syncProfile();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  const activeServiceList = useMemo(
    () => STUDIO_SERVICES.filter((service) => selectedServices[service.id]),
    [selectedServices]
  );

  const summary = useMemo(() => {
    let minTotal = 0;
    let maxTotal = 0;
    let hasPriceOnRequest = false;
    let hasWebsite = false;
    const lines: string[] = [];
    const serviceNames: string[] = [];

    for (const service of activeServiceList) {
      const cfg = configs[service.id];
      const qty = Math.max(1, Math.min(50, cfg.quantity));

      serviceNames.push(qty > 1 ? `${service.shortName} × ${qty}` : service.shortName);

      if (service.minNpr !== null && service.maxNpr !== null) {
        minTotal += service.minNpr * qty;
        maxTotal += service.maxNpr * qty;
      } else {
        hasPriceOnRequest = true;
      }

      if (service.id === 'website_business' || service.id === 'website_hotel') {
        hasWebsite = true;
      }

      let detailStr = '';
      if (service.id === 'poster') {
        detailStr = `Size: ${cfg.posterSize}`;
      } else if (service.id === 'video_10s' || service.id === 'video_30s') {
        const lengthLabel = service.id === 'video_10s' ? '10 seconds' : '30 seconds';
        detailStr = `Length: ${lengthLabel} | Ratio: ${cfg.videoAspect} | Audio: ${cfg.videoVoiceover}`;
      } else if (service.id === 'website_business') {
        const feats =
          cfg.businessFeatures.length > 0 ? cfg.businessFeatures.join(', ') : 'Standard business layout';
        detailStr = `Sector: ${cfg.businessSector} | Pages: ${cfg.websitePages} | Features: ${feats}`;
      } else if (service.id === 'website_hotel') {
        const facilities =
          cfg.hotelFacilities.length > 0
            ? cfg.hotelFacilities.join(', ')
            : 'Rooms, Gallery & Booking Inquiry';
        detailStr = `Property: ${cfg.hotelPropertyType} | Rooms: ${cfg.hotelRoomScope} | Pages: ${cfg.websitePages} | Included: ${facilities}`;
      } else if (service.id === 'logo') {
        detailStr = `Style: ${cfg.logoStyle}`;
      }

      const linePrice =
        service.minNpr !== null && service.maxNpr !== null
          ? `NPR ${formatNpr(service.minNpr * qty)}–${formatNpr(service.maxNpr * qty)}`
          : 'Price on request';

      lines.push(`• ${service.shortName} × ${qty} (${linePrice}) — ${detailStr}`);
    }

    const packageOrPrice =
      minTotal > 0
        ? `NPR ${formatNpr(minTotal)} – ${formatNpr(maxTotal)}${
            hasPriceOnRequest ? ' + Logo (Price on request)' : ''
          }`
        : 'Price on request';

    return {
      minTotal,
      maxTotal,
      hasPriceOnRequest,
      hasWebsite,
      serviceLabel: serviceNames.join(', ').slice(0, 500),
      packageOrPrice: packageOrPrice.slice(0, 120),
      lines,
      itemsSummary: lines.join('\n'),
    };
  }, [activeServiceList, configs]);

  const updateConfig = <K extends keyof SelectedServiceConfig>(
    serviceId: ServiceId,
    key: K,
    value: SelectedServiceConfig[K]
  ) => {
    setConfigs((prev) => ({
      ...prev,
      [serviceId]: {
        ...prev[serviceId],
        [key]: value,
      },
    }));
  };

  const toggleListOption = (
    serviceId: ServiceId,
    field: 'businessFeatures' | 'hotelFacilities',
    item: string
  ) => {
    setConfigs((prev) => {
      const current = prev[serviceId][field];
      const next = current.includes(item)
        ? current.filter((val) => val !== item)
        : [...current, item];
      return {
        ...prev,
        [serviceId]: {
          ...prev[serviceId],
          [field]: next,
        },
      };
    });
  };

  const handleGoogleSignIn = async () => {
    setFormError(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in with Google.';
      if (msg.includes('popup-blocked')) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr) {
          const rMsg =
            redirectErr instanceof Error ? redirectErr.message : 'Unable to sign in with Google.';
          setFormError(rMsg);
        }
      } else if (msg.includes('unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setFormError(
          `Google Sign-In requires adding "${host}" to Firebase Console > Authentication > Settings > Authorized domains.`
        );
      } else if (!msg.includes('popup-closed-by-user')) {
        setFormError(msg);
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setFormError(null);
    await signOut(auth);
  };

  const executeOrderSubmission = async () => {
    setFormError(null);
    setCanRetrySave(false);

    const cleanName = customerName.trim().slice(0, 100);
    const cleanBusiness = businessName.trim().slice(0, 120);
    const cleanPhone = whatsappNumber.trim().slice(0, 30);
    const cleanDeadline = deadline.trim().slice(0, 30);
    const cleanReferenceLink = referenceLink.trim().slice(0, 500);
    const cleanDescription = description.trim();

    if (cleanName.length < 1) {
      setFormError('Please enter your name.');
      return;
    }
    if (cleanPhone.length < 6) {
      setFormError('Please enter a valid WhatsApp / phone number (at least 6 digits).');
      return;
    }
    if (activeServiceList.length === 0) {
      setFormError('Please select at least one service to order.');
      return;
    }
    if (cleanDescription.length < 1) {
      setFormError('Please enter your project details.');
      return;
    }
    if (!confirmedTerms) {
      setFormError('Please check the confirmation box before submitting.');
      return;
    }

    const combinedDetails = [
      cleanDescription,
      '',
      'Selected Services & Specs:',
      summary.itemsSummary,
      cleanBusiness ? `Business / Brand: ${cleanBusiness}` : '',
      cleanDeadline ? `Target Deadline: ${cleanDeadline}` : '',
      summary.hasWebsite ? 'Note: Domain and hosting extra.' : '',
    ]
      .filter(Boolean)
      .join('\n')
      .slice(0, 3000);

    const orderId = generateReadableOrderId();
    const customerEmail = user?.email ? user.email.slice(0, 150) : '';
    const customerUid = user?.uid ? user.uid.slice(0, 128) : '';

    setSubmitting(true);

    try {
      // Step b) FIRST save atomically to Firestore "orders" and non-PII "order_statuses"
      const batch = writeBatch(db);
      const orderRef = doc(db, 'orders', orderId);
      const statusRef = doc(db, 'order_statuses', orderId);

      const orderPayload = {
        orderId,
        createdAt: serverTimestamp(),
        customerName: cleanName,
        customerPhone: cleanPhone,
        service: summary.serviceLabel,
        packageOrPrice: summary.packageOrPrice,
        details: combinedDetails,
        referenceLink: cleanReferenceLink,
        customerEmail,
        customerUid,
        businessName: cleanBusiness,
        deadline: cleanDeadline,
        status: 'New',
      };

      const statusPayload = {
        orderId,
        service: summary.serviceLabel,
        packageOrPrice: summary.packageOrPrice,
        status: 'New',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      batch.set(orderRef, orderPayload);
      batch.set(statusRef, statusPayload);

      try {
        await batch.commit();
      } catch (err) {
        setCanRetrySave(true);
        handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
      }

      try {
        window.localStorage.setItem('sds_last_order_id', orderId);
      } catch {
        // Storage optional
      }
      onOrderCreated?.(orderId);

      // Optionally update signed-in customer profile defaults
      if (user && user.emailVerified) {
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            displayName: cleanName,
            businessName: cleanBusiness,
            whatsappNumber: cleanPhone,
            updatedAt: serverTimestamp(),
          });
        } catch {
          // Non-blocking profile update
        }
      }

      // Step c) ONLY AFTER save succeeds, open WhatsApp with pre-filled details
      const messageLines = [
        'Hello Shubham Digital Studio,',
        'I have placed a new order:',
        '',
        `Order ID: ${orderId}`,
        `Customer Name: ${cleanName}`,
        `Phone / WhatsApp: ${cleanPhone}`,
        cleanBusiness ? `Business / Brand: ${cleanBusiness}` : '',
        cleanDeadline ? `Target Deadline: ${cleanDeadline}` : '',
        `Service: ${summary.serviceLabel}`,
        `Price (NPR): ${summary.packageOrPrice}`,
        cleanReferenceLink ? `Reference Link: ${cleanReferenceLink}` : '',
        '',
        'Details:',
        combinedDetails,
      ].filter(Boolean);

      const messageText = messageLines.join('\n');
      const waUrl = `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(messageText)}`;

      setConfirmedOrderId(orderId);
      setSubmittedMessageText(messageText);
      setSubmittedWhatsappUrl(waUrl);

      const anchor = document.createElement('a');
      anchor.href = waUrl;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
    } catch {
      setCanRetrySave(true);
      setFormError('We could not save your order right now. Please check your connection and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitOrder = async (e: FormEvent) => {
    e.preventDefault();
    await executeOrderSubmission();
  };

  const handleCopyMessage = async () => {
    if (!submittedMessageText) return;
    try {
      await navigator.clipboard.writeText(submittedMessageText);
      setCopiedMessage(true);
      setTimeout(() => setCopiedMessage(false), 2500);
    } catch {
      // Clipboard fallback not critical
    }
  };

  const handleStartNewOrder = () => {
    setConfirmedOrderId(null);
    setSubmittedWhatsappUrl(null);
    setSubmittedMessageText(null);
    setFormError(null);
    setCanRetrySave(false);
  };

  return (
    <section id="order" className="py-16 sm:py-24 border-t border-[#1F4D3A]/12 bg-[#F6F0E1]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-mono font-semibold text-[#8C681B] mb-2">Order Form</p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#122E22] text-balance">
              Configure your project &amp;{' '}
              <span className="gold-text-highlight">send on WhatsApp.</span>
            </h2>
          </div>

          {/* Customer Google Sign-In Status Bar (kept intact) */}
          <div className="bg-[#FCF9F1] border border-[#1F4D3A]/12 rounded-2xl p-3.5 sm:px-5 flex items-center justify-between gap-4">
            {!authReady ? (
              <span className="text-xs sm:text-sm text-[#15201B]/60">Checking sign-in...</span>
            ) : user ? (
              <>
                <div className="min-w-0">
                  <p className="text-xs text-[#8C681B] font-semibold">Signed in with Google</p>
                  <p className="text-sm font-medium text-[#122E22] truncate max-w-[220px]">
                    {user.displayName || user.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 py-2 rounded-lg border border-[#1F4D3A]/20 text-xs font-semibold text-[#122E22] hover:border-[#1F4D3A] transition-colors cursor-pointer shrink-0"
                >
                  <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <>
                <div>
                  <p className="text-xs text-[#15201B]/68">
                    Optional Google Sign-In · Autofills your name &amp; email
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={authBusy}
                  className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg bg-[#1F4D3A] text-[#F6F0E1] text-xs sm:text-sm font-semibold hover:bg-[#122E22] transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
                >
                  <LogIn className="w-4 h-4 text-[#E6CA7E]" aria-hidden="true" />
                  <span>{authBusy ? 'Signing in...' : 'Google Sign-In'}</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Step d) Order Confirmation Screen */}
        {confirmedOrderId && submittedWhatsappUrl ? (
          <div className="max-w-2xl mx-auto bg-[#122E22] text-[#F6F0E1] border border-[#C9A44C]/45 rounded-3xl p-7 sm:p-10 shadow-[0_24px_60px_-20px_rgba(18,46,34,0.38)] space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#C9A44C]/20 border border-[#C9A44C]/45 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6 text-[#E6CA7E]" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-mono text-[#F2C96B] mb-1">Order Confirmed</p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#FAF6EC]">
                  Order received. Your order ID is {confirmedOrderId}. We will contact you on
                  WhatsApp.
                </h3>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-5 space-y-2 text-xs sm:text-sm text-[#FAF6EC]/80">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#FAF6EC]/60">Order ID:</span>
                <span className="font-mono font-bold text-[#F2C96B]">{confirmedOrderId}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#FAF6EC]/60">Service:</span>
                <span className="font-semibold text-right">{summary.serviceLabel}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#FAF6EC]/60">Estimated Price:</span>
                <span className="font-mono font-semibold text-[#F2C96B] tabular-nums">
                  {summary.packageOrPrice}
                </span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <a
                href={submittedWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 min-h-[48px] px-6 py-3 rounded-xl bg-[#D4A13E] text-[#111111] text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 hover:bg-[#F2C96B] transition-colors whitespace-nowrap"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                <span>Send on WhatsApp</span>
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={handleCopyMessage}
                className="min-h-[48px] px-5 py-3 rounded-xl border border-white/20 text-sm font-semibold text-[#FAF6EC] inline-flex items-center justify-center gap-2 hover:border-[#D4A13E] cursor-pointer whitespace-nowrap"
              >
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>{copiedMessage ? 'Copied' : 'Copy Details'}</span>
              </button>
            </div>

            <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
              <a
                href="#track-order"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FAF6EC]/85 hover:text-[#F2C96B] transition-colors"
              >
                <ClipboardCheck className="w-4 h-4 text-[#D4A13E]" aria-hidden="true" />
                <span>Track Live Order Status</span>
              </a>
              <button
                type="button"
                onClick={handleStartNewOrder}
                className="text-xs font-semibold text-[#F2C96B] hover:underline cursor-pointer"
              >
                Place another order
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmitOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 7 Columns: Service Picker, Per-Service Specs & Client Form */}
            <div className="lg:col-span-7 space-y-8">
              {/* Step 1: Choose Services & Quantity */}
              <div className="bg-[#FCF9F1] border border-[#1F4D3A]/12 rounded-2xl p-6 sm:p-7">
                <div className="flex items-center justify-between gap-4 mb-5">
                  <h3 className="font-display text-xl font-bold text-[#122E22]">
                    01. Choose Services &amp; Quantity *
                  </h3>
                  <span className="font-mono text-xs text-[#8C681B] tabular-nums">
                    {activeServiceList.length} selected
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {STUDIO_SERVICES.map((service) => {
                    const isChecked = Boolean(selectedServices[service.id]);
                    const qty = configs[service.id].quantity;

                    return (
                      <div
                        key={service.id}
                        className={`rounded-xl border p-4 transition-colors ${
                          isChecked
                            ? 'bg-[#F6F0E1] border-[#C9A44C]'
                            : 'bg-[#FCF9F1] border-[#1F4D3A]/12 hover:border-[#1F4D3A]/35'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <button
                            type="button"
                            onClick={() => onToggleService(service.id)}
                            className="flex items-start gap-3 text-left flex-1 cursor-pointer min-h-[40px]"
                          >
                            <span
                              className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                isChecked
                                  ? 'bg-[#1F4D3A] border-[#1F4D3A] text-[#E6CA7E]'
                                  : 'bg-white border-[#1F4D3A]/30'
                              }`}
                            >
                              {isChecked && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                            </span>
                            <div>
                              <p className="font-display text-sm sm:text-base font-bold text-[#122E22]">
                                {service.shortName}
                              </p>
                              <p className="font-mono text-xs text-[#9A6B16] tabular-nums">
                                {service.priceLabel}
                              </p>
                            </div>
                          </button>

                          {isChecked && (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                aria-label={`Decrease ${service.shortName} quantity`}
                                onClick={() =>
                                  updateConfig(service.id, 'quantity', Math.max(1, qty - 1))
                                }
                                className="w-8 h-8 rounded-lg border border-[#111111]/15 bg-[#FFFDF8] flex items-center justify-center hover:border-[#111111] cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-6 text-center font-mono text-sm font-semibold tabular-nums">
                                {qty}
                              </span>
                              <button
                                type="button"
                                aria-label={`Increase ${service.shortName} quantity`}
                                onClick={() =>
                                  updateConfig(service.id, 'quantity', Math.min(50, qty + 1))
                                }
                                className="w-8 h-8 rounded-lg border border-[#111111]/15 bg-[#FFFDF8] flex items-center justify-center hover:border-[#111111] cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Step 2: Details Per Selected Service */}
              {activeServiceList.length > 0 && (
                <div className="bg-[#FFFDF8] border border-[#111111]/12 rounded-2xl p-6 sm:p-7 space-y-6">
                  <h3 className="font-display text-xl font-bold text-[#111111]">
                    02. Details per Service
                  </h3>

                  {activeServiceList.map((service) => {
                    const cfg = configs[service.id];
                    return (
                      <div
                        key={service.id}
                        className="pt-5 first:pt-0 border-t first:border-t-0 border-[#111111]/10 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="font-display text-base font-bold text-[#111111]">
                            {service.name} (Qty: {cfg.quantity})
                          </h4>
                          <span className="font-mono text-xs text-[#9A6B16]">
                            {service.priceLabel}
                          </span>
                        </div>

                        {service.id === 'poster' && (
                          <div>
                            <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                              Poster Size
                            </label>
                            <select
                              value={cfg.posterSize}
                              onChange={(e) =>
                                updateConfig('poster', 'posterSize', e.target.value)
                              }
                              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF6EC] border border-[#111111]/15 text-sm text-[#111111] focus:outline-none focus:border-[#9A6B16]"
                            >
                              {POSTER_SIZE_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}

                        {(service.id === 'video_10s' || service.id === 'video_30s') && (
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                            <div>
                              <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                                Video Length
                              </label>
                              <input
                                type="text"
                                readOnly
                                value={service.id === 'video_10s' ? '10 seconds' : '30 seconds'}
                                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#F4EFE2] border border-[#111111]/10 text-sm text-[#111111]/75"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                                Aspect Ratio
                              </label>
                              <select
                                value={cfg.videoAspect}
                                onChange={(e) =>
                                  updateConfig(service.id, 'videoAspect', e.target.value)
                                }
                                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF6EC] border border-[#111111]/15 text-sm text-[#111111] focus:outline-none focus:border-[#9A6B16]"
                              >
                                {VIDEO_ASPECT_OPTIONS.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                                Audio / Captions
                              </label>
                              <select
                                value={cfg.videoVoiceover}
                                onChange={(e) =>
                                  updateConfig(service.id, 'videoVoiceover', e.target.value)
                                }
                                className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF6EC] border border-[#111111]/15 text-sm text-[#111111] focus:outline-none focus:border-[#9A6B16]"
                              >
                                {VIDEO_VOICEOVER_OPTIONS.map((opt) => (
                                  <option key={opt} value={opt}>
                                    {opt}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>
                        )}

                        {service.id === 'website_business' && (
                          <div className="space-y-4 rounded-xl bg-[#FAF6EC]/70 border border-[#111111]/10 p-4">
                            <p className="text-[11px] font-mono font-bold text-[#9A6B16]">
                              BUSINESS &amp; CORPORATE WEBSITE OPTIONS
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                              <div>
                                <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                                  Business Industry / Type
                                </label>
                                <select
                                  value={cfg.businessSector}
                                  onChange={(e) =>
                                    updateConfig(
                                      'website_business',
                                      'businessSector',
                                      e.target.value
                                    )
                                  }
                                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#111111]/15 text-sm text-[#111111] focus:outline-none focus:border-[#9A6B16]"
                                >
                                  {BUSINESS_SECTOR_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                                  Estimated Pages
                                </label>
                                <select
                                  value={cfg.websitePages}
                                  onChange={(e) =>
                                    updateConfig(
                                      'website_business',
                                      'websitePages',
                                      e.target.value
                                    )
                                  }
                                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FFFDF8] border border-[#111111]/15 text-sm text-[#111111] focus:outline-none focus:border-[#9A6B16]"
                                >
                                  {WEBSITE_PAGE_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div>
                              <p className="text-xs font-semibold text-[#111111]/80 mb-2">
                                Business Sections &amp; Features
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {BUSINESS_FEATURE_OPTIONS.map((feat) => {
                                  const active = cfg.businessFeatures.includes(feat);
                                  return (
                                    <button
                                      key={feat}
                                      type="button"
                                      onClick={() =>
                                        toggleListOption(
                                          'website_business',
                                          'businessFeatures',
                                          feat
                                        )
                                      }
                                      className={`min-h-[40px] px-3 py-2 rounded-xl border text-left text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer ${
                                        active
                                          ? 'bg-[#FFFDF8] border-[#B87E14] text-[#111111]'
                                          : 'bg-[#FFFDF8]/60 border-[#111111]/12 text-[#111111]/70'
                                      }`}
                                    >
                                      <span
                                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                                          active
                                            ? 'bg-[#111111] border-[#111111] text-[#FAF6EC]'
                                            : 'border-[#111111]/30'
                                        }`}
                                      >
                                        {active && (
                                          <Check className="w-3 h-3" aria-hidden="true" />
                                        )}
                                      </span>
                                      <span>{feat}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}

                        {service.id === 'website_hotel' && (
                          <div className="space-y-4 rounded-xl bg-[#122E22] text-[#F6F0E1] border border-[#C9A44C]/40 p-4">
                            <p className="text-[11px] font-mono font-bold text-[#E6CA7E]">
                              HOTEL &amp; RESORT HOSPITALITY OPTIONS
                            </p>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                              <div>
                                <label className="block text-xs font-semibold text-[#FAF6EC]/85 mb-1.5">
                                  Property Category
                                </label>
                                <select
                                  value={cfg.hotelPropertyType}
                                  onChange={(e) =>
                                    updateConfig(
                                      'website_hotel',
                                      'hotelPropertyType',
                                      e.target.value
                                    )
                                  }
                                  className="w-full min-h-[44px] px-3 py-2.5 rounded-xl bg-[#1A1A1A] border border-white/15 text-xs sm:text-sm text-[#FAF6EC] focus:outline-none focus:border-[#D4A13E]"
                                >
                                  {HOTEL_PROPERTY_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-[#FAF6EC]/85 mb-1.5">
                                  Rooms &amp; Venues
                                </label>
                                <select
                                  value={cfg.hotelRoomScope}
                                  onChange={(e) =>
                                    updateConfig(
                                      'website_hotel',
                                      'hotelRoomScope',
                                      e.target.value
                                    )
                                  }
                                  className="w-full min-h-[44px] px-3 py-2.5 rounded-xl bg-[#1A1A1A] border border-white/15 text-xs sm:text-sm text-[#FAF6EC] focus:outline-none focus:border-[#D4A13E]"
                                >
                                  {HOTEL_ROOM_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              </div>

                              <div>
                                <label className="block text-xs font-semibold text-[#FAF6EC]/85 mb-1.5">
                                  Estimated Pages
                                </label>
                                <select
                                  value={cfg.websitePages}
                                  onChange={(e) =>
                                    updateConfig(
                                      'website_hotel',
                                      'websitePages',
                                      e.target.value
                                    )
                                  }
                                  className="w-full min-h-[44px] px-3 py-2.5 rounded-xl bg-[#1A1A1A] border border-white/15 text-xs sm:text-sm text-[#FAF6EC] focus:outline-none focus:border-[#D4A13E]"
                                >
                                  {WEBSITE_PAGE_OPTIONS.map((opt) => (
                                    <option key={opt} value={opt}>
                                      {opt}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            <div>
                              <p className="text-xs font-semibold text-[#FAF6EC]/85 mb-2">
                                Rooms, Gallery, Facilities &amp; Booking Modules
                              </p>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                {HOTEL_FACILITY_OPTIONS.map((item) => {
                                  const active = cfg.hotelFacilities.includes(item);
                                  return (
                                    <button
                                      key={item}
                                      type="button"
                                      onClick={() =>
                                        toggleListOption(
                                          'website_hotel',
                                          'hotelFacilities',
                                          item
                                        )
                                      }
                                      className={`min-h-[40px] px-3 py-2 rounded-xl border text-left text-xs font-medium flex items-center gap-2 transition-colors cursor-pointer ${
                                        active
                                          ? 'bg-[#D4A13E]/15 border-[#D4A13E] text-[#FAF6EC]'
                                          : 'bg-white/5 border-white/15 text-[#FAF6EC]/70'
                                      }`}
                                    >
                                      <span
                                        className={`w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                                          active
                                            ? 'bg-[#D4A13E] border-[#D4A13E] text-[#111111]'
                                            : 'border-white/30'
                                        }`}
                                      >
                                        {active && (
                                          <Check className="w-3 h-3" aria-hidden="true" />
                                        )}
                                      </span>
                                      <span>{item}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        )}

                        {service.id === 'logo' && (
                          <div>
                            <label className="block text-xs font-semibold text-[#111111]/80 mb-1.5">
                              Logo Style Direction
                            </label>
                            <select
                              value={cfg.logoStyle}
                              onChange={(e) =>
                                updateConfig('logo', 'logoStyle', e.target.value)
                              }
                              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF6EC] border border-[#111111]/15 text-sm text-[#111111] focus:outline-none focus:border-[#9A6B16]"
                            >
                              {LOGO_STYLE_OPTIONS.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Step 3: Your Details & Brief */}
              <div className="bg-[#FFFDF8] border border-[#111111]/12 rounded-2xl p-6 sm:p-7 space-y-5">
                <h3 className="font-display text-xl font-bold text-[#111111]">
                  03. Your Details &amp; Project Brief
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="order-name"
                      className="block text-xs font-semibold text-[#111111]/80 mb-1.5"
                    >
                      Your Name *
                    </label>
                    <input
                      id="order-name"
                      type="text"
                      required
                      maxLength={100}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Full name"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF6EC] border border-[#111111]/15 text-sm text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:border-[#9A6B16]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="order-whatsapp"
                      className="block text-xs font-semibold text-[#111111]/80 mb-1.5"
                    >
                      WhatsApp / Phone Number *
                    </label>
                    <input
                      id="order-whatsapp"
                      type="tel"
                      required
                      maxLength={30}
                      value={whatsappNumber}
                      onChange={(e) => setWhatsappNumber(e.target.value)}
                      placeholder="+977 98XXXXXXXX"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF6EC] border border-[#111111]/15 text-sm text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:border-[#9A6B16]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="order-business"
                      className="block text-xs font-semibold text-[#111111]/80 mb-1.5"
                    >
                      Business / Brand Name
                    </label>
                    <input
                      id="order-business"
                      type="text"
                      maxLength={120}
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Hotel, shop, or brand name"
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF6EC] border border-[#111111]/15 text-sm text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:border-[#9A6B16]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="order-deadline"
                      className="block text-xs font-semibold text-[#111111]/80 mb-1.5"
                    >
                      Target Deadline
                    </label>
                    <input
                      id="order-deadline"
                      type="date"
                      min={todayStr}
                      value={deadline}
                      onChange={(e) => setDeadline(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF6EC] border border-[#111111]/15 text-sm text-[#111111] focus:outline-none focus:border-[#9A6B16]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="order-reference-link"
                    className="block text-xs font-semibold text-[#111111]/80 mb-1.5"
                  >
                    Reference Link (optional)
                  </label>
                  <input
                    id="order-reference-link"
                    type="url"
                    maxLength={500}
                    value={referenceLink}
                    onChange={(e) => setReferenceLink(e.target.value)}
                    placeholder="https://... (sample video, poster, or website link)"
                    className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#FAF6EC] border border-[#111111]/15 text-sm text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:border-[#9A6B16]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="order-description"
                    className="block text-xs font-semibold text-[#111111]/80 mb-1.5"
                  >
                    Project Details *
                  </label>
                  <textarea
                    id="order-description"
                    rows={4}
                    required
                    maxLength={2000}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your product, offer, colors, languages, text to include, or reference ideas..."
                    className="w-full px-3.5 py-3 rounded-xl bg-[#FAF6EC] border border-[#111111]/15 text-sm text-[#111111] placeholder:text-[#111111]/40 focus:outline-none focus:border-[#9A6B16]"
                  />
                </div>
              </div>
            </div>

            {/* Right 5 Columns: Includes, Live Summary, Estimate & WhatsApp Confirm */}
            <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
              <div className="bg-[#122E22] text-[#F6F0E1] border border-[#C9A44C]/35 rounded-2xl p-6 sm:p-7 shadow-[0_20px_50px_-20px_rgba(18,46,34,0.35)] space-y-6">
                <div className="flex items-center justify-between border-b border-[#F6F0E1]/12 pb-4">
                  <h3 className="font-display text-xl font-bold">Order Summary</h3>
                  <span className="font-mono text-xs text-[#E6CA7E]">WhatsApp Only</span>
                </div>

                {activeServiceList.length === 0 ? (
                  <p className="text-sm text-[#F6F0E1]/72 leading-relaxed">
                    Select one or more services on the left to preview what is included and
                    calculate your estimated NPR total.
                  </p>
                ) : (
                  <>
                    {/* Selected Services & Line Summary */}
                    <div className="space-y-4">
                      {activeServiceList.map((service) => {
                        const cfg = configs[service.id];
                        const qty = cfg.quantity;
                        return (
                          <div
                            key={service.id}
                            className="pb-4 border-b border-[#FAF6EC]/10 last:border-b-0 last:pb-0"
                          >
                            <div className="flex items-baseline justify-between gap-3 mb-1.5">
                              <p className="font-display text-base font-semibold">
                                {service.shortName} × {qty}
                              </p>
                              <span className="font-mono text-xs sm:text-sm text-[#F2C96B] tabular-nums">
                                {service.minNpr !== null && service.maxNpr !== null
                                  ? `NPR ${formatNpr(service.minNpr * qty)}–${formatNpr(
                                      service.maxNpr * qty
                                    )}`
                                  : 'Price on request'}
                              </span>
                            </div>
                            <ul className="space-y-1 text-xs text-[#FAF6EC]/70">
                              {service.includes.map((inc) => (
                                <li key={inc} className="flex items-start gap-1.5">
                                  <span className="text-[#D4A13E]" aria-hidden="true">
                                    ·
                                  </span>
                                  <span>{inc}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        );
                      })}
                    </div>

                    {/* Estimated Price Box */}
                    <div className="bg-[#FAF6EC]/8 border border-[#FAF6EC]/12 rounded-xl p-4">
                      <p className="text-xs text-[#FAF6EC]/65 mb-1">Estimated Price</p>
                      <p className="font-mono text-2xl font-bold text-[#F2C96B] tabular-nums">
                        {summary.minTotal > 0
                          ? `NPR ${formatNpr(summary.minTotal)} – ${formatNpr(summary.maxTotal)}`
                          : 'Price on request'}
                      </p>
                      {summary.hasPriceOnRequest && summary.minTotal > 0 && (
                        <p className="text-xs text-[#FAF6EC]/75 mt-1">
                          + Custom Logo quote on request
                        </p>
                      )}
                      {summary.hasWebsite && (
                        <p className="text-xs text-[#FAF6EC]/75 mt-1">
                          Domain and hosting are extra.
                        </p>
                      )}
                      <p className="text-xs text-[#FAF6EC]/60 mt-2">
                        Final price depends on project details. No online payment required here.
                      </p>
                    </div>
                  </>
                )}

                {/* Confirmation Checkbox */}
                <label className="flex items-start gap-3 cursor-pointer text-xs sm:text-sm text-[#FAF6EC]/85 leading-relaxed">
                  <input
                    type="checkbox"
                    checked={confirmedTerms}
                    onChange={(e) => setConfirmedTerms(e.target.checked)}
                    className="mt-1 w-4 h-4 accent-[#D4A13E] shrink-0 cursor-pointer"
                  />
                  <span>
                    I confirm these project details and understand the final price is confirmed on
                    WhatsApp (domain &amp; hosting extra for websites).
                  </span>
                </label>

                {formError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-[#E11D48]/15 border border-[#E11D48]/40 px-4 py-3 text-xs sm:text-sm text-[#FECDD3] space-y-2.5"
                  >
                    <p>{formError}</p>
                    {canRetrySave && (
                      <button
                        type="button"
                        onClick={() => void executeOrderSubmission()}
                        disabled={submitting}
                        className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 rounded-lg bg-[#FAF6EC] text-[#111111] text-xs font-bold hover:bg-[#D4A13E] transition-colors cursor-pointer disabled:opacity-60"
                      >
                        <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Retry</span>
                      </button>
                    )}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[50px] px-5 py-3 rounded-lg bg-[#C9A44C] text-[#122E22] text-sm sm:text-base font-bold hover:bg-[#E6CA7E] transition-colors inline-flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                      <span>Saving Order...</span>
                    </>
                  ) : (
                    <>
                      <MessageCircle className="w-5 h-5" aria-hidden="true" />
                      <span>Confirm Order</span>
                    </>
                  )}
                </button>

                <div className="rounded-xl bg-white/5 border border-[#D4A13E]/30 px-4 py-3 text-center space-y-2">
                  <p className="text-xs text-[#FAF6EC]/80 leading-relaxed">
                    You can also order via <strong className="text-[#F2C96B]">WhatsApp</strong> —
                    submitting above saves your order to our Admin Panel and opens WhatsApp so both
                    receive your full details.
                  </p>
                  <a
                    href={`https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(
                      `Hello Shubham Digital Studio, I would like to inquire/order (${
                        summary.serviceLabel || 'Studio Services'
                      }).`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#F2C96B] hover:underline"
                  >
                    <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Message directly on WhatsApp (+{OWNER_WHATSAPP})</span>
                  </a>
                </div>
              </div>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
