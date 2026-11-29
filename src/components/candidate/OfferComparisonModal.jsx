/**
 * @file OfferComparisonModal.jsx
 * @description Interactive side-by-side offer comparison calculator evaluating CTC,
 * fixed vs variable distribution, in-hand projections, and risk ratings.
 */

import React, { useEffect } from 'react';
import { X, GitCompare, CheckCircle, ShieldCheck, TrendingUp, Info } from 'lucide-react';
import { formatLPA, formatINR } from '../../utils/formatters.js';

export function OfferComparisonModal({ isOpen, onClose, offers = [] }) {
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || offers.length === 0) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]"
        role="dialog"
        aria-modal="true"
        aria-label="Side-by-side offer comparison"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center">
              <GitCompare className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Offer Comparison Calculator</h2>
              <p className="text-xs text-slate-500">
                Evaluating {offers.length} verified candidate offer(s) side-by-side
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-200/60"
            aria-label="Close dialog"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Table */}
        <div className="p-6 overflow-x-auto flex-1">
          <div className="grid grid-cols-1 md:grid-flow-col md:auto-cols-fr gap-4 min-w-[500px]">
            {offers.map((offer) => {
              const fixed = Number(offer.fixedPay) || 0;
              const variable = Number(offer.variablePay) || 0;
              const total = Number(offer.totalCtc) || 0;
              const fixedRatio = total > 0 ? Math.round((fixed / total) * 100) : 0;
              // Approx monthly in-hand estimation: Fixed pay minus ~15% tax / 12
              const approxMonthly = Math.round((fixed * 0.85) / 12);

              return (
                <div
                  key={offer.offerId}
                  className="bg-stone-50/60 border border-slate-200 rounded-2xl p-5 space-y-4 hover:border-emerald-300 transition-all shadow-sm"
                >
                  {/* Title */}
                  <div className="border-b border-slate-200 pb-3">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-lg text-slate-900">{offer.company}</span>
                      <span className="text-[10px] font-mono text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        {offer.offerId}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-600 mt-0.5">{offer.role}</div>
                  </div>

                  {/* Compensation Breakdown */}
                  <div className="space-y-3">
                    <div className="bg-white p-3 rounded-xl border border-slate-200/70">
                      <div className="text-[10px] font-bold text-slate-400 uppercase">Total Annual CTC</div>
                      <div className="text-xl font-extrabold text-emerald-900">{formatLPA(total)}</div>
                      <div className="text-[11px] text-slate-500">{formatINR(total)} / year</div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="bg-white p-2.5 rounded-lg border border-slate-200/70">
                        <div className="text-[10px] text-slate-500 font-semibold">Fixed Base</div>
                        <div className="font-bold text-slate-800">{formatLPA(fixed)}</div>
                        <div className="text-[10px] text-emerald-700 font-medium">{fixedRatio}% of CTC</div>
                      </div>
                      <div className="bg-white p-2.5 rounded-lg border border-slate-200/70">
                        <div className="text-[10px] text-slate-500 font-semibold">Performance Var</div>
                        <div className="font-bold text-slate-800">{formatLPA(variable)}</div>
                        <div className="text-[10px] text-slate-400">{100 - fixedRatio}% of CTC</div>
                      </div>
                    </div>

                    <div className="bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-200/60 text-xs">
                      <div className="text-[10px] text-emerald-800 font-bold uppercase">Estimated Monthly In-Hand</div>
                      <div className="text-sm font-extrabold text-emerald-950">~{formatINR(approxMonthly)} / mo</div>
                      <div className="text-[10px] text-emerald-700 mt-0.5">Post-tax estimate based on fixed pay</div>
                    </div>
                  </div>

                  {/* Verification Status */}
                  <div className="pt-2 border-t border-slate-200 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">Status:</span>
                      <span className="font-bold text-emerald-800">{offer.verificationStatus}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">Fraud Risk:</span>
                      <span className="font-bold text-slate-700">{offer.fraudScore || 0}%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500 font-medium">Domain:</span>
                      <span className="font-mono text-[11px] text-slate-700">{offer.officialDomain || 'N/A'}</span>
                    </div>
                  </div>

                  {/* Benefits */}
                  {offer.benefits && offer.benefits.length > 0 && (
                    <div className="pt-2 border-t border-slate-200 text-xs space-y-1">
                      <span className="text-[10px] font-bold uppercase text-slate-400">Included Perks</span>
                      <ul className="space-y-1 text-[11px] text-slate-600">
                        {offer.benefits.map((b, i) => (
                          <li key={i} className="flex items-center gap-1.5">
                            <CheckCircle className="w-3 h-3 text-emerald-600 shrink-0" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-stone-50 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <Info className="w-4 h-4 text-slate-400" />
            <span>Monthly in-hand calculations assume standard Tier-1 Indian tax exemptions.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100"
          >
            Close Calculator
          </button>
        </div>
      </div>
    </div>
  );
}
