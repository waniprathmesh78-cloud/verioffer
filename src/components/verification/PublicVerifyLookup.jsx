/**
 * @file PublicVerifyLookup.jsx
 * @description Zero-Knowledge-inspired Public Offer Verification Lookup.
 * Validates document authenticity and organization verification status
 * with ZERO exposure of candidate PII (name, roll no, email) or confidential salary data.
 */

import React, { useState } from 'react';
import {
  ShieldCheck,
  Search,
  Lock,
  Building2,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Hash,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../../context/useApp.js';
import { generatePublicProof } from '../../utils/crypto.js';
import { formatDate, truncateHash } from '../../utils/formatters.js';

export function PublicVerifyLookup() {
  const { offers } = useApp();
  const [lookupQuery, setLookupQuery] = useState('VO-2026-AT01');
  const [lookupResult, setLookupResult] = useState(() => {
    const defaultOffer = offers.find((o) => o.offerId === 'VO-2026-AT01') || offers[0];
    return defaultOffer ? generatePublicProof(defaultOffer) : null;
  });
  const [searchAttempted, setSearchAttempted] = useState(true);

  const handleLookup = (e) => {
    e.preventDefault();
    if (!lookupQuery.trim()) return;

    const query = lookupQuery.trim().toLowerCase();
    const matched = offers.find(
      (o) =>
        o.offerId?.toLowerCase() === query ||
        o.sha256Hash?.toLowerCase() === query
    );

    if (matched) {
      setLookupResult(generatePublicProof(matched));
    } else {
      setLookupResult(null);
    }
    setSearchAttempted(true);
  };

  return (
    <div className="space-y-6">
      {/* Header and Input */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 md:p-6 shadow-sm space-y-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Public Cryptographic Offer Verification
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Universal public authenticator. Verify recruitment appointment letters by Unique Offer ID or SHA-256 hash without compromising candidate privacy.
          </p>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleLookup} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Enter Unique Offer ID (e.g. VO-2026-AT01) or 64-char SHA-256 hash..."
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 text-xs font-mono rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          </div>

          <button
            type="submit"
            className="px-6 py-2.5 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors shadow-sm flex items-center justify-center gap-1.5 shrink-0"
          >
            <ShieldCheck className="w-4 h-4" />
            Verify Authenticity
          </button>
        </form>

        {/* Quick Demo Test Offer IDs */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-[11px] font-semibold text-slate-400">Quick Test IDs:</span>
          {offers.slice(0, 4).map((off) => (
            <button
              key={off.offerId}
              type="button"
              onClick={() => {
                setLookupQuery(off.offerId);
                setLookupResult(generatePublicProof(off));
                setSearchAttempted(true);
              }}
              className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-slate-700 font-mono text-[11px]"
            >
              {off.offerId} ({off.company})
            </button>
          ))}
        </div>
      </div>

      {/* Verification Result Card */}
      {searchAttempted && (
        <div>
          {!lookupResult ? (
            <div className="bg-white rounded-2xl border border-rose-200 p-8 text-center space-y-3 shadow-sm">
              <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto border border-rose-100">
                <XCircle className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-bold text-slate-900">Offer Not Found in Registry</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                No appointment record with identifier "{lookupQuery}" exists in the VeriOffer cryptographic ledger. This document may be fraudulent or unissued.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
              {/* Status Header Banner */}
              <div
                className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b ${
                  lookupResult.verificationStatus === 'Verified'
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                    : lookupResult.verificationStatus === 'Pending Verification'
                    ? 'bg-amber-50/70 border-amber-200 text-amber-950'
                    : 'bg-rose-50/70 border-rose-200 text-rose-950'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      lookupResult.verificationStatus === 'Verified'
                        ? 'bg-emerald-600 text-white'
                        : lookupResult.verificationStatus === 'Pending Verification'
                        ? 'bg-amber-600 text-white'
                        : 'bg-rose-600 text-white'
                    }`}
                  >
                    {lookupResult.verificationStatus === 'Verified' ? (
                      <CheckCircle2 className="w-6 h-6" />
                    ) : lookupResult.verificationStatus === 'Pending Verification' ? (
                      <AlertTriangle className="w-6 h-6" />
                    ) : (
                      <XCircle className="w-6 h-6" />
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-lg tracking-tight">
                        {lookupResult.verificationStatus === 'Verified'
                          ? 'Cryptographically Authenticated Offer'
                          : lookupResult.verificationStatus === 'Pending Verification'
                          ? 'Offer Verification Pending Corporate Sign-off'
                          : 'Flagged Unverified or Counterfeit Offer'}
                      </span>
                    </div>
                    <p className="text-xs opacity-80">
                      Integrity verified against the VeriOffer SHA-256 Ledger
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono font-bold px-3 py-1 bg-white rounded-lg border border-black/10 shadow-sm">
                    {lookupResult.offerId}
                  </span>
                </div>
              </div>

              {/* Verified Metadata Grid (Zero PII, Zero Salary) */}
              <div className="p-6 space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                      Issuing Organization
                    </span>
                    <span className="text-sm font-extrabold text-slate-900 block">
                      {lookupResult.company}
                    </span>
                    <span className="text-[11px] text-emerald-800 flex items-center gap-1 mt-0.5 font-medium">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      Domain: @{lookupResult.officialDomain}
                    </span>
                  </div>

                  <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                      Role / Designation
                    </span>
                    <span className="text-sm font-extrabold text-slate-900 block">
                      {lookupResult.role}
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      Lifecycle: {lookupResult.lifecycleStatus}
                    </span>
                  </div>

                  <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                      Official Issuance Date
                    </span>
                    <span className="text-sm font-extrabold text-slate-900 block">
                      {formatDate(lookupResult.issuanceDate)}
                    </span>
                    <span className="text-[11px] text-slate-500 block mt-0.5">
                      Valid Until: {formatDate(lookupResult.validUntil)}
                    </span>
                  </div>

                  <div className="p-3.5 bg-stone-50 rounded-xl border border-stone-200">
                    <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
                      Cryptographic Seal
                    </span>
                    <span className="text-xs font-mono font-bold text-emerald-800 block truncate" title={lookupResult.sha256Hash}>
                      {truncateHash(lookupResult.sha256Hash, 8, 6)}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono block mt-0.5">
                      Algorithm: SHA-256
                    </span>
                  </div>
                </div>

                {/* Zero PII Transparency Guarantee Banner */}
                <div className="p-4 rounded-xl bg-stone-50 border border-slate-200 flex items-start gap-3">
                  <div className="p-1.5 bg-emerald-100 text-emerald-800 rounded-lg shrink-0 mt-0.5">
                    <Lock className="w-4 h-4" />
                  </div>
                  <div className="space-y-1 text-xs text-slate-600">
                    <div className="font-bold text-slate-800">
                      Zero Candidate PII & Salary Data Disclosure Guarantee
                    </div>
                    <p className="leading-relaxed text-[11px]">
                      By architectural design, this public verification endpoint only confirms that a bona fide offer with this hash and ID was officially issued by {lookupResult.company}. The candidate's name, roll number, personal contact details, and monetary compensation remain strictly protected and encrypted.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
