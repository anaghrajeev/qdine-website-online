export type ProductType = 'POS' | 'DIGITAL_MENU' | 'QUEUE_MANAGEMENT';
export type PlanTier = 'ESSENTIAL' | 'PREMIUM';
export type BillingCycle = 'ANNUALLY' | 'MONTHLY';
export type PrinterVariant = 'LAN' | 'BLUETOOTH';

export const TRIAL_DAYS = 14;
export const MONTHLY_MARKUP_MULTIPLIER = 1.25;
export const PRINTER_BUNDLE_DISCOUNT = 500;

export const DEMO_DURATION_MIN = 25;
export const DEMO_URL = 'https://cal.com/qdine/25min';
export const SUPPORT_EMAIL = 'support@getqdine.com';
export const SUPPORT_PHONE_DISPLAY = '+91 90615 55512';
export const SUPPORT_PHONE_HREF = 'tel:+919061555512';
export const REGISTERED_ADDRESS =
  '4/461, 2nd Floor, Valamkottil Towers, Thrikkakara, Ernakulam, Kerala 682021, India';

/**
 * Monthly pricing is 25% higher than the annual plan amortized across 12 months.
 */
export function calcMonthlyPrice(annualPrice: number): number {
  return Math.round((annualPrice * MONTHLY_MARKUP_MULTIPLIER) / 12);
}

/**
 * Percentage saved by paying annually compared to 12 monthly payments.
 */
