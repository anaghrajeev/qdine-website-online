'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { QDINE_APP_BASE_URL } from '@/lib/config';
import {
  ANNUAL_SAVINGS_PERCENT,
  BillingCycle,
  POS_PLANS,
  PRINTER_OPTIONS,
  PlanTier,
  PrinterVariant,
  ProductType,
  STANDALONE_PRODUCTS,
  TRIAL_DAYS,
  formatINR,
} from '@/lib/pricing';

function OnboardingContent() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState<1 | 2>(1);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

const TRIAL_DAYS = 14;
const ANNUAL_SAVINGS_PCT = 20;

const POS_TIERS: Record<
  PlanTier,
  {
    id: PlanTier;
    name: string;
    recommended?: boolean;
    annual: number;
    monthly: number;
    shortDesc: string;
    desktopBullets: string[];
    tabletBullets: string[];
  }
> = {
  PREMIUM: {
    id: 'PREMIUM',
    name: 'Premium',
    recommended: true,
    annual: 9999,
    monthly: Math.round((9999 * 1.25) / 12), // 1042
    shortDesc: 'Everything included',
    desktopBullets: [
      'Inventory & stock',
      'Loyalty & offers',
      'Finance & reports',
      '30 AI credits/mo',
    ],
    tabletBullets: [
      'Inventory & stock alerts',
      'Loyalty & offers',
      'Finance & GST reports',
      '30 AI credits every month',
    ],
  },
  ESSENTIAL: {
    id: 'ESSENTIAL',
    name: 'Essential',
    annual: 6999,
    monthly: Math.round((6999 * 1.25) / 12), // 729
    shortDesc: 'Core features',
    desktopBullets: [
      'Core POS & billing',
      'Tables & QR ordering',
      '10 AI credits/mo',
    ],
    tabletBullets: [
      'Core POS & table management',
      'Digital menu & QR ordering',
      'Sales reports & GST bills',
      '10 AI credits every month',
    ],
  },
};

const STANDALONE_META: Record<
  Exclude<ProductType, 'POS'>,
  {
    id: Exclude<ProductType, 'POS'>;
    eyebrow: string;
    name: string;
    title: string;
    desktopDesc: string;
    tabletDesc: string;
    mobileDesc: string;
    annual: number;
    monthly: number;
    icon: string;
    iconBg: string;
    iconColor: string;
    eyebrowColor: string;
    features: string[];
    note: string;
  }
> = {
  DIGITAL_MENU: {
    id: 'DIGITAL_MENU',
    eyebrow: 'DIGITAL MENU',
    name: 'Digital Menu',
    title: 'Just a digital menu',
    desktopDesc: 'QR menu your guests scan at the table',
    tabletDesc: 'QR menu guests scan at the table',
    mobileDesc: 'QR menu guests scan',
    annual: 1999,
    monthly: Math.round((1999 * 1.25) / 12), // 208
    icon: 'qr_code_2',
    iconBg: 'bg-[#fff2d6]',
    iconColor: 'text-[#d98a00]',
    eyebrowColor: 'text-[#c97f00]',
    features: [
      'Custom-branded QR digital menu',
      'Instant price & item updates',
      'Dietary tags, variants & photos',
      'Zero app download for guests',
    ],
    note: 'View-only menu. Online ordering, POS & table billing are in POS plans.',
  },
  QUEUE_MANAGEMENT: {
    id: 'QUEUE_MANAGEMENT',
    eyebrow: 'QUEUE MANAGEMENT',
    name: 'Queue Management',
    title: 'Manage my waiting queue',
    desktopDesc: 'Live tokens & SMS paging',
    tabletDesc: 'Tokens, waitlist, SMS paging',
    mobileDesc: 'Tokens & SMS paging',
    annual: 3999,
    monthly: Math.round((3999 * 1.25) / 12), // 417
    icon: 'groups',
    iconBg: 'bg-[#e6eeff]',
    iconColor: 'text-[#2563eb]',
    eyebrowColor: 'text-[#2563eb]',
    features: [
      'Digital waitlist & token numbers',
      'Live lobby queue display screen',
      'Instant SMS/OTP guest paging',
      'Track pending, seated & cancelled',
    ],
    note: 'Standalone waitlist tool. POS, ordering & billing are in POS plans.',
  },
};

function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

/**
 * Renders the site's actual `public/images/nav-logo.png` wordmark asset
 * cropped tightly to its opaque bounding box (x=54..446, y=183..361 of 500x500)
 * and tinted to exact brand green #0a714e using CSS mask-image.
 */
function QdineWordmark({ height = 34 }: { height?: number }) {
  const width = Math.round(height * (393 / 179));
  return (
    <span
      className="relative inline-block overflow-hidden align-middle select-none flex-shrink-0"
      style={{ width: `${width}px`, height: `${height}px` }}
      role="img"
      aria-label="Qdine"
    >
      <span
        className="absolute block bg-[#0a714e]"
        style={{
          width: `${(500 / 393) * 100}%`,
          height: `${(500 / 179) * 100}%`,
          left: `${-(54 / 393) * 100}%`,
          top: `${-(183 / 179) * 100}%`,
          WebkitMaskImage: "url('/images/nav-logo.png')",
          maskImage: "url('/images/nav-logo.png')",
          WebkitMaskSize: '100% 100%',
          maskSize: '100% 100%',
          WebkitMaskRepeat: 'no-repeat',
          maskRepeat: 'no-repeat',
        }}
      />
    </span>
  );
}

function Stepper({
  step,
  onSelectStep,
  dashed = true,
}: {
  step: 1 | 2 | 3;
  onSelectStep: (target: 1 | 2) => void;
  dashed?: boolean;
}) {
  const items: { num: 1 | 2 | 3; label: string }[] = [
    { num: 1, label: 'Plan' },
    { num: 2, label: 'Details' },
    { num: 3, label: 'Done' },
  ];

  return (
    <div className="flex items-center gap-2 sm:gap-3" aria-label="Onboarding progress">
      {items.map((item, idx) => {
        const isActive = step === item.num;
        const isDone = step > item.num;
        const canClick = item.num < step && step !== 3;

        return (
          <div key={item.num} className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              disabled={!canClick}
              onClick={() => canClick && onSelectStep(item.num as 1 | 2)}
              className={`flex items-center gap-2 text-[13px] transition-colors ${
                canClick ? 'cursor-pointer hover:opacity-80' : 'cursor-default'
              }`}
            >
              <span
                className={`w-6 h-6 rounded-full flex items-center justify-center text-[11.5px] font-bold transition-colors ${
                  isActive
                    ? 'bg-[#0a714e] text-white shadow-xs'
                    : isDone
                    ? 'bg-[#0a714e]/15 text-[#0a714e]'
                    : 'bg-white text-[#8c9a92] border border-[#dce4df]'
                }`}
              >
                {isDone ? (
                  <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                ) : (
                  item.num
                )}
              </span>
              <span
                className={`font-semibold ${
                  isActive
                    ? 'text-[#0a714e]'
                    : isDone
                    ? 'text-[#2b4238]'
                    : 'text-[#8c9a92]'
                }`}
              >
                {item.label}
              </span>
            </button>

            {idx < items.length - 1 && (
              <span
                className={`w-6 sm:w-8 ${
                  dashed
                    ? `border-t-[1.5px] border-dashed ${
                        step > item.num ? 'border-[#0a714e]' : 'border-[#d0dbd4]'
                      }`
                    : `h-[1.5px] ${step > item.num ? 'bg-[#0a714e]' : 'bg-[#d0dbd4]'}`
                }`}
              />
            )}
          </div>
        );
      })}
    </div>
  );
}

