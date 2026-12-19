import { useState, type FormEvent } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Globe,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { LOGO_PATH } from '../data/studioData';
import { POSTER_SHOWCASE_ITEMS } from '../data/posterShowcase';
import {
  LANGUAGE_SHORT_LABELS,
  UI_COPY,
  type AppLanguage,
} from '../i18n/translations';
import { auth, db, googleProvider } from '../lib/firebase';
import type { StudioSettingsData } from '../lib/orderHelpers';

type AuthTab = 'login' | 'register' | 'forgot';

interface AuthPortalProps {
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  settings: StudioSettingsData;
}

function mapFirebaseAuthError(error: unknown, lang: AppLanguage): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: string }).code ?? '')
      : '';
  const msg = error instanceof Error ? error.message : '';

  if (code.includes('invalid-credential') || code.includes('wrong-password') || code.includes('user-not-found')) {
    if (lang === 'ne') return 'इमेल वा पासवर्ड गलत छ। कृपया फेरि प्रयास गर्नुहोस्।';
    if (lang === 'ro') return 'Email wa password galat chha. Kripya feri prayas garnus.';
    return 'Incorrect email or password. Please try again.';
  }
  if (code.includes('email-already-in-use')) {
    if (lang === 'ne') return 'यो इमेल पहिले नै दर्ता भइसकेको छ। कृपया साइन इन गर्नुहोस्।';
    if (lang === 'ro') return 'Yo email pahile nai register bhaisakeko chha. Kripya Sign In garnus.';
    return 'An account with this email already exists. Please sign in instead.';
  }
  if (code.includes('weak-password')) {
    if (lang === 'ne') return 'कृपया कम्तिमा ६ अक्षरको बलियो पासवर्ड राख्नुहोस्।';
    if (lang === 'ro') return 'Kripya kamtima 6 akshar ko strong password rakhnus.';
    return 'Please choose a stronger password (at least 6 characters).';
  }
  if (code.includes('invalid-email')) {
    if (lang === 'ne') return 'कृपया मान्य इमेल ठेगाना लेख्नुहोस्।';
    if (lang === 'ro') return 'Kripya valid email address lekhnus.';
    return 'Please enter a valid email address.';
  }
  if (code.includes('too-many-requests')) {
    if (lang === 'ne') return 'धेरै पटक प्रयास गरियो। कृपया केही समयपछि प्रयास गर्नुहोस्।';
    if (lang === 'ro') return 'Dherai patak prayas gariyo. Kehi samaya pachhi try garnus.';
    return 'Too many attempts. Please wait a moment and try again.';
  }
  if (code.includes('operation-not-allowed')) {
    return 'Email/Password sign-in needs to be enabled in Firebase Console (Authentication → Sign-in method).';
  }
  if (code.includes('popup-closed-by-user')) {
    return lang === 'ne'
      ? 'Google लगइन विन्डो बन्द गरियो।'
      : lang === 'ro'
      ? 'Google login window banda gariyo.'
      : 'Google sign-in window was closed before completing.';
  }
  return msg || 'Authentication failed. Please try again.';
}

