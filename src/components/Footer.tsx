'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
    REGISTERED_ADDRESS,
    SUPPORT_EMAIL,
    SUPPORT_PHONE_DISPLAY,
    SUPPORT_PHONE_HREF,
} from '@/lib/pricing';

export default function Footer() {
    const pathname = usePathname();

    if (pathname === '/onboarding' || pathname === '/login' || pathname === '/forgot-password') {
        return null;
    }

    return (
        <footer className="bg-[#fdfaf6] border-t border-gray-200/50 relative z-10">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 sm:pt-16 pb-8">
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-10 mb-12">
                    {/* Brand & Registered Office */}
                    <div className="col-span-2">
                        <div className="flex items-center gap-2 mb-4">
                            <Image src="/images/qdine-logo.jpg" alt="Qdine" width={36} height={36} className="rounded-lg shadow-sm object-cover" />
                            <span className="font-bold text-[#1a1a1a] text-[18px] tracking-tight">Qdine</span>
                        </div>
                        <p className="text-gray-600 text-[14px] leading-relaxed max-w-xs mb-4 font-medium">
                            Intelligent restaurant management software built for hospitality teams across India.
                        </p>
                        <div className="space-y-1.5 text-[13px] text-gray-500 max-w-xs">
                            <p className="font-semibold text-gray-700">Devou Solutions LLP</p>
                            <p className="leading-relaxed">{REGISTERED_ADDRESS}</p>
                        </div>
                    </div>

                    {/* Product */}
                    <div>
                        <h4 className="font-bold text-[#1a1a1a] text-[13px] mb-4 uppercase tracking-wider">Product</h4>
                        <ul className="space-y-3">
                            <li><Link className="text-gray-600 hover:text-[#1a1a1a] transition-colors text-[14px] font-medium" href="/#features">Features</Link></li>
                            <li><Link className="text-gray-600 hover:text-[#1a1a1a] transition-colors text-[14px] font-medium" href="/pricing">Pricing</Link></li>
                            <li><Link className="text-gray-600 hover:text-[#1a1a1a] transition-colors text-[14px] font-medium" href="/pricing#standalone">Digital Menu &amp; Queue</Link></li>
                            <li><Link className="text-gray-600 hover:text-[#1a1a1a] transition-colors text-[14px] font-medium" href="/privacy#security">Security</Link></li>
                            <li><Link className="text-gray-600 hover:text-[#1a1a1a] transition-colors text-[14px] font-medium" href="/login">POS Login</Link></li>
                        </ul>
                    </div>

                    {/* Resources */}
                    <div>
                        <h4 className="font-bold text-[#1a1a1a] text-[13px] mb-4 uppercase tracking-wider">Resources</h4>
                        <ul className="space-y-3">
                            <li><Link className="text-gray-600 hover:text-[#1a1a1a] transition-colors text-[14px] font-medium" href="/blog">Blog</Link></li>
                            <li><Link className="text-gray-600 hover:text-[#1a1a1a] transition-colors text-[14px] font-medium" href="/blog/how-to-install-qz-tray">Setup Guides</Link></li>
                            <li><a className="text-gray-600 hover:text-[#1a1a1a] transition-colors text-[14px] font-medium" href={`mailto:${SUPPORT_EMAIL}?subject=Qdine%20Help%20Request`}>Help Center</a></li>
                        </ul>
                    </div>

                    {/* Company */}
                    <div className="col-span-2 md:col-span-1 lg:col-span-2">
                        <h4 className="font-bold text-[#1a1a1a] text-[13px] mb-4 uppercase tracking-wider">Company &amp; Contact</h4>
                        <ul className="space-y-3">
                            <li><Link className="text-gray-600 hover:text-[#1a1a1a] transition-colors text-[14px] font-medium" href="/mission">About Us</Link></li>
                            <li><a className="text-gray-600 hover:text-[#1a1a1a] transition-colors text-[14px] font-medium" href={`mailto:${SUPPORT_EMAIL}?subject=Careers%20at%20Qdine`}>Careers</a></li>
                            <li>
                                <a className="text-gray-600 hover:text-[#0a714e] transition-colors text-[14px] font-medium inline-flex items-center gap-1.5" href={SUPPORT_PHONE_HREF}>
                                    <span className="material-symbols-outlined text-[16px]">call</span>
                                    <span>{SUPPORT_PHONE_DISPLAY}</span>
                                </a>
                            </li>
                            <li>
                                <a className="text-gray-600 hover:text-[#0a714e] transition-colors text-[14px] font-medium inline-flex items-center gap-1.5" href={`mailto:${SUPPORT_EMAIL}`}>
                                    <span className="material-symbols-outlined text-[16px]">mail</span>
                                    <span>{SUPPORT_EMAIL}</span>
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="border-t border-gray-200/50 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-gray-500 text-[13px] font-medium">
                        © {new Date().getFullYear()}{' '}
                        <a href="https://devou.in" target="_blank" rel="noopener noreferrer" className="hover:text-[#1a1a1a] transition-colors underline underline-offset-2">
                            Devou Solutions LLP
                        </a>
                        . All rights reserved.
                    </p>
                    <div className="flex gap-6">
                        <Link className="text-gray-500 hover:text-[#1a1a1a] transition-colors text-[13px] font-medium" href="/privacy">Privacy</Link>
                        <Link className="text-gray-500 hover:text-[#1a1a1a] transition-colors text-[13px] font-medium" href="/terms">Terms</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
