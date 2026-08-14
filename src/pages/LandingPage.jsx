import React from 'react';
import { Link } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Video, Shield, Monitor, MessageSquare, Calendar, Users, Lock, Zap, Check, ArrowRight, Play, Globe } from 'lucide-react';

export const LandingPage = ({ onOpenCreateModal, onOpenJoinModal }) => {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header onOpenCreateModal={onOpenCreateModal} onOpenJoinModal={onOpenJoinModal} />

      {/* Hero Section */}
      <section className="relative pt-20 pb-24 overflow-hidden">
        {/* Glowing Background Orbs */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-600/20 rounded-full blur-[140px] pointer-events-none" />
        <div className="absolute top-1/3 right-10 w-[350px] h-[350px] bg-cyan-500/15 rounded-full blur-[120px] pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-semibold mb-6 animate-pulse">
            <Zap className="w-3.5 h-3.5 text-indigo-400" />
            <span>MeetFlow 2.0 WebRTC Architecture Powered</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight max-w-4xl mx-auto leading-tight">
            Simple, Secure Video Meetings for <span className="text-gradient">Everyone</span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto leading-relaxed">
            Host professional online meetings, collaborate with your team, share your screen, and connect with anyone from anywhere in high definition.
          </p>

          {/* Hero CTA Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={onOpenCreateModal}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white font-bold text-base shadow-xl shadow-indigo-600/30 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <Video className="w-5 h-5" />
              Start a Meeting
            </button>

            <button
              onClick={onOpenJoinModal}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-200 font-bold text-base border border-slate-700/80 flex items-center justify-center gap-2 transition-all active:scale-95"
            >
              <Play className="w-5 h-5 text-indigo-400" />
              Join a Meeting
            </button>
          </div>

          {/* Video Conference UI Preview */}
          <div className="mt-14 max-w-5xl mx-auto rounded-2xl glass-panel p-3 border border-slate-700/60 shadow-2xl overflow-hidden group">
            <div className="bg-slate-900/90 rounded-xl overflow-hidden relative aspect-video border border-slate-800 flex flex-col">
              
              {/* Mock Video Bar Header */}
              <div className="px-4 py-3 bg-slate-950/80 border-b border-slate-800/80 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-rose-500" />
                  <div className="w-3 h-3 rounded-full bg-amber-500" />
                  <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  <span className="text-xs font-semibold text-slate-300 ml-2">Weekly Executive Product Sync</span>
                </div>
                <div className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-medium border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  LIVE • 4 Participants
                </div>
              </div>

              {/* Mock Video Grid */}
              <div className="flex-1 p-3 grid grid-cols-2 gap-3 bg-slate-950">
                <div className="relative rounded-lg overflow-hidden border border-slate-800 bg-slate-900 flex items-center justify-center">
                  <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80" alt="Alex" className="w-full h-full object-cover" />
                  <div className="absolute bottom-2 left-2 px-2 py-1 rounded bg-slate-950/80 backdrop-blur text-xs text-white font-medium">Alex Rivera (Host)</div>
                </div>

                <div className="relative rounded-lg overflow-hidden border border-slate-800 bg-slate-900 flex items-center justify-center">
                  <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80" alt="Sarah" className="w-full h-full object-cover" />
                  <div className="absolute bottom-2 left-2 px-2 py-1 rounded bg-slate-950/80 backdrop-blur text-xs text-white font-medium">Sarah Connor</div>
                </div>

                <div className="relative rounded-lg overflow-hidden border border-slate-800 bg-slate-900 flex items-center justify-center">
                  <img src="https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=800&q=80" alt="Michael" className="w-full h-full object-cover" />
                  <div className="absolute bottom-2 left-2 px-2 py-1 rounded bg-slate-950/80 backdrop-blur text-xs text-white font-medium">Michael Chen</div>
                </div>

                <div className="relative rounded-lg overflow-hidden border border-slate-800 bg-slate-900 flex items-center justify-center">
                  <img src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80" alt="Jessica" className="w-full h-full object-cover" />
                  <div className="absolute bottom-2 left-2 px-2 py-1 rounded bg-slate-950/80 backdrop-blur text-xs text-white font-medium">Jessica Taylor</div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-slate-900/50 border-y border-slate-800/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-indigo-400">Enterprise Capabilities</h2>
            <p className="mt-2 text-3xl sm:text-4xl font-extrabold text-white">Everything You Need for Seamless Meetings</p>
            <p className="mt-4 text-slate-400">Designed with modern WebRTC media transport, real-time Socket signaling, and intuitive host permissions.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="glass-card p-6 rounded-2xl">
              <div className="w-12 h-12 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center mb-5 border border-indigo-500/30">
                <Video className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">HD Video & Audio</h3>
              <p className="text-slate-400 text-sm leading-relaxed">Crystal clear browser-to-browser media stream handling with adaptive grid layout support for up to 16+ participants.</p>
            </div>

            <div className="glass-card p-6 rounded-2xl">
              <div className="w-12 h-12 rounded-xl bg-cyan-600/20 text-cyan-400 flex items-center justify-center mb-5 border border-cyan-500/30">
                <Monitor className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Browser Screen Sharing</h3>
              <p className="text-slate-400 text-sm leading-relaxed">Share your entire screen, single window, or tab effortlessly with instant participant spotlight view.</p>
            </div>

            <div className="glass-card p-6 rounded-2xl">
              <div className="w-12 h-12 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center mb-5 border border-purple-500/30">
                <MessageSquare className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Real-Time Meeting Chat</h3>
              <p className="text-slate-400 text-sm leading-relaxed">In-meeting messaging, unread notifications, system event alerts, and live emoji reactions.</p>
            </div>

            <div className="glass-card p-6 rounded-2xl">
              <div className="w-12 h-12 rounded-xl bg-amber-600/20 text-amber-400 flex items-center justify-center mb-5 border border-amber-500/30">
                <Calendar className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Easy Calendar Scheduling</h3>
              <p className="text-slate-400 text-sm leading-relaxed">Schedule recurring or one-off meetings, configure passwords, and manage events from an interactive calendar.</p>
            </div>

            <div className="glass-card p-6 rounded-2xl">
              <div className="w-12 h-12 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center mb-5 border border-emerald-500/30">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Host & Waiting Room</h3>
              <p className="text-slate-400 text-sm leading-relaxed">Approve or decline participants, mute loud microphones, lock rooms, and manage host privileges.</p>
            </div>

            <div className="glass-card p-6 rounded-2xl">
              <div className="w-12 h-12 rounded-xl bg-rose-600/20 text-rose-400 flex items-center justify-center mb-5 border border-rose-500/30">
                <Shield className="w-6 h-6" />
              </div>
              <h3 className="text-xl font-bold text-white mb-2">Robust Meeting Security</h3>
              <p className="text-slate-400 text-sm leading-relaxed">Non-predictable meeting IDs, encrypted session tokens, rate limiting, and role-based access control.</p>
            </div>
          </div>

        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-indigo-400">Simple 3-Step Process</h2>
            <p className="mt-2 text-3xl sm:text-4xl font-extrabold text-white">How MeetFlow Works</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center p-6 glass-panel rounded-2xl border border-slate-800">
              <div className="w-14 h-14 rounded-full bg-indigo-600 text-white font-black text-xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-600/30">
                1
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Create or Schedule</h3>
              <p className="text-slate-400 text-sm">Start an instant meeting with one click or schedule a room with custom security options.</p>
            </div>

            <div className="text-center p-6 glass-panel rounded-2xl border border-slate-800">
              <div className="w-14 h-14 rounded-full bg-indigo-600 text-white font-black text-xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-600/30">
                2
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Share the Link</h3>
              <p className="text-slate-400 text-sm">Copy your secure meeting URL or personal room code and send it to your team or guests.</p>
            </div>

            <div className="text-center p-6 glass-panel rounded-2xl border border-slate-800">
              <div className="w-14 h-14 rounded-full bg-indigo-600 text-white font-black text-xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-indigo-600/30">
                3
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Join & Collaborate</h3>
              <p className="text-slate-400 text-sm">Test your devices in the lobby and join the meeting room with full HD video, mic, and screen share.</p>
            </div>
          </div>

        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-slate-900/40 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-xs font-extrabold uppercase tracking-widest text-indigo-400">Simple SaaS Pricing</h2>
            <p className="mt-2 text-3xl sm:text-4xl font-extrabold text-white">Choose the Right Plan for Your Team</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Free */}
            <div className="glass-panel p-8 rounded-2xl border border-slate-800 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">Free</h3>
                <p className="text-xs text-slate-400 mt-1">For individuals & quick meetings</p>
                <div className="my-6">
                  <span className="text-4xl font-extrabold text-white">$0</span>
                  <span className="text-slate-400 text-sm"> / forever</span>
                </div>
                <ul className="space-y-3 text-xs text-slate-300">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Up to 45 min per meeting</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Up to 100 participants</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> HD Video & Screen sharing</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Meeting Chat & Hand raise</li>
                </ul>
              </div>
              <Link to="/login?signup=true" className="mt-8 w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs text-center border border-slate-700 block">
                Get Started Free
              </Link>
            </div>

            {/* Pro */}
            <div className="glass-panel p-8 rounded-2xl border-2 border-indigo-500 shadow-xl shadow-indigo-500/10 flex flex-col justify-between relative">
              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-indigo-600 text-white text-[10px] font-extrabold uppercase tracking-wider">
                Most Popular
              </div>
              <div>
                <h3 className="text-xl font-bold text-white">Pro</h3>
                <p className="text-xs text-slate-400 mt-1">For growing teams & professionals</p>
                <div className="my-6">
                  <span className="text-4xl font-extrabold text-white">$12</span>
                  <span className="text-slate-400 text-sm"> / host / month</span>
                </div>
                <ul className="space-y-3 text-xs text-slate-300">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Unlimited meeting duration</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Up to 300 participants</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Personal Meeting Room link</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Custom passwords & Waiting rooms</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Calendar integrations</li>
                </ul>
              </div>
              <Link to="/login?signup=true" className="mt-8 w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs text-center block shadow-lg shadow-indigo-600/30">
                Start 14-Day Free Trial
              </Link>
            </div>

            {/* Business */}
            <div className="glass-panel p-8 rounded-2xl border border-slate-800 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-bold text-white">Business</h3>
                <p className="text-xs text-slate-400 mt-1">For organizations requiring admin controls</p>
                <div className="my-6">
                  <span className="text-4xl font-extrabold text-white">$25</span>
                  <span className="text-slate-400 text-sm"> / host / month</span>
                </div>
                <ul className="space-y-3 text-xs text-slate-300">
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Everything in Pro plan</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Up to 1,000 participants</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Admin Analytics & Audit Logs</li>
                  <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Dedicated WebRTC SFU Priority</li>
                </ul>
              </div>
              <Link to="/login?signup=true" className="mt-8 w-full py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs text-center border border-slate-700 block">
                Contact Sales
              </Link>
            </div>
          </div>

        </div>
      </section>

      <Footer />
    </div>
  );
};
