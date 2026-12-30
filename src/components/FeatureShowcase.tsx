'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { TRIAL_DAYS } from '@/lib/pricing';

interface FeatureItem {
  headline: string;
  description: string;
  bullets: string[];
  image: string;
  imageAlt: string;
  bleed?: boolean;
}

const features: FeatureItem[] = [
  {
    headline: 'Manage Orders, effortlessly',
    description:
      'Take dine-in, takeaway, and delivery orders on a single screen with live stock badges so nothing goes out that shouldn\u2019t.',
    bullets: [
      'Real-time order management',
      'Send orders directly to kitchen',
      'Reduce KOT and billing errors',
    ],
    image: '/images/cn-pos.png',
    imageAlt: 'Point of sale order management interface',
    bleed: true,
  },
  {
    headline: 'Every table, at a glance',
    description:
      'See your entire floor\u2014occupied, available, reserved\u2014on one live map. Seat guests in seconds, not minutes.',
    bullets: [
      'Live seat & table tracking',
      'Dynamic table QR codes',
      'Running tab per table',
    ],
    image: '/images/cn-table.png',
    imageAlt: 'Table and floor management view',
    bleed: true,
  },
  {
    headline: 'Kitchen to counter, in perfect sync',
    description:
      'Orders fire to the kitchen display instantly. Track every item from prep to served with real-time status badges.',
    bullets: [
      'Instant KOT ticket firing',
      'Item-by-item served tracking',
      'Front & back-of-house sync',
    ],
    image: '/images/cn-kot.png',
    imageAlt: 'Kitchen order ticket management interface',
    bleed: true,
  },
  {
    headline: 'Live Kitchen Display System (KDS)',
    description:
      'Keep cooks, expeditor, and counter aligned with real-time order queues, active prep timers, and instant fulfillment tags.',
    bullets: [
      'Real-time order queue & ticket statuses',
      'Instant prep stage updates',
      'Zero missing or duplicate orders',
    ],
    image: '/images/cn-orders.png',
    imageAlt: 'Kitchen Display System active orders',
    bleed: true,
  },
  {
    headline: 'Actionable Analytics & Reports',
    description:
      'Get granular visibility into revenue, top-selling items, peak operational hours, and staff performance in real time.',
    bullets: [
      'Daily revenue & sales breakdown',
      'Menu item performance insights',
      'Peak hours & turnover metrics',
    ],
    image: '/images/cn-reports.png',
    imageAlt: 'Restaurant analytics and reports dashboard',
    bleed: true,
  },
];