function BillingToggle({
  value,
  onChange,
  fullWidth = false,
}: {
  value: BillingCycle;
  onChange: (next: BillingCycle) => void;
  fullWidth?: boolean;
}) {
  const isAnnual = value === 'ANNUALLY';
  return (
    <div
      className={`inline-flex items-center p-1 rounded-full bg-[#eef3f0] border border-[#e3eae6] ${
        fullWidth ? 'w-full grid grid-cols-2' : ''
      }`}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onChange('ANNUALLY');
        }}
        className={`flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
          isAnnual
            ? 'bg-[#0a714e] text-white shadow-xs'
            : 'text-[#4c5c54] hover:text-[#16261f]'
        }`}
      >
        <span>Annual</span>
        <span
          className={`text-[10.5px] font-bold px-1.5 py-0.5 rounded-full leading-none ${
            isAnnual ? 'bg-white/20 text-white' : 'bg-[#0a714e]/10 text-[#0a714e]'
          }`}
        >
          -{ANNUAL_SAVINGS_PCT}%
        </span>
      </button>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onChange('MONTHLY');
        }}
        className={`flex items-center justify-center rounded-full px-4 py-1.5 text-[12.5px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
          !isAnnual
            ? 'bg-[#0a714e] text-white shadow-xs'
            : 'text-[#4c5c54] hover:text-[#16261f]'
        }`}
      >
        Monthly
      </button>
    </div>
  );
}

