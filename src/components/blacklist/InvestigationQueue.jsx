/**
 * @file InvestigationQueue.jsx
 * @description Admin investigation queue for reviewing reported recruitment fraud.
 * Enforces mandatory administrative rationales prior to blacklisting or dismissal.
 */

import React, { useState } from 'react';
import {
  AlertOctagon,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  FileText,
  User,
  Scale,
  Clock,
} from 'lucide-react';
import { useApp } from '../../context/useApp.js';
import { formatDate } from '../../utils/formatters.js';

export function InvestigationQueue() {
  const { fraudReports, adjudicateFraudReport, addToast } = useApp();
  const [selectedReport, setSelectedReport] = useState(null);
  const [adjudicationAction, setAdjudicationAction] = useState('confirm'); // 'confirm' | 'dismiss'
  const [decisionReason, setDecisionReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const pendingReports = fraudReports.filter((r) => r.status === 'Under Investigation');
  const resolvedReports = fraudReports.filter((r) => r.status !== 'Under Investigation');

  const handleOpenAdjudicate = (report, action) => {
    setSelectedReport(report);
    setAdjudicationAction(action);
    setDecisionReason(
      action === 'confirm'
        ? 'Confirmed unauthorized spoofing of corporate domain and fraudulent deposit solicitation in violation of campus placement guidelines.'
        : 'Investigation concluded that discrepancy was an accidental typographical error without malicious intent.'
    );
  };

  const handleConfirmAdjudication = async (e) => {
    e.preventDefault();
    if (!decisionReason.trim()) {
      addToast('A mandatory decision rationale must be entered.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await adjudicateFraudReport(
        selectedReport.id,
        adjudicationAction,
        decisionReason.trim()
      );
      if (success) {
        setSelectedReport(null);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-rose-50 text-rose-700 rounded-xl">
            <AlertOctagon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Admin Fraud Investigation & Review Queue
            </h2>
            <p className="text-xs text-slate-500">
              Due-process whistleblower adjudication with mandatory findings before blacklisting
            </p>
          </div>
        </div>

        <span className="px-3 py-1 bg-rose-100 text-rose-900 font-bold text-xs rounded-full">
          {pendingReports.length} Under Review
        </span>
      </div>

      {/* Pending Investigation Cards */}
      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Active Investigations Awaiting Adjudication
        </h3>

        {pendingReports.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-400 text-xs">
            No active reports under investigation. All claims resolved.
          </div>
        ) : (
          pendingReports.map((report) => (
            <div
              key={report.id}
              className="bg-white rounded-2xl border border-rose-200/80 p-5 shadow-sm space-y-4 hover:border-rose-400 transition-all"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base text-slate-900">
                    {report.targetName}
                  </span>
                  <span className="text-xs font-mono font-bold text-rose-800 bg-rose-50 px-2 py-0.5 rounded-lg border border-rose-200">
                    {report.id}
                  </span>
                  <span className="text-[11px] font-bold text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
                    {report.status}
                  </span>
                </div>

                <div className="text-xs text-slate-400 font-mono">
                  Filed: {formatDate(report.createdAt)}
                </div>
              </div>

              {/* Grid: Target, Evidence, AI Risk */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Reported Entity
                  </span>
                  <div className="font-bold text-slate-800">{report.targetType}</div>
                  <div className="font-mono text-slate-600">{report.targetEmail || 'No email provided'}</div>
                  <div className="text-[11px] text-slate-500">Ref Offer: {report.offerId}</div>
                </div>

                <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-1 md:col-span-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">
                    Whistleblower Evidence & Classification
                  </span>
                  <div className="font-bold text-rose-800">{report.fraudType}</div>
                  <p className="text-slate-700 leading-relaxed text-[11px]">
                    "{report.evidenceText}"
                  </p>
                  <div className="text-[10px] text-slate-400 pt-1">
                    Reporter: {report.reporterName} ({report.reporterRole})
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => handleOpenAdjudicate(report, 'dismiss')}
                  className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-700 bg-stone-100 hover:bg-stone-200 border border-stone-300 transition-colors"
                >
                  Dismiss Report
                </button>

                <button
                  type="button"
                  onClick={() => handleOpenAdjudicate(report, 'confirm')}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 flex items-center gap-1.5 transition-colors shadow-sm"
                >
                  <AlertOctagon className="w-4 h-4" />
                  Confirm Fraud & Blacklist
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Adjudication Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
          <div
            className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
            role="dialog"
            aria-modal="true"
            aria-label="Adjudicate Fraud Investigation"
          >
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-stone-50">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-slate-700" />
                <h3 className="font-bold text-sm text-slate-900">
                  {adjudicationAction === 'confirm'
                    ? `Confirm Fraud & Blacklist ${selectedReport.targetName}`
                    : `Dismiss Investigation for ${selectedReport.targetName}`}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleConfirmAdjudication} className="p-6 space-y-4">
              <div>
                <label htmlFor="decision-reason" className="block text-xs font-bold text-slate-700 mb-1">
                  Mandatory Administrative Finding & Rationale
                </label>
                <textarea
                  id="decision-reason"
                  rows={4}
                  required
                  value={decisionReason}
                  onChange={(e) => setDecisionReason(e.target.value)}
                  placeholder="Record formal administrative justification for this ruling. This will be permanently committed to the immutable SHA-256 audit ledger..."
                  className="w-full p-3 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 leading-relaxed font-sans"
                />
              </div>

              <div className="p-3 rounded-xl bg-stone-50 border border-slate-200 text-[11px] text-slate-600">
                <strong>Audit Record:</strong> This finding will be signed by Central Placement Admin and appended to Block #{fraudReports.length + 5} of the digital audit trail.
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`px-5 py-2 text-xs font-bold text-white rounded-xl shadow-sm transition-colors ${
                    adjudicationAction === 'confirm'
                      ? 'bg-rose-600 hover:bg-rose-700'
                      : 'bg-emerald-700 hover:bg-emerald-800'
                  }`}
                >
                  {isSubmitting
                    ? 'Recording...'
                    : adjudicationAction === 'confirm'
                    ? 'Confirm Blacklist Entry'
                    : 'Dismiss Investigation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
