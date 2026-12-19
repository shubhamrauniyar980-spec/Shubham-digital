import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  CheckCircle2,
  ClipboardList,
  Download,
  Globe,
  LogIn,
  LogOut,
  Menu,
  MoreVertical,
  Star,
  UserPlus,
  X,
} from 'lucide-react';
import { ADMIN_EMAIL } from '../config/studioConfig';
import { LOGO_PATH } from '../data/studioData';
import { UI_COPY, type AppLanguage } from '../i18n/translations';
import { auth, db, googleProvider } from '../lib/firebase';

interface NavbarProps {
  language: AppLanguage;
  onChangeLanguage: (lang: AppLanguage) => void;
  user: User | null;
  authReady: boolean;
  isAppInstalled: boolean;
  onInstallAppClick: () => void;
}

interface AccountAndInstallPanelProps {
  copy: (typeof UI_COPY)[AppLanguage];
  user: User | null;
  authReady: boolean;
  isAppInstalled: boolean;
  accountMode: 'signin' | 'signup';
  setAccountMode: (mode: 'signin' | 'signup') => void;
  fullName: string;
  setFullName: (value: string) => void;
  email: string;
  setEmail: (value: string) => void;
  password: string;
  setPassword: (value: string) => void;
  authBusy: boolean;
  authError: string | null;
  setAuthError: (msg: string | null) => void;
  authNotice: string | null;
  onGoogleAuth: () => void;
  onEmailAuthSubmit: (e: FormEvent) => void;
  onSignOut: () => void;
  onResendVerification: () => void;
  onInstallClick: () => void;
  onNavigateLink: () => void;
}

