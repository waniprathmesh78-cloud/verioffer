/**
 * @file Header.jsx
 * @description Global application header featuring the 1-Click Role Switcher,
 * Notification center trigger, AI Settings modal trigger, and Demo Reset.
 */

import React, { useState } from 'react';
import {
  ShieldCheck,
  User,
  Building2,
  SlidersHorizontal,
  Bell,
  RotateCcw,
  Sparkles,
  Menu,
  CheckCircle,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../../context/useApp.js';

export function Header({
  onToggleSidebar,
  onOpenNotifications,
  onOpenAISettings,
  onOpenAuthModal,
  unreadCount = 0,
}) {
  const { role, setRole, currentUser, resetDemoData, aiSettings } = useApp();

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 lg:px-6 py-2.5 flex items-center justify-between gap-4">
      {/* Brand & Mobile Toggle */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onToggleSidebar}
          className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-emerald-600"
          aria-label="Toggle navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-700 to-teal-800 text-white flex items-center justify-center shadow-md shadow-emerald-900/10">
            <ShieldCheck className="w-5 h-5 text-emerald-200" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 text-lg tracking-tight">VeriOffer</span>
              <span className="hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide uppercase bg-emerald-50 text-emerald-700 border border-emerald-200">
                <CheckCircle className="w-3 h-3 text-emerald-600" /> OfferTrust
              </span>
            </div>
            <p className="text-[11px] text-slate-500 hidden md:block">Cryptographic Recruitment Verification & Transparency</p>
          </div>
        </div>
      </div>

      {/* Center: 1-Click Role Switcher */}
      <nav aria-label="Role navigation" className="hidden md:flex items-center bg-stone-100 p-1 rounded-xl border border-stone-200">
        <button
          type="button"
          onClick={() => setRole('candidate')}
          aria-pressed={role === 'candidate'}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            role === 'candidate'
              ? 'bg-white text-emerald-800 shadow-sm border border-stone-200/60'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <User className="w-3.5 h-3.5 text-emerald-600" />
          Candidate
        </button>

        <button
          type="button"
          onClick={() => setRole('hr')}
          aria-pressed={role === 'hr'}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            role === 'hr'
              ? 'bg-white text-teal-800 shadow-sm border border-stone-200/60'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <Building2 className="w-3.5 h-3.5 text-teal-600" />
          HR / Company
        </button>

        <button
          type="button"
          onClick={() => setRole('admin')}
          aria-pressed={role === 'admin'}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            role === 'admin'
              ? 'bg-white text-slate-900 shadow-sm border border-stone-200/60'
              : 'text-slate-600 hover:text-slate-900 hover:bg-white/50'
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-700" />
          Placement Admin
        </button>
      </nav>

      {/* Right Action Icons & Persona */}
      <div className="flex items-center gap-2">
        {/* Reset Demo Data Button */}
        <button
          type="button"
          onClick={resetDemoData}
          title="Reset demo data to pristine pre-seeded state"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-slate-100 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 border border-slate-200 transition-colors"
          aria-label="Reset demo state"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">Reset Demo</span>
        </button>

        {/* AI Settings Button */}
        <button
          type="button"
          onClick={onOpenAISettings}
          title="AI Settings & Forensics Configuration"
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100 transition-colors"
          aria-label="AI Settings and forensics configuration"
        >
          <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
          <span className="hidden sm:inline">AI Engine</span>
          {aiSettings.apiKey ? (
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Live AI Key Active" />
          ) : (
            <span className="text-[10px] px-1 bg-emerald-200/60 text-emerald-900 rounded font-mono hidden lg:inline">Deterministic</span>
          )}
        </button>

        {/* Notifications Bell */}
        <button
          type="button"
          onClick={onOpenNotifications}
          className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200 transition-colors"
          aria-label={`View notifications, ${unreadCount} unread`}
        >
          <Bell className="w-4 h-4 text-slate-700" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-[16px] px-1 items-center justify-center rounded-full bg-rose-600 text-[10px] font-bold text-white shadow">
              {unreadCount}
            </span>
          )}
        </button>

        {/* Active Persona Badge / Login Modal Trigger */}
        <button
          type="button"
          onClick={onOpenAuthModal}
          className="flex items-center gap-2 pl-2 pr-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200/80 border border-slate-200 text-left transition-colors"
          aria-label="User account and persona settings"
        >
          <div className="w-7 h-7 rounded-lg bg-emerald-700 text-white font-bold text-xs flex items-center justify-center">
            {currentUser.name ? currentUser.name.charAt(0) : 'U'}
          </div>
          <div className="hidden sm:block leading-tight">
            <div className="text-xs font-bold text-slate-900 truncate max-w-[110px]">{currentUser.name}</div>
            <div className="text-[10px] text-slate-500 capitalize">{role} Portal</div>
          </div>
        </button>
      </div>
    </header>
  );
}
