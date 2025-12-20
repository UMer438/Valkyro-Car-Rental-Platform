import Link from "next/link";
import { Facebook, Instagram, Twitter, Linkedin, MapPin } from "lucide-react";

export function Footer() {
    return (
        <footer className="bg-slate-950 text-slate-300 pt-10 pb-12 border-t border-slate-900/50">
            <div className="container mx-auto px-4">

                {/* Main Layout: Flex for Sidebar effect on Desktop */}
                <div className="flex flex-col lg:flex-row gap-12 lg:gap-20 mb-20 pt-10">

                    {/* Brand Section (Left Side - Fixed Width on Desktop) */}
                    <div className="lg:w-1/3 max-w-sm space-y-6">
                        <Link href="/" className="flex items-center gap-2 text-2xl font-bold text-white tracking-tighter">
                            Valkyro<span className="text-primary">.</span>
                        </Link>
                        <p className="text-sm text-slate-500 leading-relaxed">
                            Crafting mobility experiences that defy expectations. Join us in the pursuit of the extraordinary.
                        </p>
                    </div>

                    {/* Links Section (Right Side - Grows to fill) */}
                    <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-8 lg:gap-12">
                        {/* Column 1: Explore */}
                        <div>
                            <h4 className="text-white font-bold mb-6">Explore</h4>
                            <ul className="space-y-4 text-sm text-slate-400">
                                <li><Link href="/cars" className="hover:text-white transition-colors">Full Collection</Link></li>
                                <li><Link href="/cars?category=SUVs" className="hover:text-white transition-colors">SUVs</Link></li>
                                <li><Link href="/cars?category=Sedans" className="hover:text-white transition-colors">Sedans</Link></li>
                                <li><Link href="/cars?category=Luxury" className="hover:text-white transition-colors">Luxury</Link></li>
                            </ul>
                        </div>

                        {/* Column 2: Company */}
                        <div>
                            <h4 className="text-white font-bold mb-6">Company</h4>
                            <ul className="space-y-4 text-sm text-slate-400">
                                <li><Link href="/about" className="hover:text-white transition-colors">About Us</Link></li>
                                <li><Link href="/careers" className="hover:text-white transition-colors">Careers</Link></li>
                                <li><Link href="/contact" className="hover:text-white transition-colors">Contact</Link></li>
                                <li><Link href="/blog" className="hover:text-white transition-colors">Journal</Link></li>
                            </ul>
                        </div>

                        {/* Column 3: Legal */}
                        <div>
                            <h4 className="text-white font-bold mb-6">Legal</h4>
                            <ul className="space-y-4 text-sm text-slate-400">
                                <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
                                <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                                <li className="pt-4 flex items-center gap-2 text-slate-500">
                                    <MapPin className="w-4 h-4" /> Islamabad, PK
                                </li>
                            </ul>
                        </div>
                    </div>

                </div>

                {/* Bottom Bar */}
                <div className="border-t border-slate-900 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-xs text-slate-600">
                        &copy; {new Date().getFullYear()} Valkyro Inc. All rights reserved.
                    </p>

                    <div className="flex items-center gap-6">
                        <Link href="#" className="text-slate-500 hover:text-white transition-colors"><Facebook className="w-4 h-4" /></Link>
                        <Link href="#" className="text-slate-500 hover:text-white transition-colors"><Instagram className="w-4 h-4" /></Link>
                        <Link href="#" className="text-slate-500 hover:text-white transition-colors"><Twitter className="w-4 h-4" /></Link>
                        <Link href="#" className="text-slate-500 hover:text-white transition-colors"><Linkedin className="w-4 h-4" /></Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
