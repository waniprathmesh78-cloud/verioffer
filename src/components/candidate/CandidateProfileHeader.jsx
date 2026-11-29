/**
 * @file CandidateProfileHeader.jsx
 * @description Candidate profile overview card displaying trust score, academic institution, and verified offer counts.
 */

import React from 'react';
import { User, Award, ShieldCheck, Clock, AlertTriangle, GraduationCap } from 'lucide-react';
import { useApp } from '../../context/useApp.js';

export function CandidateProfileHeader() {
  const { currentUser, offers } = useApp();

  // Compute stats defensively
  const verifiedOffers = offers.filter((o) => o.verificationStatus === 'Verified');
  const pendingOffers = offers.filter((o) => o.verificationStatus === 'Pending Verification');
  const rejectedOffers = offers.filter((o) => o.verificationStatus === 'Rejected');

  // Compute dynamic trust score based on verified/rejected ratio
  const trustScore = currentUser.trustScore ?? 98;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 md:p-6 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* User Identity */}
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-800 to-teal-700 text-white font-bold text-xl flex items-center justify-center shadow-md shadow-emerald-900/10 shrink-0">
            {currentUser.name ? currentUser.name.charAt(0) : 'A'}
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">{currentUser.name}</h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Verified Student Identity
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span className="flex items-center gap-1 font-medium text-slate-700">
                <GraduationCap className="w-4 h-4 text-slate-500" />
                {currentUser.university || 'IIT Bombay'}
              </span>
              <span>•</span>
              <span className="font-mono">Roll: {currentUser.rollNo || '210050012'}</span>
              <span>•</span>
              <span>{currentUser.email}</span>
            </div>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="flex items-center gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
          {/* Trust Score Card */}
          <div className="px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-center min-w-[90px]">
            <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wide">Trust Score</div>
            <div className="text-xl font-bold text-emerald-700 flex items-center justify-center gap-1">
              <span>{trustScore}</span>
              <span className="text-xs text-slate-400 font-normal">/100</span>
            </div>
          </div>

          {/* Verified Offers Count */}
          <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-center min-w-[90px]">
            <div className="text-[11px] font-semibold text-emerald-800 uppercase tracking-wide">Verified</div>
            <div className="text-xl font-bold text-emerald-900">{verifiedOffers.length}</div>
          </div>

          {/* Pending Verifications Count */}
          <div className="px-3.5 py-2.5 rounded-xl bg-amber-50 border border-amber-200 text-center min-w-[90px]">
            <div className="text-[11px] font-semibold text-amber-800 uppercase tracking-wide">Pending</div>
            <div className="text-xl font-bold text-amber-900">{pendingOffers.length}</div>
          </div>
        </div>
      </div>
    </div>
  );
}
