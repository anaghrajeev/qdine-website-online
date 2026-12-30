import Link from 'next/link';
import AIShowcase from '@/components/AIShowcase';
import HeroSaaSAnimation from '@/components/HeroSaaSAnimation';
import FeatureShowcase from '@/components/FeatureShowcase';
import HowItWorksInteractive from '@/components/HowItWorksInteractive';
import FaqAccordion from '@/components/FaqAccordion';
import BookDemoButton from '@/components/BookDemoButton';
import { DEMO_URL, TRIAL_DAYS } from '@/lib/pricing';

const integrations = [
  {
    icon: 'receipt_long',
    title: 'GST-Ready Billing',
    desc: 'Automated CGST/SGST breakdowns and export-ready reports.',
  },
  {
    icon: 'qr_code_scanner',
    title: 'UPI, Card & Cash',
    desc: 'Flexible split bills and fast multi-mode checkout.',
  },
  {
    icon: 'print',
    title: 'Thermal Printers',
    desc: 'Silent KOT & receipt printing via USB, LAN, or Bluetooth.',
  },
  {
    icon: 'delivery_dining',
    title: 'Swiggy & Zomato Ready',
    desc: 'Manage delivery workflows alongside dine-in and takeaway.',
  },
];

export default function Page() {
  return (
    <>
      <section className="relative pt-24 sm:pt-28 lg:pt-32 pb-8 lg:pb-16 overflow-hidden min-h-[80vh] lg:min-h-screen flex flex-col justify-center bg-[#fdfaf6]">
        <div className="relative z-10 max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-12 w-full">
          <div className="grid xl:grid-cols-2 gap-10 xl:gap-16 items-center">
            {/* Left Column: Content */}
            <div className="reveal-on-scroll max-w-xl">
              <h1 className="text-[54px] sm:text-[64px] md:text-[72px] lg:text-[84px] font-medium leading-[1.05] tracking-tight mb-6 text-[#1a1a1a]">
                The modern
                <br />
                <span className="inline-grid [grid-template-columns:1fr] [grid-template-rows:1fr] overflow-hidden align-baseline relative">
                  <span className="col-start-1 row-start-1 font-serif italic font-normal animate-[slideUp1_9s_ease-in-out_infinite] pr-3">
                    intelligent
                  </span>
                  <span className="col-start-1 row-start-1 font-serif italic font-normal text-[#0a714e] animate-[slideUp2_9s_ease-in-out_infinite] pr-3">
                    easy-to-use
                  </span>
                  <span className="col-start-1 row-start-1 font-serif italic font-normal text-[#FF813F] animate-[slideUp3_9s_ease-in-out_infinite] pr-3">
                    profitable
                  </span>
                </span>
                restaurant
                <br />
                management system
              </h1>

              <p className="text-[16px] sm:text-[18px] lg:text-[20px] text-gray-600 leading-relaxed mb-8 sm:mb-10 font-medium">
                Qdine turns every order into clear insights and faster service, and works with every restaurant workflow — from floor orders to daily reports.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-8 sm:mb-10">
                <BookDemoButton />
                <Link
                  className="bg-white hover:bg-gray-50 text-[#1a1a1a] px-6 sm:px-8 py-3.5 rounded-full font-medium text-[15px] transition-all duration-200 border border-gray-200 flex items-center justify-center gap-2 sm:w-max shadow-sm"
                  href="/onboarding"
                >
                  <span className="material-symbols-outlined text-[18px]">grid_view</span>
                  Start {TRIAL_DAYS}-day free trial
                </Link>
              </div>

              <div className="space-y-3 text-[12px] sm:text-[13px] text-gray-500 font-medium">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[16px] text-gray-400 flex-shrink-0">lock</span>
                  Private by design · We never train AI on your data
                </div>
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[16px] text-gray-400 flex-shrink-0">devices</span>
                  Available on Web, iOS, Android &amp; Custom POS hardware
                </div>
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-[16px] text-gray-400 flex-shrink-0">integration_instructions</span>
                  Works with Zomato &amp; Swiggy workflows, GST &amp; UPI ready
                </div>
              </div>
            </div>

            {/* Right Column: Visual (HeroSaaSAnimation untouched) */}
            <div className="relative reveal-on-scroll xl:-translate-y-12" style={{ transitionDelay: '200ms' }}>
              <div className="rounded-[24px] sm:rounded-[40px] overflow-hidden relative shadow-2xl h-[420px] sm:h-[450px] lg:h-[600px] w-full bg-gray-50 border border-gray-100">
                <HeroSaaSAnimation />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* UNIFIED FEATURE SHOWCASE (Clickable Cards + Lightbox) */}
      <FeatureShowcase />

      {/* HOW IT WORKS (Previously built interactive flow) */}
      <HowItWorksInteractive />

      {/* AI SHOWCASE (untouched) */}
      <AIShowcase />

      {/* INTEGRATIONS & COMPATIBILITY */}
      <section className="py-20 sm:py-24 bg-white border-y border-gray-100 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 reveal-on-scroll">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#0a714e] mb-2">
              Built for Indian Hospitality
            </p>
            <h2 className="font-serif text-[30px] sm:text-[40px] md:text-[48px] text-[#1a1a1a] tracking-tight leading-[1.1] mb-3">
              Fits right into your daily setup.
            </h2>
            <p className="text-[15px] sm:text-[17px] text-gray-500">
              No heavy migrations or proprietary hardware lock-in.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 reveal-on-scroll">
            {integrations.map((item) => (
              <div
                key={item.title}
                className="bg-[#fdfaf6] rounded-2xl border border-gray-200/70 p-6"
              >
                <div className="w-10 h-10 rounded-xl bg-[#0a714e]/10 text-[#0a714e] flex items-center justify-center mb-4">
                  <span className="material-symbols-outlined text-[21px]">{item.icon}</span>
                </div>
                <h3 className="text-[16px] font-bold text-[#1a1a1a] mb-1.5">{item.title}</h3>
                <p className="text-[13.5px] text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 sm:py-24 bg-[#fdfaf6] relative z-10 px-4 sm:px-6 lg:px-8 reveal-on-scroll">
        <FaqAccordion subheading="Quick answers on trials, GST, hardware, and cancellation." />
      </section>

      {/* CTA SECTION */}
      <section className="py-20 sm:py-28 bg-[#fdfaf6] relative z-10 overflow-hidden">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center reveal-on-scroll">
          <h2 className="font-serif text-[32px] sm:text-[40px] md:text-[64px] text-[#1a1a1a] tracking-tight leading-[1.1] mb-6">
            The future of
            <br />
            restaurants starts here.
          </h2>
          <p className="text-[16px] sm:text-[18px] lg:text-[20px] text-gray-600 leading-relaxed mb-8 sm:mb-10 max-w-2xl mx-auto font-medium">
            Start your {TRIAL_DAYS}-day free trial today — no credit card required, no contracts, and GST-inclusive plans when you&apos;re ready.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              className="bg-[#111111] hover:bg-black text-white px-10 py-4 rounded-full font-medium text-[16px] transition-all duration-300 shadow-sm flex items-center justify-center gap-2 group"
              href="/onboarding?product=POS&trial=1"
            >
              Start your {TRIAL_DAYS}-day free trial
              <span className="material-symbols-outlined text-[20px] group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </Link>
            <a
              className="bg-white hover:bg-gray-50 text-[#1a1a1a] px-10 py-4 rounded-full font-medium text-[16px] transition-all duration-200 shadow-sm border border-gray-200"
              href={DEMO_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              Talk to Sales (25-min call)
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