function AccountAndInstallPanel({
  copy,
  user,
  authReady,
  isAppInstalled,
  accountMode,
  setAccountMode,
  fullName,
  setFullName,
  email,
  setEmail,
  password,
  setPassword,
  authBusy,
  authError,
  setAuthError,
  authNotice,
  onGoogleAuth,
  onEmailAuthSubmit,
  onSignOut,
  onResendVerification,
  onInstallClick,
  onNavigateLink,
}: AccountAndInstallPanelProps) {
  return (
    <div className="space-y-4">
      {/* Section 1: Account (Any Google Account + Email Sign-In + Create New Account) */}
      <div className="space-y-3">
        <p className="font-display text-sm font-bold text-[#122E22]">
          {copy.menuAccountTitle}
        </p>

        {!authReady ? (
          <p className="text-xs text-[#15201B]/60">Checking account...</p>
        ) : user ? (
          <div className="rounded-xl bg-[#F6F0E1] border border-[#C9A44C]/40 p-3.5 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#1F4D3A] text-[#E6CA7E] font-display font-bold text-sm flex items-center justify-center shrink-0">
                {(user.displayName || user.email || 'U')[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] text-[#8C681B] font-semibold">
                  {copy.menuSignedInAs}
                </p>
                <p className="font-display text-sm font-bold text-[#122E22] truncate">
                  {user.displayName || 'Customer'}
                </p>
                <p className="text-xs text-[#15201B]/70 truncate">{user.email}</p>
              </div>
            </div>

            {!user.emailVerified && (
              <button
                type="button"
                onClick={onResendVerification}
                className="w-full min-h-[36px] px-3 py-1.5 rounded-lg bg-[#C9A44C]/20 border border-[#C9A44C]/50 text-xs font-semibold text-[#122E22] hover:bg-[#C9A44C]/30 transition-colors cursor-pointer"
              >
                Resend Email Verification
              </button>
            )}

            <button
              type="button"
              onClick={onSignOut}
              className="w-full min-h-[40px] px-3.5 py-2 rounded-xl border border-[#1F4D3A]/20 bg-[#FCF9F1] text-xs font-semibold text-[#122E22] hover:border-[#1F4D3A] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{copy.menuSignOut}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <button
              type="button"
              onClick={onGoogleAuth}
              disabled={authBusy}
              className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#1F4D3A] text-[#F6F0E1] text-xs sm:text-sm font-semibold hover:bg-[#122E22] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <LogIn className="w-4 h-4 text-[#E6CA7E]" aria-hidden="true" />
              <span>{copy.menuGoogleBtn}</span>
            </button>

            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-[#ECE3CE]">
              <button
                type="button"
                onClick={() => {
                  setAccountMode('signin');
                  setAuthError(null);
                }}
                className={`min-h-[34px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  accountMode === 'signin'
                    ? 'bg-[#FCF9F1] text-[#122E22] shadow-sm'
                    : 'text-[#15201B]/65 hover:text-[#122E22]'
                }`}
              >
                {copy.menuSignInTab}
              </button>
              <button
                type="button"
                onClick={() => {
                  setAccountMode('signup');
                  setAuthError(null);
                }}
                className={`min-h-[34px] rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  accountMode === 'signup'
                    ? 'bg-[#FCF9F1] text-[#122E22] shadow-sm'
                    : 'text-[#15201B]/65 hover:text-[#122E22]'
                }`}
              >
                {copy.menuCreateTab}
              </button>
            </div>

            <form onSubmit={onEmailAuthSubmit} className="space-y-2.5">
              {accountMode === 'signup' && (
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder={copy.menuNameLabel}
                  aria-label={copy.menuNameLabel}
                  className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/15 text-xs sm:text-sm text-[#15201B] placeholder:text-[#15201B]/45 focus:outline-none focus:border-[#1F4D3A]"
                />
              )}
              <input
                type="email"
                required
                maxLength={150}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={copy.menuEmailLabel}
                aria-label={copy.menuEmailLabel}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/15 text-xs sm:text-sm text-[#15201B] placeholder:text-[#15201B]/45 focus:outline-none focus:border-[#1F4D3A]"
              />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={copy.menuPasswordLabel}
                aria-label={copy.menuPasswordLabel}
                className="w-full min-h-[40px] px-3 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/15 text-xs sm:text-sm text-[#15201B] placeholder:text-[#15201B]/45 focus:outline-none focus:border-[#1F4D3A]"
              />

              {authError && (
                <p role="alert" className="text-xs text-[#BE123C] leading-snug">
                  {authError}
                </p>
              )}
              {authNotice && (
                <p role="status" className="text-xs text-[#1F4D3A] leading-snug">
                  {authNotice}
                </p>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full min-h-[40px] px-4 py-2 rounded-xl bg-[#C9A44C] text-[#122E22] text-xs sm:text-sm font-bold hover:bg-[#E6CA7E] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {accountMode === 'signup' ? (
                  <UserPlus className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <LogIn className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {authBusy
                    ? 'Please wait...'
                    : accountMode === 'signup'
                    ? copy.menuCreateSubmit
                    : copy.menuSignInSubmit}
                </span>
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Section 2: Customer Quick Shortcuts (Track Order, Reviews, Web Designs) */}
      <div className="pt-4 border-t border-[#1F4D3A]/12 space-y-2">
        <p className="font-display text-xs font-bold uppercase tracking-wider text-[#8C681B]">
          {copy.menuQuickTitle}
        </p>
        <div className="grid grid-cols-1 gap-1.5">
          <a
            href="#track-order"
            onClick={onNavigateLink}
            className="min-h-[38px] px-3 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/10 hover:border-[#C9A44C] text-xs font-semibold text-[#122E22] flex items-center gap-2 transition-colors"
          >
            <ClipboardList className="w-4 h-4 text-[#8C681B]" aria-hidden="true" />
            <span>{copy.navTrackOrder} (SDS-...)</span>
          </a>
          <a
            href="#reviews"
            onClick={onNavigateLink}
            className="min-h-[38px] px-3 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/10 hover:border-[#C9A44C] text-xs font-semibold text-[#122E22] flex items-center gap-2 transition-colors"
          >
            <Star className="w-4 h-4 text-[#8C681B]" aria-hidden="true" />
            <span>{copy.navReviews} &amp; Star Ratings</span>
          </a>
          <a
            href="#website-designs"
            onClick={onNavigateLink}
            className="min-h-[38px] px-3 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/10 hover:border-[#C9A44C] text-xs font-semibold text-[#122E22] flex items-center gap-2 transition-colors"
          >
            <Globe className="w-4 h-4 text-[#8C681B]" aria-hidden="true" />
            <span>Business &amp; Hotel {copy.navWebDesigns}</span>
          </a>
        </div>
      </div>

      {/* Section 3: Install the App */}
      <div className="pt-4 border-t border-[#1F4D3A]/12 space-y-2.5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#122E22] p-1 shrink-0 border border-[#C9A44C]/45">
            <img
              src="/pwa-192x192.png"
              alt="SD Studio App"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <p className="font-display text-sm font-bold text-[#122E22]">
              {copy.menuInstallTitle}
            </p>
            <p className="text-xs text-[#15201B]/65">{copy.menuInstallDesc}</p>
          </div>
        </div>

        {isAppInstalled ? (
          <div className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#F6F0E1] border border-[#C9A44C]/45 text-xs font-semibold text-[#1F4D3A] inline-flex items-center justify-center gap-2 w-full">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>{copy.menuInstalledState}</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={onInstallClick}
            className="w-full min-h-[42px] px-4 py-2 rounded-xl bg-[#122E22] text-[#F6F0E1] border border-[#C9A44C]/55 text-xs sm:text-sm font-semibold hover:bg-[#1F4D3A] hover:border-[#E6CA7E] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4 text-[#E6CA7E]" aria-hidden="true" />
            <span>{copy.menuInstallAction}</span>
          </button>
        )}
      </div>
    </div>
  );
}

export function Navbar({
  language,
  onChangeLanguage,
  user,
  authReady,
  isAppInstalled,
  onInstallAppClick,
}: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dotsMenuOpen, setDotsMenuOpen] = useState(false);
  const [accountMode, setAccountMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const copy = UI_COPY[language];

  const desktopNavLinks = [
    { label: 'Posters', href: '#poster-showcase' },
    { label: copy.navServices, href: '#services' },
    { label: copy.navWebDesigns, href: '#website-designs' },
    { label: copy.navPortfolio, href: '#portfolio' },
    { label: copy.navPricing, href: '#pricing' },
  ];

  const mobileNavLinks = [
    { label: 'Posters', href: '#poster-showcase' },
    { label: copy.navServices, href: '#services' },
    { label: copy.navWebDesigns, href: '#website-designs' },
    { label: copy.navPortfolio, href: '#portfolio' },
    { label: copy.navPricing, href: '#pricing' },
    { label: copy.navTrackOrder, href: '#track-order' },
    { label: copy.navReviews, href: '#reviews' },
    { label: copy.navAbout, href: '#about' },
    { label: copy.navFaq, href: '#faq' },
  ];

  // Close 3-dot dropdown on outside click or Escape
  useEffect(() => {
    if (!dotsMenuOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        menuContainerRef.current &&
        !menuContainerRef.current.contains(event.target as Node)
      ) {
        setDotsMenuOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDotsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [dotsMenuOpen]);

  const handleGoogleAuth = async () => {
    setAuthError(null);
    setAuthNotice(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthNotice('Signed in with Google.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to sign in with Google.';
      if (msg.includes('popup-blocked')) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectErr) {
          const rMsg =
            redirectErr instanceof Error ? redirectErr.message : 'Unable to sign in with Google.';
          setAuthError(rMsg);
        }
      } else if (msg.includes('unauthorized-domain')) {
        const host = typeof window !== 'undefined' ? window.location.hostname : 'this domain';
        setAuthError(
          `Add "${host}" under Firebase Console > Authentication > Settings > Authorized domains to enable Google Sign-In here.`
        );
      } else if (!msg.includes('popup-closed-by-user')) {
        setAuthError(msg);
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleEmailAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthNotice(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setAuthError('Please enter your email and password.');
      return;
    }

    if (cleanEmail.toLowerCase() === ADMIN_EMAIL.toLowerCase()) {
      setAuthError('Please use a customer email address here.');
      return;
    }

    setAuthBusy(true);
    try {
      if (accountMode === 'signup') {
        const cleanName = fullName.trim().slice(0, 100);
        if (!cleanName) {
          setAuthError('Please enter your full name.');
          setAuthBusy(false);
          return;
        }
        if (password.length < 6) {
          setAuthError('Password must be at least 6 characters.');
          setAuthBusy(false);
          return;
        }

        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateProfile(cred.user, { displayName: cleanName });

        try {
          await sendEmailVerification(cred.user);
        } catch {
          // Verification email optional if not configured
        }

        try {
          if (cred.user.emailVerified) {
            await setDoc(doc(db, 'users', cred.user.uid), {
              uid: cred.user.uid,
              displayName: cleanName,
              email: cleanEmail.slice(0, 150),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch {
          // Profile sync occurs automatically once verified
        }

        setFullName('');
        setEmail('');
        setPassword('');
        setAuthNotice('New account created! Verification email sent.');
      } else {
        await signInWithEmailAndPassword(auth, cleanEmail, password);
        setEmail('');
        setPassword('');
        setAuthNotice('Signed in successfully.');
      }
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      if (raw.includes('email-already-in-use')) {
        setAuthError('An account with this email already exists. Try Sign In.');
      } else if (raw.includes('invalid-credential') || raw.includes('wrong-password')) {
        setAuthError('Incorrect email or password.');
      } else if (raw.includes('operation-not-allowed')) {
        setAuthError('Enable Email/Password in Firebase Console > Authentication > Sign-in method.');
      } else if (raw.includes('weak-password')) {
        setAuthError('Please choose a stronger password (6+ characters).');
      } else {
        setAuthError(raw || 'Authentication failed. Please try again.');
      }
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    setAuthNotice(null);
    await signOut(auth);
  };

  const handleResendVerification = async () => {
    if (!user) return;
    setAuthError(null);
    try {
      await sendEmailVerification(user);
      setAuthNotice('Verification email sent. Check your inbox.');
    } catch {
      setAuthError('Could not send verification email right now.');
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F6F0E1]/94 backdrop-blur-md border-b border-[#C9A44C]/30">
      <div className="max-w-[1440px] mx-auto px-3.5 sm:px-8 lg:px-12 h-16 sm:h-[72px] flex items-center justify-between gap-2 sm:gap-6">
        <a
          href="#hero"
          className="flex items-center gap-2.5 min-w-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1F4D3A] rounded-md"
        >
          <img
            src={LOGO_PATH}
            alt="Shubham Digital Studio"
            className="h-8 w-8 sm:h-10 sm:w-10 object-contain shrink-0"
            referrerPolicy="no-referrer"
          />
          <span className="font-display text-[14px] min-[390px]:text-[16px] sm:text-lg font-bold tracking-tight text-[#122E22] truncate">
            Shubham Digital Studio
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-medium text-[#15201B]/80 shrink-0"
        >
          {desktopNavLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="relative py-1 hover:text-[#1F4D3A] transition-colors whitespace-nowrap shrink-0 after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-0 after:bg-[#C9A44C] hover:after:w-full after:transition-all after:duration-200"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            role="group"
            aria-label="Language switch"
            className="inline-flex items-center rounded-lg border border-[#1F4D3A]/15 bg-[#FCF9F1] p-0.5 shrink-0"
          >
            <button
              type="button"
              onClick={() => onChangeLanguage('en')}
              aria-pressed={language === 'en'}
              className={`min-h-[32px] sm:min-h-[34px] px-1.5 sm:px-2.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                language === 'en'
                  ? 'bg-[#1F4D3A] text-[#E6CA7E]'
                  : 'text-[#15201B]/70 hover:text-[#15201B]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => onChangeLanguage('ne')}
              aria-pressed={language === 'ne'}
              className={`min-h-[32px] sm:min-h-[34px] px-1.5 sm:px-2.5 rounded-md text-[11px] sm:text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                language === 'ne'
                  ? 'bg-[#1F4D3A] text-[#E6CA7E]'
                  : 'text-[#15201B]/70 hover:text-[#15201B]'
              }`}
            >
              नेपाली
            </button>
          </div>

          <a
            href="#order"
            className="hidden sm:inline-flex items-center justify-center min-h-[42px] px-5 py-2 rounded-lg bg-[#1F4D3A] text-[#F6F0E1] text-sm font-semibold hover:bg-[#122E22] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4D3A]"
          >
            {copy.navOrderNow}
          </a>

          {/* Three-dot Menu (Account + Create New Account + Install the App) */}
          <div ref={menuContainerRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setDotsMenuOpen((prev) => !prev);
                setMobileOpen(false);
              }}
              aria-expanded={dotsMenuOpen}
              aria-haspopup="dialog"
              aria-label={copy.menuMoreLabel}
              className="inline-flex items-center justify-center min-h-[38px] min-w-[38px] sm:min-h-[42px] sm:min-w-[42px] rounded-xl border border-[#1F4D3A]/15 bg-[#FCF9F1] text-[#122E22] hover:border-[#C9A44C] transition-colors cursor-pointer"
            >
              <MoreVertical className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
            </button>

            {dotsMenuOpen && (
              <div
                role="dialog"
                aria-label={copy.menuMoreLabel}
                className="absolute right-0 mt-2.5 w-[330px] max-w-[calc(100vw-1.5rem)] max-h-[82vh] overflow-y-auto rounded-2xl bg-[#FCF9F1] border border-[#C9A44C]/40 shadow-[0_24px_60px_-18px_rgba(18,46,34,0.28)] p-5 z-50"
              >
                <div className="flex items-center justify-end -mb-5">
                  <button
                    type="button"
                    onClick={() => setDotsMenuOpen(false)}
                    aria-label="Close menu"
                    className="w-7 h-7 rounded-lg flex items-center justify-center text-[#15201B]/60 hover:text-[#122E22] hover:bg-[#1F4D3A]/8 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <AccountAndInstallPanel
                  copy={copy}
                  user={user}
                  authReady={authReady}
                  isAppInstalled={isAppInstalled}
                  accountMode={accountMode}
                  setAccountMode={setAccountMode}
                  fullName={fullName}
                  setFullName={setFullName}
                  email={email}
                  setEmail={setEmail}
                  password={password}
                  setPassword={setPassword}
                  authBusy={authBusy}
                  authError={authError}
                  setAuthError={setAuthError}
                  authNotice={authNotice}
                  onGoogleAuth={handleGoogleAuth}
                  onEmailAuthSubmit={handleEmailAuthSubmit}
                  onSignOut={handleSignOut}
                  onResendVerification={handleResendVerification}
                  onInstallClick={() => {
                    setDotsMenuOpen(false);
                    onInstallAppClick();
                  }}
                  onNavigateLink={() => setDotsMenuOpen(false)}
                />
              </div>
            )}
          </div>

          {/* Three-line Hamburger Menu (Mobile Nav + Account + Create New Account + Install the App) */}
          <button
            type="button"
            onClick={() => {
              setMobileOpen((prev) => !prev);
              setDotsMenuOpen(false);
            }}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center min-h-[38px] min-w-[38px] sm:min-h-[42px] sm:min-w-[42px] rounded-xl border border-[#1F4D3A]/15 bg-[#FCF9F1] text-[#122E22] hover:border-[#C9A44C] transition-colors cursor-pointer"
          >
            {mobileOpen ? (
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            ) : (
              <Menu className="w-4 h-4 sm:w-5 sm:h-5" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#C9A44C]/30 bg-[#F6F0E1] px-5 py-5 max-h-[82vh] overflow-y-auto flex flex-col gap-1"
        >
          {mobileNavLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="min-h-[44px] flex items-center px-3 rounded-xl text-base font-medium text-[#122E22] hover:bg-[#1F4D3A]/8 transition-colors"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#order"
            onClick={() => setMobileOpen(false)}
            className="mt-2 min-h-[44px] flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#1F4D3A] text-[#E6CA7E] text-sm font-semibold hover:bg-[#122E22] hover:text-[#F6F0E1] transition-colors"
          >
            {copy.navOrderNow}
          </a>

          {/* Account, Google Login, Create New Account & Install the App inside the 3-line Menu */}
          <div className="mt-5 pt-5 border-t border-[#C9A44C]/35 bg-[#FCF9F1] rounded-2xl border border-[#1F4D3A]/12 p-4">
            <AccountAndInstallPanel
              copy={copy}
              user={user}
              authReady={authReady}
              isAppInstalled={isAppInstalled}
              accountMode={accountMode}
              setAccountMode={setAccountMode}
              fullName={fullName}
              setFullName={setFullName}
              email={email}
              setEmail={setEmail}
              password={password}
              setPassword={setPassword}
              authBusy={authBusy}
              authError={authError}
              setAuthError={setAuthError}
              authNotice={authNotice}
              onGoogleAuth={handleGoogleAuth}
              onEmailAuthSubmit={handleEmailAuthSubmit}
              onSignOut={handleSignOut}
              onResendVerification={handleResendVerification}
              onInstallClick={() => {
                setMobileOpen(false);
                onInstallAppClick();
              }}
              onNavigateLink={() => setMobileOpen(false)}
            />
          </div>
        </nav>
      )}
    </header>
  );
}
