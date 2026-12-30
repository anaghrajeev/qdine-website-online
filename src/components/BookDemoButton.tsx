"use client";

import { DEMO_DURATION_MIN, DEMO_URL } from "@/lib/pricing";

export default function BookDemoButton({ label }: { label?: string }) {
  return (
    <a
      href={DEMO_URL}
      target="_blank"
      rel="noopener noreferrer"
      title={`Schedule a ${DEMO_DURATION_MIN}-minute live demo`}
      className="bg-[#111111] hover:bg-black text-white px-6 sm:px-8 py-3.5 rounded-full font-medium text-[15px] transition-all duration-200 flex items-center justify-center sm:w-max shadow-sm relative z-20 cursor-pointer"
    >
      {label || `Book a ${DEMO_DURATION_MIN}-min demo`}
    </a>
  );
}
