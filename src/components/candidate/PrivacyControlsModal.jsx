/**
 * @file PrivacyControlsModal.jsx
 * @description Granular privacy consent controls with real-time "What HR Sees" preview.
 */

import React, { useEffect } from 'react';
import { X, Lock, Unlock, Eye, ShieldCheck, EyeOff, ShieldAlert, Sparkles } from 'lucide-react';
import { useApp } from '../../context/useApp.js';
import { formatLPA } from '../../utils/formatters.js';

export function PrivacyControlsModal({ isOpen, onClose, targetOffer }) {
  const { offers, toggleCandidateConsent } = useApp();

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !targetOffer) return null;

  // Grab the latest version from context
  const currentOffer = offers.find((o) => o.offerId === targetOffer.offerId) || targetOffer;

  const isCompetingAllowed = Boolean(currentOffer.consentShareCompeting);
  const isCtcAllowed = Boolean(currentOffer.consentShareCtc);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Granular Privacy & Consent Controls"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Privacy & Consent Shield</h2>
              <p className="text-xs text-slate-500">
                Offer {currentOffer.offerId} • {currentOffer.company}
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

        {/* Body: Toggles + Live Preview */}
        <div className="p-6 space-y-6">
          {/* Toggles Group */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Access Permissions
            </h3>

            {/* Toggle 1: Competing Offer Existence */}
            <div className="p-4 rounded-xl border border-slate-200 bg-stone-50/50 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900">
                    Allow External HR to Verify Competing Offer Existence
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  When enabled, verified recruiters can confirm you hold a genuine competing offer without seeing salary details.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isCompetingAllowed}
                onClick={() => toggleCandidateConsent(currentOffer.offerId, 'competing')}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                  isCompetingAllowed ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    isCompetingAllowed ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {/* Toggle 2: Verified CTC Breakdown */}
            <div className="p-4 rounded-xl border border-slate-200 bg-stone-50/50 flex items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-sm text-slate-900">
                    Allow Authorized HR to View Verified CTC Breakdown
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  When enabled, authorized recruiters can view your authenticated CTC and fixed/variable breakdown to present competitive counter-offers.
                </p>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isCtcAllowed}
                onClick={() => toggleCandidateConsent(currentOffer.offerId, 'ctc')}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-emerald-600 ${
                  isCtcAllowed ? 'bg-emerald-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                    isCtcAllowed ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Live Preview: "What HR Sees" */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                <Eye className="w-3.5 h-3.5 text-slate-600" />
                Live Simulation: What External HR Sees Right Now
              </span>
              <span className="text-[10px] text-emerald-800 font-semibold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Zero-Knowledge Privacy Active
              </span>
            </div>

            <div className="p-4 rounded-xl border border-dashed border-slate-300 bg-stone-100/70 space-y-3">
              {!isCompetingAllowed ? (
                /* Locked State */
                <div className="p-4 rounded-lg bg-amber-50/90 border border-amber-200 text-amber-900 space-y-2 text-center">
                  <Lock className="w-6 h-6 text-amber-700 mx-auto" />
                  <div className="font-bold text-sm">Restricted by Candidate Privacy</div>
                  <p className="text-xs text-amber-800 max-w-sm mx-auto">
                    The candidate has chosen to keep competing offers private. HR must request consent to view verification records.
                  </p>
                  <div className="pt-1">
                    <span className="inline-block px-3 py-1 bg-white text-slate-500 text-[11px] font-semibold rounded-lg border border-slate-200">
                      [Locked State: Request Consent Button Rendered]
                    </span>
                  </div>
                </div>
              ) : (
                /* Unlocked State */
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600">Competing Offer Status:</span>
                    <span className="font-bold text-emerald-800 flex items-center gap-1">
                      <ShieldCheck className="w-4 h-4 text-emerald-600" />
                      Verified Active ({currentOffer.company})
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-600">Verification Hash Integrity:</span>
                    <span className="font-mono text-emerald-900 font-semibold">VALID_CRYPTOGRAPHIC_SEAL</span>
                  </div>

                  <div className="p-3 bg-white rounded-lg border border-slate-200 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-slate-700">Compensation Breakdown:</span>
                      {isCtcAllowed ? (
                        <span className="text-[10px] font-bold text-emerald-700 uppercase">Consent Granted</span>
                      ) : (
                        <span className="text-[10px] font-bold text-rose-700 uppercase flex items-center gap-1">
                          <EyeOff className="w-3 h-3" /> Hidden by Candidate
                        </span>
                      )}
                    </div>

                    {isCtcAllowed ? (
                      <div className="grid grid-cols-2 gap-2 pt-1 font-mono">
                        <div>Total CTC: <span className="font-bold text-emerald-800">{formatLPA(currentOffer.totalCtc)}</span></div>
                        <div>Fixed Pay: <span className="font-bold text-slate-800">{formatLPA(currentOffer.fixedPay)}</span></div>
                      </div>
                    ) : (
                      <div className="text-slate-400 font-mono text-xs italic py-1">
                        •••••••••••••• (Salary data locked by candidate consent)
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-stone-50 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors shadow-sm"
          >
            Done & Apply
          </button>
        </div>
      </div>
    </div>
  );
}