export function calcAnnualSavingsPercent(annualPrice: number): number {
  const yearlyViaMonthly = calcMonthlyPrice(annualPrice) * 12;
  return Math.round((1 - annualPrice / yearlyViaMonthly) * 100);
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export const POS_PLANS: Record<
  PlanTier,
  {
    id: PlanTier;
    name: string;
    tagline: string;
    annualPrice: number;
    monthlyPrice: number;
    aiCredits: number;
    recommended?: boolean;
    shortSummary: string;
    featuresHeader: string;
    features: { title: string; description: string }[];
  }
> = {
  ESSENTIAL: {
    id: 'ESSENTIAL',
    name: 'Essential',
    tagline: 'Everything you need to run your daily operations smoothly.',
    annualPrice: 6999,
    monthlyPrice: calcMonthlyPrice(6999), // 729
    aiCredits: 10,
    shortSummary: 'Core POS, Tables, QR ordering & 10 AI credits/mo.',
    featuresHeader: 'Core Features',
    features: [
      {
        title: 'POS & Table Management',
        description: 'Complete control over your floor plan, orders, and checkout process.',
      },
      {
        title: 'Digital Menu & QR Ordering',
        description: 'Let guests scan and order instantly from beautifully designed menus.',
      },
      {
        title: 'Menu Management',
        description: 'Manage your entire catalog, variations, and pricing on the fly.',
      },
      {
        title: 'Sales & Statements',
        description: 'Detailed reports and daily statements to track your revenue.',
      },
      {
        title: 'Customised Profile & Branding',
        description: "Make your digital menu match your restaurant's unique brand identity.",
      },
      {
        title: '10 AI Analyst Credits',
        description: 'Ask AI questions about your sales, top items, and peak hours every month.',
      },
    ],
  },
  PREMIUM: {
    id: 'PREMIUM',
    name: 'Premium',
    tagline: 'Advanced tools to scale your restaurant and build customer loyalty.',
    annualPrice: 9999,
    monthlyPrice: calcMonthlyPrice(9999), // 1042
    aiCredits: 30,
    recommended: true,
    shortSummary: 'All features + Inventory, Loyalty, Finance & 30 AI credits.',
    featuresHeader: 'Everything in Essential, plus',
    features: [
      {
        title: 'Comprehensive Inventory',
        description: 'Deep stock management, supplier tracking, and automated low-stock alerts.',
      },
      {
        title: 'Customisable Loyalty Points',
        description: 'Build your own rewards system to turn first-time guests into regulars.',
      },
      {
        title: '30 AI Analyst Credits',
        description: 'Advanced monthly quota for deep insights, forecasting, and business analysis.',
      },
      {
        title: 'Inbuilt Finance Management',
        description: "Track expenses, manage vendor payouts, and keep your restaurant's books in order.",
      },
      {
        title: 'Free Access to New Features',
        description: 'As our platform grows, you automatically get all new standard features at no extra cost.',
      },
    ],
  },
};

export const STANDALONE_PRODUCTS: Record<
  Exclude<ProductType, 'POS'>,
  {
    id: Exclude<ProductType, 'POS'>;
    name: string;
    shortName: string;
    tagline: string;
    annualPrice: number;
    monthlyPrice: number;
    icon: string;
    accentColor: string;
    features: string[];
    note: string;
  }
> = {
  DIGITAL_MENU: {
    id: 'DIGITAL_MENU',
    name: 'Digital Menu',
    shortName: 'Digital Menu',
    tagline: 'QR-based visual menu, live catalogue updates & brand showcase for guests.',
    annualPrice: 1999,
    monthlyPrice: calcMonthlyPrice(1999), // 208
    icon: 'qr_code_2',
    accentColor: 'amber',
    features: [
      'Custom-branded QR digital menu',
      'Instant price, category & availability updates',
      'Dietary tags, variants & photos',
      'No app download required for guests',
    ],
    note: 'View-only digital menu. Online ordering, POS & table management are included in POS plans.',
  },
  QUEUE_MANAGEMENT: {
    id: 'QUEUE_MANAGEMENT',
    name: 'Queue Management',
    shortName: 'Q Management',
    tagline: 'Waitlist queues, live token display screen & instant customer paging.',
    annualPrice: 3999,
    monthlyPrice: calcMonthlyPrice(3999), // 417
    icon: 'groups',
    accentColor: 'blue',
    features: [
      'Digital waitlist & token generation',
      'Live queue display screen for lobby TVs',
      'Customer SMS/OTP paging notifications',
      'Track pending, seated & cancelled guests',
    ],
    note: 'Dedicated queue & waitlist tool. POS, ordering & table billing are included in POS plans.',
  },
};

export const PRINTER_OPTIONS: Record<
  PrinterVariant,
  {
    id: PrinterVariant;
    model: string;
    connectivity: string;
    regularPrice: number;
    bundlePrice: number;
    specs: string[];
  }
> = {
  LAN: {
    id: 'LAN',
    model: 'DCode DCRP30',
    connectivity: 'USB + LAN',
    regularPrice: 5500,
    bundlePrice: 5500 - PRINTER_BUNDLE_DISCOUNT, // 5000
    specs: ['3-inch (80mm) wide thermal printing', 'High-speed receipt & KOT output', 'Direct thermal (no ink needed)'],
  },
  BLUETOOTH: {
    id: 'BLUETOOTH',
    model: 'DCode DCRP30',
    connectivity: 'USB + Bluetooth',
    regularPrice: 6600,
    bundlePrice: 6600 - PRINTER_BUNDLE_DISCOUNT, // 6100
    specs: ['3-inch (80mm) wide thermal printing', 'Wireless Bluetooth + USB setup', 'Direct thermal (no ink needed)'],
  },
};

export const ANNUAL_SAVINGS_PERCENT = calcAnnualSavingsPercent(POS_PLANS.PREMIUM.annualPrice); // 20

export const SHARED_FAQS: { question: string; answer: string }[] = [
  {
    question: 'Is there a free trial?',
    answer: `Yes — POS plans include a ${TRIAL_DAYS}-day free trial with all Premium features and 30 AI Analyst credits unlocked. No credit card is required to start.`,
  },
  {
    question: 'Are prices GST inclusive and per outlet?',
    answer: 'Yes. All displayed prices are GST inclusive and apply per restaurant outlet. There are no surprise tax additions at checkout.',
  },
  {
    question: 'How does the monthly vs yearly pricing work?',
    answer: `Monthly billing is 25% higher than the equivalent annual rate divided across 12 months. Choosing annual billing saves you ${ANNUAL_SAVINGS_PERCENT}% every year.`,
  },
  {
    question: 'Does Qdine support GST billing for my guests?',
    answer: 'Absolutely. All customer invoices are GST-ready with automated tax breakdowns and export-ready reports for your accountant.',
  },
  {
    question: 'Can I switch plans or cancel later?',
    answer: 'Yes. You can upgrade, downgrade, or cancel anytime without penalty fees. Prepaid subscription fees are generally non-refundable — see our Terms of Service for full details.',
  },
  {
    question: 'Do I need special hardware?',
    answer: 'No. Qdine is 100% cloud-based and works in any modern browser — tablet, laptop, or phone. If you need a thermal printer, annual POS subscribers get ₹500 off any DCode DCRP30 printer bundle.',
  },
  {
    question: 'Are there any per-transaction fees?',
    answer: 'Zero. Qdine charges a flat subscription — no per-order fees, no per-table fees, and no revenue sharing. Your margins are yours.',
  },
];
