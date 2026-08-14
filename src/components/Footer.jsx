import React from 'react';
import { Video, Shield, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="bg-slate-950 border-t border-slate-800/80 pt-16 pb-12 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-5 gap-10">
        
        {/* Brand column */}
        <div className="md:col-span-2 space-y-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-cyan-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Video className="w-5 h-5 text-white" />
            </div>
            <span className="font-heading font-extrabold text-2xl text-white">
              Meet<span className="text-gradient">Flow</span>
            </span>
          </div>
          <p className="text-slate-400 max-w-sm leading-relaxed">
            Simple, secure, enterprise-grade video conferencing built for modern remote teams, educators, and global businesses.
          </p>
          <div className="flex items-center gap-2 text-xs text-slate-500 pt-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>End-to-End WebRTC Encryption & Secure Signaling</span>
          </div>
        </div>

        {/* Links 1: Product */}
        <div>
          <h4 className="font-heading font-semibold text-white mb-4">Product</h4>
          <ul className="space-y-2.5">
            <li><a href="#features" className="hover:text-indigo-400 transition-colors">Features</a></li>
            <li><a href="#security" className="hover:text-indigo-400 transition-colors">Security</a></li>
            <li><a href="#pricing" className="hover:text-indigo-400 transition-colors">Pricing</a></li>
            <li><a href="#how-it-works" className="hover:text-indigo-400 transition-colors">How It Works</a></li>
          </ul>
        </div>

        {/* Links 2: Solutions */}
        <div>
          <h4 className="font-heading font-semibold text-white mb-4">Solutions</h4>
          <ul className="space-y-2.5">
            <li><span className="hover:text-indigo-400 cursor-pointer transition-colors">Remote Teams</span></li>
            <li><span className="hover:text-indigo-400 cursor-pointer transition-colors">Education & Schools</span></li>
            <li><span className="hover:text-indigo-400 cursor-pointer transition-colors">Healthcare & Telehealth</span></li>
            <li><span className="hover:text-indigo-400 cursor-pointer transition-colors">Webinars & Events</span></li>
          </ul>
        </div>

        {/* Links 3: Company & Legal */}
        <div>
          <h4 className="font-heading font-semibold text-white mb-4">Legal & Support</h4>
          <ul className="space-y-2.5">
            <li><span className="hover:text-indigo-400 cursor-pointer transition-colors">Terms of Service</span></li>
            <li><span className="hover:text-indigo-400 cursor-pointer transition-colors">Privacy Policy</span></li>
            <li><span className="hover:text-indigo-400 cursor-pointer transition-colors">Compliance & GDPR</span></li>
            <li><span className="hover:text-indigo-400 cursor-pointer transition-colors">Support Center</span></li>
          </ul>
        </div>

      </div>

      {/* Bottom Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12 pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <p>© {new Date().getFullYear()} MeetFlow Inc. All rights reserved.</p>
        <p className="flex items-center gap-1">
          Designed with <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" /> for modern collaboration.
        </p>
      </div>
    </footer>
  );
};
