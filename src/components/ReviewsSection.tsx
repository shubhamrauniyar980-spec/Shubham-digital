import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { type User } from 'firebase/auth';
import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Timestamp,
} from 'firebase/firestore';
import { CheckCircle2, Loader2, MessageSquareQuote, Send, Star } from 'lucide-react';
import { STUDIO_SERVICES } from '../data/studioData';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export interface StudioReviewItem {
  id: string;
  reviewId: string;
  reviewerName: string;
  serviceUsed: string;
  rating: number;
  comment: string;
  createdAt: Timestamp | null;
}

interface ReviewsSectionProps {
  user: User | null;
}

function generateReviewId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `REV-${y}${m}${d}-${suffix}`;
}

function formatReviewDate(ts: Timestamp | null): string {
  if (!ts) return 'Just now';
  try {
    return new Intl.DateTimeFormat('en-NP', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    }).format(ts.toDate());
  } catch {
    return 'Recent';
  }
}

export function ReviewsSection({ user }: ReviewsSectionProps) {
  const [reviews, setReviews] = useState<StudioReviewItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [reviewerName, setReviewerName] = useState('');
  const [serviceUsed, setServiceUsed] = useState<string>(STUDIO_SERVICES[0].name);
  const [rating, setRating] = useState<number>(5);
  const [comment, setComment] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  useEffect(() => {
    if (user?.displayName && !reviewerName) {
      setReviewerName(user.displayName);
    }
  }, [user, reviewerName]);

  useEffect(() => {
    const reviewsQuery = query(
      collection(db, 'reviews'),
      orderBy('createdAt', 'desc'),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      reviewsQuery,
      (snapshot) => {
        const items: StudioReviewItem[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          const rawRating = Number(data.rating ?? 5);
          const safeRating =
            Number.isInteger(rawRating) && rawRating >= 1 && rawRating <= 5 ? rawRating : 5;
          return {
            id: docSnap.id,
            reviewId: String(data.reviewId ?? docSnap.id),
            reviewerName: String(data.reviewerName ?? 'Visitor'),
            serviceUsed: String(data.serviceUsed ?? 'Studio Service'),
            rating: safeRating,
            comment: String(data.comment ?? ''),
            createdAt: (data.createdAt as Timestamp | null) ?? null,
          };
        });
        setReviews(items);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        handleFirestoreError(error, OperationType.LIST, 'reviews');
      }
    );

    return unsubscribe;
  }, []);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return null;
    const total = reviews.reduce((acc, item) => acc + item.rating, 0);
    return (total / reviews.length).toFixed(1);
  }, [reviews]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);

    const cleanName = reviewerName.trim().slice(0, 80);
    const cleanService = serviceUsed.trim().slice(0, 80) || 'General Studio Experience';
    const cleanComment = comment.trim().slice(0, 500);

    if (!cleanName) {
      setSubmitError('Please enter your name.');
      return;
    }
    if (cleanComment.length < 5) {
      setSubmitError('Please write at least 5 characters for your review.');
      return;
    }

    const reviewId = generateReviewId();
    setSubmitting(true);

    try {
      try {
        await setDoc(doc(db, 'reviews', reviewId), {
          reviewId,
          reviewerName: cleanName,
          serviceUsed: cleanService,
          rating: Math.max(1, Math.min(5, Math.round(rating))),
          comment: cleanComment,
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `reviews/${reviewId}`);
      }

      setComment('');
      setRating(5);
      setSubmitSuccess(true);
      window.setTimeout(() => setSubmitSuccess(false), 5000);
    } catch {
      setSubmitError('Could not post your review right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="reviews" className="py-16 sm:py-24 border-t border-[#1F4D3A]/12 bg-[#F6F0E1]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-mono font-semibold text-[#8C681B] mb-2">
              Customer Reviews
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#122E22] text-balance">
              Share your experience{' '}
              <span className="gold-text-highlight">with our studio.</span>
            </h2>
          </div>

          {averageRating !== null ? (
            <div className="bg-[#FCF9F1] border border-[#C9A44C]/45 rounded-2xl px-5 py-3.5 flex items-center gap-4 shrink-0">
              <div>
                <p className="font-mono text-2xl font-bold gold-text-highlight tabular-nums">
                  {averageRating} / 5.0
                </p>
                <p className="text-xs text-[#15201B]/65 font-mono tabular-nums">
                  Based on {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}
                </p>
              </div>
              <div className="flex items-center gap-0.5 text-[#C9A44C]" aria-hidden="true">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </div>
            </div>
          ) : (
            <p className="text-sm sm:text-base text-[#15201B]/78 max-w-md leading-relaxed">
              Liked our videos, posters, or web design? Leave an{' '}
              <span className="text-mark-gold font-medium text-[#122E22]">honest rating</span>{' '}
              and help others discover Shubham Digital Studio.
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 5 Columns: Leave a Review Form */}
          <div className="lg:col-span-5 bg-[#122E22] text-[#F6F0E1] rounded-2xl border border-[#C9A44C]/40 p-6 sm:p-7 shadow-[0_20px_50px_-20px_rgba(18,46,34,0.35)]">
            <h3 className="font-display text-xl font-bold text-[#F6F0E1] mb-1">
              Write a Review
            </h3>
            <p className="text-xs sm:text-sm text-[#F6F0E1]/72 mb-5">
              Anyone who likes our work can leave a rating and quick note below.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <p className="text-xs font-semibold text-[#F6F0E1]/88 mb-2">Your Rating *</p>
                <div
                  role="radiogroup"
                  aria-label="Star rating"
                  className="inline-flex items-center gap-1.5 bg-[#0D2219] border border-[#F6F0E1]/12 rounded-xl p-2"
                >
                  {[1, 2, 3, 4, 5].map((value) => {
                    const active = value <= rating;
                    return (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={rating === value}
                        aria-label={`${value} ${value === 1 ? 'star' : 'stars'}`}
                        onClick={() => setRating(value)}
                        className="w-9 h-9 rounded-lg flex items-center justify-center transition-transform hover:scale-110 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9A44C]"
                      >
                        <Star
                          className={`w-5 h-5 transition-colors ${
                            active
                              ? 'text-[#E6CA7E] fill-[#E6CA7E]'
                              : 'text-[#F6F0E1]/25 hover:text-[#E6CA7E]/70'
                          }`}
                        />
                      </button>
                    );
                  })}
                  <span className="ml-2 pr-1 font-mono text-xs text-[#E6CA7E] tabular-nums">
                    {rating}/5
                  </span>
                </div>
              </div>

              <div>
                <label
                  htmlFor="review-name"
                  className="block text-xs font-semibold text-[#F6F0E1]/88 mb-1.5"
                >
                  Your Name *
                </label>
                <input
                  id="review-name"
                  type="text"
                  required
                  maxLength={80}
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  placeholder="Enter your name"
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0D2219] border border-[#F6F0E1]/18 text-sm text-[#F6F0E1] placeholder:text-[#F6F0E1]/40 focus:outline-none focus:border-[#C9A44C]"
                />
              </div>

              <div>
                <label
                  htmlFor="review-service"
                  className="block text-xs font-semibold text-[#F6F0E1]/88 mb-1.5"
                >
                  Service / Category
                </label>
                <select
                  id="review-service"
                  value={serviceUsed}
                  onChange={(e) => setServiceUsed(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-[#0D2219] border border-[#F6F0E1]/18 text-sm text-[#F6F0E1] focus:outline-none focus:border-[#C9A44C]"
                >
                  {STUDIO_SERVICES.map((svc) => (
                    <option key={svc.id} value={svc.name}>
                      {svc.name}
                    </option>
                  ))}
                  <option value="General Studio Experience">General Studio Experience</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="review-comment"
                  className="block text-xs font-semibold text-[#F6F0E1]/88 mb-1.5"
                >
                  Your Feedback *
                </label>
                <textarea
                  id="review-comment"
                  rows={3}
                  required
                  minLength={5}
                  maxLength={500}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share what you liked about our videos, designs, or website..."
                  className="w-full px-3.5 py-3 rounded-xl bg-[#0D2219] border border-[#F6F0E1]/18 text-sm text-[#F6F0E1] placeholder:text-[#F6F0E1]/40 focus:outline-none focus:border-[#C9A44C]"
                />
              </div>

              {submitError && (
                <p
                  role="alert"
                  className="rounded-xl bg-[#E11D48]/15 border border-[#E11D48]/40 px-3.5 py-2.5 text-xs text-[#FECDD3]"
                >
                  {submitError}
                </p>
              )}

              {submitSuccess && (
                <div
                  role="status"
                  className="rounded-xl bg-[#C9A44C]/18 border border-[#C9A44C]/45 px-3.5 py-2.5 text-xs sm:text-sm text-[#E6CA7E] flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Thank you! Your review has been posted.</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[46px] px-5 py-2.5 rounded-lg bg-[#C9A44C] text-[#122E22] text-sm font-bold hover:bg-[#E6CA7E] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Posting Review...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Submit Review</span>
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Right 7 Columns: Live Reviews Grid */}
          <div className="lg:col-span-7">
            {loading ? (
              <div className="bg-[#FCF9F1] border border-[#1F4D3A]/12 rounded-2xl p-10 text-center text-sm text-[#15201B]/65">
                Loading studio reviews...
              </div>
            ) : reviews.length === 0 ? (
              <div className="bg-[#FCF9F1] border border-[#C9A44C]/38 rounded-2xl p-8 sm:p-10 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#F6F0E1] border border-[#C9A44C]/45 text-[#8C681B] mx-auto flex items-center justify-center">
                  <MessageSquareQuote className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#122E22]">
                  No reviews posted yet
                </h3>
                <p className="text-sm text-[#15201B]/72 max-w-md mx-auto leading-relaxed">
                  Real feedback from visitors and clients appears here automatically—no fake
                  testimonials. Use the form on the left to leave the first review!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {reviews.map((item) => (
                  <article
                    key={item.id}
                    className="bg-[#FCF9F1] border border-[#1F4D3A]/12 hover:border-[#C9A44C]/65 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className="flex items-center gap-0.5 text-[#C9A44C]"
                          aria-label={`${item.rating} out of 5 stars`}
                        >
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < item.rating ? 'fill-current' : 'text-[#1F4D3A]/15'
                              }`}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        <span className="font-mono text-[11px] text-[#15201B]/58 tabular-nums">
                          {formatReviewDate(item.createdAt)}
                        </span>
                      </div>

                      <p className="text-sm text-[#15201B]/85 leading-relaxed whitespace-pre-line">
                        &ldquo;{item.comment}&rdquo;
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#1F4D3A]/10 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="w-8 h-8 rounded-full bg-[#1F4D3A] text-[#E6CA7E] font-display text-xs font-bold flex items-center justify-center shrink-0">
                          {item.reviewerName[0]?.toUpperCase() || 'R'}
                        </div>
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold text-[#122E22] truncate">
                            {item.reviewerName}
                          </p>
                          <p className="text-xs text-[#8C681B] font-medium truncate">
                            {item.serviceUsed}
                          </p>
                        </div>
                      </div>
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