function OnboardingContent() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showGstInfo, setShowGstInfo] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [redirectUrl, setRedirectUrl] = useState('');

  // OTP State
  const [otpSent, setOtpSent] = useState(false);
  const [otpEmail, setOtpEmail] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const [formData, setFormData] = useState({
    product: 'POS' as ProductType,
    plan: 'PREMIUM' as PlanTier,
    billing_cycle: 'ANNUALLY' as BillingCycle,
    name: '',
    admin_email: '',
    admin_password: '',
    email_verification_otp: '',
    phone: '',
  });

  // Read URL params if coming from pricing/links
  useEffect(() => {
    const productParam = searchParams.get('product')?.toUpperCase();
    const planParam = searchParams.get('plan')?.toUpperCase();
    const billingParam = searchParams.get('billing')?.toUpperCase();

    setFormData((prev) => ({
      ...prev,
      product:
        productParam === 'DIGITAL_MENU' ||
        productParam === 'QUEUE_MANAGEMENT' ||
        productParam === 'POS'
          ? (productParam as ProductType)
          : prev.product,
      plan:
        planParam === 'ESSENTIAL' || planParam === 'PREMIUM'
          ? (planParam as PlanTier)
          : prev.plan,
      billing_cycle:
        billingParam === 'MONTHLY'
          ? 'MONTHLY'
          : billingParam === 'ANNUAL' || billingParam === 'ANNUALLY'
          ? 'ANNUALLY'
          : prev.billing_cycle,
    }));
  }, [searchParams]);

  // Cooldown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Auto-redirect after Step 3 confirmation
  useEffect(() => {
    if (step !== 3 || !redirectUrl) return;
    const timer = setTimeout(() => {
      window.location.href = redirectUrl;
    }, 2400);
    return () => clearTimeout(timer);
  }, [step, redirectUrl]);

  const isAnnual = formData.billing_cycle === 'ANNUALLY';
  const periodLabel = isAnnual ? '/yr' : '/mo';
  const activePos = POS_TIERS[formData.plan];
  const otherPosTier: PlanTier = formData.plan === 'PREMIUM' ? 'ESSENTIAL' : 'PREMIUM';
  const otherPos = POS_TIERS[otherPosTier];
  const activeStandalone =
    formData.product !== 'POS' ? STANDALONE_META[formData.product] : null;

  const activePrice =
    formData.product === 'POS'
      ? isAnnual
        ? activePos.annual
        : activePos.monthly
      : isAnnual
      ? activeStandalone!.annual
      : activeStandalone!.monthly;

  const otherPosPrice = isAnnual ? otherPos.annual : otherPos.monthly;

  const ctaLabel =
    formData.product === 'POS'
      ? `Start my ${TRIAL_DAYS} free days`
      : `Continue with ${activeStandalone!.name}`;

  const submitLabel =
    formData.product === 'POS'
      ? `Start my ${TRIAL_DAYS} free days`
      : 'Create my account';

  const handleEmailChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      admin_email: value,
      email_verification_otp:
        otpSent && value !== otpEmail ? '' : prev.email_verification_otp,
    }));
    if (otpSent && value !== otpEmail) {
      setOtpSent(false);
      setCooldown(0);
      setSuccessMessage('');
    }
  };

  const handleSendOtp = async () => {
    setError('');
    setSuccessMessage('');

    if (!formData.admin_email) {
      setError('Please enter your email address first.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.admin_email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setSendingOtp(true);
    try {
      const res = await fetch('/api/auth/send-verification-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.admin_email,
          restaurant_name: formData.name || 'My Restaurant',
        }),
      });
      const data = await res.json();

      if (res.ok && data.success !== false) {
        setOtpSent(true);
        setOtpEmail(formData.admin_email);
        setCooldown(30);
        setSuccessMessage('Verification code sent! Check your inbox.');
      } else {
        setError(data.error || data.message || 'Failed to send verification code.');
      }
    } catch (err) {
      console.error('OTP Send error:', err);
      setError('Network error while requesting verification code.');
    } finally {
      setSendingOtp(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMessage('');

    if (!formData.email_verification_otp || formData.email_verification_otp.length !== 6) {
      setError('Please enter the 6-digit email verification code.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: formData.name,
        admin_email: formData.admin_email,
        admin_password: formData.admin_password,
        email_verification_otp: formData.email_verification_otp,
        product: formData.product,
        plan: formData.product === 'POS' ? formData.plan : undefined,
        billing_cycle: formData.billing_cycle,
        phone: formData.phone || undefined,
      };

      const res = await fetch('/api/onboarding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (res.ok && data.success !== false) {
        const token = data.token || data?.data?.token;
        const rawPortalUrl =
          data?.data?.urls?.admin_portal || data?.redirect_url || data?.url;
        let targetUrl = '';

        if (rawPortalUrl) {
          if (rawPortalUrl.startsWith('http')) {
            targetUrl = rawPortalUrl;
          } else {
            const path = rawPortalUrl.startsWith('/') ? rawPortalUrl : `/${rawPortalUrl}`;
            targetUrl = `${QDINE_APP_BASE_URL}${path}`;
          }
        } else {
          const slug = data?.data?.restaurant?.slug || data?.data?.slug || data?.slug;
          if (slug) {
            targetUrl = `${QDINE_APP_BASE_URL}/${slug}/admin/login`;
          } else {
            targetUrl = `${QDINE_APP_BASE_URL}/admin`;
          }
        }

        let finalUrl = targetUrl;
        if (token && targetUrl) {
          try {
            const urlObj = new URL(targetUrl);
            urlObj.searchParams.set('token', token);
            urlObj.searchParams.set('auth_token', token);
            finalUrl = urlObj.toString();
          } catch {
            const separator = targetUrl.includes('?') ? '&' : '?';
            finalUrl = `${targetUrl}${separator}token=${encodeURIComponent(token)}&auth_token=${encodeURIComponent(token)}`;
          }
        }

        setRedirectUrl(finalUrl);
        setStep(3);
      } else {
        setError(data.error || data.message || 'Failed to create restaurant');
      }
    } catch (err) {
      console.error('Registration error:', err);
      setError('Network error connecting to onboarding service');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-[100dvh] flex flex-col relative overflow-x-hidden"
      style={{
        fontFamily: 'var(--font-display), var(--font-label), "Plus Jakarta Sans", sans-serif',
        background: `
          radial-gradient(ellipse 65% 55% at 8% 12%, rgba(16, 185, 129, 0.11), transparent 68%),
          radial-gradient(ellipse 55% 50% at 92% 88%, rgba(10, 113, 78, 0.10), transparent 65%),
          radial-gradient(ellipse 50% 45% at 84% 14%, rgba(167, 243, 208, 0.14), transparent 62%),
          radial-gradient(ellipse 45% 40% at 20% 90%, rgba(167, 243, 208, 0.10), transparent 60%),
          #f9fcfb
        `,
      }}
    >
      {/* ========================================================= */}
      {/* HEADER — adapts to Mobile / Tablet / Desktop references   */}
      {/* ========================================================= */}
      <header className="w-full relative z-20 flex-shrink-0">
        {/* Desktop Header (lg+) */}
        <div className="hidden lg:flex items-center justify-between max-w-[1280px] mx-auto px-8 xl:px-12 h-[76px]">
          <Link href="/" aria-label="Qdine home" className="hover:opacity-85 transition-opacity">
            <QdineWordmark height={34} />
          </Link>

          <Stepper step={step} onSelectStep={(t) => { setError(''); setStep(t); }} dashed />

          <div className="text-[13.5px] text-[#526059] font-medium">
            Already have an account?{' '}
            <Link href="/login" className="text-[#111e18] font-bold underline underline-offset-4 hover:text-[#0a714e] transition-colors ml-1">
              Log in
            </Link>
          </div>
        </div>

        {/* Tablet Header (md..lg) */}
        <div className="hidden md:flex lg:hidden items-center justify-between max-w-[960px] mx-auto px-7 h-[72px]">
          <Link href="/" aria-label="Qdine home" className="hover:opacity-85 transition-opacity">
            <QdineWordmark height={32} />
          </Link>

          <Stepper step={step} onSelectStep={(t) => { setError(''); setStep(t); }} dashed={false} />

          <Link href="/login" className="text-[14px] text-[#0a714e] font-bold hover:underline">
            Log in
          </Link>
        </div>

        {/* Mobile Header (<md) */}
        <div className="flex md:hidden items-center justify-between px-4 pt-4 pb-2">
          {step === 2 ? (
            <button
              type="button"
              onClick={() => {
                setError('');
                setStep(1);
              }}
              aria-label="Back to plan selection"
              className="w-10 h-10 rounded-full bg-white border border-[#e2eae5] shadow-2xs flex items-center justify-center text-[#0a714e] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">chevron_left</span>
            </button>
          ) : (
            <Link
              href="/"
              aria-label="Back to home"
              className="w-10 h-10 rounded-full bg-white border border-[#e2eae5] shadow-2xs flex items-center justify-center text-[#0a714e]"
            >
              <span className="material-symbols-outlined text-[20px]">chevron_left</span>
            </Link>
          )}

          <Link href="/" aria-label="Qdine home">
            <QdineWordmark height={30} />
          </Link>

          <span className="text-[12.5px] font-medium text-[#5f6f67] min-w-[68px] text-right">
            {step === 3 ? 'Done' : `Step ${step} of 2`}
          </span>
        </div>
      </header>

      {/* ========================================================= */}
      {/* STEP 1: PRODUCT & PLAN SELECTION                          */}
      {/* ========================================================= */}
      {step === 1 && (
        <div className="flex-1 flex flex-col">
          {/* ---------------- DESKTOP (lg+) ---------------- */}
          <div className="hidden lg:flex flex-1 flex-col items-center justify-center px-8 pb-8 pt-2">
            <div className="text-center mb-7">
              <h1 className="font-serif text-[44px] xl:text-[50px] font-semibold text-[#111e18] tracking-[-0.02em] leading-[1.08] mb-2">
                What does your restaurant need?
              </h1>
              <p className="text-[15.5px] text-[#526059] font-normal">
                One decision, zero confusion. Switch or add more anytime.
              </p>
            </div>

            {/* 3 Product Cards Row */}
            <div className="grid grid-cols-3 gap-4 w-full max-w-[820px] mb-5">
              {/* POS SYSTEM */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => setFormData({ ...formData, product: 'POS' })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setFormData({ ...formData, product: 'POS' });
                  }
                }}
                className={`relative rounded-[20px] p-5 text-left transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[192px] ${
                  formData.product === 'POS'
                    ? 'bg-gradient-to-b from-[#eff8f3] to-[#f8fdfb] border-[1.5px] border-[#0a714e] shadow-[0_12px_30px_-16px_rgba(10,113,78,0.28)]'
                    : 'bg-white border border-[#e3eae6] hover:border-[#b9ccc1] shadow-[0_4px_16px_-10px_rgba(16,40,30,0.08)]'
                }`}
              >
                {formData.product === 'POS' && (
                  <span className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-[#0a714e] text-white flex items-center justify-center shadow-md ring-2 ring-white">
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                )}

                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#d9f0e4] text-[#0a714e] flex items-center justify-center flex-shrink-0">
                        <span className="material-symbols-outlined text-[21px]">point_of_sale</span>
                      </div>
                      <div className="min-w-0">
                        <div className="text-[10.5px] font-bold tracking-[0.06em] uppercase text-[#0a714e] mb-0.5">
                          POS System
                        </div>
                        <h2 className="text-[17px] font-bold text-[#111e18] leading-[1.2] tracking-[-0.01em]">
                          Run my whole restaurant
                        </h2>
                      </div>
                    </div>
                    {formData.product !== 'POS' && (
                      <span className="w-5 h-5 rounded-full border-[1.5px] border-[#cbd6d0] flex-shrink-0 mt-0.5" />
                    )}
                  </div>
                  <p className="text-[12.5px] text-[#5c6b63] leading-[1.45] pl-[52px]">
                    Orders, tables, billing, inventory — all in one place
                  </p>
                </div>

                <div className="mt-4 flex flex-col items-start gap-1.5">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#0a714e] text-white text-[10px] font-bold tracking-[0.04em] uppercase">
                    {TRIAL_DAYS} Days Free
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#dff3e8] text-[#0a714e] text-[11px] font-semibold">
                    <span className="text-[10px]">✦</span> Most restaurants choose this
                  </span>
                </div>
              </div>

              {/* DIGITAL MENU & QUEUE MANAGEMENT */}
              {Object.values(STANDALONE_META).map((product) => {
                const selected = formData.product === product.id;
                const price = isAnnual ? product.annual : product.monthly;
                return (
                  <div
                    key={product.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setFormData({ ...formData, product: product.id })}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setFormData({ ...formData, product: product.id });
                      }
                    }}
                    className={`relative rounded-[20px] p-5 text-left transition-all duration-200 cursor-pointer flex flex-col justify-between min-h-[192px] ${
                      selected
                        ? 'bg-gradient-to-b from-[#eff8f3] to-[#f8fdfb] border-[1.5px] border-[#0a714e] shadow-[0_12px_30px_-16px_rgba(10,113,78,0.28)]'
                        : 'bg-white border border-[#e3eae6] hover:border-[#b9ccc1] shadow-[0_4px_16px_-10px_rgba(16,40,30,0.08)]'
                    }`}
                  >
                    {selected && (
                      <span className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-[#0a714e] text-white flex items-center justify-center shadow-md ring-2 ring-white">
                        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
                    )}

                    <div>
                      <div className="flex items-start justify-between gap-2 mb-3">
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-xl ${product.iconBg} ${product.iconColor} flex items-center justify-center flex-shrink-0`}>
                            <span className="material-symbols-outlined text-[21px]">{product.icon}</span>
                          </div>
                          <div className="min-w-0">
                            <div className={`text-[10.5px] font-bold tracking-[0.06em] uppercase ${product.eyebrowColor} mb-0.5`}>
                              {product.eyebrow}
                            </div>
                            <h2 className="text-[17px] font-bold text-[#111e18] leading-[1.2] tracking-[-0.01em]">
                              {product.title}
                            </h2>
                          </div>
                        </div>
                        {!selected && (
                          <span className="w-5 h-5 rounded-full border-[1.5px] border-[#cbd6d0] flex-shrink-0 mt-0.5" />
                        )}
                      </div>
                      <p className="text-[12.5px] text-[#5c6b63] leading-[1.45] pl-[52px]">
                        {product.desktopDesc}
                      </p>
                    </div>

                    <div className="mt-4 flex items-baseline gap-0.5">
                      <span className="text-[28px] font-bold text-[#111e18] tracking-tight leading-none">
                        {formatINR(price)}
                      </span>
                      <span className="text-[14px] font-medium text-[#5c6b63]">
                        {periodLabel}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Unified Plan Sub-Panel */}
            <div className="w-full max-w-[820px] bg-white rounded-[20px] border border-[#e3eae6] shadow-[0_14px_40px_-20px_rgba(10,113,78,0.14)] overflow-hidden mb-7">
              <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#edf2ef]">
                <div className="flex items-center gap-2 text-[12.5px]">
                  <span className="font-semibold tracking-[0.06em] uppercase text-[#7b8b82]">
                    Your Plan —
                  </span>
                  <span className="font-bold text-[#111e18]">
                    {formData.product === 'POS' ? 'POS System' : activeStandalone!.name}
                  </span>
                </div>

                <BillingToggle
                  value={formData.billing_cycle}
                  onChange={(cycle) => setFormData({ ...formData, billing_cycle: cycle })}
                />
              </div>

              {formData.product === 'POS' ? (
                <div className="grid grid-cols-2 gap-3.5 p-4">
                  {(['PREMIUM', 'ESSENTIAL'] as PlanTier[]).map((tierKey) => {
                    const tier = POS_TIERS[tierKey];
                    const selected = formData.plan === tierKey;
                    const price = isAnnual ? tier.annual : tier.monthly;
                    return (
                      <div
                        key={tierKey}
                        role="button"
                        tabIndex={0}
                        onClick={() => setFormData({ ...formData, plan: tierKey })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setFormData({ ...formData, plan: tierKey });
                          }
                        }}
                        className={`rounded-[16px] p-5 text-left transition-all duration-200 cursor-pointer flex flex-col justify-between ${
                          selected
                            ? 'bg-gradient-to-b from-[#eaf6ef] to-[#f4fbf7] border-[1.5px] border-[#0a714e]'
                            : 'bg-white border border-[#e6ece8] hover:border-[#c3d3ca]'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[15px] font-bold text-[#111e18]">{tier.name}</span>
                            {tier.recommended && (
                              <span className="text-[10px] font-bold tracking-[0.05em] uppercase px-2.5 py-0.5 rounded-full bg-[#dff2e7] text-[#0a714e]">
                                Recommended
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-2 mb-3.5">
                            <div className="flex items-baseline gap-0.5">
                              <span className="text-[30px] font-bold text-[#111e18] tracking-tight leading-none">
                                {formatINR(price)}
                              </span>
                              <span className="text-[14px] font-medium text-[#5c6b63]">
                                {periodLabel}
                              </span>
                            </div>
                            {selected && (
                              <svg className="w-5 h-5 text-[#0a714e]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.8}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            )}
                          </div>

                          <ul className="space-y-1.5">
                            {tier.desktopBullets.map((b) => (
                              <li
                                key={b}
                                className={`flex items-center gap-2 text-[13px] ${
                                  selected ? 'text-[#1c3228] font-medium' : 'text-[#5b6a62]'
                                }`}
                              >
                                <span
                                  className={`material-symbols-outlined text-[16px] flex-shrink-0 ${
                                    selected ? 'text-[#0a714e]' : 'text-[#a3b5ab]'
                                  }`}
                                >
                                  check_circle
                                </span>
                                <span>{b}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {tierKey === 'ESSENTIAL' && (
                          <div className="relative mt-4 pt-3 border-t border-[#eef2ef] flex items-center justify-end gap-1.5 text-[11.5px] text-[#73827a] font-medium">
                            <span>
                              {isAnnual ? 'Billed annually' : 'Billed monthly'} · GST included
                            </span>
                            <button
                              type="button"
                              aria-label="Pricing details"
                              onClick={(e) => {
                                e.stopPropagation();
                                setShowGstInfo((v) => !v);
                              }}
                              onMouseEnter={() => setShowGstInfo(true)}
                              onMouseLeave={() => setShowGstInfo(false)}
                              className="w-4 h-4 rounded-full border border-[#b7c4bc] text-[#73827a] flex items-center justify-center text-[10px] font-bold hover:border-[#0a714e] hover:text-[#0a714e] cursor-pointer"
                            >
                              ?
                            </button>
                            {showGstInfo && (
                              <div className="absolute bottom-7 right-0 z-30 w-64 bg-[#111e18] text-white text-[11.5px] leading-relaxed rounded-xl p-3 shadow-lg text-left font-normal">
                                All prices are <b>GST inclusive</b> and per outlet. Monthly plans are 25% above the annual rate ÷ 12, so annual saves {ANNUAL_SAVINGS_PCT}%.
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-6 flex items-center justify-between gap-8">
                  <div className="flex-1">
                    <div className="flex items-baseline gap-1 mb-3">
                      <span className="text-[34px] font-bold text-[#111e18] tracking-tight leading-none">
                        {formatINR(activePrice)}
                      </span>
                      <span className="text-[15px] font-medium text-[#5c6b63]">{periodLabel}</span>
                      <span className="text-[12.5px] text-[#73827a] ml-2">
                        {isAnnual ? 'Billed annually' : 'Billed monthly'} · GST included · Per outlet
                      </span>
                    </div>
                    <ul className="grid grid-cols-2 gap-x-6 gap-y-2 mb-3">
                      {activeStandalone!.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2 text-[13px] text-[#1c3228] font-medium">
                          <span className="material-symbols-outlined text-[16px] text-[#0a714e] flex-shrink-0">
                            check_circle
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                    <p className="text-[12px] text-[#6d7d74]">{activeStandalone!.note}</p>
                  </div>
                </div>
              )}
            </div>
                          );
                        })}
                      </div>

            {/* Primary CTA */}
            <button
              type="button"
              onClick={() => {
                setError('');
                setStep(2);
              }}
              className="bg-[#0a714e] hover:bg-[#085a3e] active:scale-[0.99] text-white px-10 py-3.5 rounded-full font-semibold text-[16px] transition-all shadow-[0_12px_28px_-10px_rgba(10,113,78,0.55)] inline-flex items-center gap-2 cursor-pointer mb-2.5"
            >
              <span>{ctaLabel}</span>
              <span className="material-symbols-outlined text-[19px]">arrow_forward</span>
            </button>

            <p className="text-[12.5px] text-[#6d7d74] mb-5">
              {formData.product === 'POS'
                ? 'No card. No charge today. Cancel in one tap.'
                : 'GST included · Per outlet · Upgrade to POS anytime.'}
            </p>

            {/* Trust Row */}
            <div className="flex items-center justify-center gap-7 text-[12.5px] font-semibold text-[#1e352b]">
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[17px] text-[#0a714e]">verified_user</span>
                GST included
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[17px] text-[#0a714e]">settings</span>
                Free setup
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="material-symbols-outlined text-[17px] text-[#0a714e]">chat</span>
                Hindi + English support
              </span>
            </div>
          </div>

          {/* ---------------- TABLET (md..lg) ---------------- */}
          <div className="hidden md:grid lg:hidden flex-1 max-w-[940px] w-full mx-auto px-7 pt-6 pb-10 grid-cols-[1.14fr_0.96fr] gap-7 items-center">
            {/* Left Column: Headline + Stacked Cards */}
            <div>
              <h1 className="font-serif text-[42px] font-medium text-[#0c4632] tracking-[-0.02em] leading-[1.05] mb-3">
                What does your
                <br />
                restaurant need?
              </h1>
              <p className="text-[15px] text-[#526059] mb-6">
                Pick one to start. Switch anytime.
              </p>

              <div className="space-y-3">
                {/* POS Card */}
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, product: 'POS' })}
                  className={`w-full rounded-[18px] p-4 flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${
                    formData.product === 'POS'
                      ? 'bg-[#ecf7f1] border-[1.5px] border-[#0a714e] shadow-[0_8px_22px_-12px_rgba(10,113,78,0.28)]'
                      : 'bg-white border border-[#e3eae6] hover:border-[#b9ccc1]'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-[#d6efe1] text-[#0a714e] flex items-center justify-center flex-shrink-0">
                      <span className="material-symbols-outlined text-[22px]">point_of_sale</span>
                    </div>
                    <div className="min-w-0">
                      <div className="text-[15.5px] font-bold text-[#111e18] leading-tight mb-0.5">
                        Run my whole restaurant
                      </div>
                      <div className="text-[12.5px] text-[#5c6b63] truncate">
                        POS, QR ordering, kitchen, billing, stock
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 flex-shrink-0">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#0a714e] text-white text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
                      {TRIAL_DAYS} Days Free
                    </span>
                    <span
                      className={`w-6 h-6 rounded-full flex items-center justify-center border-[1.5px] ${
                        formData.product === 'POS'
                          ? 'bg-[#0a714e] border-[#0a714e] text-white'
                          : 'border-[#cbd6d0]'
                      }`}
                    >
                      {formData.product === 'POS' && (
                        <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </span>
                  </div>
                </button>

                {/* Standalone Cards */}
                {Object.values(STANDALONE_META).map((product) => {
                  const selected = formData.product === product.id;
                  const price = isAnnual ? product.annual : product.monthly;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, product: product.id })}
                      className={`w-full rounded-[18px] p-4 flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#ecf7f1] border-[1.5px] border-[#0a714e] shadow-[0_8px_22px_-12px_rgba(10,113,78,0.28)]'
                          : 'bg-white border border-[#e3eae6] hover:border-[#b9ccc1]'
                      }`}
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className={`w-11 h-11 rounded-xl ${product.iconBg} ${product.iconColor} flex items-center justify-center flex-shrink-0`}>
                          <span className="material-symbols-outlined text-[22px]">{product.icon}</span>
                        </div>
                        <div className="min-w-0">
                          <div className="text-[15.5px] font-bold text-[#111e18] leading-tight mb-0.5">
                            {product.title}
                          </div>
                          <div className="text-[12.5px] text-[#5c6b63] truncate">
                            {product.tabletDesc}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2.5 flex-shrink-0">
                        <span className="text-[16px] font-bold text-[#0a714e] whitespace-nowrap">
                          {formatINR(price)}
                          <span className="text-[12px] font-medium text-[#5c6b63]">{periodLabel}</span>
                        </span>
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center border-[1.5px] ${
                            selected
                              ? 'bg-[#0a714e] border-[#0a714e] text-white'
                              : 'border-[#cbd6d0]'
                          }`}
                        >
                          {selected && (
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Column: Floating Selection Summary Card */}
            <div className="bg-white/95 rounded-[24px] border border-[#e3eae6] shadow-[0_22px_50px_-24px_rgba(10,113,78,0.22)] p-6">
              <div className="text-[11.5px] font-semibold uppercase tracking-[0.06em] text-[#7b8b82] mb-3">
                Your Selection —{' '}
                <span className="text-[#0a714e] normal-case tracking-normal font-bold text-[12.5px]">
                  {formData.product === 'POS'
                    ? `POS System ${activePos.name}`
                    : activeStandalone!.name}
                </span>
              </div>
                            <p className="text-[12px] text-gray-500 leading-snug">{product.tagline}</p>
                          </div>
                        </div>

              <div className="mb-5">
                <BillingToggle
                  fullWidth
                  value={formData.billing_cycle}
                  onChange={(cycle) => setFormData({ ...formData, billing_cycle: cycle })}
                />
              </div>
                            <div className="text-[10.5px] text-gray-500 mt-0.5">{activePeriodLabel}</div>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${selected
                              ? isAmber
                                ? 'border-amber-600 bg-amber-600'
                                : 'border-blue-600 bg-blue-600'
                              : 'border-gray-300 bg-white'
                              }`}
                          >
                            {selected && <div className="w-2 h-2 rounded-full bg-white" />}
                          </div>
                        </div>
                      </div>

              <div className="flex items-center gap-2 mb-5">
                <span className="text-[44px] font-bold text-[#111e18] tracking-tight leading-none">
                  {formatINR(activePrice)}
                </span>
                <div className="flex flex-col leading-tight">
                  <span className="text-[17px] font-semibold text-[#111e18]">{periodLabel}</span>
                  <span className="text-[11.5px] text-[#6d7d74]">
                    billed {isAnnual ? 'annually' : 'monthly'}
                  </span>
                </div>
              </div>

              <ul className="space-y-2.5 mb-5">
                {(formData.product === 'POS'
                  ? activePos.tabletBullets
                  : activeStandalone!.features
                ).map((feat) => (
                  <li key={feat} className="flex items-center gap-2.5 text-[13.5px] font-medium text-[#1c3228]">
                    <span className="material-symbols-outlined text-[18px] text-[#0a714e] flex-shrink-0">
                      check_circle
                    </span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>

              {formData.product === 'POS' ? (
                <div className="pt-4 pb-5 border-t border-[#edf2ef] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCompareModal(true)}
                    className="text-[13px] text-[#526059] hover:text-[#0a714e] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span className="font-bold text-[#0a714e]">Compare</span>{' '}
                    {otherPos.name} {formatINR(otherPosPrice)}
                    {periodLabel}
                    <span className="material-symbols-outlined text-[16px] text-[#0a714e]">arrow_forward</span>
                  </button>
                </div>
              ) : (
                <p className="pt-4 pb-5 border-t border-[#edf2ef] text-[12px] text-[#6d7d74]">
                  {activeStandalone!.note}
                </p>
              )}

              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep(2);
                }}
                className="w-full bg-[#0a714e] hover:bg-[#085a3e] active:scale-[0.99] text-white py-3.5 rounded-full font-semibold text-[15.5px] transition-all shadow-[0_10px_24px_-10px_rgba(10,113,78,0.5)] inline-flex items-center justify-center gap-2 cursor-pointer mb-3"
              >
                <span>{ctaLabel}</span>
                <span className="material-symbols-outlined text-[19px]">arrow_forward</span>
              </button>

              <p className="text-[11.5px] text-[#5c6b63] text-center flex items-center justify-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-[#0a714e]">verified_user</span>
                {formData.product === 'POS'
                  ? 'No card. No charge today. Cancel in one tap.'
                  : 'GST included · Per outlet · Switch anytime.'}
              </p>
            </div>
          </div>

          {/* ---------------- MOBILE (<md) ---------------- */}
          <div className="flex md:hidden flex-1 flex-col">
            <div className="flex-1 px-5 pt-3 pb-28">
              <h1 className="font-serif text-[34px] min-[390px]:text-[38px] font-medium text-[#0a714e] tracking-[-0.02em] leading-[1.06] mb-2">
                What does your
                <br />
                restaurant need?
              </h1>
              <p className="text-[14.5px] text-[#526059] mb-5">
                Pick what fits you best — switch anytime.
              </p>

              {/* Stacked Product Cards */}
              <div className="space-y-3 mb-6">
                {/* POS */}
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, product: 'POS' })}
                  className={`w-full rounded-[18px] p-4 flex items-center gap-3 text-left transition-all cursor-pointer ${
                    formData.product === 'POS'
                      ? 'bg-[#ecf7f1] border-[1.5px] border-[#0a714e] shadow-[0_6px_18px_-12px_rgba(10,113,78,0.28)]'
                      : 'bg-white border border-[#e3eae6]'
                  }`}
                >
                  <div className="w-11 h-11 rounded-xl bg-[#d6efe1] text-[#0a714e] flex items-center justify-center flex-shrink-0">
                    <span className="material-symbols-outlined text-[22px]">point_of_sale</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-[15.5px] font-bold text-[#111e18] leading-snug">
                        Run my whole restaurant
                      </span>
                      <div className="flex items-center gap-1.5 flex-shrink-0">
                        <span className="px-2 py-0.5 rounded-full bg-[#0a714e] text-white text-[9.5px] font-bold uppercase tracking-wider whitespace-nowrap">
                          {TRIAL_DAYS} Days Free
                        </span>
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center border-[1.5px] ${
                            formData.product === 'POS'
                              ? 'bg-[#0a714e] border-[#0a714e] text-white'
                              : 'border-[#cbd6d0]'
                          }`}
                        >
                          {formData.product === 'POS' && (
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </span>
                      </div>
                    </div>
                    <p className="text-[12.5px] text-[#5c6b63] mt-0.5 leading-snug">
                      POS, QR ordering, kitchen, billing, stock
                    </p>
                  </div>
                </button>

                {/* Standalone */}
                {Object.values(STANDALONE_META).map((product) => {
                  const selected = formData.product === product.id;
                  const price = isAnnual ? product.annual : product.monthly;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, product: product.id })}
                      className={`w-full rounded-[18px] p-4 flex items-center justify-between gap-3 text-left transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#ecf7f1] border-[1.5px] border-[#0a714e] shadow-[0_6px_18px_-12px_rgba(10,113,78,0.28)]'
                          : 'bg-white border border-[#e3eae6]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className={`w-11 h-11 rounded-xl ${product.iconBg} ${product.iconColor} flex items-center justify-center flex-shrink-0`}>
                          <span className="material-symbols-outlined text-[22px]">{product.icon}</span>
                        </div>
                        <div className="min-w-0">
                          <div className="text-[15.5px] font-bold text-[#111e18] leading-snug">
                            {product.title}
                          </div>
                          <div className="text-[12.5px] text-[#5c6b63] mt-0.5">
                            {product.mobileDesc}
                          </div>
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center border-[1.5px] ${
                            selected
                              ? 'bg-[#0a714e] border-[#0a714e] text-white'
                              : 'border-[#cbd6d0]'
                          }`}
                        >
                          {selected && (
                            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                          )}
                        </span>
                        <span className="text-[15px] font-bold text-[#111e18] whitespace-nowrap leading-none">
                          {formatINR(price)}
                          <span className="text-[12px] font-medium text-[#5c6b63]">{periodLabel}</span>
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* YOUR PLAN Panel */}
              <div className="text-[11.5px] font-bold uppercase tracking-[0.08em] text-[#7b8b82] mb-2.5 pl-1">
                Your Plan
              </div>
              <div className="bg-white rounded-[20px] border border-[#e3eae6] p-3.5 shadow-[0_10px_28px_-18px_rgba(10,113,78,0.16)]">
                <div className="mb-3">
                  <BillingToggle
                    fullWidth
                    value={formData.billing_cycle}
                    onChange={(cycle) => setFormData({ ...formData, billing_cycle: cycle })}
                  />
                {/* Password */}
                <div>
                  <label className="block text-[13px] font-medium text-gray-700 mb-1" htmlFor="password">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      className="w-full px-4 py-2.5 rounded-xl bg-gray-50/70 border border-gray-200/90 focus:bg-white focus:border-[#0a714e] focus:ring-2 focus:ring-[#0a714e]/10 outline-none transition-all text-[#1a1a1a] text-[16px] sm:text-[14px] placeholder:text-gray-400 pr-11 tracking-wider"
                      placeholder="Minimum 6 characters"
                      value={formData.admin_password}
                      onChange={(e) => setFormData({ ...formData, admin_password: e.target.value })}
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      <span className="material-symbols-outlined text-[19px]">
                        {showPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>

                {formData.product === 'POS' ? (
                  <div className="grid grid-cols-2 gap-2.5">
                    {(['PREMIUM', 'ESSENTIAL'] as PlanTier[]).map((tierKey) => {
                      const tier = POS_TIERS[tierKey];
                      const selected = formData.plan === tierKey;
                      const price = isAnnual ? tier.annual : tier.monthly;
                      return (
                        <button
                          key={tierKey}
                          type="button"
                          onClick={() => setFormData({ ...formData, plan: tierKey })}
                          className={`relative rounded-[14px] p-3 text-left transition-all cursor-pointer ${
                            selected
                              ? 'bg-[#eff8f3] border-[1.5px] border-[#0a714e]'
                              : 'bg-white border border-[#e4ebe7]'
                          }`}
                        >
                          {selected && (
                            <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#0a714e] text-white flex items-center justify-center shadow ring-2 ring-white">
                              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            </span>
                          )}
                          <div className="flex flex-wrap items-center gap-1 mb-1">
                            <span className="text-[14px] font-bold text-[#111e18]">{tier.name}</span>
                            {tier.recommended && (
                              <span className="text-[9px] font-bold px-1.5 py-0.5 rounded-full bg-[#d8f0e2] text-[#0a714e]">
                                Recommended
                              </span>
                            )}
                          </div>
                          <div className="flex items-baseline gap-0.5 mb-0.5">
                            <span className="text-[20px] font-bold text-[#111e18] tracking-tight leading-none">
                              {formatINR(price)}
                            </span>
                            <span className="text-[11.5px] text-[#5c6b63]">{periodLabel}</span>
                          </div>
                          <p className="text-[11.5px] text-[#6d7d74] leading-tight">
                            {tier.shortDesc}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-[14px] bg-[#eff8f3] border border-[#0a714e]/30 p-3.5">
                    <div className="flex items-baseline gap-1 mb-2">
                      <span className="text-[22px] font-bold text-[#111e18]">{formatINR(activePrice)}</span>
                      <span className="text-[12px] text-[#5c6b63]">{periodLabel} · GST incl.</span>
                    </div>
                    <ul className="space-y-1.5 mb-2">
                      {activeStandalone!.features.map((feat) => (
                        <li key={feat} className="text-[12px] text-[#1c3228] flex items-center gap-1.5">
                          <span className="material-symbols-outlined text-[14px] text-[#0a714e]">check_circle</span>
                          {feat}
                        </li>
                      ))}
                    </ul>
                    <p className="text-[11px] text-[#6d7d74]">{activeStandalone!.note}</p>
                  </div>
                )}
              </div>

            {/* Docked Bottom Sticky CTA */}
            <div className="fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#e6ede9] px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-[0_-12px_30px_-18px_rgba(0,0,0,0.12)]">
              <p className="text-[12px] text-[#526059] font-medium text-center mb-2 flex items-center justify-center gap-1">
                <span className="material-symbols-outlined text-[14px] text-[#0a714e]">lock</span>
                {formData.product === 'POS'
                  ? 'No card. No charge today.'
                  : 'GST included · Per outlet.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep(2);
                }}
                className="w-full bg-[#0a714e] hover:bg-[#085a3e] active:scale-[0.99] text-white py-3.5 rounded-full font-semibold text-[15.5px] shadow-[0_10px_24px_-10px_rgba(10,113,78,0.5)] inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{ctaLabel}</span>
                <span className="material-symbols-outlined text-[19px]">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* STEP 2: ACCOUNT DETAILS & EMAIL OTP VERIFICATION          */}
      {/* ========================================================= */}
      {step === 2 && (
        <div className="flex-1 flex flex-col items-center justify-center px-5 sm:px-8 pt-4 pb-10">
          <div className="w-full max-w-[520px]">
            <div className="text-left md:text-center mb-5">
              <h1 className="font-serif text-[32px] sm:text-[40px] font-semibold text-[#111e18] tracking-[-0.02em] leading-[1.08] mb-1.5">
                Create your account
              </h1>
              <p className="text-[14.5px] text-[#526059]">
                Just a few details and your restaurant is live.
              </p>
            </div>

            <div className="bg-white rounded-[24px] border border-[#e3eae6] shadow-[0_20px_50px_-24px_rgba(10,113,78,0.18)] p-5 sm:p-7">
              {/* Compact Selected Plan Summary */}
              <div className="flex items-start justify-between gap-3 rounded-2xl bg-[#eff8f3] border border-[#cfe7da] p-3.5 mb-5">
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="material-symbols-outlined text-[19px] text-[#0a714e] mt-0.5 flex-shrink-0">
                    {formData.product === 'POS'
                      ? 'point_of_sale'
                      : formData.product === 'DIGITAL_MENU'
                      ? 'qr_code_2'
                      : 'groups'}
                  </span>
                  <div className="min-w-0">
                    <div className="text-[13.5px] font-bold text-[#111e18]">
                      {formData.product === 'POS'
                        ? `POS System — ${activePos.name}`
                        : activeStandalone!.name}
                    </div>
                    <div className="text-[12px] text-[#355246] mt-0.5">
                      <strong>
                        {formatINR(activePrice)}
                        {periodLabel}
                      </strong>{' '}
                      · {isAnnual ? 'Billed annually' : 'Billed monthly'} · GST included
                    </div>
                    {formData.product === 'POS' && (
                      <div className="text-[11.5px] font-semibold text-[#0a714e] mt-0.5">
                        {TRIAL_DAYS} days free · ₹0 due today
                      </div>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setError('');
                    setStep(1);
                  }}
                  className="text-[12px] font-bold text-[#0a714e] hover:underline cursor-pointer flex-shrink-0"
                >
                  Change
                </button>
              </div>

              {error && (
                <div className="p-3.5 rounded-xl bg-red-50 text-red-700 text-[13px] font-medium border border-red-100 flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined text-[18px] flex-shrink-0">error</span>
                  <span>{error}</span>
                </div>
              )}

              {successMessage && (
                <div className="p-3.5 rounded-xl bg-[#eff8f3] text-[#0a714e] text-[13px] font-medium border border-[#cfe7da] flex items-center gap-2 mb-4">
                  <span className="material-symbols-outlined text-[18px] flex-shrink-0">check_circle</span>
                  <span>{successMessage}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div>
                  <label className="block text-[13px] font-semibold text-[#23332c] mb-1" htmlFor="name">
                    Restaurant Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    className="w-full px-4 py-3 rounded-xl bg-[#f7faf8] border border-[#dce4df] focus:bg-white focus:border-[#0a714e] focus:ring-2 focus:ring-[#0a714e]/15 outline-none transition-all text-[#111e18] text-[16px] sm:text-[14px] placeholder:text-[#8fa096]"
                    placeholder="The Coastal Bistro"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#23332c] mb-1" htmlFor="email">
                    Email Address
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="email"
                      type="email"
                      required
                      className="w-full pl-4 pr-28 py-3 rounded-xl bg-[#f7faf8] border border-[#dce4df] focus:bg-white focus:border-[#0a714e] focus:ring-2 focus:ring-[#0a714e]/15 outline-none transition-all text-[#111e18] text-[16px] sm:text-[14px] placeholder:text-[#8fa096]"
                      placeholder="owner@restaurant.com"
                      value={formData.admin_email}
                      onChange={(e) => handleEmailChange(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={sendingOtp || cooldown > 0 || !formData.admin_email}
                      className="absolute right-1.5 px-3 py-1.5 bg-white hover:bg-[#eff8f3] text-[#0a714e] text-[12px] font-bold rounded-lg border border-[#d4e2da] shadow-2xs transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1"
                    >
                      {sendingOtp ? (
                        <span className="inline-block w-3.5 h-3.5 border-2 border-[#0a714e]/30 border-t-[#0a714e] rounded-full animate-spin" />
                      ) : cooldown > 0 ? (
                        <span>{cooldown}s</span>
                      ) : otpSent ? (
                        <span>Resend</span>
                      ) : (
                        <span>Send Code</span>
                      )}
                    </button>
                  </div>
                </div>
              </form>

                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-[13px] font-semibold text-[#23332c]" htmlFor="otp">
                      6-Digit Verification Code
                    </label>
                    <span className="text-[11.5px] text-[#6d7d74]">
                      {otpSent ? 'Valid for 10 min' : 'Tap Send Code above'}
                    </span>
                  </div>
                  <input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-[#f3fbf7] border border-[#b7dcc8] focus:bg-white focus:border-[#0a714e] focus:ring-2 focus:ring-[#0a714e]/15 outline-none transition-all text-[#111e18] text-center font-mono text-[18px] tracking-[0.25em] font-bold placeholder:tracking-normal placeholder:font-sans placeholder:text-[13px] placeholder:text-[#7c9487]"
                    placeholder="Enter 6-digit code"
                    value={formData.email_verification_otp}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        email_verification_otp: e.target.value.replace(/\D/g, ''),
                      })
                    }
                  />
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#23332c] mb-1" htmlFor="password">
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      className="w-full px-4 py-3 rounded-xl bg-[#f7faf8] border border-[#dce4df] focus:bg-white focus:border-[#0a714e] focus:ring-2 focus:ring-[#0a714e]/15 outline-none transition-all text-[#111e18] text-[16px] sm:text-[14px] placeholder:text-[#8fa096] pr-11"
                      placeholder="Minimum 6 characters"
                      value={formData.admin_password}
                      onChange={(e) => setFormData({ ...formData, admin_password: e.target.value })}
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#7c8c83] hover:text-[#111e18] cursor-pointer"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      <span className="material-symbols-outlined text-[19px]">
                        {showPassword ? 'visibility_off' : 'visibility'}
                      </span>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[13px] font-semibold text-[#23332c] mb-1" htmlFor="phone">
                    Phone Number <span className="text-[#7b8b82] font-normal">(Optional)</span>
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    className="w-full px-4 py-3 rounded-xl bg-[#f7faf8] border border-[#dce4df] focus:bg-white focus:border-[#0a714e] focus:ring-2 focus:ring-[#0a714e]/15 outline-none transition-all text-[#111e18] text-[16px] sm:text-[14px] placeholder:text-[#8fa096]"
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>

                <div className="pt-2 flex flex-col-reverse sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setStep(1);
                    }}
                    className="hidden sm:inline-flex items-center justify-center gap-1 px-5 py-3.5 rounded-full border border-[#d6e0da] text-[#283c32] font-semibold text-[14.5px] hover:bg-[#f4f8f5] transition-colors cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-[#0a714e] hover:bg-[#085a3e] active:scale-[0.99] text-white py-3.5 rounded-full font-semibold text-[15.5px] shadow-[0_10px_24px_-10px_rgba(10,113,78,0.5)] inline-flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
                  >
                    {loading ? (
                      <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <span>{submitLabel}</span>
                        <span className="material-symbols-outlined text-[19px]">arrow_forward</span>
                      </>
                    )}
                  </button>
                </div>
              </form>

              <p className="mt-4 text-center text-[12px] text-[#66766e] flex items-center justify-center gap-1.5 flex-wrap">
                <span className="material-symbols-outlined text-[14px] text-[#0a714e]">verified_user</span>
                <span>SSL encrypted</span>
                <span>·</span>
                <span>Cancel anytime</span>
              </p>
            </div>
          )}
        </div>
      </div>

            <p className="mt-5 text-center text-[13px] text-[#5c6b63] md:hidden">
              Already have an account?{' '}
              <Link href="/login" className="text-[#0a714e] font-bold hover:underline">
                Log in
              </Link>
            </p>
          </div>
      {/* RIGHT PANEL: Angular Chevron + Lifestyle Image (Desktop) */}
      <div className="hidden lg:flex relative w-full lg:w-[50%] xl:w-[52%] h-full flex-col justify-start items-start pt-14 lg:pt-16 xl:pt-20 2xl:pt-24 overflow-hidden bg-[#0a714e]">
        <Image
          src="/images/onboarding_hero.png"
          alt="Run a Smarter Restaurant with Qdine"
          fill
          priority
          sizes="(max-width: 1024px) 0vw, 55vw"
          className="object-cover object-[70%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/20 z-10 pointer-events-none" />

        <div className="absolute inset-y-0 left-0 w-28 xl:w-36 z-20 pointer-events-none select-none">
          <svg viewBox="0 0 120 1000" preserveAspectRatio="none" className="w-full h-full">
            <polygon points="0,0 24,0 72,460 0,1000" fill="#ffffff" />
            <polygon points="24,0 56,0 120,460 38,1000 0,1000 72,460" fill="#0a714e" />
          </svg>
        </div>
      )}

      {/* ========================================================= */}
      {/* STEP 3: DONE / CONFIRMATION                               */}
      {/* ========================================================= */}
      {step === 3 && (
        <div className="flex-1 flex flex-col items-center justify-center px-5 pb-12 pt-4">
          <div className="w-full max-w-[460px] bg-white rounded-[24px] border border-[#e3eae6] shadow-[0_22px_50px_-24px_rgba(10,113,78,0.22)] p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-[#dff3e8] text-[#0a714e] mx-auto mb-5 flex items-center justify-center">
              <span className="material-symbols-outlined text-[34px]">check_circle</span>
            </div>
            <h1 className="font-serif text-[32px] font-semibold text-[#111e18] tracking-tight mb-2">
              You&apos;re all set!
            </h1>
            <p className="text-[14.5px] text-[#526059] mb-6 leading-relaxed">
              <b>{formData.name || 'Your restaurant'}</b> is ready on Qdine. Redirecting you to your dashboard now…
            </p>
            <a
              href={redirectUrl || QDINE_APP_BASE_URL}
              className="w-full bg-[#0a714e] hover:bg-[#085a3e] text-white py-3.5 rounded-full font-semibold text-[15px] shadow-[0_10px_24px_-10px_rgba(10,113,78,0.5)] inline-flex items-center justify-center gap-2"
            >
              <span>Open my dashboard</span>
              <span className="material-symbols-outlined text-[19px]">arrow_forward</span>
            </a>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* COMPARE PLANS MODAL (Tablet "Compare Essential →")        */}
      {/* ========================================================= */}
      {showCompareModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
          onClick={() => setShowCompareModal(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Compare POS plans"
        >
          <div
            className="bg-white rounded-[24px] max-w-[600px] w-full p-6 shadow-2xl border border-[#e3eae6]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-serif text-[26px] font-semibold text-[#111e18]">
                Compare POS plans
              </h2>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                aria-label="Close comparison"
                className="w-8 h-8 rounded-full hover:bg-[#f2f6f4] flex items-center justify-center text-[#526059] cursor-pointer"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {(['PREMIUM', 'ESSENTIAL'] as PlanTier[]).map((tierKey) => {
                const tier = POS_TIERS[tierKey];
                const selected = formData.plan === tierKey;
                const price = isAnnual ? tier.annual : tier.monthly;
                return (
                  <div
                    key={tierKey}
                    className={`rounded-2xl p-5 flex flex-col justify-between ${
                      selected
                        ? 'bg-[#eff8f3] border-[1.5px] border-[#0a714e]'
                        : 'bg-white border border-[#e3eae6]'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[16px] font-bold text-[#111e18]">{tier.name}</span>
                        {tier.recommended && (
                          <span className="text-[9.5px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#dff2e7] text-[#0a714e]">
                            Recommended
                          </span>
                        )}
                      </div>
                      <div className="text-[28px] font-bold text-[#111e18] mb-3">
                        {formatINR(price)}
                        <span className="text-[13px] font-medium text-[#5c6b63]">{periodLabel}</span>
                      </div>
                      <ul className="space-y-1.5 mb-5">
                        {tier.tabletBullets.map((b) => (
                          <li key={b} className="text-[13px] text-[#263d32] flex items-center gap-2">
                            <span className="material-symbols-outlined text-[16px] text-[#0a714e]">
                              check_circle
                            </span>
                            {b}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setFormData({ ...formData, plan: tierKey });
                        setShowCompareModal(false);
                      }}
                      className={`w-full py-2.5 rounded-full text-[13.5px] font-semibold cursor-pointer ${
                        selected
                          ? 'bg-[#0a714e] text-white'
                          : 'bg-[#f2f6f4] hover:bg-[#e4ede8] text-[#111e18]'
                      }`}
                    >
                      {selected ? 'Selected' : `Choose ${tier.name}`}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#f9fcfb]">
          <span className="inline-block w-7 h-7 border-2 border-[#0a714e]/30 border-t-[#0a714e] rounded-full animate-spin" />
        </div>
      }
    >
      <OnboardingContent />
    </Suspense>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white">
          <span className="inline-block w-7 h-7 border-2 border-[#0a714e]/30 border-t-[#0a714e] rounded-full animate-spin" />
        </div>
      }
    >
      <OnboardingContent />
    </Suspense>
  );
}
