import { useState, type FormEvent } from 'react';
import type { User } from 'firebase/auth';
import { doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import {
  ArrowLeft,
  CheckCircle2,
  FileImage,
  FileVideo,
  Info,
  Loader2,
  MessageCircle,
  Send,
  Upload,
} from 'lucide-react';
import {
  getLocalizedServiceTitle,
  type CatalogServiceItem,
} from '../data/catalogData';
import { UI_COPY, type AppLanguage } from '../i18n/translations';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppUrl,
  generateOrderId,
  sanitizeHttpUrl,
  uploadOrderAttachment,
} from '../lib/orderHelpers';

interface ServiceOrderViewProps {
  user: User;
  userWhatsapp?: string;
  userBusinessName?: string;
  language: AppLanguage;
  whatsappNumber: string;
  services: CatalogServiceItem[];
  initialServiceId?: string;
  onBack: () => void;
  onGoToOrders: () => void;
}

interface ConfirmedOrderSummary {
  orderId: string;
  service: string;
  projectTitle: string;
  customerName: string;
  customerPhone: string;
  whatsappUrl: string;
  attachmentCount: number;
}

export function ServiceOrderView({
  user,
  userWhatsapp = '',
  userBusinessName = '',
  language,
  whatsappNumber,
  services,
  initialServiceId,
  onBack,
  onGoToOrders,
}: ServiceOrderViewProps) {
  const copy = UI_COPY[language];
  const enabledServices = services.filter((s) => s.enabled);
  const defaultSvc =
    enabledServices.find((s) => s.id === initialServiceId) || enabledServices[0];

  const [customerName, setCustomerName] = useState(user.displayName || '');
  const [customerEmail, setCustomerEmail] = useState(user.email || '');
  const [customerPhone, setCustomerPhone] = useState(userWhatsapp);
  const [selectedServiceId, setSelectedServiceId] = useState(defaultSvc?.id || '');
  const [projectTitle, setProjectTitle] = useState('');
  const [description, setDescription] = useState('');
  const [referenceLink, setReferenceLink] = useState('');
  const [requirements, setRequirements] = useState('');
  const [budget, setBudget] = useState('');
  const [additionalNotes, setAdditionalNotes] = useState('');

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [uploadWarning, setUploadWarning] = useState<string | null>(null);
  const [confirmed, setConfirmed] = useState<ConfirmedOrderSummary | null>(null);

  const selectedService =
    enabledServices.find((s) => s.id === selectedServiceId) || defaultSvc;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setUploadWarning(null);

    const cleanName = customerName.trim().slice(0, 100);
    const cleanEmail = customerEmail.trim().slice(0, 160);
    const cleanPhone = customerPhone.trim().slice(0, 30);
    const cleanTitle = projectTitle.trim().slice(0, 140);
    const cleanDesc = description.trim().slice(0, 1800);
    const cleanRef = sanitizeHttpUrl(referenceLink) || '';
    const cleanReq = requirements.trim().slice(0, 600);
    const cleanBudget = budget.trim().slice(0, 80);
    const cleanAdditional = additionalNotes.trim().slice(0, 600);

    if (!cleanName || !cleanPhone || !cleanTitle || cleanDesc.length < 10 || !selectedService) {
      setErrorMsg(copy.orderValidationRequired);
      return;
    }

    const serviceName = getLocalizedServiceTitle(selectedService, 'en');
    const priceLabel = selectedService.priceLabel || 'Price on request';
    const orderId = generateOrderId();

    setSubmitting(true);
    const attachmentUrls: string[] = [];

    try {
      // Upload optional reference files to Firebase Storage (graceful fallback if Storage not yet enabled)
      if (imageFile || videoFile) {
        setUploadStatus(copy.orderRefUploading);
        try {
          if (imageFile) {
            const url = await uploadOrderAttachment(orderId, 'image', imageFile);
            attachmentUrls.push(url);
          }
          if (videoFile) {
            const url = await uploadOrderAttachment(orderId, 'video', videoFile);
            attachmentUrls.push(url);
          }
        } catch (uploadErr) {
          const msg = uploadErr instanceof Error ? uploadErr.message : 'File upload skipped';
          setUploadWarning(
            `Reference file could not be uploaded (${msg}). Your order was still saved — please attach the file inside WhatsApp or share a drive link.`
          );
        } finally {
          setUploadStatus(null);
        }
      }

      const combinedDetails = [
        cleanDesc,
        cleanReq ? `\nPreferred Requirements: ${cleanReq}` : '',
        cleanAdditional ? `\nAdditional Instructions: ${cleanAdditional}` : '',
      ]
        .filter(Boolean)
        .join('\n')
        .slice(0, 2900);

      const batch = writeBatch(db);
      const orderRef = doc(db, 'orders', orderId);
      const statusRef = doc(db, 'order_statuses', orderId);
      const customerNotifRef = doc(db, 'notifications', `${orderId}_cust_new`);
      const adminNotifRef = doc(db, 'notifications', `${orderId}_admin_new`);

      batch.set(orderRef, {
        orderId,
        customerUid: user.uid,
        customerName: cleanName,
        customerEmail: cleanEmail,
        customerPhone: cleanPhone,
        businessName: userBusinessName.slice(0, 100),
        service: serviceName,
        serviceId: selectedService.id,
        projectTitle: cleanTitle,
        packageOrPrice: priceLabel,
        budget: cleanBudget,
        details: combinedDetails,
        preferredRequirements: cleanReq,
        additionalInstructions: cleanAdditional,
        referenceLink: cleanRef,
        attachmentUrls,
        deadline: '',
        status: 'New Order',
        createdAt: serverTimestamp(),
      });

      batch.set(statusRef, {
        orderId,
        service: serviceName,
        packageOrPrice: priceLabel,
        status: 'New Order',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      batch.set(customerNotifRef, {
        userId: user.uid,
        orderId,
        type: 'order_submitted',
        title: `Order ${orderId} Received`,
        message: `Your order for "${serviceName}" (${cleanTitle}) has been submitted and is awaiting review.`,
        read: false,
        createdAt: serverTimestamp(),
      });

      batch.set(adminNotifRef, {
        userId: 'admin',
        orderId,
        type: 'new_order',
        title: `New Order: ${orderId}`,
        message: `${cleanName} ordered "${serviceName}" — ${cleanTitle}.`,
        read: false,
        createdAt: serverTimestamp(),
      });

      try {
        await batch.commit();
      } catch (dbErr) {
        handleFirestoreError(dbErr, OperationType.CREATE, `orders/${orderId}`);
      }

      const waMessage = buildWhatsAppOrderMessage({
        orderId,
        customerName: cleanName,
        customerPhone: cleanPhone,
        service: serviceName,
        projectTitle: cleanTitle,
        description: cleanDesc,
        budget: cleanBudget || priceLabel,
        referenceLink: cleanRef || (attachmentUrls[0] ?? ''),
        additionalRequirements: [cleanReq, cleanAdditional].filter(Boolean).join(' | '),
      });

      setConfirmed({
        orderId,
        service: serviceName,
        projectTitle: cleanTitle,
        customerName: cleanName,
        customerPhone: cleanPhone,
        whatsappUrl: buildWhatsAppUrl(whatsappNumber, waMessage),
        attachmentCount: attachmentUrls.length,
      });
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to submit order right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    return (
      <div className="max-w-2xl mx-auto py-4">
        <div className="rounded-3xl bg-[#102F25] text-[#F6F0E1] border border-[#D4AF37]/50 p-7 sm:p-10 shadow-2xl space-y-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-[#82DD13]/15 border border-[#82DD13]/45 text-[#82DD13] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#F6F0E1]">
                {copy.orderConfirmedTitle}
              </h1>
              <p className="text-sm text-[#F6F0E1]/80 mt-1.5 leading-relaxed">
                {copy.orderConfirmedSub}
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#0A2019] border border-[#D4AF37]/30 p-5 space-y-3 text-sm">
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#F6F0E1]/10">
              <span className="text-[#F6F0E1]/65 text-xs uppercase font-mono">
                {copy.orderIdLabel}
              </span>
              <span className="font-mono font-bold text-[#E8CE78] text-base tabular-nums">
                {confirmed.orderId}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#F6F0E1]/65">{copy.orderSelectedService}</span>
              <span className="font-semibold text-right">{confirmed.service}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#F6F0E1]/65">{copy.orderProjectTitle}</span>
              <span className="font-semibold text-right">{confirmed.projectTitle}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#F6F0E1]/65">{copy.orderCustomerWhatsapp}</span>
              <span className="font-mono text-right tabular-nums">{confirmed.customerPhone}</span>
            </div>
          </div>

          {uploadWarning && (
            <div className="rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/45 px-4 py-3 text-xs text-[#E8CE78]">
              {uploadWarning}
            </div>
          )}

          <div className="space-y-3">
            <a
              href={confirmed.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[52px] px-6 py-3.5 rounded-xl bg-[#D4AF37] text-[#102F25] text-sm sm:text-base font-bold hover:bg-[#E8CE78] transition-colors inline-flex items-center justify-center gap-2.5"
            >
              <MessageCircle className="w-5 h-5" aria-hidden="true" />
              <span>{copy.orderSendWhatsappBtn}</span>
            </a>

            <p className="text-xs text-[#F6F0E1]/70 text-center leading-relaxed">
              {copy.orderManualWhatsappHint}
            </p>
          </div>

          <div className="pt-4 border-t border-[#F6F0E1]/12 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onGoToOrders}
              className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl bg-[#1F4D3A] text-[#F6F0E1] text-sm font-semibold hover:bg-[#276049] border border-[#D4AF37]/30 transition-colors cursor-pointer"
            >
              {copy.orderBackToOrdersBtn}
            </button>
            <button
              type="button"
              onClick={() => {
                setConfirmed(null);
                setProjectTitle('');
                setDescription('');
                setReferenceLink('');
                setRequirements('');
                setBudget('');
                setAdditionalNotes('');
                setImageFile(null);
                setVideoFile(null);
              }}
              className="flex-1 min-h-[44px] px-5 py-2.5 rounded-xl border border-[#F6F0E1]/25 text-[#F6F0E1] text-sm font-semibold hover:border-[#D4AF37] transition-colors cursor-pointer"
            >
              {copy.orderPlaceAnotherBtn}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FCF9F1] border border-[#1F4D3A]/15 text-xs sm:text-sm font-semibold text-[#102F25] hover:border-[#D4AF37] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 text-[#1F4D3A]" aria-hidden="true" />
        <span>{copy.backLabel}</span>
      </button>

      <div className="rounded-3xl bg-[#FCF9F1] border border-[#1F4D3A]/15 p-6 sm:p-8 lg:p-10 shadow-[0_18px_46px_-22px_rgba(16,47,37,0.18)] space-y-6">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#102F25]">
            {copy.orderPageTitle}
          </h1>
          <p className="text-sm text-[#1F4D3A]/80 mt-1.5 leading-relaxed">
            {copy.orderPageSubtitle}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Customer Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="ord-name" className="block text-xs font-semibold text-[#102F25] mb-1.5">
                {copy.orderCustomerName} *
              </label>
              <input
                id="ord-name"
                type="text"
                required
                maxLength={100}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label htmlFor="ord-email" className="block text-xs font-semibold text-[#102F25] mb-1.5">
                {copy.orderCustomerEmail} *
              </label>
              <input
                id="ord-email"
                type="email"
                required
                maxLength={160}
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label htmlFor="ord-phone" className="block text-xs font-semibold text-[#102F25] mb-1.5">
                {copy.orderCustomerWhatsapp} *
              </label>
              <input
                id="ord-phone"
                type="tel"
                required
                maxLength={30}
                placeholder="+977 98XXXXXXXX"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          {/* Service & Project Title */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ord-service" className="block text-xs font-semibold text-[#102F25] mb-1.5">
                {copy.orderSelectedService} *
              </label>
              <select
                id="ord-service"
                required
                value={selectedServiceId}
                onChange={(e) => setSelectedServiceId(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
              >
                {enabledServices.map((svc) => (
                  <option key={svc.id} value={svc.id}>
                    {getLocalizedServiceTitle(svc, language)} — {svc.priceLabel || copy.servicePriceOnRequest}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="ord-title" className="block text-xs font-semibold text-[#102F25] mb-1.5">
                {copy.orderProjectTitle} *
              </label>
              <input
                id="ord-title"
                type="text"
                required
                maxLength={140}
                placeholder={copy.orderProjectTitlePlaceholder}
                value={projectTitle}
                onChange={(e) => setProjectTitle(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          {/* Detailed Description */}
          <div>
            <label htmlFor="ord-desc" className="block text-xs font-semibold text-[#102F25] mb-1.5">
              {copy.orderDescription} *
            </label>
            <textarea
              id="ord-desc"
              required
              rows={4}
              minLength={10}
              maxLength={1800}
              placeholder={copy.orderDescriptionPlaceholder}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3.5 py-3 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          {/* Reference Image / Video Uploads */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block rounded-2xl border border-dashed border-[#1F4D3A]/35 bg-[#F6F0E1] p-4 hover:border-[#D4AF37] transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#1F4D3A]/10 text-[#1F4D3A] flex items-center justify-center shrink-0">
                  <FileImage className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#102F25] truncate">{copy.orderRefImage}</p>
                  <p className="text-[11px] text-[#1F4D3A]/70 truncate">
                    {imageFile ? imageFile.name : copy.orderRefUploadHint}
                  </p>
                </div>
                <Upload className="w-4 h-4 text-[#8A6A12] shrink-0" aria-hidden="true" />
              </div>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              />
            </label>

            <label className="block rounded-2xl border border-dashed border-[#1F4D3A]/35 bg-[#F6F0E1] p-4 hover:border-[#D4AF37] transition-colors cursor-pointer">
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl bg-[#1F4D3A]/10 text-[#1F4D3A] flex items-center justify-center shrink-0">
                  <FileVideo className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#102F25] truncate">{copy.orderRefVideo}</p>
                  <p className="text-[11px] text-[#1F4D3A]/70 truncate">
                    {videoFile ? videoFile.name : copy.orderRefUploadHint}
                  </p>
                </div>
                <Upload className="w-4 h-4 text-[#8A6A12] shrink-0" aria-hidden="true" />
              </div>
              <input
                type="file"
                accept="video/*"
                className="hidden"
                onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <p className="text-[11px] text-[#1F4D3A]/68 -mt-2">{copy.orderRefUploadNote}</p>

          {/* Reference Link & Budget */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ord-link" className="block text-xs font-semibold text-[#102F25] mb-1.5">
                {copy.orderRefLink}
              </label>
              <input
                id="ord-link"
                type="url"
                placeholder={copy.orderRefLinkPlaceholder}
                value={referenceLink}
                onChange={(e) => setReferenceLink(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label htmlFor="ord-budget" className="block text-xs font-semibold text-[#102F25] mb-1.5">
                {copy.orderBudget}
              </label>
              <input
                id="ord-budget"
                type="text"
                maxLength={80}
                placeholder={copy.orderBudgetPlaceholder}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          {/* Requirements & Additional Notes */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="ord-req" className="block text-xs font-semibold text-[#102F25] mb-1.5">
                {copy.orderRequirements}
              </label>
              <textarea
                id="ord-req"
                rows={2}
                maxLength={600}
                placeholder={copy.orderRequirementsPlaceholder}
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>

            <div>
              <label htmlFor="ord-notes" className="block text-xs font-semibold text-[#102F25] mb-1.5">
                {copy.orderAdditionalNotes}
              </label>
              <textarea
                id="ord-notes"
                rows={2}
                maxLength={600}
                placeholder={copy.orderAdditionalNotesPlaceholder}
                value={additionalNotes}
                onChange={(e) => setAdditionalNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F6F0E1] border border-[#1F4D3A]/20 text-sm text-[#102F25] focus:outline-none focus:border-[#D4AF37]"
              />
            </div>
          </div>

          <div className="rounded-xl bg-[#F6F0E1] border border-[#D4AF37]/35 px-4 py-3 text-xs text-[#1F4D3A] flex items-start gap-2.5">
            <Info className="w-4 h-4 text-[#8A6A12] shrink-0 mt-0.5" aria-hidden="true" />
            <span>{copy.orderEmailHonestNotice}</span>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="rounded-xl bg-[#FEE2E2] border border-[#FCA5A5] px-4 py-3 text-xs sm:text-sm text-[#991B1B]"
            >
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto min-h-[50px] px-8 py-3 rounded-xl bg-[#1F4D3A] text-[#F6F0E1] text-sm font-bold hover:bg-[#102F25] border border-[#D4AF37]/50 transition-colors inline-flex items-center justify-center gap-2.5 cursor-pointer disabled:opacity-60"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                <span>{uploadStatus || copy.orderSubmittingBtn}</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>{copy.orderSubmitBtn}</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
