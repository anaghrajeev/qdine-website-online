'use client';

import { Suspense, useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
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

  // OTP State
  const [otpSent, setOtpSent] = useState(false);
  const [otpEmail, setOtpEmail] = useState('');
  const [sendingOtp, setSendingOtp] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const [selectedPrinter, setSelectedPrinter] = useState<PrinterVariant | null>(null);
  const [formData, setFormData] = useState({
    product: 'POS' as ProductType,
    plan: 'ESSENTIAL' as PlanTier,
    billing_cycle: 'ANNUALLY' as BillingCycle,
    name: '',
    admin_email: '',
    admin_password: '',
    email_verification_otp: '',
    phone: '',
  });

  // Pre-select product/plan/billing/printer from URL query params (e.g. from /pricing)
  useEffect(() => {
    const productParam = searchParams.get('product')?.toUpperCase();
    const planParam = searchParams.get('plan')?.toUpperCase();
    const billingParam = searchParams.get('billing')?.toUpperCase();
    const printerParam = searchParams.get('printer')?.toUpperCase();

    setFormData((prev) => ({
      ...prev,
      product:
        productParam === 'DIGITAL_MENU' || productParam === 'QUEUE_MANAGEMENT' || productParam === 'POS'
          ? (productParam as ProductType)
          : prev.product,
      plan: planParam === 'PREMIUM' || planParam === 'ESSENTIAL' ? (planParam as PlanTier) : prev.plan,
      billing_cycle:
        billingParam === 'MONTHLY'
          ? 'MONTHLY'
          : billingParam === 'ANNUAL' || billingParam === 'ANNUALLY'
          ? 'ANNUALLY'
          : prev.billing_cycle,
    }));

    if (printerParam === 'LAN' || printerParam === 'BLUETOOTH') {
      setSelectedPrinter(printerParam as PrinterVariant);
    }
  }, [searchParams]);

  // Cooldown countdown timer
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Reset OTP state if user edits email after dispatching OTP
  const handleEmailChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      admin_email: value,
      email_verification_otp: otpSent && value !== otpEmail ? '' : prev.email_verification_otp,
    }));
    if (otpSent && value !== otpEmail) {
      setOtpSent(false);
      setCooldown(0);
      setSuccessMessage('');
    }
  };

  // Send OTP handler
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
        setSuccessMessage('Verification code sent to your email! Please check your inbox.');
      } else {
        setError(data.error || data.message || 'Failed to send verification code. Please try again.');
      }
    } catch (err) {
      console.error('OTP Send error:', err);
      setError('Network error while requesting verification code.');
    } finally {
      setSendingOtp(false);
    }
  };

  // Compute summary metadata for Step 2
  const isAnnual = formData.billing_cycle === 'ANNUALLY';
  const activePosPlan = POS_PLANS[formData.plan];
  const activeStandalone =
    formData.product !== 'POS' ? STANDALONE_PRODUCTS[formData.product] : null;
  const activePrice =
    formData.product === 'POS'
      ? isAnnual
        ? activePosPlan.annualPrice
        : activePosPlan.monthlyPrice
      : isAnnual
      ? activeStandalone!.annualPrice
      : activeStandalone!.monthlyPrice;
  const activePeriodLabel = isAnnual ? '/year' : '/month';
  const printerOption = selectedPrinter && formData.product === 'POS' && isAnnual
    ? PRINTER_OPTIONS[selectedPrinter]
    : null;

  // Onboarding Form Submit handler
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
        const rawPortalUrl = data?.data?.urls?.admin_portal || data?.redirect_url || data?.url;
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

        if (token && targetUrl) {
          try {
            const urlObj = new URL(targetUrl);
            urlObj.searchParams.set('token', token);
            urlObj.searchParams.set('auth_token', token);
            window.location.href = urlObj.toString();
          } catch {
            const separator = targetUrl.includes('?') ? '&' : '?';
            window.location.href = `${targetUrl}${separator}token=${encodeURIComponent(token)}&auth_token=${encodeURIComponent(token)}`;
          }
        } else {
          window.location.href = targetUrl;
        }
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
    <div className="min-h-[100dvh] lg:h-screen lg:max-h-screen flex flex-col lg:flex-row bg-white overflow-x-hidden lg:overflow-hidden">
      {/* LEFT PANEL: Multi-Step Signup Form */}
      <div className="w-full lg:w-[50%] xl:w-[48%] h-full flex flex-col justify-start lg:justify-center items-center px-5 sm:px-10 lg:px-12 xl:px-14 py-6 sm:py-8 relative z-10 bg-white overflow-y-auto">
        <div className="w-full max-w-[500px] sm:max-w-[530px] xl:max-w-[550px] mx-auto my-auto">
          {/* Top Row: Back to Home + Step Indicator */}
          <div className="flex items-center justify-between mb-4 sm:mb-5">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-[13px] text-gray-500 hover:text-[#1a1a1a] transition-colors font-medium group"
            >
              <span className="material-symbols-outlined text-[17px] group-hover:-translate-x-1 transition-transform">
                arrow_back
              </span>
              <span>Home</span>
            </Link>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep(1);
                }}
                className={`flex items-center gap-1.5 text-[12px] font-semibold transition-colors cursor-pointer ${
                  step === 1 ? 'text-[#0a714e]' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10.5px] font-bold ${
                    step === 1 ? 'bg-[#0a714e] text-white' : 'bg-[#0a714e]/15 text-[#0a714e]'
                  }`}
                >
                  1
                </span>
                <span>Plan</span>
              </button>

              <div className={`h-[1.5px] w-5 transition-colors ${step === 2 ? 'bg-[#0a714e]' : 'bg-gray-200'}`} />

              <div
                className={`flex items-center gap-1.5 text-[12px] font-semibold ${
                  step === 2 ? 'text-[#0a714e]' : 'text-gray-500'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-[10.5px] font-bold ${
                    step === 2 ? 'bg-[#0a714e] text-white' : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  2
                </span>
                <span>Details</span>
              </div>
            </div>
          </div>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 text-red-600 text-[13px] font-medium border border-red-100 flex items-center gap-2 mb-3.5">
              <span className="material-symbols-outlined text-[18px] flex-shrink-0">error</span>
              <span>{error}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3.5 rounded-xl bg-emerald-50 text-[#0a714e] text-[13px] font-medium border border-emerald-100 flex items-center gap-2 mb-3.5">
              <span className="material-symbols-outlined text-[18px] flex-shrink-0">check_circle</span>
              <span>{successMessage}</span>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 1: SELECT PRODUCT & PLAN                             */}
          {/* ========================================================= */}
          {step === 1 && (
            <div>
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
                <div>
                  <h1 className="font-serif text-[26px] sm:text-[30px] font-bold text-[#1a1a1a] tracking-tight mb-1 leading-tight">
                    Choose Your Solution
                  </h1>
                  <p className="text-gray-500 text-[13px] sm:text-[13.5px]">
                    All prices are GST inclusive &amp; per outlet.
                  </p>
                </div>

                {/* Global Billing Cycle Toggle */}
                <div className="flex items-center gap-1 p-0.5 bg-gray-100 rounded-lg border border-gray-200/70 text-[11.5px] font-semibold w-max flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, billing_cycle: 'ANNUALLY' })}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      isAnnual ? 'bg-white text-[#0a714e] shadow-2xs font-bold' : 'text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    Yearly <span className="text-[10px] text-emerald-700 font-bold">(-{ANNUAL_SAVINGS_PERCENT}%)</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormData({ ...formData, billing_cycle: 'MONTHLY' });
                      setSelectedPrinter(null);
                    }}
                    className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                      !isAnnual ? 'bg-white text-[#0a714e] shadow-2xs font-bold' : 'text-gray-500 hover:text-gray-800'
                    }`}
                  >
                    Monthly
                  </button>
                </div>
              </div>

              {/* Product Selection Cards */}
              <div className="space-y-2.5 mb-4">
                {/* 1. POS System */}
                <div
                  onClick={() => setFormData({ ...formData, product: 'POS' })}
                  className={`p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer ${
                    formData.product === 'POS'
                      ? 'border-[#0a714e] bg-[#0a714e]/[0.03] shadow-xs ring-1 ring-[#0a714e]/30'
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-[#0a714e]/10 text-[#0a714e] flex items-center justify-center flex-shrink-0">
                        <span className="material-symbols-outlined text-[19px]">point_of_sale</span>
                      </div>
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="text-[14.5px] font-bold text-[#1a1a1a]">POS System</h3>
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0a714e] text-white">
                            {TRIAL_DAYS}-Day Free Trial
                          </span>
                        </div>
                        <p className="text-[12px] text-gray-500 leading-snug">
                          Full restaurant POS, table QR ordering, billing &amp; analytics
                        </p>
                      </div>
                    </div>
                    <div className="flex-shrink-0 mt-0.5">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          formData.product === 'POS' ? 'border-[#0a714e] bg-[#0a714e]' : 'border-gray-300 bg-white'
                        }`}
                      >
                        {formData.product === 'POS' && <div className="w-2 h-2 rounded-full bg-white" />}
                      </div>
                    </div>
                  </div>

                  {formData.product === 'POS' && (
                    <div className="mt-3 pt-3 border-t border-gray-200/80">
                      <div className="grid grid-cols-2 gap-2">
                        {(['ESSENTIAL', 'PREMIUM'] as PlanTier[]).map((tierKey) => {
                          const planObj = POS_PLANS[tierKey];
                          const active = formData.plan === tierKey;
                          const price = isAnnual ? planObj.annualPrice : planObj.monthlyPrice;
                          return (
                            <button
                              key={tierKey}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setFormData({ ...formData, plan: tierKey });
                              }}
                              className={`p-2.5 rounded-xl border transition-all text-left cursor-pointer ${
                                active
                                  ? 'border-[#0a714e] bg-white ring-1 ring-[#0a714e]/25 shadow-2xs'
                                  : 'border-gray-200 bg-white/70 hover:border-gray-300'
                              }`}
                            >
                              <div className="flex justify-between items-start gap-1 mb-0.5">
                                <span className="text-[13px] font-bold text-[#1a1a1a]">{planObj.name}</span>
                                {planObj.recommended && (
                                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#0a714e]/10 text-[#0a714e]">
                                    Full Suite
                                  </span>
                                )}
                              </div>
                              <div className="text-[14.5px] font-bold text-[#0a714e] mb-1">
                                {formatINR(price)}
                                <span className="text-[11px] font-normal text-gray-500">{activePeriodLabel}</span>
                              </div>
                              <p className="text-[11px] text-gray-500 leading-tight">{planObj.shortSummary}</p>
                            </button>
                          );
                        })}
                      </div>

                      <div className="mt-2 flex items-center gap-1.5 text-[11px] text-[#0a714e] font-medium bg-[#0a714e]/5 px-2.5 py-1.5 rounded-lg">
                        <span className="material-symbols-outlined text-[14px] flex-shrink-0">lock_open</span>
                        <span>
                          Your <b>{TRIAL_DAYS}-day trial</b> unlocks all Premium features at ₹0 today. Choose{' '}
                          {activePosPlan.name} or switch after the trial.
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                {/* 2 & 3: Standalone Products (Now with clear prices & features!) */}
                {Object.values(STANDALONE_PRODUCTS).map((product) => {
                  const selected = formData.product === product.id;
                  const isAmber = product.accentColor === 'amber';
                  const price = isAnnual ? product.annualPrice : product.monthlyPrice;

                  return (
                    <div
                      key={product.id}
                      onClick={() => {
                        setFormData({ ...formData, product: product.id });
                        setSelectedPrinter(null);
                      }}
                      className={`p-3.5 rounded-2xl border transition-all duration-200 cursor-pointer ${
                        selected
                          ? isAmber
                            ? 'border-amber-500 bg-amber-50/[0.2] shadow-xs ring-1 ring-amber-500/30'
                            : 'border-blue-500 bg-blue-50/[0.2] shadow-xs ring-1 ring-blue-500/30'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 ${
                              isAmber ? 'bg-amber-500/10 text-amber-700' : 'bg-blue-500/10 text-blue-700'
                            }`}
                          >
                            <span className="material-symbols-outlined text-[19px]">{product.icon}</span>
                          </div>
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h3 className="text-[14.5px] font-bold text-[#1a1a1a]">{product.name}</h3>
                              <span
                                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                                  isAmber ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                                }`}
                              >
                                Standalone
                              </span>
                            </div>
                            <p className="text-[12px] text-gray-500 leading-snug">{product.tagline}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 flex-shrink-0">
                          <div className="text-right">
                            <div className="text-[14px] font-bold text-[#1a1a1a] leading-none">
                              {formatINR(price)}
                            </div>
                            <div className="text-[10.5px] text-gray-500 mt-0.5">{activePeriodLabel}</div>
                          </div>
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                              selected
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

                      {selected && (
                        <div className="mt-2.5 pt-2.5 border-t border-gray-200/70">
                          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 mb-2">
                            {product.features.map((feat) => (
                              <li key={feat} className="text-[11px] text-gray-700 flex items-center gap-1.5">
                                <span className="material-symbols-outlined text-[13.5px] text-[#0a714e] flex-shrink-0">
                                  check_circle
                                </span>
                                <span>{feat}</span>
                              </li>
                            ))}
                          </ul>
                          <p className="text-[10.5px] text-gray-500">{product.note}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => {
                  setError('');
                  setStep(2);
                }}
                className="w-full bg-[#0a714e] hover:bg-[#085a3e] active:scale-[0.99] text-white py-3.5 rounded-full font-semibold text-[15px] transition-all duration-200 shadow-sm flex justify-center items-center gap-2 cursor-pointer"
              >
                <span>Continue to Account Details</span>
                <span className="material-symbols-outlined text-[19px]">arrow_forward</span>
              </button>

              <p className="mt-4 text-center text-gray-500 text-[13px] font-medium">
                Already have an account?{' '}
                <Link href="/login" className="text-[#0a714e] font-semibold hover:underline">
                  Log in
                </Link>
              </p>
            </div>
          )}

          {/* ========================================================= */}
          {/* STEP 2: ORDER SUMMARY + CREDENTIALS                       */}
          {/* ========================================================= */}
          {step === 2 && (
            <div>
              <div className="mb-3.5">
                <h1 className="font-serif text-[26px] sm:text-[30px] font-bold text-[#1a1a1a] tracking-tight mb-1 leading-tight">
                  Account Details
                </h1>
                <p className="text-gray-500 text-[13.5px]">
                  Review your selection and enter your details to launch your dashboard.
                </p>
              </div>

              {/* Detailed Order Summary Card */}
              <div className="p-3.5 bg-gray-50 rounded-2xl border border-gray-200/90 mb-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <span className="material-symbols-outlined text-[19px] text-[#0a714e] mt-0.5">
                      {formData.product === 'POS'
                        ? 'point_of_sale'
                        : formData.product === 'DIGITAL_MENU'
                        ? 'qr_code_2'
                        : 'groups'}
                    </span>
                    <div>
                      <div className="text-[13.5px] font-bold text-[#1a1a1a]">
                        {formData.product === 'POS'
                          ? `POS System — ${activePosPlan.name}`
                          : activeStandalone!.name}
                      </div>
                      <div className="text-[12px] text-gray-600 mt-0.5">
                        <strong className="text-[#1a1a1a]">
                          {formatINR(activePrice)}
                          {activePeriodLabel}
                        </strong>{' '}
                        · GST inclusive · Per outlet
                      </div>
                      {formData.product === 'POS' && (
                        <div className="text-[11.5px] font-semibold text-[#0a714e] mt-1">
                          {TRIAL_DAYS}-day free trial · ₹0 due today (Premium features unlocked)
                        </div>
                      )}
                      {printerOption && (
                        <div className="text-[11.5px] text-gray-600 mt-1">
                          Printer bundle interest: <strong>{printerOption.model} ({printerOption.connectivity})</strong>{' '}
                          at {formatINR(printerOption.bundlePrice)} (₹500 off) — our team will confirm delivery.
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
                    className="text-[12px] text-[#0a714e] font-bold hover:underline cursor-pointer flex-shrink-0"
                  >
                    Change
                  </button>
                </div>
                <p className="text-[10.5px] text-gray-500 mt-2 pt-2 border-t border-gray-200/70">
                  Cancel anytime. Prepaid fees are generally non-refundable —{' '}
                  <Link href="/terms" className="text-[#0a714e] hover:underline font-medium">
                    Terms of Service
                  </Link>
                  .
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                {/* Restaurant Name */}
                <div>
                  <label className="block text-[13px] font-medium text-gray-700 mb-1" htmlFor="name">
                    Restaurant Name
                  </label>
                  <input
                    id="name"
                    type="text"
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-50/70 border border-gray-200/90 focus:bg-white focus:border-[#0a714e] focus:ring-2 focus:ring-[#0a714e]/10 outline-none transition-all text-[#1a1a1a] text-[16px] sm:text-[14px] placeholder:text-gray-400"
                    placeholder="The Coastal Bistro"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>

                {/* Email Address + Send OTP Button */}
                <div>
                  <label className="block text-[13px] font-medium text-gray-700 mb-1" htmlFor="email">
                    Your Email Address
                  </label>
                  <div className="relative flex items-center">
                    <input
                      id="email"
                      type="email"
                      required
                      className="w-full pl-4 pr-28 py-2.5 rounded-xl bg-gray-50/70 border border-gray-200/90 focus:bg-white focus:border-[#0a714e] focus:ring-2 focus:ring-[#0a714e]/10 outline-none transition-all text-[#1a1a1a] text-[16px] sm:text-[14px] placeholder:text-gray-400"
                      placeholder="owner@gmail.com"
                      value={formData.admin_email}
                      onChange={(e) => handleEmailChange(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={sendingOtp || cooldown > 0 || !formData.admin_email}
                      className="absolute right-1.5 px-3 py-1.5 bg-white hover:bg-gray-100 text-[#0a714e] text-[12px] font-bold rounded-lg border border-gray-200 shadow-2xs transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1.5"
                    >
                      {sendingOtp ? (
                        <span className="inline-block w-3.5 h-3.5 border-2 border-[#0a714e]/30 border-t-[#0a714e] rounded-full animate-spin" />
                      ) : cooldown > 0 ? (
                        <span>Resend ({cooldown}s)</span>
                      ) : otpSent ? (
                        <span>Resend Code</span>
                      ) : (
                        <span>Send Code</span>
                      )}
                    </button>
                  </div>
                </div>

                {/* 6-Digit Email OTP (Brand emerald accent instead of warning amber) */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-[13px] font-medium text-gray-700" htmlFor="otp">
                      Email Verification Code (OTP)
                    </label>
                    <span className="text-[11.5px] text-gray-500">
                      {otpSent ? 'Valid for 10 min' : 'Click Send Code above'}
                    </span>
                  </div>
                  <input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={6}
                    required
                    className="w-full px-4 py-2.5 rounded-xl bg-emerald-50/30 border border-emerald-200 focus:bg-white focus:border-[#0a714e] focus:ring-2 focus:ring-[#0a714e]/10 outline-none transition-all text-[#1a1a1a] text-center font-mono text-[18px] tracking-[0.25em] font-bold placeholder:tracking-normal placeholder:font-sans placeholder:text-[13px]"
                    placeholder="Enter 6-digit code"
                    value={formData.email_verification_otp}
                    onChange={(e) =>
                      setFormData({ ...formData, email_verification_otp: e.target.value.replace(/\D/g, '') })
                    }
                  />
                </div>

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

                {/* Phone Number */}
                <div>
                  <label className="block text-[13px] font-medium text-gray-700 mb-1" htmlFor="phone">
                    Phone Number <span className="text-gray-500 font-normal">(Optional)</span>
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    className="w-full px-4 py-2.5 rounded-xl bg-gray-50/70 border border-gray-200/90 focus:bg-white focus:border-[#0a714e] focus:ring-2 focus:ring-[#0a714e]/10 outline-none transition-all text-[#1a1a1a] text-[16px] sm:text-[14px] placeholder:text-gray-400"
                    placeholder="+91 98765 43210"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>

                {/* Buttons: Back & Submit */}
                <div className="pt-2 flex flex-col-reverse min-[390px]:flex-row items-stretch min-[390px]:items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setError('');
                      setStep(1);
                    }}
                    className="px-5 py-3.5 rounded-full border border-gray-300 text-gray-700 font-semibold text-[14.5px] hover:bg-gray-100 transition-all cursor-pointer flex justify-center items-center gap-1.5"
                  >
                    <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                    <span>Back</span>
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-[#0a714e] hover:bg-[#085a3e] active:scale-[0.99] text-white py-3.5 rounded-full font-semibold text-[15px] transition-all duration-200 shadow-sm flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {loading ? (
                      <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : formData.product === 'POS' ? (
                      `Start ${TRIAL_DAYS}-Day Free Trial`
                    ) : (
                      'Create Your Restaurant'
                    )}
                  </button>
                </div>
              </form>

              <p className="mt-3 text-center text-[11.5px] text-gray-500 flex items-center justify-center gap-1.5 flex-wrap">
                <span className="material-symbols-outlined text-[14px] text-[#0a714e]">lock</span>
                <span>SSL Encrypted</span>
                <span>·</span>
                <span>We never train AI on your data</span>
                <span>·</span>
                <span>No card required</span>
              </p>

              <p className="mt-3.5 text-center text-gray-500 text-[13px] font-medium">
                Already have an account?{' '}
                <Link href="/login" className="text-[#0a714e] font-semibold hover:underline">
                  Log in
                </Link>
              </p>
            </div>
          )}
        </div>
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

        <div className="relative z-30 lg:pl-44 xl:pl-52 2xl:pl-60 pr-8 max-w-lg xl:max-w-xl">
          <h2 className="text-[34px] sm:text-[38px] lg:text-[42px] xl:text-[48px] 2xl:text-[52px] font-bold text-white tracking-tight leading-[1.08] mb-3.5 drop-shadow-sm">
            <span className="whitespace-nowrap">
              Run a <span className="text-[#22c55e]">Smarter</span>
            </span>
            <br />
            <span>Restaurant</span>
          </h2>
          <p className="text-white/90 text-[15px] sm:text-[16px] xl:text-[18px] font-medium leading-relaxed max-w-sm xl:max-w-md mb-4 drop-shadow-sm">
            Everything you need to manage orders, tables, menus, and business growth.
          </p>
          <div className="w-12 h-1 bg-[#22c55e] rounded-full shadow-sm" />
        </div>
      </div>
    </div>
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
