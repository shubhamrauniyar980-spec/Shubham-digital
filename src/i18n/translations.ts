export type AppLanguage = 'en' | 'ne' | 'ro';

export const LANGUAGE_LABELS: Record<AppLanguage, string> = {
  en: 'English',
  ne: 'नेपाली',
  ro: 'Roman Nepali',
};

export const LANGUAGE_SHORT_LABELS: Record<AppLanguage, string> = {
  en: 'EN',
  ne: 'नेपाली',
  ro: 'RO',
};

export const LANGUAGE_STORAGE_KEY = 'sds_language';

export interface PlatformTranslations {
  // Existing shared UI_COPY keys (kept compatible with InstallAppPrompt & Footer)
  navServices: string;
  navWebDesigns: string;
  navPortfolio: string;
  navPricing: string;
  navReviews: string;
  navAbout: string;
  navTrackOrder: string;
  navFaq: string;
  navOrderNow: string;
  menuTitle: string;
  menuMoreLabel: string;
  menuAccountTitle: string;
  menuSignedInAs: string;
  menuSignOut: string;
  menuGoogleBtn: string;
  menuSignInTab: string;
  menuCreateTab: string;
  menuNameLabel: string;
  menuEmailLabel: string;
  menuPasswordLabel: string;
  menuCreateSubmit: string;
  menuSignInSubmit: string;
  menuQuickTitle: string;
  menuInstallTitle: string;
  menuInstallDesc: string;
  menuInstalledState: string;
  menuInstallAction: string;
  menuAccountSection: string;
  menuAppSection: string;
  signInBtn: string;
  createAccountBtn: string;
  signInWithGoogleBtn: string;
  signOutBtn: string;
  signedInAs: string;
  installAppBtn: string;
  appInstalledLabel: string;
  pwaTitle: string;
  pwaSubtitle: string;
  pwaInstall: string;
  pwaSkip: string;
  pwaIosStep: string;
  pwaBrowserStep: string;
  pwaOpenDirectTab: string;
  pwaGotIt: string;
  pwaInstalledToast: string;
  pwaCloseLabel: string;

  // Brand & Global
  brandName: string;
  brandTagline: string;
  studioLocation: string;
  loadingLabel: string;
  backLabel: string;
  saveLabel: string;
  savingLabel: string;
  cancelLabel: string;
  closeLabel: string;
  searchPlaceholder: string;
  allLabel: string;
  languageLabel: string;
  chooseLanguageLabel: string;

  // Auth Portal
  authHeadline: string;
  authSubheadline: string;
  authSignInTab: string;
  authRegisterTab: string;
  authForgotTab: string;
  authEmailLabel: string;
  authEmailPlaceholder: string;
  authPasswordLabel: string;
  authPasswordPlaceholder: string;
  authConfirmPasswordLabel: string;
  authFullNameLabel: string;
  authFullNamePlaceholder: string;
  authWhatsappLabel: string;
  authWhatsappPlaceholder: string;
  authSignInSubmit: string;
  authRegisterSubmit: string;
  authForgotSubmit: string;
  authForgotLink: string;
  authBackToLogin: string;
  authOrDivider: string;
  authGoogleBtn: string;
  authResetSent: string;
  authPasswordMismatch: string;
  authPasswordTooShort: string;
  authRegisterSuccess: string;
  authFooterNote: string;
  authFeature1: string;
  authFeature2: string;
  authFeature3: string;
  authShowcaseCaption: string;

  // Customer Dashboard Navigation
  dashNavOverview: string;
  dashNavServices: string;
  dashNavPortfolio: string;
  dashNavOrders: string;
  dashNavNotifications: string;
  dashNavProfile: string;
  dashNavReviews: string;
  dashNavSupport: string;
  dashWelcomePrefix: string;
  dashWelcomeSub: string;
  dashAnnouncementLabel: string;

  // Dashboard Stats
  statTotalOrders: string;
  statPendingOrders: string;
  statActiveOrders: string;
  statCompletedOrders: string;
  statCancelledOrders: string;
  statUnreadAlerts: string;

  // Dashboard Sections
  quickCategoriesTitle: string;
  quickCategoriesSub: string;
  recentOrdersTitle: string;
  recentOrdersEmpty: string;
  viewAllOrders: string;
  exploreServicesBtn: string;
  orderNowBtn: string;
  viewDetailsBtn: string;
  askOnWhatsappBtn: string;

  // Services Catalog
  servicesTitle: string;
  servicesSubtitle: string;
  servicesSearchPlaceholder: string;
  servicesEmpty: string;
  serviceCategoryAll: string;
  serviceFeaturesTitle: string;
  serviceSuitableForTitle: string;
  servicePricingLabel: string;
  servicePriceOnRequest: string;
  serviceDisabledNotice: string;
  serviceDetailBack: string;
  serviceDeliveryNote: string;

  // Order Form
  orderPageTitle: string;
  orderPageSubtitle: string;
  orderCustomerName: string;
  orderCustomerEmail: string;
  orderCustomerWhatsapp: string;
  orderSelectedService: string;
  orderProjectTitle: string;
  orderProjectTitlePlaceholder: string;
  orderDescription: string;
  orderDescriptionPlaceholder: string;
  orderRefImage: string;
  orderRefVideo: string;
  orderRefUploadHint: string;
  orderRefUploading: string;
  orderRefUploadNote: string;
  orderRefLink: string;
  orderRefLinkPlaceholder: string;
  orderRequirements: string;
  orderRequirementsPlaceholder: string;
  orderBudget: string;
  orderBudgetPlaceholder: string;
  orderAdditionalNotes: string;
  orderAdditionalNotesPlaceholder: string;
  orderSubmitBtn: string;
  orderSubmittingBtn: string;
  orderConfirmedTitle: string;
  orderConfirmedSub: string;
  orderIdLabel: string;
  orderSendWhatsappBtn: string;
  orderManualWhatsappHint: string;
  orderBackToOrdersBtn: string;
  orderPlaceAnotherBtn: string;
  orderValidationRequired: string;
  orderEmailHonestNotice: string;

  // Orders & Statuses
  ordersPageTitle: string;
  ordersPageSubtitle: string;
  ordersFilterAll: string;
  ordersFilterPending: string;
  ordersFilterCompleted: string;
  ordersFilterCancelled: string;
  ordersEmptyTitle: string;
  ordersEmptySub: string;
  orderAttachmentsLabel: string;
  orderOpenFileLabel: string;
  orderSubmittedOn: string;
  statusLabels: {
    'New Order': string;
    'Under Review': string;
    Confirmed: string;
    'In Progress': string;
    Completed: string;
    Cancelled: string;
  };

  // Notifications
  notifTitle: string;
  notifSubtitle: string;
  notifMarkAllRead: string;
  notifEmpty: string;
  notifUnreadBadge: string;
  notifHonestNotice: string;

