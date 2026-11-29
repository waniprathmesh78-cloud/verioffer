/**
 * @file KPICards.jsx
 * @description KPI metrics cards for placement coordinators, recruiters, and candidates.
 */

import React from 'react';
import { ShieldCheck, ShieldAlert, Building2, Clock, CheckCircle2, Award } from 'lucide-react';
import { useApp } from '../../context/useApp.js';

export function KPICards() {
  const { offers, companies, fraudReports, blacklist } = useApp();

  const totalVerified = offers.filter((o) => o.verificationStatus === 'Verified').length;
  const fraudBlocked =
    offers.filter((o) => o.verificationStatus === 'Rejected').length +
    fraudReports.filter((f) => f.status === 'Confirmed Fraud').length;

  const activeCompanies = companies.filter((c) => c.isVerified).length;
  const avgVerificationTime = '1.8 Days';

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Total Verified Offers */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Total Verified Offers
          </span>
          <div className="text-2xl font-extrabold text-slate-900">{totalVerified}</div>
          <span className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Cryptographically Sealed
          </span>
        </div>
      </div>

      {/* 2. Fraud Blocked */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 border border-rose-100">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Fraud Blocked
          </span>
          <div className="text-2xl font-extrabold text-rose-700">{fraudBlocked}</div>
          <span className="text-[11px] text-slate-500">
            Spoofs & Counterfeits Intercepted
          </span>
        </div>
      </div>

      {/* 3. Active Verified Companies */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0 border border-teal-100">
          <Building2 className="w-6 h-6" />
        </div>
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Verified Employers
          </span>
          <div className="text-2xl font-extrabold text-slate-900">{activeCompanies}</div>
          <span className="text-[11px] text-teal-700 font-semibold">
            Anchored Corporate Domains
          </span>
        </div>
      </div>

      {/* 4. Avg Verification Time */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-sm flex items-center gap-4">
        <div className="w-12 h-12 rounded-xl bg-stone-50 text-slate-700 flex items-center justify-center shrink-0 border border-stone-200">
          <Clock className="w-6 h-6" />
        </div>
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 block">
            Avg Clearance Time
          </span>
          <div className="text-2xl font-extrabold text-slate-900">{avgVerificationTime}</div>
          <span className="text-[11px] text-slate-500">
            Automated OCR + HR Signature
          </span>
        </div>
      </div>
    </div>
  );
}
