'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { QDINE_APP_BASE_URL } from '@/lib/config';

type ProductType = 'POS' | 'DIGITAL_MENU' | 'QUEUE_MANAGEMENT';
type PlanTier = 'PREMIUM' | 'ESSENTIAL';
type BillingCycle = 'ANNUALLY' | 'MONTHLY';

export default function OnboardingPage() {
    const router = useRouter();
    const [step, setStep] = useState<1 | 2>(1);
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [successMessage, setSuccessMessage] = useState('');

    // OTP State
    const [otpSent, setOtpSent] = useState(false);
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

    // Cooldown countdown timer
    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setInterval(() => {
            setCooldown((prev) => prev - 1);
        }, 1000);
        return () => clearInterval(timer);
    }, [cooldown]);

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
        <div className="min-h-[100dvh] lg:h-screen lg:max-h-screen flex flex-col lg:flex-row bg-white overflow-x-hidden lg:overflow-hidden select-none">
            
            {/* ========================================================= */}
            {/* LEFT PANEL: Multi-Step Signup Form                         */}
            {/* ========================================================= */}
            <div className="w-full lg:w-[50%] xl:w-[47%] h-full flex flex-col justify-start lg:justify-center items-center px-6 sm:px-10 lg:px-12 xl:px-14 py-8 sm:py-10 relative z-10 bg-white overflow-y-auto">
                
                {/* Unified Centered Form Container */}
                <div className="w-full max-w-[500px] sm:max-w-[520px] xl:max-w-[540px] mx-auto my-auto">
                    
                    {/* Top Row: Back to Home + Step Indicator */}
                    <div className="flex items-center justify-between mb-5 sm:mb-6">
                        <Link 
                            href="/" 
                            className="inline-flex items-center gap-1.5 text-[13px] text-gray-400 hover:text-[#1a1a1a] transition-colors font-medium group"
                        >
                            <span className="material-symbols-outlined text-[17px] group-hover:-translate-x-1 transition-transform">arrow_back</span>
                            <span>Home</span>
                        </Link>

                        {/* Step Stepper Indicator */}
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => { setError(''); setStep(1); }}
                                className={`flex items-center gap-1.5 text-[12px] font-semibold transition-colors cursor-pointer ${
                                    step === 1 ? 'text-[#0a714e]' : 'text-gray-400 hover:text-gray-600'
                                }`}
                            >
                                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10.5px] font-bold ${
                                    step === 1 ? 'bg-[#0a714e] text-white' : 'bg-[#0a714e]/15 text-[#0a714e]'
                                }`}>
                                    1
                                </span>
                                <span>Plan</span>
                            </button>

                            <div className={`h-[1.5px] w-5 transition-colors ${step === 2 ? 'bg-[#0a714e]' : 'bg-gray-200'}`} />

                            <div className={`flex items-center gap-1.5 text-[12px] font-semibold ${
                                step === 2 ? 'text-[#0a714e]' : 'text-gray-400'
                            }`}>
                                <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10.5px] font-bold ${
                                    step === 2 ? 'bg-[#0a714e] text-white' : 'bg-gray-100 text-gray-400'
                                }`}>
                                    2
                                </span>
                                <span>Details</span>
                            </div>
                        </div>
                    </div>

                    {/* Error Banner */}
                    {error && (
                        <div className="p-3.5 rounded-xl bg-red-50 text-red-600 text-[13px] font-medium border border-red-100 flex items-center gap-2 mb-4 animate-in fade-in duration-200">
                            <span className="material-symbols-outlined text-[18px] flex-shrink-0">error</span>
                            <span>{error}</span>
                        </div>
                    )}

                    {/* Success Banner */}
                    {successMessage && (
                        <div className="p-3.5 rounded-xl bg-emerald-50 text-[#0a714e] text-[13px] font-medium border border-emerald-100 flex items-center gap-2 mb-4 animate-in fade-in duration-200">
                            <span className="material-symbols-outlined text-[18px] flex-shrink-0">check_circle</span>
                            <span>{successMessage}</span>
                        </div>
                    )}

                    {/* ========================================================= */}
                    {/* STEP 1: SELECT PRODUCT & PLAN                             */}
                    {/* ========================================================= */}
                    {step === 1 && (
                        <div className="animate-in fade-in slide-in-from-left-2 duration-300">
                            <div className="mb-5 sm:mb-6">
                                <h1 className="font-serif text-[28px] sm:text-[32px] lg:text-[34px] font-bold text-[#1a1a1a] tracking-tight mb-1.5 leading-tight">
                                    Choose Your Solution
                                </h1>
                                <p className="text-gray-500 text-[13.5px] sm:text-[14px] font-normal">
                                    Select what fits your restaurant best. Switch or upgrade anytime.
                                </p>
                            </div>

                            {/* Product Selection Cards */}
                            <div className="space-y-3 mb-5">
                                
                                {/* 1. POS System (With 2 Plans) */}
                                <div 
                                    onClick={() => setFormData({ ...formData, product: 'POS' })}
                                    className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer ${
                                        formData.product === 'POS'
                                            ? 'border-[#0a714e] bg-[#0a714e]/[0.03] shadow-xs ring-1 ring-[#0a714e]/30'
                                            : 'border-gray-200 hover:border-gray-300 bg-white'
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-3 mb-2">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-9 h-9 rounded-xl bg-[#0a714e]/10 text-[#0a714e] flex items-center justify-center flex-shrink-0">
                                                <span className="material-symbols-outlined text-[20px]">point_of_sale</span>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-[15px] font-bold text-[#1a1a1a]">POS System</h3>
                                                    <span className="text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#0a714e] text-white">
                                                        14-Day Free Trial
                                                    </span>
                                                </div>
                                                <p className="text-[12.5px] text-gray-500 leading-snug">
                                                    Full restaurant POS, table QR ordering, billing &amp; analytics
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex-shrink-0 mt-0.5">
                                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                                                formData.product === 'POS'
                                                    ? 'border-[#0a714e] bg-[#0a714e]'
                                                    : 'border-gray-300 bg-white'
                                            }`}>
                                                {formData.product === 'POS' && (
                                                    <div className="w-2 h-2 rounded-full bg-white" />
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* POS Sub-Plans (Shown when POS selected) */}
                                    {formData.product === 'POS' && (
                                        <div className="mt-3.5 pt-3.5 border-t border-gray-200/80 animate-in fade-in duration-200">
                                            
                                            {/* Billing Cycle Toggle */}
                                            <div className="flex items-center justify-between mb-3 px-1">
                                                <span className="text-[12px] font-semibold text-gray-600 uppercase tracking-wider">
                                                    Billing Plan
                                                </span>
                                                <div className="flex items-center gap-1 p-0.5 bg-gray-100 rounded-lg border border-gray-200/70 text-[11.5px] font-semibold">
                                                    <button
                                                        type="button"
                                                        onClick={(e) => { e.stopPropagation(); setFormData({ ...formData, billing_cycle: 'ANNUALLY' }); }}
                                                        className={`px-2.5 py-1 rounded-md transition-all ${
                                                            formData.billing_cycle === 'ANNUALLY'
                                                                ? 'bg-white text-[#0a714e] shadow-2xs font-bold'
                                                                : 'text-gray-500 hover:text-gray-800'
                                                        }`}
                                                    >
                                                        Annual <span className="text-[10px] text-emerald-600 font-bold">(Save 15%)</span>
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => { e.stopPropagation(); setFormData({ ...formData, billing_cycle: 'MONTHLY' }); }}
                                                        className={`px-2.5 py-1 rounded-md transition-all ${
                                                            formData.billing_cycle === 'MONTHLY'
                                                                ? 'bg-white text-[#0a714e] shadow-2xs font-bold'
                                                                : 'text-gray-500 hover:text-gray-800'
                                                        }`}
                                                    >
                                                        Monthly
                                                    </button>
                                                </div>
                                            </div>

                                            {/* Plan 1 vs Plan 2 Tiers */}
                                            <div className="grid grid-cols-2 gap-2">
                                                
                                                {/* Premium Plan Card */}
                                                <div
                                                    onClick={(e) => { e.stopPropagation(); setFormData({ ...formData, plan: 'PREMIUM' }); }}
                                                    className={`p-2.5 rounded-xl border transition-all text-left relative ${
                                                        formData.plan === 'PREMIUM'
                                                            ? 'border-[#0a714e] bg-white ring-1 ring-[#0a714e]/20 shadow-2xs'
                                                            : 'border-gray-200 bg-white/70 hover:border-gray-300'
                                                    }`}
                                                >
                                                    <div className="flex justify-between items-start mb-1">
                                                        <span className="text-[13px] font-bold text-[#1a1a1a]">Premium</span>
                                                        <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-md bg-[#0a714e]/10 text-[#0a714e]">
                                                            Recommended
                                                        </span>
                                                    </div>
                                                    <div className="text-[14px] font-bold text-[#0a714e] mb-1">
                                                        {formData.billing_cycle === 'ANNUALLY' ? '₹9,999' : '₹999'}
                                                        <span className="text-[11px] font-normal text-gray-500">
                                                            {formData.billing_cycle === 'ANNUALLY' ? '/yr' : '/mo'}
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-gray-500 leading-tight">
                                                        All features + Inventory, Loyalty, Finance &amp; 30 AI credits.
                                                    </p>
                                                </div>

                                                {/* Essential Plan Card */}
                                                <div
                                                    onClick={(e) => { e.stopPropagation(); setFormData({ ...formData, plan: 'ESSENTIAL' }); }}
                                                    className={`p-2.5 rounded-xl border transition-all text-left ${
                                                        formData.plan === 'ESSENTIAL'
                                                            ? 'border-[#0a714e] bg-white ring-1 ring-[#0a714e]/20 shadow-2xs'
                                                            : 'border-gray-200 bg-white/70 hover:border-gray-300'
                                                    }`}
                                                >
                                                    <div className="flex justify-between items-start mb-1">
                                                        <span className="text-[13px] font-bold text-[#1a1a1a]">Essential</span>
                                                    </div>
                                                    <div className="text-[14px] font-bold text-gray-800 mb-1">
                                                        {formData.billing_cycle === 'ANNUALLY' ? '₹6,999' : '₹699'}
                                                        <span className="text-[11px] font-normal text-gray-500">
                                                            {formData.billing_cycle === 'ANNUALLY' ? '/yr' : '/mo'}
                                                        </span>
                                                    </div>
                                                    <p className="text-[11px] text-gray-500 leading-tight">
                                                        Core POS, Tables, QR ordering &amp; 10 AI credits/mo.
                                                    </p>
                                                </div>

                                            </div>

                                            <div className="mt-2.5 flex items-center gap-1.5 text-[11.5px] text-[#0a714e] font-medium bg-[#0a714e]/5 p-2 rounded-lg">
                                                <span className="material-symbols-outlined text-[15px] flex-shrink-0">lock_open</span>
                                                <span>Free trial unlocks all <b>Premium features</b> for 14 days. No card charged today.</span>
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* 2. Standalone Digital Menu */}
                                <div 
                                    onClick={() => setFormData({ ...formData, product: 'DIGITAL_MENU' })}
                                    className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer ${
                                        formData.product === 'DIGITAL_MENU'
                                            ? 'border-amber-500 bg-amber-50/[0.15] shadow-xs ring-1 ring-amber-500/30'
                                            : 'border-gray-200 hover:border-gray-300 bg-white'
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-700 flex items-center justify-center flex-shrink-0">
                                                <span className="material-symbols-outlined text-[20px]">qr_code_2</span>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-[15px] font-bold text-[#1a1a1a]">Digital Menu</h3>
                                                    <span className="text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                                                        Standalone
                                                    </span>
                                                </div>
                                                <p className="text-[12.5px] text-gray-500 leading-snug">
                                                    QR-based visual menu, dietary tags &amp; brand showcase for guests
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex-shrink-0 mt-0.5">
                                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                                                formData.product === 'DIGITAL_MENU'
                                                    ? 'border-amber-600 bg-amber-600'
                                                    : 'border-gray-300 bg-white'
                                            }`}>
                                                {formData.product === 'DIGITAL_MENU' && (
                                                    <div className="w-2 h-2 rounded-full bg-white" />
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* 3. Standalone Queue Management */}
                                <div 
                                    onClick={() => setFormData({ ...formData, product: 'QUEUE_MANAGEMENT' })}
                                    className={`p-4 rounded-2xl border transition-all duration-200 cursor-pointer ${
                                        formData.product === 'QUEUE_MANAGEMENT'
                                            ? 'border-blue-500 bg-blue-50/[0.15] shadow-xs ring-1 ring-blue-500/30'
                                            : 'border-gray-200 hover:border-gray-300 bg-white'
                                    }`}
                                >
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-9 h-9 rounded-xl bg-blue-500/10 text-blue-700 flex items-center justify-center flex-shrink-0">
                                                <span className="material-symbols-outlined text-[20px]">groups</span>
                                            </div>
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-[15px] font-bold text-[#1a1a1a]">Queue Management</h3>
                                                    <span className="text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                                                        Standalone
                                                    </span>
                                                </div>
                                                <p className="text-[12.5px] text-gray-500 leading-snug">
                                                    Waitlist queues, live token display &amp; instant SMS/OTP paging
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex-shrink-0 mt-0.5">
                                            <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                                                formData.product === 'QUEUE_MANAGEMENT'
                                                    ? 'border-blue-600 bg-blue-600'
                                                    : 'border-gray-300 bg-white'
                                            }`}>
                                                {formData.product === 'QUEUE_MANAGEMENT' && (
                                                    <div className="w-2 h-2 rounded-full bg-white" />
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                            </div>

                            {/* Continue to Step 2 Button */}
                            <button
                                type="button"
                                onClick={() => {
                                    setError('');
                                    setStep(2);
                                }}
                                className="w-full bg-[#0a714e] hover:bg-[#085a3e] active:scale-[0.99] text-white py-3.5 sm:py-4 rounded-full font-semibold text-[15px] sm:text-[16px] transition-all duration-200 shadow-sm flex justify-center items-center gap-2 cursor-pointer"
                            >
                                <span>Continue to Account Details</span>
                                <span className="material-symbols-outlined text-[19px]">arrow_forward</span>
                            </button>

                            <p className="mt-5 text-center text-gray-500 text-[13px] font-medium">
                                Already have an account?{' '}
                                <Link href="/login" className="text-[#0a714e] font-semibold hover:underline">
                                    Log in
                                </Link>
                            </p>
                        </div>
                    )}

                    {/* ========================================================= */}
                    {/* STEP 2: CREDENTIALS & STORE DETAILS                       */}
                    {/* ========================================================= */}
                    {step === 2 && (
                        <div className="animate-in fade-in slide-in-from-right-2 duration-300">
                            
                            <div className="mb-4">
                                <h1 className="font-serif text-[28px] sm:text-[32px] lg:text-[34px] font-bold text-[#1a1a1a] tracking-tight mb-1 leading-tight">
                                    Account Details
                                </h1>
                                <p className="text-gray-500 text-[13.5px] sm:text-[14px] font-normal">
                                    Enter your restaurant name and credentials to create your dashboard.
                                </p>
                            </div>

                            {/* Solution Summary Pill */}
                            <div className="flex items-center justify-between p-2.5 px-3.5 bg-gray-50 rounded-xl border border-gray-200/80 mb-4">
                                <div className="flex items-center gap-2">
                                    <span className="material-symbols-outlined text-[17px] text-[#0a714e]">
                                        {formData.product === 'POS' ? 'point_of_sale' : formData.product === 'DIGITAL_MENU' ? 'qr_code_2' : 'groups'}
                                    </span>
                                    <div className="text-[12.5px] font-medium text-gray-700">
                                        Selected:{' '}
                                        <b className="text-[#1a1a1a]">
                                            {formData.product === 'POS'
                                                ? `POS System (${formData.plan === 'PREMIUM' ? 'Premium Trial' : 'Essential'})`
                                                : formData.product === 'DIGITAL_MENU'
                                                ? 'Digital Menu'
                                                : 'Queue Management'}
                                        </b>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => { setError(''); setStep(1); }}
                                    className="text-[12px] text-[#0a714e] font-bold hover:underline cursor-pointer"
                                >
                                    Change
                                </button>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-3.5 sm:space-y-4">
                                
                                {/* Restaurant Name */}
                                <div>
                                    <label className="block text-[13px] font-medium text-gray-700 mb-1.5" htmlFor="name">
                                        Restaurant Name
                                    </label>
                                    <input
                                        id="name"
                                        type="text"
                                        required
                                        className="w-full px-4 py-3 rounded-xl bg-gray-50/70 border border-gray-200/90 focus:bg-white focus:border-[#0a714e] focus:ring-2 focus:ring-[#0a714e]/10 outline-none transition-all text-[#1a1a1a] text-[16px] sm:text-[14px] placeholder:text-gray-400"
                                        placeholder="The Coastal Bistro"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>

                                {/* Email Address + Send OTP Button */}
                                <div>
                                    <label className="block text-[13px] font-medium text-gray-700 mb-1.5" htmlFor="email">
                                        Your Email Address
                                    </label>
                                    <div className="relative flex items-center">
                                        <input
                                            id="email"
                                            type="email"
                                            required
                                            className="w-full pl-4 pr-28 py-3 rounded-xl bg-gray-50/70 border border-gray-200/90 focus:bg-white focus:border-[#0a714e] focus:ring-2 focus:ring-[#0a714e]/10 outline-none transition-all text-[#1a1a1a] text-[16px] sm:text-[14px] placeholder:text-gray-400"
                                            placeholder="owner@gmail.com"
                                            value={formData.admin_email}
                                            onChange={(e) => setFormData({ ...formData, admin_email: e.target.value })}
                                        />
                                        <button
                                            type="button"
                                            onClick={handleSendOtp}
                                            disabled={sendingOtp || cooldown > 0 || !formData.admin_email}
                                            className="absolute right-1.5 px-3 py-1.5 bg-white hover:bg-gray-100 text-[#0a714e] text-[12px] font-bold rounded-lg border border-gray-200 shadow-2xs transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1.5"
                                        >
                                            {sendingOtp ? (
                                                <span className="inline-block w-3.5 h-3.5 border-2 border-[#0a714e]/30 border-t-[#0a714e] rounded-full animate-spin"></span>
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

                                {/* 6-Digit Email OTP */}
                                <div>
                                    <div className="flex justify-between items-center mb-1.5">
                                        <label className="block text-[13px] font-medium text-gray-700" htmlFor="otp">
                                            Email Verification Code (OTP)
                                        </label>
                                        <span className="text-[11.5px] text-gray-400">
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
                                        className="w-full px-4 py-2.5 rounded-xl bg-amber-50/60 border border-amber-300 focus:bg-white focus:border-[#0a714e] focus:ring-2 focus:ring-[#0a714e]/10 outline-none transition-all text-[#1a1a1a] text-center font-mono text-[18px] tracking-[0.25em] font-bold placeholder:tracking-normal placeholder:font-sans placeholder:text-[13px]"
                                        placeholder="Enter 6-digit code"
                                        value={formData.email_verification_otp}
                                        onChange={(e) => setFormData({ ...formData, email_verification_otp: e.target.value.replace(/\D/g, '') })}
                                    />
                                </div>

                                {/* Password */}
                                <div>
                                    <label className="block text-[13px] font-medium text-gray-700 mb-1.5" htmlFor="password">
                                        Password
                                    </label>
                                    <div className="relative">
                                        <input
                                            id="password"
                                            type={showPassword ? "text" : "password"}
                                            required
                                            minLength={6}
                                            className="w-full px-4 py-3 rounded-xl bg-gray-50/70 border border-gray-200/90 focus:bg-white focus:border-[#0a714e] focus:ring-2 focus:ring-[#0a714e]/10 outline-none transition-all text-[#1a1a1a] text-[16px] sm:text-[14px] placeholder:text-gray-400 pr-11 tracking-wider"
                                            placeholder="••••••••••••"
                                            value={formData.admin_password}
                                            onChange={(e) => setFormData({ ...formData, admin_password: e.target.value })}
                                        />
                                        <button
                                            type="button"
                                            className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none cursor-pointer"
                                            onClick={() => setShowPassword(!showPassword)}
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                        >
                                            <span className="material-symbols-outlined text-[19px]">
                                                {showPassword ? 'visibility_off' : 'visibility'}
                                            </span>
                                        </button>
                                    </div>
                                </div>

                                {/* Phone Number */}
                                <div>
                                    <label className="block text-[13px] font-medium text-gray-700 mb-1.5" htmlFor="phone">
                                        Phone Number <span className="text-gray-400 font-normal">(Optional)</span>
                                    </label>
                                    <input
                                        id="phone"
                                        type="tel"
                                        className="w-full px-4 py-3 rounded-xl bg-gray-50/70 border border-gray-200/90 focus:bg-white focus:border-[#0a714e] focus:ring-2 focus:ring-[#0a714e]/10 outline-none transition-all text-[#1a1a1a] text-[16px] sm:text-[14px] placeholder:text-gray-400"
                                        placeholder="+91 98765 43210"
                                        value={formData.phone}
                                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                    />
                                </div>

                                {/* Buttons: Back & Submit */}
                                <div className="pt-2 flex items-center gap-2.5">
                                    <button 
                                        type="button"
                                        onClick={() => { setError(''); setStep(1); }}
                                        className="px-5 py-3.5 sm:py-4 rounded-full border border-gray-300 text-gray-700 font-semibold text-[14.5px] hover:bg-gray-100 transition-all cursor-pointer flex items-center gap-1.5"
                                    >
                                        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
                                        <span>Back</span>
                                    </button>

                                    <button 
                                        type="submit" 
                                        disabled={loading}
                                        className="flex-1 bg-[#0a714e] hover:bg-[#085a3e] active:scale-[0.99] text-white py-3.5 sm:py-4 rounded-full font-semibold text-[15px] sm:text-[16px] transition-all duration-200 shadow-sm flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
                                    >
                                        {loading ? (
                                            <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></span>
                                        ) : formData.product === 'POS' ? (
                                            'Start 14-Day Free Trial'
                                        ) : (
                                            'Create Your Restaurant'
                                        )}
                                    </button>
                                </div>
                            </form>

                            <p className="mt-5 text-center text-gray-500 text-[13px] font-medium">
                                Already have an account?{' '}
                                <Link href="/login" className="text-[#0a714e] font-semibold hover:underline">
                                    Log in
                                </Link>
                            </p>
                        </div>
                    )}

                </div>
            </div>

            {/* ========================================================= */}
            {/* RIGHT PANEL: Angular Chevron + Lifestyle Image (Desktop)   */}
            {/* Omitted completely on mobile for clean Apple-like focus   */}
            {/* ========================================================= */}
            <div className="hidden lg:flex relative w-full lg:w-[50%] xl:w-[53%] h-full flex-col justify-start items-start pt-14 lg:pt-16 xl:pt-20 2xl:pt-24 overflow-hidden bg-[#0a714e]">
                
                {/* Background Image: Lady Manager & POS Laptop */}
                <Image
                    src="/images/onboarding_hero.png"
                    alt="Run a Smarter Restaurant with Qdine"
                    fill
                    priority
                    sizes="(max-width: 1024px) 0vw, 55vw"
                    className="object-cover object-[70%_center]"
                />

                {/* Dark Vignette / Gradient Scrim for crisp text contrast */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent z-10 pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/20 z-10 pointer-events-none" />

                {/* Angular Green Chevron Divider */}
                <div className="absolute inset-y-0 left-0 w-28 xl:w-36 z-20 pointer-events-none select-none">
                    <svg 
                        viewBox="0 0 120 1000" 
                        preserveAspectRatio="none" 
                        className="w-full h-full"
                    >
                        {/* White polygon matching the left form background */}
                        <polygon points="0,0 24,0 72,460 0,1000" fill="#ffffff" />
                        
                        {/* Green chevron band running alongside */}
                        <polygon points="24,0 56,0 120,460 38,1000 0,1000 72,460" fill="#0a714e" />
                    </svg>
                </div>

                {/* Overlay Text Content - 2 wide lines, bold & prominent with generous breathing room */}
                <div className="relative z-30 lg:pl-44 xl:pl-52 2xl:pl-60 pr-8 max-w-lg xl:max-w-xl">
                    <h2 className="text-[34px] sm:text-[38px] lg:text-[42px] xl:text-[48px] 2xl:text-[52px] font-bold text-white tracking-tight leading-[1.08] mb-3.5 drop-shadow-sm">
                        <span className="whitespace-nowrap">Run a <span className="text-[#22c55e]">Smarter</span></span><br />
                        <span>Restaurant</span>
                    </h2>
                    
                    <p className="text-white/90 text-[15px] sm:text-[16px] xl:text-[18px] font-medium leading-relaxed max-w-sm xl:max-w-md mb-4 drop-shadow-sm">
                        Everything you need to manage orders, tables, menus, and business growth.
                    </p>

                    {/* Green Accent Underline Bar */}
                    <div className="w-12 h-1 bg-[#22c55e] rounded-full shadow-sm" />
                </div>
            </div>

        </div>
    );
}
