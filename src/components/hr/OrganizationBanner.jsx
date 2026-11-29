/**
 * @file OrganizationBanner.jsx
 * @description Enterprise employer verification banner showing official corporate credentials,
 * verified domain anchor, and issuance statistics.
 */

import React from 'react';
import { Building2, ShieldCheck, CheckCircle2, Globe, FileCheck, Users, PlusCircle } from 'lucide-react';
import { useApp } from '../../context/useApp.js';

export function OrganizationBanner({ onOpenIssueModal }) {
  const { currentUser, offers } = useApp();

  const companyName = currentUser.company || 'PhonePe';
  const companyDomain = currentUser.officialDomain || 'phonepe.com';

  const companyOffers = offers.filter(
    (o) => o.company?.toLowerCase() === companyName.toLowerCase()
  );

  const verifiedCount = companyOffers.filter((o) => o.verificationStatus === 'Verified').length;
  const pendingCount = companyOffers.filter((o) => o.verificationStatus === 'Pending Verification').length;

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-5 md:p-6 mb-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        {/* Org Identity */}
        <div className="flex items-start sm:items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-teal-800 to-emerald-700 text-white font-bold text-xl flex items-center justify-center shadow-md shadow-teal-900/10 shrink-0">
            <Building2 className="w-7 h-7 text-teal-200" />
          </div>

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold text-slate-900">{companyName}</h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                Verified Corporate Anchor
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
              <span className="flex items-center gap-1 font-mono text-emerald-800">
                <Globe className="w-3.5 h-3.5 text-emerald-600" />
                @{companyDomain}
              </span>
              <span>•</span>
              <span>HR Admin: {currentUser.name}</span>
              <span>•</span>
              <span className="text-slate-600">{currentUser.email}</span>
            </div>
          </div>
        </div>

        {/* Action Button & Stats */}
        <div className="flex flex-wrap items-center gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
          <div className="flex items-center gap-2">
            <div className="px-3.5 py-2 rounded-xl bg-stone-50 border border-stone-200 text-center min-w-[75px]">
              <div className="text-[10px] font-semibold text-slate-500 uppercase">Issued</div>
              <div className="text-base font-extrabold text-slate-800">{companyOffers.length}</div>
            </div>

            <div className="px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-center min-w-[75px]">
              <div className="text-[10px] font-semibold text-amber-800 uppercase">Queue</div>
              <div className="text-base font-extrabold text-amber-900">{pendingCount}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenIssueModal}
            className="px-4 py-2.5 rounded-xl font-bold text-xs bg-emerald-700 hover:bg-emerald-800 text-white flex items-center gap-2 transition-all shadow-sm shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            Issue Official Offer
          </button>
        </div>
      </div>
    </div>
  );
}