export default function FeatureShowcase() {
  const [selectedFeature, setSelectedFeature] = useState<FeatureItem | null>(null);

  useEffect(() => {
    if (!selectedFeature) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedFeature(null);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [selectedFeature]);

  return (
    <section id="features" className="py-24 sm:py-32 bg-[#fdfaf6] relative z-10 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-20 sm:mb-28 reveal-on-scroll">
          <h2 className="font-serif text-[36px] sm:text-[48px] md:text-[64px] text-[#1a1a1a] tracking-tight leading-[1.05] mb-5">
            Everything your restaurant needs.
            <br />
            <span className="text-gray-300">Nothing it doesn&apos;t.</span>
          </h2>
          <p className="text-gray-500 text-[17px] sm:text-[19px] leading-relaxed max-w-xl mx-auto">
            One platform. Every workflow. Click any card to inspect it up close.
          </p>
        </div>

        {/* Feature Rows */}
        <div className="space-y-6 sm:space-y-8">
          {features.map((feature, index) => {
            const isReversed = index % 2 !== 0;

            return (
              <div key={feature.headline} className="reveal-on-scroll">
                <button
                  type="button"
                  onClick={() => setSelectedFeature(feature)}
                  className="w-full text-left group bg-white rounded-[24px] sm:rounded-[32px] border border-gray-100 overflow-hidden shadow-[0_1px_3px_rgba(0,0,0,0.04)] hover:shadow-[0_12px_36px_rgba(0,0,0,0.08)] hover:border-gray-200 transition-all duration-300 cursor-pointer block"
                >
                  <div className="grid grid-cols-1 lg:grid-cols-2 items-center">
                    {/* Text */}
                    <div
                      className={`p-8 sm:p-12 lg:p-16 ${
                        isReversed ? 'lg:order-2' : 'lg:order-1'
                      }`}
                    >
                      <h3 className="text-[26px] sm:text-[32px] lg:text-[38px] font-semibold text-[#1a1a1a] tracking-tight leading-[1.15] mb-4 group-hover:text-[#0a714e] transition-colors">
                        {feature.headline}
                      </h3>
                      <p className="text-gray-500 text-[15px] sm:text-[17px] leading-relaxed mb-8">
                        {feature.description}
                      </p>

                      {/* Bullets */}
                      <ul className="space-y-3 mb-7">
                        {feature.bullets.map((bullet, bi) => (
                          <li
                            key={bi}
                            className="flex items-center gap-3 text-[14px] sm:text-[15px] text-gray-700"
                          >
                            <span className="w-5 h-5 rounded-full bg-[#0a714e]/10 flex items-center justify-center flex-shrink-0">
                              <svg
                                className="w-3 h-3 text-[#0a714e]"
                                fill="none"
                                viewBox="0 0 24 24"
                                strokeWidth={3}
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  d="M4.5 12.75l6 6 9-13.5"
                                />
                              </svg>
                            </span>
                            {bullet}
                          </li>
                        ))}
                      </ul>

                      <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#0a714e]">
                        <span>View screenshot &amp; details</span>
                        <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">
                          arrow_forward
                        </span>
                      </span>
                    </div>

                    {/* Image */}
                    <div
                      className={`relative overflow-hidden ${
                        feature.bleed
                          ? 'bg-[#0a714e]/5 flex items-center justify-center'
                          : 'bg-gradient-to-br from-gray-50 to-gray-100/50'
                      } ${isReversed ? 'lg:order-1' : 'lg:order-2'}`}
                    >
                      <div
                        className={`relative w-full ${
                          feature.bleed
                            ? 'aspect-square'
                            : 'aspect-[4/3] lg:aspect-[5/4]'
                        }`}
                      >
                        <Image
                          src={feature.image}
                          alt={feature.imageAlt}
                          fill
                          sizes="(max-width: 1024px) 100vw, 50vw"
                          className={`${
                            feature.bleed ? 'object-cover' : 'object-contain p-6 sm:p-10'
                          } group-hover:scale-[1.03] transition-transform duration-500`}
                        />
                      </div>
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Feature Detail Lightbox Modal */}
      {selectedFeature && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
          onClick={() => setSelectedFeature(null)}
          role="dialog"
          aria-modal="true"
          aria-label={selectedFeature.headline}
        >
          <div
            className="relative bg-white rounded-3xl max-w-4xl w-full overflow-hidden shadow-2xl max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedFeature(null)}
              aria-label="Close feature preview"
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-white/90 hover:bg-white text-[#1a1a1a] shadow flex items-center justify-center cursor-pointer"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>

            <div className="overflow-y-auto">
              <div className="relative w-full aspect-[16/10] bg-gray-50 border-b border-gray-100">
                <Image
                  src={selectedFeature.image}
                  alt={selectedFeature.imageAlt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 896px"
                  className="object-contain p-4"
                />
              </div>

              <div className="p-6 sm:p-8">
                <h3 className="text-[24px] sm:text-[28px] font-bold text-[#1a1a1a] mb-2">
                  {selectedFeature.headline}
                </h3>
                <p className="text-gray-600 text-[15px] leading-relaxed mb-5">
                  {selectedFeature.description}
                </p>

                <ul className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                  {selectedFeature.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="flex items-center gap-2 text-[13.5px] font-medium text-gray-700 bg-gray-50 rounded-xl px-3.5 py-2.5 border border-gray-100"
                    >
                      <span className="material-symbols-outlined text-[16px] text-[#0a714e] flex-shrink-0">
                        check_circle
                      </span>
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-col sm:flex-row gap-3">
                  <Link
                    href="/onboarding?product=POS&trial=1"
                    className="flex-1 bg-[#0a714e] hover:bg-[#085a3e] text-white py-3.5 px-6 rounded-full font-semibold text-[14px] text-center transition-colors"
                  >
                    Start {TRIAL_DAYS}-Day Free Trial
                  </Link>
                  <Link
                    href="/pricing"
                    className="py-3.5 px-6 rounded-full border border-gray-300 hover:bg-gray-50 text-[#1a1a1a] font-semibold text-[14px] text-center transition-colors"
                  >
                    View Pricing
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
