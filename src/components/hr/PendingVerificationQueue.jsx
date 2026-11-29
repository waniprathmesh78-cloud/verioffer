/**
 * @file PendingVerificationQueue.jsx
 * @description HR inspection queue for candidate-submitted offer claims,
 * featuring fraud risk indicators, extracted metadata, and adjudication controls.
 */

import React, { useState } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  ShieldAlert,
  ShieldCheck,
  FileText,
  User,
  GraduationCap,
} from 'lucide-react';
import { useApp } from '../../context/useApp.js';
import { formatLPA, formatDate, truncateHash } from '../../utils/formatters.js';

export function PendingVerificationQueue() {
  const { offers, verifyOfferByHR, currentUser, addToast } = useApp();
  const [rejectModalOffer, setRejectModalOffer] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  // Filter offers that are Pending Verification (or belonging to this company/all pending)
  const pendingOffers = offers.filter(
    (o) => o.verificationStatus === 'Pending Verification'
  );

  const handleVerify = (offerId) => {
    verifyOfferByHR(offerId, 'verify', 'Authorized corporate verification');
  };

  const handleOpenReject = (offer) => {
    setRejectModalOffer(offer);
    setRejectReason('');
  };

  const handleConfirmReject = (e) => {
    e.preventDefault();
    if (!rejectReason || rejectReason.trim().length === 0) {
      addToast('A mandatory rejection reason is required.', 'error');
      return;
    }
    verifyOfferByHR(rejectModalOffer.offerId, 'reject', rejectReason.trim());
    setRejectModalOffer(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 md:p-5 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-amber-50 text-amber-800 rounded-xl">
            <Clock className="w-5 h-5 text-amber-700" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Pending Candidate Verification Queue
            </h2>
            <p className="text-xs text-slate-500">
              {pendingOffers.length} candidate-submitted offer(s) awaiting corporate authorization
            </p>
          </div>
        </div>

        <span className="px-3 py-1 bg-amber-100 text-amber-900 font-bold text-xs rounded-full">
          {pendingOffers.length} Pending
        </span>
      </div>

      {/* Queue Items */}
      <div className="space-y-4">
        {pendingOffers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
            <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
            <h3 className="text-sm font-bold text-slate-700">All Clear!</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              There are no pending verification claims awaiting HR review at this moment.
            </p>
          </div>
        ) : (
          pendingOffers.map((offer) => {
            return (
              <div
                key={offer.offerId}
                className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4 hover:border-amber-300 transition-all"
              >
                {/* Top Info */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-base text-slate-900">
                        {offer.company}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-500 bg-stone-100 px-2 py-0.5 rounded-lg">
                        {offer.offerId}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-slate-700 mt-0.5">
                      {offer.role}
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs font-bold text-slate-800">
                      Total CTC: {formatLPA(offer.totalCtc)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      Fixed: {formatLPA(offer.fixedPay)} • Var: {formatLPA(offer.variablePay)}
                    </div>
                  </div>
                </div>

                {/* Candidate & Risk Diagnostic Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  {/* Candidate metadata */}
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/80 space-y-1">
                    <div className="font-bold text-slate-700 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-slate-500" />
                      Candidate Profile
                    </div>
                    <div className="text-slate-800 font-medium">{offer.candidateName}</div>
                    <div className="text-slate-500">{offer.candidateEmail}</div>
                    <div className="text-slate-500 text-[11px] flex items-center gap-1">
                      <GraduationCap className="w-3 h-3 text-slate-400" />
                      {offer.candidateUniversity} (Roll: {offer.candidateRollNo})
                    </div>
                  </div>

                  {/* Forensic Hash & Risk */}
                  <div className="p-3 bg-stone-50 rounded-xl border border-stone-200/80 space-y-1">
                    <div className="font-bold text-slate-700 flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                      AI Forensic Risk Score: {offer.fraudScore || 0}%
                    </div>
                    <div className="font-mono text-[11px] text-slate-600 truncate" title={offer.sha256Hash}>
                      Hash: {truncateHash(offer.sha256Hash, 10, 8)}
                    </div>
                    <div className="text-[11px] text-slate-500">
                      {offer.fraudFlags?.length > 0
                        ? offer.fraudFlags[0].message
                        : 'No critical red flags detected. Pending manual HR sign-off.'}
                    </div>
                  </div>
                </div>

                {/* Adjudication Action Buttons */}
                <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => handleOpenReject(offer)}
                    className="px-4 py-2 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 flex items-center gap-1.5 transition-colors"
                  >
                    <XCircle className="w-4 h-4 text-rose-600" />
                    Reject & Flag
                  </button>

                  <button
                    type="button"
                    onClick={() => handleVerify(offer.offerId)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 flex items-center gap-1.5 transition-colors shadow-sm"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    Verify & Cryptographically Sign
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Reject Reason Modal */}
      {rejectModalOffer && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Reject offer verification"
          >
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-stone-50">
              <h3 className="font-bold text-sm text-slate-900">
                Reject Offer {rejectModalOffer.offerId}
              </h3>
              <button
                type="button"
                onClick={() => setRejectModalOffer(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmReject} className="p-5 space-y-4">
              <div>
                <label htmlFor="reject-reason" className="block text-xs font-bold text-slate-700 mb-1">
                  Mandatory Rejection Rationale
                </label>
                <textarea
                  id="reject-reason"
                  rows={3}
                  required
                  placeholder="Explain why this offer is being rejected (e.g. Unrecognized letter format, forged compensation schedule, incorrect roll number)..."
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRejectModalOffer(null)}
                  className="px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