  // Profile & Security
  profileTitle: string;
  profileSubtitle: string;
  profileBusinessName: string;
  profileBusinessPlaceholder: string;
  profileSaveSuccess: string;
  profileEmailVerification: string;
  profileVerifiedLabel: string;
  profileNotVerifiedLabel: string;
  profileSendVerifyBtn: string;
  profileVerifySent: string;
  profilePasswordTitle: string;
  profileCurrentPassword: string;
  profileNewPassword: string;
  profileConfirmNewPassword: string;
  profileUpdatePasswordBtn: string;
  profilePasswordUpdated: string;
  profileGoogleAccountNote: string;
  profileLanguageTitle: string;
  profileLanguageSub: string;

  // Support & Contact
  supportTitle: string;
  supportSubtitle: string;
  supportWhatsappCardTitle: string;
  supportWhatsappCardDesc: string;
  supportEmailCardTitle: string;
  supportLocationCardTitle: string;
  supportChatBtn: string;
  whatsappFloatLabel: string;
  whatsappFloatTooltip: string;
  whatsappDefaultGreeting: string;
}

export const UI_COPY: Record<AppLanguage, PlatformTranslations> = {
  en: {
    navServices: 'Services',
    navWebDesigns: 'Web Designs',
    navPortfolio: 'Portfolio',
    navPricing: 'Pricing',
    navReviews: 'Reviews',
    navAbout: 'About',
    navTrackOrder: 'My Orders',
    navFaq: 'FAQ',
    navOrderNow: 'Order Now',
    menuTitle: 'Menu',
    menuMoreLabel: 'More options',
    menuAccountTitle: 'Account',
    menuSignedInAs: 'Signed in as',
    menuSignOut: 'Sign Out',
    menuGoogleBtn: 'Continue with Google',
    menuSignInTab: 'Sign In',
    menuCreateTab: 'Create Account',
    menuNameLabel: 'Full Name',
    menuEmailLabel: 'Email',
    menuPasswordLabel: 'Password',
    menuCreateSubmit: 'Create Account',
    menuSignInSubmit: 'Sign In',
    menuQuickTitle: 'Quick Links',
    menuInstallTitle: 'Install the App',
    menuInstallDesc: 'Add to your home screen for fast access.',
    menuInstalledState: 'App Installed',
    menuInstallAction: 'Install App',
    menuAccountSection: 'Account',
    menuAppSection: 'Mobile App',
    signInBtn: 'Sign In',
    createAccountBtn: 'Create Account',
    signInWithGoogleBtn: 'Continue with Google',
    signOutBtn: 'Sign Out',
    signedInAs: 'Signed in as',
    installAppBtn: 'Install the App',
    appInstalledLabel: 'App Installed',
    pwaTitle: 'Install Shubham Digital Studio',
    pwaSubtitle:
      'Add this studio platform to your home screen for fast ordering, live updates, and direct WhatsApp access.',
    pwaInstall: 'Install',
    pwaSkip: 'Not now',
    pwaIosStep: 'Tap Share, then select "Add to Home Screen".',
    pwaBrowserStep: 'Open your browser menu (⋮) and choose "Add to Home screen" or "Install app".',
    pwaOpenDirectTab: 'Open in Browser Tab',
    pwaGotIt: 'Got it',
    pwaInstalledToast: 'App installed on your home screen',
    pwaCloseLabel: 'Close install prompt',

    brandName: 'SHUBHAM DIGITAL STUDIO',
    brandTagline: 'Premium AI Video, Design & Web Agency',
    studioLocation: 'Sarlahi, Nepal',
    loadingLabel: 'Loading studio platform...',
    backLabel: 'Back',
    saveLabel: 'Save Changes',
    savingLabel: 'Saving...',
    cancelLabel: 'Cancel',
    closeLabel: 'Close',
    searchPlaceholder: 'Search...',
    allLabel: 'All',
    languageLabel: 'Language',
    chooseLanguageLabel: 'Preferred Language',

    authHeadline: 'Creative excellence, built for ambitious brands.',
    authSubheadline:
      'Sign in or create your client account to explore all seven studio service categories, place custom orders, upload references, and track progress in real time.',
    authSignInTab: 'Sign In',
    authRegisterTab: 'Create Account',
    authForgotTab: 'Reset Password',
    authEmailLabel: 'Email Address',
    authEmailPlaceholder: 'you@example.com',
    authPasswordLabel: 'Password',
    authPasswordPlaceholder: 'Enter your password',
    authConfirmPasswordLabel: 'Confirm Password',
    authFullNameLabel: 'Full Name',
    authFullNamePlaceholder: 'Enter your full name',
    authWhatsappLabel: 'WhatsApp / Phone Number',
    authWhatsappPlaceholder: '+977 98XXXXXXXX',
    authSignInSubmit: 'Sign In to Dashboard',
    authRegisterSubmit: 'Create Client Account',
    authForgotSubmit: 'Send Reset Link',
    authForgotLink: 'Forgot password?',
    authBackToLogin: 'Back to Sign In',
    authOrDivider: 'or continue with',
    authGoogleBtn: 'Continue with Google',
    authResetSent:
      'Password reset link sent. Please check your inbox (and spam folder) to set a new password.',
    authPasswordMismatch: 'Password and confirmation do not match.',
    authPasswordTooShort: 'Password must be at least 6 characters.',
    authRegisterSuccess: 'Account created! Redirecting to your studio dashboard...',
    authFooterNote: 'Private client portal · Protected by Firebase Authentication',
    authFeature1: '7 Specialized Agency Categories',
    authFeature2: 'Live Order Tracking & Alerts',
    authFeature3: 'Direct WhatsApp Studio Support',
    authShowcaseCaption: 'Selected commercial campaign posters — 4:5 original proportions',

    dashNavOverview: 'Overview',
    dashNavServices: 'Services',
    dashNavPortfolio: 'Portfolio & Showcase',
    dashNavOrders: 'My Orders',
    dashNavNotifications: 'Notifications',
    dashNavProfile: 'Profile & Language',
    dashNavReviews: 'Reviews',
    dashNavSupport: 'Support & Contact',
    dashWelcomePrefix: 'Welcome back',
    dashWelcomeSub:
      'Explore our creative services, manage active orders, and connect with Shubham Digital Studio directly.',
    dashAnnouncementLabel: 'Studio Update',

    statTotalOrders: 'Total Orders',
    statPendingOrders: 'Pending',
    statActiveOrders: 'In Progress',
    statCompletedOrders: 'Completed',
    statCancelledOrders: 'Cancelled',
    statUnreadAlerts: 'Unread Alerts',

    quickCategoriesTitle: 'Service Categories',
    quickCategoriesSub: 'Choose a creative discipline to browse deliverables and place your order.',
    recentOrdersTitle: 'Recent Orders',
    recentOrdersEmpty: 'You have not placed any orders yet. Explore our services to start your first project.',
    viewAllOrders: 'View All Orders',
    exploreServicesBtn: 'Explore Services',
    orderNowBtn: 'Order Now',
    viewDetailsBtn: 'View Details',
    askOnWhatsappBtn: 'Ask on WhatsApp',

    servicesTitle: 'Studio Service Catalogue',
    servicesSubtitle:
      'Browse all seven agency categories—from AI video ads and luxury posters to full websites and brand identity.',
    servicesSearchPlaceholder: 'Search services, deliverables, or categories...',
    servicesEmpty: 'No services match your current search or category filter.',
    serviceCategoryAll: 'All Categories',
    serviceFeaturesTitle: 'Features & Deliverables',
    serviceSuitableForTitle: 'Ideal For',
    servicePricingLabel: 'Pricing',
    servicePriceOnRequest: 'Price on request',
    serviceDisabledNotice: 'This service is temporarily unavailable.',
    serviceDetailBack: 'Back to Services',
    serviceDeliveryNote:
      'Final quotation and timeline are confirmed directly with you on WhatsApp after reviewing your brief.',

    orderPageTitle: 'Place a Project Order',
    orderPageSubtitle:
      'Fill in your project details below. Your order is saved directly to the studio dashboard and prepares a formatted WhatsApp message.',
    orderCustomerName: 'Full Name',
    orderCustomerEmail: 'Email Address',
    orderCustomerWhatsapp: 'WhatsApp Number',
    orderSelectedService: 'Selected Service',
    orderProjectTitle: 'Project Title',
    orderProjectTitlePlaceholder: 'e.g., Festive Perfume Ad Reel or Hotel Website Redesign',
    orderDescription: 'Detailed Project Description',
    orderDescriptionPlaceholder:
      'Describe your goals, target audience, style mood, text/headlines to include, or dimensions...',
    orderRefImage: 'Reference Image (optional)',
    orderRefVideo: 'Reference Video (optional)',
    orderRefUploadHint: 'Images up to 10 MB · Videos up to 50 MB',
    orderRefUploading: 'Uploading reference files...',
    orderRefUploadNote:
      'If file upload is unavailable in your project, you can share a Google Drive or social link below.',
    orderRefLink: 'Reference URL (optional)',
    orderRefLinkPlaceholder: 'https://drive.google.com/... or Instagram/YouTube link',
    orderRequirements: 'Preferred Requirements',
    orderRequirementsPlaceholder: 'Aspect ratio, languages, colors, deadline, or deliverables...',
    orderBudget: 'Estimated Budget (optional)',
    orderBudgetPlaceholder: 'e.g., NPR 5,000 or Flexible / Discuss on WhatsApp',
    orderAdditionalNotes: 'Additional Instructions (optional)',
    orderAdditionalNotesPlaceholder: 'Anything else our studio should know before starting...',
    orderSubmitBtn: 'Submit Order',
    orderSubmittingBtn: 'Submitting Order...',
    orderConfirmedTitle: 'Order Submitted Successfully',
    orderConfirmedSub:
      'Your order has been saved to our studio system. Tap below to open WhatsApp with your complete order summary ready to send manually.',
    orderIdLabel: 'Order ID',
    orderSendWhatsappBtn: 'Send Order on WhatsApp',
    orderManualWhatsappHint:
      'Note: Clicking opens WhatsApp with a pre-filled message. Please press Send inside WhatsApp to deliver it to our team.',
    orderBackToOrdersBtn: 'Track My Orders',
    orderPlaceAnotherBtn: 'Place Another Order',
    orderValidationRequired: 'Please complete all required fields before submitting.',
    orderEmailHonestNotice:
      'Live status updates appear inside your dashboard Notifications tab. Automated email delivery requires configuring a server-side email provider.',

    ordersPageTitle: 'My Orders & History',
    ordersPageSubtitle: 'Track real-time status updates, review submitted details, and access uploaded files.',
    ordersFilterAll: 'All Orders',
    ordersFilterPending: 'Pending / Active',
    ordersFilterCompleted: 'Completed',
    ordersFilterCancelled: 'Cancelled',
    ordersEmptyTitle: 'No orders found',
    ordersEmptySub: 'Start a new creative project from our service catalogue anytime.',
    orderAttachmentsLabel: 'Reference Attachments',
    orderOpenFileLabel: 'Open file',
    orderSubmittedOn: 'Submitted',
    statusLabels: {
      'New Order': 'New Order',
      'Under Review': 'Under Review',
      Confirmed: 'Confirmed',
      'In Progress': 'In Progress',
      Completed: 'Completed',
      Cancelled: 'Cancelled',
    },

    notifTitle: 'Notifications',
    notifSubtitle: 'Real-time updates on your submitted orders and studio progress.',
    notifMarkAllRead: 'Mark All as Read',
    notifEmpty: 'You have no notifications yet. Order updates will appear here automatically.',
    notifUnreadBadge: 'Unread',
    notifHonestNotice:
      'Notifications are stored securely inside your dashboard. Automated email alerts are not enabled without a backend email service.',

    profileTitle: 'Profile & Language Settings',
    profileSubtitle: 'Update your contact details, password, and preferred display language.',
    profileBusinessName: 'Business / Brand Name (optional)',
    profileBusinessPlaceholder: 'e.g., Himalayan Grand Hotel or Your Brand',
    profileSaveSuccess: 'Profile updated successfully.',
    profileEmailVerification: 'Email Verification',
    profileVerifiedLabel: 'Verified',
    profileNotVerifiedLabel: 'Not yet verified',
    profileSendVerifyBtn: 'Send Verification Email',
    profileVerifySent: 'Verification email sent. Please check your inbox.',
    profilePasswordTitle: 'Change Password',
    profileCurrentPassword: 'Current Password',
    profileNewPassword: 'New Password',
    profileConfirmNewPassword: 'Confirm New Password',
    profileUpdatePasswordBtn: 'Update Password',
    profilePasswordUpdated: 'Your password has been updated.',
    profileGoogleAccountNote:
      'You signed in with Google. Password management is handled securely through your Google Account.',
    profileLanguageTitle: 'Display Language',
    profileLanguageSub:
      'Choose English, नेपाली (Nepali), or Roman Nepali. Your selection syncs to your account across devices.',

    supportTitle: 'Support & Contact',
    supportSubtitle: 'Have a question before ordering? Reach Shubham Digital Studio directly.',
    supportWhatsappCardTitle: 'Direct WhatsApp Studio Line',
    supportWhatsappCardDesc: 'Fastest way to discuss custom briefs, pricing, timelines, and revisions.',
    supportEmailCardTitle: 'Studio Email',
    supportLocationCardTitle: 'Studio Location',
    supportChatBtn: 'Chat on WhatsApp',
    whatsappFloatLabel: 'Chat with Shubham Digital Studio on WhatsApp',
    whatsappFloatTooltip: 'WhatsApp Us',
    whatsappDefaultGreeting: 'Hello Shubham Digital Studio, I would like to inquire about your creative services.',
  },

  ne: {
    navServices: 'सेवाहरू',
    navWebDesigns: 'वेब डिजाइन',
    navPortfolio: 'पोर्टफोलियो',
    navPricing: 'मूल्य सूची',
    navReviews: 'समीक्षाहरू',
    navAbout: 'हाम्रो बारेमा',
    navTrackOrder: 'मेरा अर्डरहरू',
    navFaq: 'प्रश्नोत्तर',
    navOrderNow: 'अर्डर गर्नुहोस्',
    menuTitle: 'मेनु',
    menuMoreLabel: 'थप विकल्पहरू',
    menuAccountTitle: 'खाता',
    menuSignedInAs: 'लगइन खाता',
    menuSignOut: 'साइन आउट',
    menuGoogleBtn: 'Google बाट जारी राख्नुहोस्',
    menuSignInTab: 'साइन इन',
    menuCreateTab: 'नयाँ खाता',
    menuNameLabel: 'पूरा नाम',
    menuEmailLabel: 'इमेल',
    menuPasswordLabel: 'पासवर्ड',
    menuCreateSubmit: 'खाता बनाउनुहोस्',
    menuSignInSubmit: 'साइन इन',
    menuQuickTitle: 'छिटो लिङ्कहरू',
    menuInstallTitle: 'एप इन्स्टल गर्नुहोस्',
    menuInstallDesc: 'छिटो पहुँचका लागि होम स्क्रिनमा थप्नुहोस्।',
    menuInstalledState: 'एप इन्स्टल भयो',
    menuInstallAction: 'इन्स्टल गर्नुहोस्',
    menuAccountSection: 'खाता',
    menuAppSection: 'मोबाइल एप',
    signInBtn: 'साइन इन',
    createAccountBtn: 'नयाँ खाता बनाउनुहोस्',
    signInWithGoogleBtn: 'Google बाट जारी राख्नुहोस्',
    signOutBtn: 'साइन आउट',
    signedInAs: 'लगइन खाता',
    installAppBtn: 'एप इन्स्टल गर्नुहोस्',
    appInstalledLabel: 'एप इन्स्टल भयो',
    pwaTitle: 'शुभम डिजिटल स्टुडियो एप इन्स्टल गर्नुहोस्',
    pwaSubtitle: 'छिटो अर्डर, लाइभ अपडेट र सिधा WhatsApp पहुँचका लागि होम स्क्रिनमा थप्नुहोस्।',
    pwaInstall: 'इन्स्टल गर्नुहोस्',
    pwaSkip: 'अहिले होइन',
    pwaIosStep: 'Share थिच्नुहोस् र "Add to Home Screen" छान्नुहोस्।',
    pwaBrowserStep: 'ब्राउजर मेनु (⋮) खोलेर "Add to Home screen" वा "Install app" थिच्नुहोस्।',
    pwaOpenDirectTab: 'ब्राउजर ट्याबमा खोल्नुहोस्',
    pwaGotIt: 'बुझें',
    pwaInstalledToast: 'एप तपाईंको होम स्क्रिनमा इन्स्टल भयो',
    pwaCloseLabel: 'बन्द गर्नुहोस्',

    brandName: 'शुभम डिजिटल स्टुडियो',
    brandTagline: 'प्रिमियम AI भिडियो, डिजाइन र वेब एजेन्सी',
    studioLocation: 'सर्लाही, नेपाल',
    loadingLabel: 'स्टुडियो प्लेटफर्म लोड हुँदैछ...',
    backLabel: 'पछाडि',
    saveLabel: 'परिवर्तन सुरक्षित गर्नुहोस्',
    savingLabel: 'सुरक्षित हुँदैछ...',
    cancelLabel: 'रद्द गर्नुहोस्',
    closeLabel: 'बन्द गर्नुहोस्',
    searchPlaceholder: 'खोज्नुहोस्...',
    allLabel: 'सबै',
    languageLabel: 'भाषा',
    chooseLanguageLabel: 'मनपर्ने भाषा',

    authHeadline: 'उत्कृष्ट ब्रान्डहरूका लागि प्रिमियम सिर्जनशील सेवा।',
    authSubheadline:
      'सबै ७ वटा सेवा वर्गहरू हेर्न, अर्डर गर्न, रिफरेन्स फाइल अपलोड गर्न र अर्डरको अवस्था लाइभ ट्र्याक गर्न साइन इन वा नयाँ खाता बनाउनुहोस्।',
    authSignInTab: 'साइन इन',
    authRegisterTab: 'खाता बनाउनुहोस्',
    authForgotTab: 'पासवर्ड रिसेट',
    authEmailLabel: 'इमेल ठेगाना',
    authEmailPlaceholder: 'you@example.com',
    authPasswordLabel: 'पासवर्ड',
    authPasswordPlaceholder: 'पासवर्ड लेख्नुहोस्',
    authConfirmPasswordLabel: 'पासवर्ड पुष्टि गर्नुहोस्',
    authFullNameLabel: 'पूरा नाम',
    authFullNamePlaceholder: 'तपाईंको पूरा नाम लेख्नुहोस्',
    authWhatsappLabel: 'WhatsApp / फोन नम्बर',
    authWhatsappPlaceholder: '+977 98XXXXXXXX',
    authSignInSubmit: 'ड्यासबोर्डमा साइन इन गर्नुहोस्',
    authRegisterSubmit: 'नयाँ खाता दर्ता गर्नुहोस्',
    authForgotSubmit: 'रिसेट लिङ्क पठाउनुहोस्',
    authForgotLink: 'पासवर्ड बिर्सनुभयो?',
    authBackToLogin: 'साइन इनमा फर्कनुहोस्',
    authOrDivider: 'वा यसबाट जारी राख्नुहोस्',
    authGoogleBtn: 'Google बाट जारी राख्नुहोस्',
    authResetSent:
      'पासवर्ड रिसेट लिङ्क पठाइएको छ। कृपया आफ्नो इमेल इनबक्स (र स्प्याम फोल्डर) जाँच गर्नुहोस्।',
    authPasswordMismatch: 'पासवर्ड र पुष्टि पासवर्ड मेल खाएनन्।',
    authPasswordTooShort: 'पासवर्ड कम्तिमा ६ अक्षरको हुनुपर्छ।',
    authRegisterSuccess: 'खाता बन्यो! ड्यासबोर्ड खुल्दैछ...',
    authFooterNote: 'सुरक्षित ग्राहक पोर्टल · Firebase Authentication द्वारा सुरक्षित',
    authFeature1: '७ विशेष एजेन्सी सेवा वर्गहरू',
    authFeature2: 'लाइभ अर्डर ट्र्याकिङ र सूचनाहरू',
    authFeature3: 'सिधा WhatsApp स्टुडियो सपोर्ट',
    authShowcaseCaption: 'प्रमुख व्यावसायिक पोस्टर डिजाइनहरू — मूल ४:५ अनुपात',

    dashNavOverview: 'मुख्य ड्यासबोर्ड',
    dashNavServices: 'सेवाहरू',
    dashNavPortfolio: 'पोर्टफोलियो र नमुना',
    dashNavOrders: 'मेरा अर्डरहरू',
    dashNavNotifications: 'सूचनाहरू',
    dashNavProfile: 'प्रोफाइल र भाषा',
    dashNavReviews: 'समीक्षाहरू',
    dashNavSupport: 'सपोर्ट र सम्पर्क',
    dashWelcomePrefix: 'फेरि स्वागत छ',
    dashWelcomeSub: 'हाम्रा सेवाहरू हेर्नुहोस्, अर्डर व्यवस्थापन गर्नुहोस् र सिधै सम्पर्क गर्नुहोस्।',
    dashAnnouncementLabel: 'स्टुडियो सूचना',

    statTotalOrders: 'कुल अर्डर',
    statPendingOrders: 'पेन्डिङ',
    statActiveOrders: 'प्रक्रियामा',
    statCompletedOrders: 'पूरा भएको',
    statCancelledOrders: 'रद्द भएको',
    statUnreadAlerts: 'नपढेका सूचना',

    quickCategoriesTitle: 'सेवा वर्गहरू',
    quickCategoriesSub: 'विवरण हेर्न र अर्डर गर्न कुनै पनि वर्ग छान्नुहोस्।',
    recentOrdersTitle: 'पछिल्ला अर्डरहरू',
    recentOrdersEmpty: 'तपाईंले अहिलेसम्म कुनै अर्डर गर्नुभएको छैन। सेवा हेरेर सुरु गर्नुहोस्।',
    viewAllOrders: 'सबै अर्डर हेर्नुहोस्',
    exploreServicesBtn: 'सेवाहरू हेर्नुहोस्',
    orderNowBtn: 'अर्डर गर्नुहोस्',
    viewDetailsBtn: 'विवरण हेर्नुहोस्',
    askOnWhatsappBtn: 'WhatsApp मा सोध्नुहोस्',

    servicesTitle: 'स्टुडियो सेवा सूची',
    servicesSubtitle:
      'AI भिडियो विज्ञापन, प्रिमियम पोस्टर, लोगो, फोटोग्राफी र वेबसाइट डिजाइन लगायत सबै ७ वर्गहरू हेर्नुहोस्।',
    servicesSearchPlaceholder: 'सेवा वा वर्ग खोज्नुहोस्...',
    servicesEmpty: 'तपाईंको खोजीसँग मिल्ने सेवा भेटिएन।',
    serviceCategoryAll: 'सबै वर्गहरू',
    serviceFeaturesTitle: 'विशेषता र डेलिभरेबलहरू',
    serviceSuitableForTitle: 'उपयुक्त ग्राहकहरू',
    servicePricingLabel: 'मूल्य',
    servicePriceOnRequest: 'अनुरोधमा मूल्य',
    serviceDisabledNotice: 'यो सेवा हाल अस्थायी रूपमा उपलब्ध छैन।',
    serviceDetailBack: 'सेवा सूचीमा फर्कनुहोस्',
    serviceDeliveryNote: 'अन्तिम मूल्य र समय WhatsApp मा तपाईंको विवरण हेरेपछि तय गरिनेछ।',

    orderPageTitle: 'नयाँ प्रोजेक्ट अर्डर गर्नुहोस्',
    orderPageSubtitle:
      'तल प्रोजेक्ट विवरण भर्नुहोस्। अर्डर स्टुडियो ड्यासबोर्डमा सेभ हुनेछ र WhatsApp सन्देश तयार हुनेछ।',
    orderCustomerName: 'पूरा नाम',
    orderCustomerEmail: 'इमेल ठेगाना',
    orderCustomerWhatsapp: 'WhatsApp नम्बर',
    orderSelectedService: 'छानिएको सेवा',
    orderProjectTitle: 'प्रोजेक्टको शीर्षक',
    orderProjectTitlePlaceholder: 'उदाहरण: होटल प्रोमो भिडियो वा पर्फ्युम पोस्टर',
    orderDescription: 'विस्तृत प्रोजेक्ट विवरण',
    orderDescriptionPlaceholder: 'तपाईंको लक्ष्य, शैली, राख्नुपर्ने टेक्स्ट वा साइज लेख्नुहोस्...',
    orderRefImage: 'रिफरेन्स फोटो (ऐच्छिक)',
    orderRefVideo: 'रिफरेन्स भिडियो (ऐच्छिक)',
    orderRefUploadHint: 'फोटो अधिकतम १० MB · भिडियो अधिकतम ५० MB',
    orderRefUploading: 'रिफरेन्स फाइल अपलोड हुँदैछ...',
    orderRefUploadNote: 'यदि अपलोड नभएमा तल Google Drive वा सोशल लिङ्क राख्न सक्नुहुन्छ।',
    orderRefLink: 'रिफरेन्स लिङ्क (ऐच्छिक)',
    orderRefLinkPlaceholder: 'https://drive.google.com/... वा लिङ्क',
    orderRequirements: 'प्राथमिक आवश्यकताहरू',
    orderRequirementsPlaceholder: 'साइज, भाषा, रङ, समयसीमा आदि...',
    orderBudget: 'अनुमानित बजेट (ऐच्छिक)',
    orderBudgetPlaceholder: 'उदाहरण: रु. ५,००० वा छलफल अनुसार',
    orderAdditionalNotes: 'थप निर्देशनहरू (ऐच्छिक)',
    orderAdditionalNotesPlaceholder: 'स्टुडियोले जान्नुपर्ने अन्य कुनै कुरा...',
    orderSubmitBtn: 'अर्डर पेश गर्नुहोस्',
    orderSubmittingBtn: 'पेश हुँदैछ...',
    orderConfirmedTitle: 'अर्डर सफलतापूर्वक दर्ता भयो',
    orderConfirmedSub:
      'तपाईंको अर्डर स्टुडियो प्रणालीमा सुरक्षित भयो। पूरा विवरणसहित WhatsApp खोल्न तल क्लिक गर्नुहोस्।',
    orderIdLabel: 'अर्डर ID',
    orderSendWhatsappBtn: 'WhatsApp मा अर्डर पठाउनुहोस्',
    orderManualWhatsappHint:
      'नोट: बटन थिच्दा भरिएको सन्देशसहित WhatsApp खुल्छ। कृपया पठाउन WhatsApp भित्र Send थिच्नुहोस्।',
    orderBackToOrdersBtn: 'मेरा अर्डर ट्र्याक गर्नुहोस्',
    orderPlaceAnotherBtn: 'अर्को अर्डर गर्नुहोस्',
    orderValidationRequired: 'कृपया सबै अनिवार्य विवरण भर्नुहोस्।',
    orderEmailHonestNotice:
      'अर्डर अपडेटहरू ड्यासबोर्डको सूचना ट्याबमा देखिनेछन्। स्वचालित इमेलका लागि सर्भर-साइड इमेल सेवा आवश्यक हुन्छ।',

    ordersPageTitle: 'मेरा अर्डर र इतिहास',
    ordersPageSubtitle: 'अर्डरको लाइभ अवस्था हेर्नुहोस् र पठाएका फाइलहरू खोल्नुहोस्।',
    ordersFilterAll: 'सबै अर्डर',
    ordersFilterPending: 'पेन्डिङ / सक्रिय',
    ordersFilterCompleted: 'पूरा भएको',
    ordersFilterCancelled: 'रद्द भएको',
    ordersEmptyTitle: 'कुनै अर्डर भेटिएन',
    ordersEmptySub: 'नयाँ प्रोजेक्ट सुरु गर्न सेवा सूचीबाट कुनै पनि सेवा छान्नुहोस्।',
    orderAttachmentsLabel: 'रिफरेन्स फाइलहरू',
    orderOpenFileLabel: 'फाइल खोल्नुहोस्',
    orderSubmittedOn: 'दर्ता मिति',
    statusLabels: {
      'New Order': 'नयाँ अर्डर',
      'Under Review': 'समीक्षा हुँदै',
      Confirmed: 'स्वीकृत (Confirmed)',
      'In Progress': 'काम हुँदैछ',
      Completed: 'पूरा भयो',
      Cancelled: 'रद्द भयो',
    },

    notifTitle: 'सूचनाहरू',
    notifSubtitle: 'तपाईंको अर्डर र स्टुडियो प्रगतिको लाइभ अपडेट।',
    notifMarkAllRead: 'सबै पढिएको चिन्ह लगाउनुहोस्',
    notifEmpty: 'अहिले कुनै सूचना छैन। अर्डर अपडेटहरू यहाँ स्वतः आउनेछन्।',
    notifUnreadBadge: 'नपढेको',
    notifHonestNotice:
      'सूचनाहरू ड्यासबोर्ड भित्र सुरक्षित रूपमा राखिन्छन्। स्वचालित इमेल सूचनाका लागि इमेल प्रोभाइडर सेटअप चाहिन्छ।',

    profileTitle: 'प्रोफाइल र भाषा सेटिङ',
    profileSubtitle: 'सम्पर्क विवरण, पासवर्ड र भाषा परिवर्तन गर्नुहोस्।',
    profileBusinessName: 'व्यवसाय / ब्रान्ड नाम (ऐच्छिक)',
    profileBusinessPlaceholder: 'उदाहरण: हिमालयन ग्राण्ड होटल',
    profileSaveSuccess: 'प्रोफाइल सुरक्षित भयो।',
    profileEmailVerification: 'इमेल प्रमाणीकरण',
    profileVerifiedLabel: 'प्रमाणित',
    profileNotVerifiedLabel: 'प्रमाणित भएको छैन',
    profileSendVerifyBtn: 'प्रमाणीकरण इमेल पठाउनुहोस्',
    profileVerifySent: 'प्रमाणीकरण इमेल पठाइएको छ। कृपया इनबक्स हेर्नुहोस्।',
    profilePasswordTitle: 'पासवर्ड परिवर्तन गर्नुहोस्',
    profileCurrentPassword: 'हालको पासवर्ड',
    profileNewPassword: 'नयाँ पासवर्ड',
    profileConfirmNewPassword: 'नयाँ पासवर्ड पुष्टि गर्नुहोस्',
    profileUpdatePasswordBtn: 'पासवर्ड अपडेट गर्नुहोस्',
    profilePasswordUpdated: 'तपाईंको पासवर्ड सफलतापूर्वक परिवर्तन भयो।',
    profileGoogleAccountNote:
      'तपाईंले Google खाताबाट लगइन गर्नुभएको छ। पासवर्ड Google बाट व्यवस्थापन हुन्छ।',
    profileLanguageTitle: 'भाषा छान्नुहोस्',
    profileLanguageSub: 'English, नेपाली वा Roman Nepali छान्नुहोस्। यो तपाईंको खातामा सुरक्षित हुन्छ।',

    supportTitle: 'सपोर्ट र सम्पर्क',
    supportSubtitle: 'अर्डर गर्नुअघि कुनै प्रश्न छ? शुभम डिजिटल स्टुडियोमा सिधै सम्पर्क गर्नुहोस्।',
    supportWhatsappCardTitle: 'सिधा WhatsApp स्टुडियो नम्बर',
    supportWhatsappCardDesc: 'मूल्य, समय र संशोधनका लागि छिटो संवाद गर्नुहोस्।',
    supportEmailCardTitle: 'स्टुडियो इमेल',
    supportLocationCardTitle: 'स्टुडियो ठेगाना',
    supportChatBtn: 'WhatsApp मा च्याट गर्नुहोस्',
    whatsappFloatLabel: 'WhatsApp मा शुभम डिजिटल स्टुडियोसँग कुरा गर्नुहोस्',
    whatsappFloatTooltip: 'WhatsApp गर्नुहोस्',
    whatsappDefaultGreeting: 'नमस्ते शुभम डिजिटल स्टुडियो, म तपाईंको सेवाहरूको बारेमा बुझ्न चाहन्छु।',
  },

  ro: {
    navServices: 'Sewaharu',
    navWebDesigns: 'Web Design',
    navPortfolio: 'Portfolio',
    navPricing: 'Rate List',
    navReviews: 'Reviews',
    navAbout: 'Hamro Barema',
    navTrackOrder: 'Mero Orders',
    navFaq: 'FAQ',
    navOrderNow: 'Order Garnus',
    menuTitle: 'Menu',
    menuMoreLabel: 'Thap options',
    menuAccountTitle: 'Account',
    menuSignedInAs: 'Login bhayeko',
    menuSignOut: 'Sign Out',
    menuGoogleBtn: 'Google bata Continue Garnus',
    menuSignInTab: 'Sign In',
    menuCreateTab: 'Naya Account',
    menuNameLabel: 'Pura Naam',
    menuEmailLabel: 'Email',
    menuPasswordLabel: 'Password',
    menuCreateSubmit: 'Account Banaunus',
    menuSignInSubmit: 'Sign In',
    menuQuickTitle: 'Quick Links',
    menuInstallTitle: 'App Install Garnus',
    menuInstallDesc: 'Chhito access ko lagi home screen ma rakhnus.',
    menuInstalledState: 'App Install Bhayo',
    menuInstallAction: 'Install App',
    menuAccountSection: 'Account',
    menuAppSection: 'Mobile App',
    signInBtn: 'Sign In',
    createAccountBtn: 'Naya Account Banaunus',
    signInWithGoogleBtn: 'Google bata Continue Garnus',
    signOutBtn: 'Sign Out',
    signedInAs: 'Login bhayeko',
    installAppBtn: 'App Install Garnus',
    appInstalledLabel: 'App Install Bhayo',
    pwaTitle: 'Shubham Digital Studio App Install Garnus',
    pwaSubtitle:
      'Chhito order, live updates ra direct WhatsApp ko lagi yo studio app home screen ma rakhnus.',
    pwaInstall: 'Install',
    pwaSkip: 'Ahile hoina',
    pwaIosStep: 'Share thichnus ra "Add to Home Screen" chhannus.',
    pwaBrowserStep: 'Browser menu (⋮) kholera "Add to Home screen" wa "Install app" thichnus.',
    pwaOpenDirectTab: 'Browser Tab ma Kholnus',
    pwaGotIt: 'Bujhe',
    pwaInstalledToast: 'App tapaiko home screen ma install bhayo',
    pwaCloseLabel: 'Banda garnus',

    brandName: 'SHUBHAM DIGITAL STUDIO',
    brandTagline: 'Premium AI Video, Design ra Web Agency',
    studioLocation: 'Sarlahi, Nepal',
    loadingLabel: 'Studio platform load hudai chha...',
    backLabel: 'Pachhadi',
    saveLabel: 'Save Garnus',
    savingLabel: 'Save hudai chha...',
    cancelLabel: 'Cancel',
    closeLabel: 'Banda',
    searchPlaceholder: 'Khojnus...',
    allLabel: 'Sabai',
    languageLabel: 'Bhasha',
    chooseLanguageLabel: 'Manparne Bhasha',

    authHeadline: 'Ramro brand ko lagi premium creative sewaharu.',
    authSubheadline:
      'Sabai 7 wata service category herna, custom order garna, reference file upload garna ra order status track garna login wa naya account banaunus.',
    authSignInTab: 'Sign In',
    authRegisterTab: 'Naya Account',
    authForgotTab: 'Password Reset',
    authEmailLabel: 'Email Address',
    authEmailPlaceholder: 'you@example.com',
    authPasswordLabel: 'Password',
    authPasswordPlaceholder: 'Password lekhnus',
    authConfirmPasswordLabel: 'Password Confirm Garnus',
    authFullNameLabel: 'Pura Naam',
    authFullNamePlaceholder: 'Tapaiko pura naam lekhnus',
    authWhatsappLabel: 'WhatsApp / Phone Number',
    authWhatsappPlaceholder: '+977 98XXXXXXXX',
    authSignInSubmit: 'Dashboard ma Sign In Garnus',
    authRegisterSubmit: 'Client Account Banaunus',
    authForgotSubmit: 'Reset Link Pathaunus',
    authForgotLink: 'Password birsinubhayo?',
    authBackToLogin: 'Sign In ma Farkinus',
    authOrDivider: 'wa yesbata continue garnus',
    authGoogleBtn: 'Google bata Continue Garnus',
    authResetSent:
      'Password reset link pathaiyeko chha. Kripya afno email inbox (ra spam folder) check garnus.',
    authPasswordMismatch: 'Password ra confirm password milena.',
    authPasswordTooShort: 'Password kamtima 6 akshar ko hunuparchha.',
    authRegisterSuccess: 'Account banyo! Dashboard khuldai chha...',
    authFooterNote: 'Private client portal · Firebase Authentication bata surakshit',
    authFeature1: '7 Agency Service Categories',
    authFeature2: 'Live Order Tracking ra Alerts',
    authFeature3: 'Direct WhatsApp Studio Support',
    authShowcaseCaption: 'Selected commercial posters — original 4:5 ratio ma',

    dashNavOverview: 'Overview',
    dashNavServices: 'Sewaharu',
    dashNavPortfolio: 'Portfolio ra Showcase',
    dashNavOrders: 'Mero Orders',
    dashNavNotifications: 'Notifications',
    dashNavProfile: 'Profile ra Bhasha',
    dashNavReviews: 'Reviews',
    dashNavSupport: 'Support ra Contact',
    dashWelcomePrefix: 'Swagat chha',
    dashWelcomeSub:
      'Hamro creative sewaharu hernus, orders track garnus ra direct Shubham Digital Studio sanga contact garnus.',
    dashAnnouncementLabel: 'Studio Update',

    statTotalOrders: 'Total Orders',
    statPendingOrders: 'Pending',
    statActiveOrders: 'Kaam Hudai',
    statCompletedOrders: 'Complete',
    statCancelledOrders: 'Cancelled',
    statUnreadAlerts: 'Naya Alerts',

    quickCategoriesTitle: 'Service Categories',
    quickCategoriesSub: 'Deliverables herna ra order garna kunai pani category chhannus.',
    recentOrdersTitle: 'Pachhilla Orders',
    recentOrdersEmpty: 'Tapaile ahile samma order garnubhayeko chhaina. Services herera suru garnus.',
    viewAllOrders: 'Sabai Orders Hernus',
    exploreServicesBtn: 'Services Hernus',
    orderNowBtn: 'Order Garnus',
    viewDetailsBtn: 'Details Hernus',
    askOnWhatsappBtn: 'WhatsApp ma Sodhnus',

    servicesTitle: 'Studio Service Catalogue',
    servicesSubtitle:
      'AI video ads, promo posters, logo design, product photography ra website design sahit sabai 7 category hernus.',
    servicesSearchPlaceholder: 'Service wa category khojnus...',
    servicesEmpty: 'Tapaiko search sanga milne service bhetiyena.',
    serviceCategoryAll: 'Sabai Categories',
    serviceFeaturesTitle: 'Features ra Deliverables',
    serviceSuitableForTitle: 'Kas ko Lagi Upayukta',
    servicePricingLabel: 'Rate / Price',
    servicePriceOnRequest: 'Price on request',
    serviceDisabledNotice: 'Yo service ahile temporary banda chha.',
    serviceDetailBack: 'Services ma Farkinus',
    serviceDeliveryNote:
      'Final price ra timeline tapaiko project brief herera WhatsApp ma confirm garinchha.',

    orderPageTitle: 'Naya Project Order Garnus',
    orderPageSubtitle:
      'Tala details bharnus. Tapaiko order studio dashboard ma save hunchha ra WhatsApp message ready hunchha.',
    orderCustomerName: 'Pura Naam',
    orderCustomerEmail: 'Email Address',
    orderCustomerWhatsapp: 'WhatsApp Number',
    orderSelectedService: 'Chhaniyeko Service',
    orderProjectTitle: 'Project Title',
    orderProjectTitlePlaceholder: 'e.g., Perfume Ad Reel wa Hotel Website Redesign',
    orderDescription: 'Detailed Project Description',
    orderDescriptionPlaceholder: 'Tapaiko goal, style, text/headline wa size lekhnus...',
    orderRefImage: 'Reference Image (optional)',
    orderRefVideo: 'Reference Video (optional)',
    orderRefUploadHint: 'Image 10 MB samma · Video 50 MB samma',
    orderRefUploading: 'Reference files upload hudai chha...',
    orderRefUploadNote: 'Upload nahuda tala Google Drive wa social link rakhna saknuhunchha.',
    orderRefLink: 'Reference URL (optional)',
    orderRefLinkPlaceholder: 'https://drive.google.com/... wa link',
    orderRequirements: 'Preferred Requirements',
    orderRequirementsPlaceholder: 'Aspect ratio, language, colors, deadline...',
    orderBudget: 'Estimated Budget (optional)',
    orderBudgetPlaceholder: 'e.g., NPR 5,000 wa WhatsApp ma kura garne',
    orderAdditionalNotes: 'Additional Instructions (optional)',
    orderAdditionalNotesPlaceholder: 'Aru kehi jankari bhaye yaha lekhnus...',
    orderSubmitBtn: 'Order Submit Garnus',
    orderSubmittingBtn: 'Submit hudai chha...',
    orderConfirmedTitle: 'Order Successfully Submit Bhayo',
    orderConfirmedSub:
      'Tapaiko order hamro studio system ma save bhayo. Complete order message WhatsApp ma kholna tala click garnus.',
    orderIdLabel: 'Order ID',
    orderSendWhatsappBtn: 'WhatsApp ma Order Pathaunus',
    orderManualWhatsappHint:
      'Note: Button thichda pre-filled message sanga WhatsApp khulchha. Pathauna WhatsApp bhitra Send thichnus.',
    orderBackToOrdersBtn: 'Mero Orders Track Garnus',
    orderPlaceAnotherBtn: 'Arko Order Garnus',
    orderValidationRequired: 'Kripya sabai required fields bharnus.',
    orderEmailHonestNotice:
      'Live order updates tapaiko dashboard Notifications ma dekhinchha. Auto email ko lagi backend email provider chahinchha.',

    ordersPageTitle: 'Mero Orders ra History',
    ordersPageSubtitle: 'Real-time status updates hernus ra upload gareko files kholnus.',
    ordersFilterAll: 'Sabai Orders',
    ordersFilterPending: 'Pending / Active',
    ordersFilterCompleted: 'Completed',
    ordersFilterCancelled: 'Cancelled',
    ordersEmptyTitle: 'Kunai order bhetiyena',
    ordersEmptySub: 'Service catalogue bata naya project order garna saknuhunchha.',
    orderAttachmentsLabel: 'Reference Attachments',
    orderOpenFileLabel: 'File kholnus',
    orderSubmittedOn: 'Submit Miti',
    statusLabels: {
      'New Order': 'New Order',
      'Under Review': 'Under Review',
      Confirmed: 'Confirmed',
      'In Progress': 'In Progress',
      Completed: 'Completed',
      Cancelled: 'Cancelled',
    },

    notifTitle: 'Notifications',
    notifSubtitle: 'Tapaiko order ra studio progress ko live updates.',
    notifMarkAllRead: 'Sabai Read Garnus',
    notifEmpty: 'Ahile kunai notification chhaina. Order updates yaha aauchha.',
    notifUnreadBadge: 'Unread',
    notifHonestNotice:
      'Notifications dashboard bhitra safely save hunchha. Auto email alert backend email service bina enable hudaina.',

    profileTitle: 'Profile ra Bhasha Settings',
    profileSubtitle: 'Afno contact info, password ra manparne bhasha update garnus.',
    profileBusinessName: 'Business / Brand Naam (optional)',
    profileBusinessPlaceholder: 'e.g., Himalayan Grand Hotel',
    profileSaveSuccess: 'Profile update bhayo.',
    profileEmailVerification: 'Email Verification',
    profileVerifiedLabel: 'Verified',
    profileNotVerifiedLabel: 'Verify bhayeko chhaina',
    profileSendVerifyBtn: 'Verify Email Pathaunus',
    profileVerifySent: 'Verification email pathaiyeko chha. Inbox check garnus.',
    profilePasswordTitle: 'Password Change Garnus',
    profileCurrentPassword: 'Current Password',
    profileNewPassword: 'Naya Password',
    profileConfirmNewPassword: 'Naya Password Confirm Garnus',
    profileUpdatePasswordBtn: 'Password Update Garnus',
    profilePasswordUpdated: 'Tapaiko password update bhayo.',
    profileGoogleAccountNote:
      'Tapai Google account bata login hunuhunchha. Password Google Account bata manage hunchha.',
    profileLanguageTitle: 'Display Bhasha',
    profileLanguageSub:
      'English, नेपाली wa Roman Nepali chhannus. Tapaiko choice account ma sync hunchha.',

    supportTitle: 'Support ra Contact',
    supportSubtitle: 'Order garnu aghi kehi prashna chha? Direct Shubham Digital Studio ma samparka garnus.',
    supportWhatsappCardTitle: 'Direct WhatsApp Studio Number',
    supportWhatsappCardDesc: 'Price, timeline ra custom brief discuss garna sabbhanda chhito tarika.',
    supportEmailCardTitle: 'Studio Email',
    supportLocationCardTitle: 'Studio Location',
    supportChatBtn: 'WhatsApp ma Chat Garnus',
    whatsappFloatLabel: 'WhatsApp ma Shubham Digital Studio sanga kura garnus',
    whatsappFloatTooltip: 'WhatsApp Garnus',
    whatsappDefaultGreeting:
      'Namaste Shubham Digital Studio, malaai tapaiko creative services ko barema bujhnu chha.',
  },
};

export function readStoredLanguage(): AppLanguage {
  try {
    const val = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (val === 'en' || val === 'ne' || val === 'ro') return val;
  } catch {
    // Ignore storage issues
  }
  return 'en';
}

export function saveStoredLanguage(lang: AppLanguage): void {
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
  } catch {
    // Ignore storage issues
  }
}
