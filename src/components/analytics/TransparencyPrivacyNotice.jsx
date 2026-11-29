/**
 * @file TransparencyPrivacyNotice.jsx
 * @description Privacy shield guarantee banner emphasizing anonymized aggregated compensation statistics.
 */

import React from 'react';
import { ShieldCheck, Lock, EyeOff, CheckCircle } from 'lucide-react';

export function TransparencyPrivacyNotice() {
  return (
    <div className="bg-stone-50 rounded-2xl border border-stone-200/90 p-5 text-xs text-slate-600 space-y-3">
      <div className="flex items-center gap-2 font-bold text-sm text-slate-800">
        <ShieldCheck className="w-4 h-4 text-emerald-600" />
        Strict Anonymization & Privacy Shield Guarantee
      </div>
      <p className="leading-relaxed text-[11px] text-slate-600">
        All market compensation data and employer benchmarks published in VeriOffer are generated from mathematical aggregates of cryptographically verified appointment letters.
      </p>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
        <div className="flex items-center gap-2 p-2 bg-white rounded-xl border border-stone-200/60">
          <EyeOff className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="text-[11px] font-medium text-slate-700">Zero Candidate PII Stored in Public Indices</span>
        </div>
        <div className="flex items-center gap-2 p-2 bg-white rounded-xl border border-stone-200/60">
          <Lock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="text-[11px] font-medium text-slate-700">K-Anonymity Applied (Groups &ge; 5)</span>
        </div>
        <div className="flex items-center gap-2 p-2 bg-white rounded-xl border border-stone-200/60">
          <CheckCircle className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          <span className="text-[11px] font-medium text-slate-700">SHA-256 Provenance Without Raw Data Leakage</span>
        </div>
      </div>
    </div>
  );
}
