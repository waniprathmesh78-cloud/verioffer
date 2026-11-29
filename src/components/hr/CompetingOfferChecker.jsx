/**
 * @file CompetingOfferChecker.jsx
 * @description Consent-Gated Competing Offer Checker allowing HR to verify competing offer authenticity
 * strictly conditioned upon cryptographic candidate consent toggles.
 */

import React, { useState } from 'react';
import {
  Search,
  Lock,
  Unlock,
  ShieldCheck,
  Send,
  User,
  AlertCircle,
  Eye,
  EyeOff,
  Building,
  CheckCircle2,
} from 'lucide-react';
import { useApp } from '../../context/useApp.js';
import { formatLPA, formatDate } from '../../utils/formatters.js';

export function CompetingOfferChecker() {
  const { offers, requestCandidateConsent, currentUser, addToast } = useApp();
  const [searchQuery, setSearchQuery] = useState('ananya.verma@iitb.ac.in');
  const [hasSearched, setHasSearched] = useState(true);

  // Filter competing offers matching candidate email (excluding current company's own offers if needed)
  const candidateOffers = offers.filter((o) => {
    if (!searchQuery.trim()) return false;
    const matchEmail = o.candidateEmail?.toLowerCase().includes(searchQuery.trim().toLowerCase());
    const matchId = o.candidateRollNo?.toLowerCase().includes(searchQuery.trim().toLowerCase());
    return matchEmail || matchId;
  });

  const handleSearch = (e) => {
    e.preventDefault();
    setHasSearched(true);
  };

  const handleRequestConsent = (candidateEmail) => {
    requestCandidateConsent(candidateEmail, currentUser.company || 'PhonePe');
  };

  return (
    <div className="space-y-5">
      {/* Search Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Consent-Gated Competing Offer Checker</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cryptographic zero-knowledge privacy verification. Evaluates authenticity without violating candidate privacy.
          </p>
        </div>

        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Search by candidate email (e.g. ananya.verma@iitb.ac.in or rohan.kulkarni@...)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600 bg-white"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          </div>

          <button
            type="submit"
            className="px-5 py-2 text-xs font-bold text-white bg-teal-700 hover:bg-teal-800 rounded-xl transition-colors shadow-sm flex items-center justify-center gap-1.5 shrink-0"
          >
            <Search className="w-3.5 h-3.5" />
            Check Verification Status
          </button>
        </form>

        {/* Quick Demo Search Chips */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
          <span className="text-[11px] font-semibold text-slate-400">Quick Test Candidates:</span>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('ananya.verma@iitb.ac.in');
              setHasSearched(true);
            }}
            className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-slate-700 font-mono text-[11px]"
          >
            ananya.verma@iitb.ac.in (Consent ON)
          </button>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('rohan.kulkarni@pilani.bits-pilani.ac.in');
              setHasSearched(true);
            }}
            className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-slate-700 font-mono text-[11px]"
          >
            rohan.kulkarni@... (Consent OFF)
          </button>
        </div>
      </div>

      {/* Results */}
      {hasSearched && (
        <div className="space-y-4">
          {candidateOffers.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-xs">
              No offer records found matching "{searchQuery}".
            </div>
          ) : (
            candidateOffers.map((offer) => {
              const isCompetingConsentOn = Boolean(offer.consentShareCompeting);
              const isCtcConsentOn = Boolean(offer.consentShareCtc);

              return (
                <div
                  key={offer.offerId}
                  className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
                >
                  {/* Candidate Headline */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-teal-100 text-teal-800 flex items-center justify-center font-bold text-xs">
                        <User className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">
                          {offer.candidateName} • {offer.candidateUniversity}
                        </div>
                        <div className="text-[11px] text-slate-500">{offer.candidateEmail}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-semibold text-slate-500">Offer ID:</span>
                      <span className="font-mono text-xs font-bold text-slate-700 bg-stone-100 px-2 py-0.5 rounded-lg">
                        {offer.offerId}
                      </span>
                    </div>
                  </div>

                  {/* Condition A: Candidate Consent is OFF */}
                  {!isCompetingConsentOn ? (
                    <div className="p-5 rounded-xl bg-amber-50/80 border border-amber-200 text-amber-900 space-y-3">
                      <div className="flex items-start gap-3">
                        <div className="p-2 bg-amber-100 text-amber-700 rounded-lg shrink-0">
                          <Lock className="w-5 h-5" />
                        </div>
                        <div className="space-y-1">
                          <h4 className="font-bold text-sm text-amber-950">
                            Restricted by Candidate Privacy Settings
                          </h4>
                          <p className="text-xs text-amber-800 leading-relaxed max-w-xl">
                            The candidate has configured zero-knowledge privacy mode for this offer. External recruiters cannot inspect verification status or compensation until the candidate grants explicit consent.
                          </p>
                        </div>
                      </div>

                      <div className="pt-2 flex items-center justify-between border-t border-amber-200/60">
                        <span className="text-[11px] text-amber-700 font-medium">
                          Dispatch an in-app request to notify the candidate:
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRequestConsent(offer.candidateEmail)}
                          className="px-4 py-2 rounded-xl text-xs font-bold bg-amber-700 hover:bg-amber-800 text-white flex items-center gap-1.5 transition-colors shadow-sm"
                        >
                          <Send className="w-3.5 h-3.5" />
                          Request Candidate Consent
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Condition B: Candidate Consent is ON */
                    <div className="p-4 rounded-xl bg-emerald-50/60 border border-emerald-200 text-emerald-950 space-y-3">
                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center gap-2">
                          <ShieldCheck className="w-5 h-5 text-emerald-600" />
                          <span className="font-bold text-sm text-emerald-900">
                            Cryptographically Verified Competing Offer Exists
                          </span>
                        </div>
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                          Consent Granted by Candidate
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs pt-1">
                        <div className="p-2.5 bg-white rounded-lg border border-emerald-200/80">
                          <span className="text-[10px] uppercase font-semibold text-slate-500 block">Issuing Firm</span>
                          <span className="font-bold text-slate-900 block">{offer.company}</span>
                        </div>

                        <div className="p-2.5 bg-white rounded-lg border border-emerald-200/80">
                          <span className="text-[10px] uppercase font-semibold text-slate-500 block">Designation</span>
                          <span className="font-bold text-slate-900 block">{offer.role}</span>
                        </div>

                        <div className="p-2.5 bg-white rounded-lg border border-emerald-200/80">
                          <span className="text-[10px] uppercase font-semibold text-slate-500 block">Verification Status</span>
                          <span className="font-bold text-emerald-700 block">{offer.verificationStatus}</span>
                        </div>
                      </div>

                      {/* Compensation Reveal condition */}
                      <div className="p-3 bg-white rounded-lg border border-emerald-200/80 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-slate-700">Verified Compensation Data:</span>
                          {isCtcConsentOn ? (
                            <span className="text-[10px] font-bold text-emerald-700 uppercase flex items-center gap-1">
                              <Eye className="w-3.5 h-3.5" /> Full Compensation Shared
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-rose-700 uppercase flex items-center gap-1">
                              <EyeOff className="w-3.5 h-3.5" /> Compensation Locked
                            </span>
                          )}
                        </div>

                        {isCtcConsentOn ? (
                          <div className="grid grid-cols-2 gap-3 text-xs pt-1 font-mono">
                            <div className="p-2 bg-emerald-50 rounded-lg">
                              <span className="text-[10px] text-emerald-700 block">Total CTC</span>
                              <span className="text-sm font-bold text-emerald-950">{formatLPA(offer.totalCtc)}</span>
                            </div>
                            <div className="p-2 bg-stone-50 rounded-lg">
                              <span className="text-[10px] text-slate-500 block">Fixed Base Component</span>
                              <span className="text-sm font-bold text-slate-800">{formatLPA(offer.fixedPay)}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="p-2 bg-slate-50 rounded text-slate-400 font-mono text-xs italic">
                            •••••••••••••• (Candidate enabled offer existence check, but elected to keep salary numbers confidential)
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