async function ensureUserProfileDoc(params: {
  uid: string;
  email: string;
  displayName: string;
  whatsappNumber?: string;
  preferredLanguage: AppLanguage;
  photoURL?: string;
}): Promise<void> {
  const userRef = doc(db, 'users', params.uid);
  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      await setDoc(userRef, {
        uid: params.uid,
        email: params.email,
        displayName: params.displayName.slice(0, 100),
        whatsappNumber: (params.whatsappNumber || '').slice(0, 30),
        businessName: '',
        photoURL: params.photoURL || '',
        preferredLanguage: params.preferredLanguage,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else if (params.whatsappNumber) {
      await setDoc(
        userRef,
        {
          displayName: params.displayName.slice(0, 100),
          whatsappNumber: params.whatsappNumber.slice(0, 30),
          preferredLanguage: params.preferredLanguage,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    }
  } catch {
    // Non-blocking: allow login to proceed smoothly even if Firestore rules are updating
  }
}

export function AuthPortal({ language, onChangeLanguage, settings }: AuthPortalProps) {
  const copy = UI_COPY[language];
  const [tab, setTab] = useState<AuthTab>('login');

  const [fullName, setFullName] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const showcasePosters = POSTER_SHOWCASE_ITEMS.slice(0, 3);

  const switchTab = (next: AuthTab) => {
    setTab(next);
    setErrorMsg(null);
    setSuccessMsg(null);
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setBusy(true);
    try {
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      await ensureUserProfileDoc({
        uid: cred.user.uid,
        email: cred.user.email || email.trim(),
        displayName: cred.user.displayName || email.split('@')[0] || 'Client',
        preferredLanguage: language,
        photoURL: cred.user.photoURL || '',
      });
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err, language));
    } finally {
      setBusy(false);
    }
  };

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const cleanName = fullName.trim();
    const cleanEmail = email.trim();
    const cleanPhone = whatsappNumber.trim();

    if (!cleanName) {
      setErrorMsg(copy.orderValidationRequired);
      return;
    }
    if (password.length < 6) {
      setErrorMsg(copy.authPasswordTooShort);
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg(copy.authPasswordMismatch);
      return;
    }

    setBusy(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
      await updateProfile(cred.user, { displayName: cleanName });
      await ensureUserProfileDoc({
        uid: cred.user.uid,
        email: cleanEmail,
        displayName: cleanName,
        whatsappNumber: cleanPhone,
        preferredLanguage: language,
      });
      try {
        await sendEmailVerification(cred.user);
      } catch {
        // Optional email verification trigger
      }
      setSuccessMsg(copy.authRegisterSuccess);
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err, language));
    } finally {
      setBusy(false);
    }
  };

  const handleForgot = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (!email.trim()) {
      setErrorMsg(copy.orderValidationRequired);
      return;
    }

    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setSuccessMsg(copy.authResetSent);
    } catch (err) {
      setErrorMsg(mapFirebaseAuthError(err, language));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg(null);
    setSuccessMsg(null);
    setGoogleBusy(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      await ensureUserProfileDoc({
        uid: cred.user.uid,
        email: cred.user.email || '',
        displayName: cred.user.displayName || 'Client',
        preferredLanguage: language,
        photoURL: cred.user.photoURL || '',
      });
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code ?? '')
          : '';
      if (code === 'auth/popup-blocked') {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr) {
          setErrorMsg(mapFirebaseAuthError(redirectErr, language));
        }
      } else {
        setErrorMsg(mapFirebaseAuthError(err, language));
      }
    } finally {
      setGoogleBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#102F25] text-[#F6F0E1] flex flex-col lg:grid lg:grid-cols-12">
      {/* Top / Left Brand Identity & Poster Showcase */}
      <aside className="lg:col-span-6 xl:col-span-7 relative overflow-hidden bg-[#102F25] border-b lg:border-b-0 lg:border-r border-[#D4AF37]/25 p-6 sm:p-10 lg:p-12 xl:p-14 flex flex-col justify-between gap-10">
        {/* Subtle radial luxury highlight */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#1F4D3A]/60 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-0 w-96 h-96 rounded-full bg-[#D4AF37]/10 blur-3xl"
        />

        {/* Top Brand Row + Language Switcher */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-[#F6F0E1] p-1.5 border border-[#D4AF37]/60 shrink-0 shadow-lg">
              <img
                src={LOGO_PATH}
                alt={settings.studioName}
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <p className="font-display text-base sm:text-lg font-bold tracking-tight text-[#F6F0E1] leading-tight">
                {settings.studioName}
              </p>
              <p className="text-xs text-[#E8CE78] font-medium">
                {settings.location}
              </p>
            </div>
          </div>

          {/* Mobile Language Switcher */}
          <div
            className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#0A2019] border border-[#D4AF37]/30"
            role="group"
            aria-label={copy.languageLabel}
          >
            <Globe className="w-3.5 h-3.5 text-[#D4AF37] ml-1.5 mr-0.5 hidden sm:block" aria-hidden="true" />
            {(['en', 'ne', 'ro'] as AppLanguage[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLanguage(code)}
                className={`min-h-[32px] px-2.5 sm:px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  language === code
                    ? 'bg-[#D4AF37] text-[#102F25]'
                    : 'text-[#F6F0E1]/75 hover:text-[#F6F0E1]'
                }`}
              >
                {LANGUAGE_SHORT_LABELS[code]}
              </button>
            ))}
          </div>
        </div>

        {/* Hero Statement */}
        <div className="relative z-10 max-w-2xl space-y-5">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#E8CE78]">
            <span className="w-2 h-2 rounded-full bg-[#82DD13]" aria-hidden="true" />
            <span>{copy.brandTagline}</span>
          </div>

          <h1 className="font-display text-3xl sm:text-4xl xl:text-5xl font-bold leading-[1.12] tracking-tight text-[#F6F0E1] text-balance">
            {copy.authHeadline}
          </h1>

          <p className="text-sm sm:text-base text-[#F6F0E1]/78 leading-relaxed max-w-xl">
            {copy.authSubheadline}
          </p>

          <div className="flex flex-wrap gap-x-6 gap-y-2.5 pt-1 text-xs sm:text-sm text-[#E8CE78]">
            <span className="inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
              <span>{copy.authFeature1}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
              <span>{copy.authFeature2}</span>
            </span>
            <span className="inline-flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
              <span>{copy.authFeature3}</span>
            </span>
          </div>
        </div>

        {/* Uncropped 4:5 Reference Poster Strip (Hidden on smallest phones to keep login above fold) */}
        <div className="relative z-10 hidden sm:block space-y-3">
          <div className="grid grid-cols-3 gap-4 max-w-xl">
            {showcasePosters.map((poster) => (
              <div
                key={poster.id}
                style={{ backgroundColor: poster.accentBg }}
                className="aspect-[4/5] rounded-xl overflow-hidden border border-[#D4AF37]/35 shadow-xl"
              >
                <img
                  src={poster.image}
                  alt={poster.alt}
                  className="w-full h-full object-contain"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              </div>
            ))}
          </div>
          <p className="text-[11px] text-[#F6F0E1]/58 font-mono">
            {copy.authShowcaseCaption}
          </p>
        </div>
      </aside>

      {/* Right Authentication Card */}
      <main className="lg:col-span-6 xl:col-span-5 bg-[#F6F0E1] text-[#102F25] p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
        <div className="w-full max-w-md mx-auto space-y-6">
          {/* Announcement banner if set by admin */}
          {settings.announcement.trim() && (
            <div className="rounded-xl bg-[#1F4D3A] text-[#F6F0E1] border border-[#D4AF37]/45 px-4 py-3 text-xs sm:text-sm">
              <span className="font-semibold text-[#E8CE78] mr-1.5">
                {copy.dashAnnouncementLabel}:
              </span>
              {settings.announcement}
            </div>
          )}

          {/* Header & Tabs */}
          <div className="space-y-4">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#102F25]">
                {tab === 'login'
                  ? copy.authSignInTab
                  : tab === 'register'
                  ? copy.authRegisterTab
                  : copy.authForgotTab}
              </h2>
              <p className="text-xs sm:text-sm text-[#1F4D3A]/80 mt-1">
                {copy.brandName} · {copy.studioLocation}
              </p>
            </div>

            {tab !== 'forgot' ? (
              <div
                role="tablist"
                aria-label="Authentication mode"
                className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#EAE1CA] border border-[#1F4D3A]/15"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'login'}
                  onClick={() => switchTab('login')}
                  className={`min-h-[42px] rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    tab === 'login'
                      ? 'bg-[#1F4D3A] text-[#F6F0E1] shadow-sm'
                      : 'text-[#1F4D3A]/75 hover:text-[#102F25]'
                  }`}
                >
                  {copy.authSignInTab}
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={tab === 'register'}
                  onClick={() => switchTab('register')}
                  className={`min-h-[42px] rounded-lg text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    tab === 'register'
                      ? 'bg-[#1F4D3A] text-[#F6F0E1] shadow-sm'
                      : 'text-[#1F4D3A]/75 hover:text-[#102F25]'
                  }`}
                >
                  {copy.authRegisterTab}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => switchTab('login')}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#1F4D3A] hover:text-[#8A6A12] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>{copy.authBackToLogin}</span>
              </button>
            )}
          </div>

          {/* Alerts */}
          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] px-4 py-3 text-xs sm:text-sm text-[#991B1B]"
            >
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div
              role="status"
              className="rounded-xl bg-[#DCFCE7] border border-[#86EFAC] px-4 py-3 text-xs sm:text-sm text-[#166534] flex items-start gap-2.5"
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* Forms */}
          {tab === 'login' && (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label htmlFor="auth-email" className="block text-xs font-semibold text-[#102F25] mb-1.5">
                  {copy.authEmailLabel}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#1F4D3A]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="auth-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={copy.authEmailPlaceholder}
                    className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl bg-[#FCF9F1] border border-[#1F4D3A]/20 text-sm text-[#102F25] placeholder:text-[#1F4D3A]/40 focus:outline-none focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/25"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label htmlFor="auth-password" className="block text-xs font-semibold text-[#102F25]">
                    {copy.authPasswordLabel}
                  </label>
                  <button
                    type="button"
                    onClick={() => switchTab('forgot')}
                    className="text-xs font-semibold text-[#8A6A12] hover:underline cursor-pointer"
                  >
                    {copy.authForgotLink}
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#1F4D3A]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={copy.authPasswordPlaceholder}
                    className="w-full min-h-[46px] pl-10 pr-11 py-2.5 rounded-xl bg-[#FCF9F1] border border-[#1F4D3A]/20 text-sm text-[#102F25] placeholder:text-[#1F4D3A]/40 focus:outline-none focus:border-[#D4AF37] focus:ring-2 focus:ring-[#D4AF37]/25"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center text-[#1F4D3A]/60 hover:text-[#102F25] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#1F4D3A] text-[#F6F0E1] text-sm font-bold hover:bg-[#102F25] border border-[#D4AF37]/40 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>{copy.authSignInSubmit}</span>
              </button>
            </form>
          )}

          {tab === 'register' && (
            <form onSubmit={handleRegister} className="space-y-3.5">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-semibold text-[#102F25] mb-1">
                  {copy.authFullNameLabel} *
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-[#1F4D3A]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="reg-name"
                    type="text"
                    required
                    maxLength={80}
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder={copy.authFullNamePlaceholder}
                    className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-[#FCF9F1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-phone" className="block text-xs font-semibold text-[#102F25] mb-1">
                  {copy.authWhatsappLabel}
                </label>
                <div className="relative">
                  <MessageCircle className="w-4 h-4 text-[#1F4D3A]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="reg-phone"
                    type="tel"
                    maxLength={25}
                    autoComplete="tel"
                    value={whatsappNumber}
                    onChange={(e) => setWhatsappNumber(e.target.value)}
                    placeholder={copy.authWhatsappPlaceholder}
                    className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-[#FCF9F1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-xs font-semibold text-[#102F25] mb-1">
                  {copy.authEmailLabel} *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#1F4D3A]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="reg-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={copy.authEmailPlaceholder}
                    className="w-full min-h-[44px] pl-10 pr-4 py-2 rounded-xl bg-[#FCF9F1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-pw" className="block text-xs font-semibold text-[#102F25] mb-1">
                    {copy.authPasswordLabel} *
                  </label>
                  <input
                    id="reg-pw"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 6 chars"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FCF9F1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
                <div>
                  <label htmlFor="reg-pw-confirm" className="block text-xs font-semibold text-[#102F25] mb-1">
                    {copy.authConfirmPasswordLabel} *
                  </label>
                  <input
                    id="reg-pw-confirm"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter"
                    className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#FCF9F1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#1F4D3A] text-[#F6F0E1] text-sm font-bold hover:bg-[#102F25] border border-[#D4AF37]/40 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>{copy.authRegisterSubmit}</span>
              </button>
            </form>
          )}

          {tab === 'forgot' && (
            <form onSubmit={handleForgot} className="space-y-4">
              <div>
                <label htmlFor="forgot-email" className="block text-xs font-semibold text-[#102F25] mb-1.5">
                  {copy.authEmailLabel}
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-[#1F4D3A]/55 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={copy.authEmailPlaceholder}
                    className="w-full min-h-[46px] pl-10 pr-4 py-2.5 rounded-xl bg-[#FCF9F1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[48px] px-5 py-3 rounded-xl bg-[#1F4D3A] text-[#F6F0E1] text-sm font-bold hover:bg-[#102F25] border border-[#D4AF37]/40 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {busy && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
                <span>{copy.authForgotSubmit}</span>
              </button>
            </form>
          )}

          {/* Google Sign-In */}
          {tab !== 'forgot' && (
            <>
              <div className="flex items-center gap-3 text-xs text-[#1F4D3A]/60">
                <span className="flex-1 h-px bg-[#1F4D3A]/15" />
                <span>{copy.authOrDivider}</span>
                <span className="flex-1 h-px bg-[#1F4D3A]/15" />
              </div>

              <button
                type="button"
                disabled={googleBusy}
                onClick={() => void handleGoogleSignIn()}
                className="w-full min-h-[48px] px-5 py-2.5 rounded-xl bg-[#FCF9F1] text-[#102F25] border border-[#1F4D3A]/25 hover:border-[#D4AF37] text-sm font-bold transition-colors inline-flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60 shadow-sm"
              >
                {googleBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#1F4D3A]" aria-hidden="true" />
                ) : (
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"
                    />
                  </svg>
                )}
                <span>{copy.authGoogleBtn}</span>
              </button>
            </>
          )}

          <p className="text-center text-[11px] text-[#1F4D3A]/65 pt-2">
            {copy.authFooterNote}
          </p>
        </div>
      </main>
    </div>
  );
}
