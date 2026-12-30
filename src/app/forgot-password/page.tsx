'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((prev) => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    setMessage('');

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (res.ok && data.success !== false) {
        setStep(2);
        setCooldown(30);
        setMessage(
          data.message ||
            'If an account exists with this email address, a 6-digit reset code has been sent.'
        );
      } else {
        setError(data.error || data.message || 'Could not send reset code.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (otp.length !== 6) {
      setError('Please enter the 6-digit reset code.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    setLoading(true);
    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, new_password: newPassword }),
      });
      const data = await res.json();

      if (res.ok && data.success !== false) {
        setStep(3);
        setMessage(
          data.message || 'Your password has been updated. You can now log in.'
        );
      } else {
        setError(data.error || data.message || 'Could not reset password.');
      }
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[100dvh] lg:h-screen lg:max-h-screen flex flex-col lg:flex-row bg-white overflow-x-hidden lg:overflow-hidden">
      <div className="w-full lg:w-[48%] xl:w-[45%] h-full flex flex-col justify-center items-center px-6 sm:px-10 lg:px-12 xl:px-16 py-8 sm:py-12 relative z-10 bg-white overflow-y-auto">
        <div className="w-full max-w-[480px] sm:max-w-[500px] mx-auto my-auto">
          <div className="mb-6 sm:mb-8">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 text-[13px] text-gray-500 hover:text-[#1a1a1a] transition-colors font-medium group"
            >
              <span className="material-symbols-outlined text-[17px] group-hover:-translate-x-1 transition-transform">
                arrow_back
              </span>
              <span>Back to login</span>
            </Link>
          </div>

          <h1 className="font-serif text-[32px] sm:text-[36px] font-bold text-[#1a1a1a] tracking-tight mb-2 leading-tight">
            Reset Password
          </h1>
          <p className="text-gray-500 text-[14px] sm:text-[15px] font-normal mb-6">
            {step === 1 && 'Enter your admin email and we’ll send a 6-digit reset code.'}
            {step === 2 && `Enter the 6-digit code sent to ${email} and choose a new password.`}
            {step === 3 && 'Password updated successfully.'}
          </p>

          {error && (
            <div className="p-3.5 rounded-xl bg-red-50 text-red-600 text-[13px] font-medium border border-red-100 flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-[18px] flex-shrink-0">error</span>
              <span>{error}</span>
            </div>
          )}

          {message && (
            <div className="p-3.5 rounded-xl bg-emerald-50 text-[#0a714e] text-[13px] font-medium border border-emerald-100 flex items-center gap-2 mb-4">
              <span className="material-symbols-outlined text-[18px] flex-shrink-0">check_circle</span>
              <span>{message}</span>
            </div>
          )}

          {step === 1 && (
            <form onSubmit={handleRequestOtp} className="space-y-4">
              <div>
                <label className="block text-[13px] font-medium text-gray-700 mb-1.5" htmlFor="reset-email">
                  Email Address
                </label>
                <input
                  id="reset-email"
                  type="email"
                  required
                  className="w-full px-4 py-3.5 rounded-xl bg-gray-50/70 border border-gray-200/90 focus:bg-white focus:border-[#0a714e] focus:ring-2 focus:ring-[#0a714e]/10 outline-none transition-all text-[#1a1a1a] text-[16px] sm:text-[14px] placeholder:text-gray-400"
                  placeholder="owner@restaurant.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#0a714e] hover:bg-[#085a3e] text-white py-3.5 sm:py-4 rounded-full font-semibold text-[15px] transition-all shadow-sm flex justify-center items-center disabled:opacity-70 cursor-pointer"
              >
                {loading ? (
                  <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  'Send Reset Code'
                )}
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-[13px] font-medium text-gray-700" htmlFor="reset-otp">
                    6-Digit Reset Code
                  </label>
                  <button
                    type="button"
                    onClick={() => handleRequestOtp()}
                    disabled={loading || cooldown > 0}
                    className="text-[12px] text-[#0a714e] font-semibold hover:underline disabled:opacity-50 cursor-pointer"
                  >
                    {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend code'}
                  </button>
                </div>
                <input
                  id="reset-otp"
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  maxLength={6}
                  required
                  className="w-full px-4 py-3 rounded-xl bg-emerald-50/40 border border-emerald-300 focus:bg-white focus:border-[#0a714e] focus:ring-2 focus:ring-[#0a714e]/10 outline-none transition-all text-[#1a1a1a] text-center font-mono text-[18px] tracking-[0.25em] font-bold"
                  placeholder="000000"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                />
              </div>

              <div>
                <label className="block text-[13px] font-medium text-gray-700 mb-1.5" htmlFor="new-password">
                  New Password
                </label>
                <div className="relative">
                  <input
                    id="new-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    className="w-full px-4 py-3.5 rounded-xl bg-gray-50/70 border border-gray-200/90 focus:bg-white focus:border-[#0a714e] focus:ring-2 focus:ring-[#0a714e]/10 outline-none transition-all text-[#1a1a1a] text-[16px] sm:text-[14px] pr-11"
                    placeholder="Minimum 6 characters"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    <span className="material-symbols-outlined text-[19px]">
                      {showPassword ? 'visibility_off' : 'visibility'}
                    </span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#0a714e] hover:bg-[#085a3e] text-white py-3.5 sm:py-4 rounded-full font-semibold text-[15px] transition-all shadow-sm flex justify-center items-center disabled:opacity-70 cursor-pointer"
              >
                {loading ? (
                  <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  'Update Password'
                )}
              </button>
            </form>
          )}

          {step === 3 && (
            <Link
              href="/login"
              className="w-full bg-[#0a714e] hover:bg-[#085a3e] text-white py-3.5 sm:py-4 rounded-full font-semibold text-[15px] transition-all shadow-sm flex justify-center items-center"
            >
              Return to Log in
            </Link>
          )}
        </div>
      </div>

      <div className="hidden lg:flex relative w-full lg:w-[52%] xl:w-[55%] h-full flex-col justify-start items-start pt-14 lg:pt-16 xl:pt-20 2xl:pt-24 overflow-hidden bg-[#0a714e]">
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
            Securely recover access to your Qdine admin portal in under a minute.
          </p>
          <div className="w-12 h-1 bg-[#22c55e] rounded-full shadow-sm" />
        </div>
      </div>
    </div>
  );
}
