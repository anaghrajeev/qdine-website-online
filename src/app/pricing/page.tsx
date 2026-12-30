'use client';

import Link from 'next/link';
import { useState } from 'react';
import FaqAccordion from '@/components/FaqAccordion';
import {
  ANNUAL_SAVINGS_PERCENT,
  DEMO_URL,
  POS_PLANS,
  PRINTER_BUNDLE_DISCOUNT,
  PRINTER_OPTIONS,
  PrinterVariant,
  STANDALONE_PRODUCTS,
  SUPPORT_PHONE_DISPLAY,
  SUPPORT_PHONE_HREF,
  TRIAL_DAYS,
  formatINR,
} from '@/lib/pricing';

export default function PricingPage() {
  const [isAnnual, setIsAnnual] = useState(true);
  const [includePrinter, setIncludePrinter] = useState(false);
  const [printerVariant, setPrinterVariant] = useState<PrinterVariant>('LAN');
  const [showPrinters, setShowPrinters] = useState(false);

  const billingParam = isAnnual ? 'annual' : 'monthly';
  const selectedPrinter = PRINTER_OPTIONS[printerVariant];
  const printerAddon = includePrinter && isAnnual ? selectedPrinter.bundlePrice : 0;

  const essentialHref = `/onboarding?product=POS&plan=ESSENTIAL&billing=${billingParam}${
    includePrinter && isAnnual ? `&printer=${printerVariant}` : ''
  }`;
  const premiumHref = `/onboarding?product=POS&plan=PREMIUM&billing=${billingParam}${
    includePrinter && isAnnual ? `&printer=${printerVariant}` : ''
  }`;
  const trialHref = '/onboarding?product=POS&plan=ESSENTIAL&trial=1';

  return (
    <main className="pt-24 sm:pt-28 lg:pt-36 pb-24 bg-[#fdfaf6] overflow-x-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        {/* HEADER */}
        <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12 reveal-on-scroll">
          <h1 className="font-serif text-[32px] sm:text-[42px] md:text-[56px] text-[#1a1a1a] tracking-tight leading-[1.1] mb-5">
            Simple pricing,
            <br />
            <span className="text-gray-400">no surprises.</span>
          </h1>
          <p className="text-[16px] sm:text-[18px] text-gray-600 leading-relaxed max-w-2xl mx-auto font-medium">
            Pick a full POS plan or start with a standalone product. All prices are GST inclusive and per outlet.
          </p>
        </div>

        {/* BILLING & PRINTER TOGGLES */}
        <div className="flex flex-col items-center gap-4 mb-12 reveal-on-scroll">
          <div className="flex flex-col items-center gap-2">
            <div className="flex justify-center items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={() => {
                  setIsAnnual(false);
                  setIncludePrinter(false);
                }}
                className={`text-[14px] sm:text-[15px] font-semibold transition-colors cursor-pointer ${
                  !isAnnual ? 'text-[#1a1a1a]' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                Monthly
              </button>
              <button
                type="button"
                aria-label="Toggle annual billing"
                aria-pressed={isAnnual}
                onClick={() => {
                  const next = !isAnnual;
                  setIsAnnual(next);
                  if (!next) setIncludePrinter(false);
                }}
                className="relative w-14 h-8 rounded-full bg-[#111111] transition-colors focus:outline-none cursor-pointer"
              >
                <div
                  className={`absolute top-1 left-1 bg-white w-6 h-6 rounded-full transition-transform duration-300 ${
                    isAnnual ? 'translate-x-6' : 'translate-x-0'
                  }`}
                />
              </button>
              <button
                type="button"
                onClick={() => setIsAnnual(true)}
                className={`text-[14px] sm:text-[15px] font-semibold transition-colors cursor-pointer flex items-center gap-2 ${
                  isAnnual ? 'text-[#1a1a1a]' : 'text-gray-400 hover:text-gray-600'
                }`}
              >
                <span>Yearly</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#0a714e]/10 text-[#0a714e]">
                  Save {ANNUAL_SAVINGS_PERCENT}%
                </span>
              </button>
            </div>
            <p className="text-[12px] text-gray-500 font-medium">
              Monthly billing is 25% above the yearly rate ÷ 12.
            </p>
          </div>

          {/* PRINTER BUNDLE TOGGLE */}
          <div className="flex flex-col items-center gap-2.5">
            <div
              className={`flex items-center gap-2.5 sm:gap-3 px-4 sm:px-5 py-2.5 rounded-full border transition-all duration-300 ${
                isAnnual
                  ? includePrinter
                    ? 'border-[#0a714e] bg-[#0a714e]/5'
                    : 'border-gray-200 bg-white'
                  : 'border-gray-200 bg-gray-100/70'
              }`}
            >
              <span
                className={`material-symbols-outlined text-[19px] ${
                  isAnnual ? 'text-[#0a714e]' : 'text-gray-400'
                }`}
              >
                print
              </span>
              <span
                className={`text-[13px] sm:text-[14px] font-bold ${
                  isAnnual ? 'text-[#1a1a1a]' : 'text-gray-500'
                }`}
              >
                Add Printer Bundle{' '}
                <span className={isAnnual ? 'text-[#0a714e]' : 'text-gray-400'}>
                  ({formatINR(PRINTER_BUNDLE_DISCOUNT)} off)
                </span>
              </span>
              <div className="w-[1px] h-4 bg-gray-300 mx-0.5" />
              <button
                type="button"
                aria-label="Include printer bundle"
                aria-pressed={includePrinter}
                disabled={!isAnnual}
                onClick={() => {
                  const next = !includePrinter;
                  setIncludePrinter(next);
                  if (next) setShowPrinters(true);
                }}
                className={`relative w-10 h-5 rounded-full transition-colors focus:outline-none ${
                  !isAnnual
                    ? 'bg-gray-300 cursor-not-allowed'
                    : includePrinter
                    ? 'bg-[#0a714e] cursor-pointer'
                    : 'bg-gray-300 cursor-pointer'
                }`}
              >
                <div
                  className={`absolute top-0.5 left-0.5 bg-white w-4 h-4 rounded-full transition-transform duration-300 ${
                    includePrinter && isAnnual ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {!isAnnual ? (
              <p className="text-[12px] text-gray-500">
                Printer bundle discount is available on{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsAnnual(true);
                    setIncludePrinter(true);
                    setShowPrinters(true);
                  }}
                  className="text-[#0a714e] font-semibold hover:underline cursor-pointer"
                >
                  yearly plans
                </button>
                .
              </p>
            ) : includePrinter ? (
              <div className="flex flex-wrap justify-center gap-2">
                {(Object.keys(PRINTER_OPTIONS) as PrinterVariant[]).map((variantKey) => {
                  const option = PRINTER_OPTIONS[variantKey];
                  const active = printerVariant === variantKey;
                  return (
                    <button
                      key={variantKey}
                      type="button"
                      onClick={() => setPrinterVariant(variantKey)}
                      className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold border transition-all cursor-pointer ${
                        active
                          ? 'bg-[#0a714e] text-white border-[#0a714e]'
                          : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {option.connectivity}: +{formatINR(option.bundlePrice)}{' '}
                      <span className={active ? 'text-white/75 line-through' : 'text-gray-400 line-through'}>
                        {formatINR(option.regularPrice)}
                      </span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setShowPrinters(!showPrinters)}
                className="text-[12.5px] text-[#0a714e] font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <span>{showPrinters ? 'Hide compatible printers' : 'View compatible DCode DCRP30 printers'}</span>
                <span className="material-symbols-outlined text-[15px]">
                  {showPrinters ? 'expand_less' : 'expand_more'}
                </span>
              </button>
            )}
          </div>
        </div>

        {/* COMPATIBLE PRINTER CARDS (Only shown when toggled on or expanded) */}
        {(showPrinters || (includePrinter && isAnnual)) && (
          <div className="max-w-5xl mx-auto mb-12 bg-white rounded-3xl border border-gray-200 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
              <div>
                <h2 className="text-[20px] sm:text-[22px] font-bold text-[#1a1a1a]">
                  DCode DCRP30 Thermal Receipt Printers
                </h2>
                <p className="text-[13.5px] text-gray-500">
                  Save {formatINR(PRINTER_BUNDLE_DISCOUNT)} flat on any printer when bundled with an annual POS plan.
                </p>
              </div>
              <span className="text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#0a714e]/10 text-[#0a714e] w-max">
                Optional Hardware Add-On
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(Object.keys(PRINTER_OPTIONS) as PrinterVariant[]).map((variantKey) => {
                const printer = PRINTER_OPTIONS[variantKey];
                const isSelected = includePrinter && isAnnual && printerVariant === variantKey;
                return (
                  <div
                    key={variantKey}
                    className={`rounded-2xl border p-5 flex flex-col justify-between transition-all ${
                      isSelected
                        ? 'border-[#0a714e] bg-[#0a714e]/[0.03] ring-1 ring-[#0a714e]/25'
                        : 'border-gray-200 bg-gray-50/40'
                    }`}
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div>
                          <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                            {printer.model}
                          </span>
                          <h3 className="text-[18px] font-bold text-[#1a1a1a]">
                            {printer.connectivity}
                          </h3>
                        </div>
                        <div className="text-right">
                          <div className="text-[22px] font-bold text-[#0a714e] leading-none">
                            {formatINR(printer.bundlePrice)}
                          </div>
                          <div className="text-[12px] text-gray-500 mt-1">
                            <span className="line-through text-gray-400 mr-1">
                              {formatINR(printer.regularPrice)}
                            </span>
                            bundle
                          </div>
                        </div>
                      </div>

                      <ul className="space-y-1.5 mb-5">
                        {printer.specs.map((spec) => (
                          <li key={spec} className="text-[13px] text-gray-600 flex items-center gap-2">
                            <span className="material-symbols-outlined text-[15px] text-[#0a714e]">
                              check_circle
                            </span>
                            {spec}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setIsAnnual(true);
                          setIncludePrinter(true);
                          setPrinterVariant(variantKey);
                        }}
                        className={`flex-1 py-2.5 px-4 rounded-full text-[13px] font-semibold transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-[#0a714e] text-white'
                            : 'bg-[#111111] hover:bg-black text-white'
                        }`}
                      >
                        {isSelected ? 'Selected with Bundle' : `Bundle for ${formatINR(printer.bundlePrice)}`}
                      </button>
                      <a
                        href={SUPPORT_PHONE_HREF}
                        className="py-2.5 px-4 rounded-full text-[13px] font-semibold border border-gray-300 bg-white text-[#1a1a1a] hover:bg-gray-50 transition-colors"
                      >
                        Call Sales
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* POS PRICING CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 max-w-5xl mx-auto mb-8 reveal-on-scroll" style={{ transitionDelay: '100ms' }}>
          {/* PLAN 1: FREE TRIAL */}
          <div className="bg-white border border-gray-200 rounded-t-3xl md:rounded-l-3xl md:rounded-tr-none p-8 sm:p-10 flex flex-col">
            <div className="mb-8">
              <h3 className="text-[22px] font-bold text-[#1a1a1a] mb-2">Free Trial</h3>
              <p className="text-[14px] text-gray-500 leading-relaxed">
                Explore every POS feature before committing to a plan.
              </p>
            </div>
            <div className="flex items-baseline gap-1 mb-2">
              <span className="text-[48px] font-bold text-[#1a1a1a] tracking-tight">Free</span>
              <span className="text-[15px] text-gray-500 font-medium">/ {TRIAL_DAYS} days</span>
            </div>
            <p className="text-[12px] text-gray-500 mb-6">Full Premium access · No card needed</p>

            <Link
              className="w-full py-3.5 px-4 rounded-full bg-white hover:bg-gray-50 text-[#1a1a1a] font-semibold text-[14px] transition-all duration-200 border border-gray-300 text-center mb-10 block"
              href={trialHref}
            >
              Start {TRIAL_DAYS}-Day Free Trial
            </Link>

            <div className="space-y-6 flex-grow">
              <div>
                <h4 className="text-[14px] sm:text-[15px] font-bold text-[#1a1a1a] mb-1.5">
                  All Premium features unlocked
                </h4>
                <p className="text-[13px] text-gray-500 leading-relaxed">
                  Includes inventory, loyalty, finance management, and 30 AI Analyst credits during your trial.
                </p>
              </div>
              <div>
                <h4 className="text-[14px] sm:text-[15px] font-bold text-[#1a1a1a] mb-1.5">
                  No credit card required
                </h4>
                <p className="text-[13px] text-gray-500 leading-relaxed">
                  Sign up in minutes and choose Essential or Premium after {TRIAL_DAYS} days.
                </p>
              </div>
            </div>
          </div>

          {/* PLAN 2: ESSENTIAL */}
          <div className="bg-[#111111] border border-[#111111] p-8 sm:p-10 flex flex-col relative z-10 md:shadow-2xl md:-my-4 md:rounded-3xl">
            <div className="mb-8 flex flex-col items-start">
              <div className="flex justify-between w-full items-start gap-2">
                <h3 className="text-[22px] font-bold text-white mb-2">{POS_PLANS.ESSENTIAL.name}</h3>
                {includePrinter && isAnnual && (
                  <span className="bg-[#0a714e] text-white text-[10.5px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider whitespace-nowrap">
                    + {selectedPrinter.connectivity}
                  </span>
                )}
              </div>
              <p className="text-[14px] text-white/60 leading-relaxed">
                {POS_PLANS.ESSENTIAL.tagline}
                {includePrinter &&
                  isAnnual &&
                  ` Includes ${selectedPrinter.model} (${selectedPrinter.connectivity}) with ${formatINR(PRINTER_BUNDLE_DISCOUNT)} off.`}
              </p>
            </div>
            <div className="flex items-baseline gap-1 mb-2">
              <span className="text-[48px] font-bold text-white tracking-tight">
                {formatINR(
                  isAnnual ? POS_PLANS.ESSENTIAL.annualPrice + printerAddon : POS_PLANS.ESSENTIAL.monthlyPrice
                )}
              </span>
              <span className="text-[15px] text-white/50 font-medium">
                {isAnnual ? '/year' : '/month'}
              </span>
            </div>
            <p className="text-[12px] text-white/50 mb-6">
              GST inclusive · Per outlet
              {includePrinter && isAnnual ? ` · Printer ${formatINR(selectedPrinter.bundlePrice)} included` : ''}
            </p>

            <Link
              className="w-full py-3.5 px-4 rounded-full bg-white hover:bg-gray-100 text-[#111111] font-semibold text-[14px] transition-all duration-200 text-center mb-10 block"
              href={essentialHref}
            >
              Get Essential
            </Link>

            <p className="text-[12px] text-white/50 font-semibold uppercase tracking-wider mb-6">
              {POS_PLANS.ESSENTIAL.featuresHeader}
            </p>
            <div className="space-y-6 flex-grow">
              {POS_PLANS.ESSENTIAL.features.map((feature) => (
                <div key={feature.title}>
                  <h4 className="text-[14px] sm:text-[15px] font-bold text-white mb-1">{feature.title}</h4>
                  <p className="text-[13px] text-white/60 leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>

          {/* PLAN 3: PREMIUM */}
          <div className="bg-white border border-gray-200 rounded-b-3xl md:rounded-r-3xl md:rounded-bl-none p-8 sm:p-10 flex flex-col">
            <div className="mb-8 flex flex-col items-start">
              <div className="flex justify-between w-full items-start gap-2">
                <h3 className="text-[22px] font-bold text-[#1a1a1a] mb-2">{POS_PLANS.PREMIUM.name}</h3>
                {includePrinter && isAnnual ? (
                  <span className="bg-[#0a714e]/10 text-[#0a714e] text-[10.5px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider whitespace-nowrap">
                    + {selectedPrinter.connectivity}
                  </span>
                ) : (
                  <span className="bg-[#0a714e]/10 text-[#0a714e] text-[10.5px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                    Full Suite
                  </span>
                )}
              </div>
              <p className="text-[14px] text-gray-500 leading-relaxed">
                {POS_PLANS.PREMIUM.tagline}
                {includePrinter &&
                  isAnnual &&
                  ` Includes ${selectedPrinter.model} (${selectedPrinter.connectivity}) with ${formatINR(PRINTER_BUNDLE_DISCOUNT)} off.`}
              </p>
            </div>
            <div className="flex items-baseline gap-1 mb-2">
              <span className="text-[48px] font-bold text-[#1a1a1a] tracking-tight">
                {formatINR(
                  isAnnual ? POS_PLANS.PREMIUM.annualPrice + printerAddon : POS_PLANS.PREMIUM.monthlyPrice
                )}
              </span>
              <span className="text-[15px] text-gray-500 font-medium">
                {isAnnual ? '/year' : '/month'}
              </span>
            </div>
            <p className="text-[12px] text-gray-500 mb-6">
              GST inclusive · Per outlet
              {includePrinter && isAnnual ? ` · Printer ${formatINR(selectedPrinter.bundlePrice)} included` : ''}
            </p>

            <Link
              className="w-full py-3.5 px-4 rounded-full bg-[#0a714e] hover:bg-[#086042] text-white font-semibold text-[14px] transition-all duration-200 text-center mb-10 block"
              href={premiumHref}
            >
              Get Premium
            </Link>

            <p className="text-[12px] text-gray-500 font-semibold uppercase tracking-wider mb-6">
              {POS_PLANS.PREMIUM.featuresHeader}
            </p>
            <div className="space-y-6 flex-grow">
              {POS_PLANS.PREMIUM.features.map((feature) => (
                <div key={feature.title}>
                  <h4 className="text-[14px] sm:text-[15px] font-bold text-[#1a1a1a] mb-1">{feature.title}</h4>
                  <p className="text-[13px] text-gray-500 leading-relaxed">{feature.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* TRANSPARENCY NOTE */}
        <p className="text-center text-[13px] text-gray-500 max-w-3xl mx-auto mb-20 sm:mb-24 leading-relaxed">
          All prices are <strong className="text-gray-700">GST inclusive</strong> and billed{' '}
          <strong className="text-gray-700">per outlet</strong>. Zero per-transaction fees. You can cancel anytime; prepaid subscription fees are generally non-refundable — see our{' '}
          <Link href="/terms" className="text-[#0a714e] font-semibold hover:underline">
            Terms of Service
          </Link>
          .
        </p>

        {/* STANDALONE PRODUCTS */}
        <section id="standalone" className="max-w-5xl mx-auto mb-20 sm:mb-28 reveal-on-scroll">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#0a714e] mb-2">
              Standalone Products
            </p>
            <h2 className="font-serif text-[28px] sm:text-[36px] md:text-[42px] text-[#1a1a1a] tracking-tight leading-[1.12] mb-3">
              Only need one tool?
            </h2>
            <p className="text-[15px] sm:text-[16px] text-gray-600">
              Subscribe to Digital Menu or Queue Management independently — no full POS required.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Object.values(STANDALONE_PRODUCTS).map((product) => {
              const price = isAnnual ? product.annualPrice : product.monthlyPrice;
              const isAmber = product.accentColor === 'amber';
              const productHref = `/onboarding?product=${product.id}&billing=${billingParam}`;

              return (
                <div
                  key={product.id}
                  className="bg-white rounded-3xl border border-gray-200 p-8 flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-5">
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-11 h-11 rounded-2xl flex items-center justify-center ${
                            isAmber ? 'bg-amber-500/10 text-amber-700' : 'bg-blue-500/10 text-blue-700'
                          }`}
                        >
                          <span className="material-symbols-outlined text-[24px]">{product.icon}</span>
                        </div>
                        <div>
                          <h3 className="text-[20px] font-bold text-[#1a1a1a]">{product.name}</h3>
                          <span
                            className={`text-[10.5px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                              isAmber ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            Standalone
                          </span>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[28px] font-bold text-[#1a1a1a] leading-none">
                          {formatINR(price)}
                        </div>
                        <div className="text-[12px] text-gray-500 mt-1">
                          {isAnnual ? '/year' : '/month'} · GST incl.
                        </div>
                      </div>
                    </div>

                    <p className="text-[14px] text-gray-600 mb-5 leading-relaxed">{product.tagline}</p>

                    <ul className="space-y-2.5 mb-5">
                      {product.features.map((feat) => (
                        <li key={feat} className="text-[13.5px] text-gray-700 flex items-center gap-2.5">
                          <span className="material-symbols-outlined text-[16px] text-[#0a714e] flex-shrink-0">
                            check_circle
                          </span>
                          {feat}
                        </li>
                      ))}
                    </ul>

                    <p className="text-[12px] text-gray-500 bg-gray-50 border border-gray-100 rounded-xl p-3 mb-6">
                      {product.note}
                    </p>
                  </div>

                  <Link
                    href={productHref}
                    className="w-full py-3.5 px-4 rounded-full bg-[#111111] hover:bg-black text-white font-semibold text-[14px] text-center transition-colors block"
                  >
                    Get {product.name}
                  </Link>
                </div>
              );
            })}
          </div>
        </section>

        {/* FAQ */}
        <div className="mb-20 reveal-on-scroll">
          <FaqAccordion />
        </div>

        {/* BOTTOM CTA */}
        <div className="text-center py-10 sm:py-14 reveal-on-scroll">
          <h2 className="font-serif text-[28px] sm:text-[36px] md:text-[44px] text-[#1a1a1a] tracking-tight leading-[1.1] mb-5">
            Still thinking?
            <br />
            <span className="text-gray-400">See it live in 25 minutes.</span>
          </h2>
          <p className="text-[16px] text-gray-600 mb-8 max-w-xl mx-auto font-medium">
            Start your {TRIAL_DAYS}-day free trial today or call us at{' '}
            <a href={SUPPORT_PHONE_HREF} className="text-[#0a714e] font-semibold hover:underline">
              {SUPPORT_PHONE_DISPLAY}
            </a>
            .
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3">
            <Link
              className="inline-flex items-center justify-center gap-2 bg-[#111111] hover:bg-black text-white px-9 py-4 rounded-full font-medium text-[16px] transition-all duration-300 shadow-sm group"
              href={trialHref}
            >
              Start {TRIAL_DAYS}-Day Free Trial
              <span className="material-symbols-outlined text-[20px] group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </Link>
            <a
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-[#1a1a1a] px-9 py-4 rounded-full font-medium text-[16px] transition-all duration-200 border border-gray-200 shadow-sm"
              href={DEMO_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Talk to Sales (25-min call)
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}
