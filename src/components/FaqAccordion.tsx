'use client';

import { useState } from 'react';
import { SHARED_FAQS } from '@/lib/pricing';

export default function FaqAccordion({
  heading = 'Questions? Answers.',
  subheading,
  items = SHARED_FAQS,
}: {
  heading?: string;
  subheading?: string;
  items?: { question: string; answer: string }[];
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-10 sm:mb-12">
        <h2 className="font-serif text-[28px] sm:text-[36px] md:text-[44px] text-[#1a1a1a] tracking-tight mb-3">
          {heading}
        </h2>
        {subheading && (
          <p className="text-[15px] sm:text-[16px] text-gray-600 font-medium">{subheading}</p>
        )}
      </div>

      <div className="space-y-3">
        {items.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={faq.question}
              className="bg-white rounded-2xl border border-gray-200/80 overflow-hidden transition-shadow duration-200 hover:shadow-sm"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
              >
                <span className="text-[15px] sm:text-[16px] font-bold text-[#1a1a1a]">
                  {faq.question}
                </span>
                <span
                  className={`material-symbols-outlined text-gray-400 flex-shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-45 text-[#0a714e]' : ''
                  }`}
                >
                  add
                </span>
              </button>
              {isOpen && (
                <div className="px-6 pb-5 pt-0">
                  <p className="text-gray-600 text-[14px] sm:text-[15px] leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
