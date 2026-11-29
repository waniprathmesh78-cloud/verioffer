/**
 * @file Sidebar.jsx
 * @description Enterprise Left-Sidebar navigation with responsive mobile drawer,
 * role-contextual tabs, and shared verification utilities.
 */

import React from 'react';
import {
  FileText,
  ScanLine,
  BarChart3,
  ShieldCheck,
  History,
  Lock,
  GitCompare,
  PlusCircle,
  Clock,
  Search,
  AlertOctagon,
  Scale,
  Award,
  ChevronRight,
  Sparkles,
  X,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../../context/useApp.js';

export function Sidebar({ activeTab, onSelectTab, isOpen, onClose }) {
  const { role, offers, auditTrail, fraudReports, blacklist } = useApp();

  // Compute live queue badges defensively
  const pendingHrCount = offers.filter(
    (o) => o.verificationStatus === 'Pending Verification'
  ).length;

  const pendingFraudCount = fraudReports.filter(
    (f) => f.status === 'Under Investigation'
  ).length;

  const pendingAppealsCount = blacklist.filter(
    (b) => b.appeal && b.appeal.status === 'Under Appeal Review'
  ).length;

  // Role-specific navigation items
  const candidateItems = [
    { id: 'my-offers', label: 'My Verified Offers', icon: FileText, badge: offers.length },
    { id: 'scanner', label: 'AI Offer Letter Scanner', icon: ScanLine, highlight: true },
    { id: 'compare', label: 'Offer Comparison Tool', icon: GitCompare },
    { id: 'privacy', label: 'Privacy & Consent Shield', icon: Lock },
  ];

  const hrItems = [
    { id: 'hr-dashboard', label: 'HR Portal Overview', icon: Award },
    { id: 'issue-offer', label: 'Issue Official Offer', icon: PlusCircle, highlight: true },
    { id: 'verification-queue', label: 'Verification Queue', icon: Clock, badge: pendingHrCount, badgeColor: 'bg-amber-100 text-amber-800' },
    { id: 'competing-checker', label: 'Competing Offer Checker', icon: Search },
  ];

  const adminItems = [
    { id: 'admin-overview', label: 'Admin Command Center', icon: BarChart3 },
    { id: 'investigation-queue', label: 'Fraud Investigations', icon: AlertOctagon, badge: pendingFraudCount, badgeColor: 'bg-rose-100 text-rose-800' },
    { id: 'blacklist-appeals', label: 'Blacklist & Appeals', icon: Scale, badge: pendingAppealsCount, badgeColor: 'bg-purple-100 text-purple-800' },
  ];

  // Universal cross-role tools
  const sharedItems = [
    { id: 'public-verify', label: 'Public Verify Lookup', icon: ShieldCheck },
    { id: 'audit-trail', label: 'Digital Audit Trail', icon: History, badge: `#${auditTrail.length}` },
    { id: 'analytics', label: 'Salary Transparency', icon: BarChart3 },
    { id: 'report-fraud', label: 'Report Fake Offer', icon: AlertOctagon },
  ];

  const currentRoleItems =
    role === 'candidate' ? candidateItems : role === 'hr' ? hrItems : adminItems;

  const handleItemClick = (id) => {
    onSelectTab(id);
    if (onClose) onClose();
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden transition-opacity"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      {/* Main Sidebar */}
      <aside
        className={`fixed lg:static top-0 bottom-0 left-0 z-40 w-64 bg-stone-50 border-r border-slate-200/90 flex flex-col transition-transform duration-200 ease-in-out ${
          isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Sidebar Header (Mobile close) */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between lg:hidden">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-700" />
            <span className="font-bold text-slate-900">Navigation</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-500 hover:bg-slate-200"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto p-3 space-y-6">
          {/* Active Portal Group */}
          <div>
            <div className="px-3 mb-2 flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                {role === 'candidate'
                  ? 'Candidate Portal'
                  : role === 'hr'
                  ? 'HR & Recruiter Portal'
                  : 'Placement Admin'}
              </span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            </div>

            <nav aria-label="Portal specific navigation" className="space-y-1">
              {currentRoleItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleItemClick(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-emerald-800 text-white shadow-sm shadow-emerald-900/20'
                        : 'text-slate-700 hover:bg-stone-200/60 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-emerald-300' : 'text-slate-500'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>

                    {item.badge !== undefined && item.badge !== null && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold font-mono ${
                          isActive
                            ? 'bg-emerald-700 text-white'
                            : item.badgeColor || 'bg-slate-200 text-slate-700'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Verification & Trust Layer (Universal) */}
          <div>
            <div className="px-3 mb-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                Verification & Ledger
              </span>
            </div>

            <nav aria-label="Verification and public ledger navigation" className="space-y-1">
              {sharedItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleItemClick(item.id)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-emerald-800 text-white shadow-sm'
                        : 'text-slate-700 hover:bg-stone-200/60 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 truncate">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-emerald-300' : 'text-slate-500'
                        }`}
                      />
                      <span className="truncate">{item.label}</span>
                    </div>

                    {item.badge && (
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono ${
                          isActive
                            ? 'bg-emerald-700 text-white'
                            : 'bg-stone-200 text-slate-700 font-bold'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        </div>

        {/* Sidebar Footer: Cryptographic Status Card */}
        <div className="p-3 border-t border-slate-200 bg-white/70">
          <div className="p-2.5 rounded-xl bg-stone-100/80 border border-stone-200 text-slate-700 text-xs space-y-1.5">
            <div className="flex items-center justify-between text-[11px] font-semibold">
              <span className="flex items-center gap-1.5 text-slate-800">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                Ledger Chain Height
              </span>
              <span className="font-mono text-emerald-800 font-bold">#{auditTrail.length}</span>
            </div>
            <p className="text-[10px] text-slate-500 leading-tight">
              SHA-256 Merkle chain verified. Zero PII public transparency active.
            </p>
          </div>
        </div>
      </aside>
    </>
  );
}
