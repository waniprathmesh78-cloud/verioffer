/**
 * @file ReportFraudModal.jsx
 * @description Modal enabling candidates and HR recruiters to report fake letters,
 * spoofed recruiter domains, and deceptive recruitment practices.
 */

import React, { useState, useEffect } from 'react';
import { X, AlertOctagon, Send, ShieldAlert, FileText, User } from 'lucide-react';
import { useApp } from '../../context/useApp.js';
import { sanitizeInput } from '../../utils/sanitize.js';

export function ReportFraudModal({ isOpen, onClose, defaultOfferId = '' }) {
  const { reportFraud, role, currentUser, addToast } = useApp();

  const [targetType, setTargetType] = useState('HR / Recruiter');
  const [targetName, setTargetName] = useState('Suspected Fraudulent Recruiter');
  const [targetEmail, setTargetEmail] = useState('zepto.hr.campus@gmail.com');
  const [offerId, setOfferId] = useState(defaultOfferId || 'VO-2026-ZP00');
  const [fraudType, setFraudType] = useState('Spoofed Domain & Upfront Fee Scam');
  const [evidenceText, setEvidenceText] = useState(
    'Received appointment letter from free gmail address demanding ₹25,000 security deposit for company hardware.'
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (defaultOfferId) {
      setOfferId(defaultOfferId);
    }
  }, [defaultOfferId]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!evidenceText.trim() || !targetName.trim()) {
      addToast('Please provide a target name and detailed evidence description.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      await reportFraud({
        targetType,
        targetName: sanitizeInput(targetName),
        targetEmail: sanitizeInput(targetEmail),
        offerId: sanitizeInput(offerId),
        fraudType,
        evidenceText: sanitizeInput(evidenceText),
        riskScore: 85,
      });
      onClose();
    } catch (err) {
      addToast('Failed to submit report: ' + err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="Report Fake or Misleading Offer"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-rose-600 text-white flex items-center justify-center">
              <AlertOctagon className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Report Fake or Misleading Offer
              </h2>
              <p className="text-xs text-slate-500">
                Filed under confidential whistleblower protocol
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="target-type" className="block text-xs font-bold text-slate-700 mb-1">
                Target Entity Type
              </label>
              <select
                id="target-type"
                value={targetType}
                onChange={(e) => setTargetType(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
              >
                <option value="HR / Recruiter">HR / Recruiter</option>
                <option value="Company / Agency">Company / Agency</option>
                <option value="Candidate">Candidate</option>
              </select>
            </div>

            <div>
              <label htmlFor="fraud-type" className="block text-xs font-bold text-slate-700 mb-1">
                Fraud Classification
              </label>
              <select
                id="fraud-type"
                value={fraudType}
                onChange={(e) => setFraudType(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500 bg-white"
              >
                <option value="Spoofed Domain & Upfront Fee Scam">Spoofed Domain / Fake Recruiter</option>
                <option value="Counterfeit Letter & Signature">Counterfeit Letter & Signature</option>
                <option value="Inflated CTC Claim">Inflated CTC Claim</option>
                <option value="Offer Reneging">Offer Reneging</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="target-name" className="block text-xs font-bold text-slate-700 mb-1">
                Suspect Name / Agency
              </label>
              <input
                id="target-name"
                type="text"
                required
                value={targetName}
                onChange={(e) => setTargetName(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div>
              <label htmlFor="target-email" className="block text-xs font-bold text-slate-700 mb-1">
                Suspect Email / Contact
              </label>
              <input
                id="target-email"
                type="text"
                value={targetEmail}
                onChange={(e) => setTargetEmail(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500 font-mono"
              />
            </div>
          </div>

          <div>
            <label htmlFor="offer-id-ref" className="block text-xs font-bold text-slate-700 mb-1">
              Associated Offer ID (If known)
            </label>
            <input
              id="offer-id-ref"
              type="text"
              value={offerId}
              onChange={(e) => setOfferId(e.target.value)}
              placeholder="e.g. VO-2026-ZP00"
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500 font-mono"
            />
          </div>

          <div>
            <label htmlFor="evidence-desc" className="block text-xs font-bold text-slate-700 mb-1">
              Evidence Details & Description
            </label>
            <textarea
              id="evidence-desc"
              rows={3}
              required
              value={evidenceText}
              onChange={(e) => setEvidenceText(e.target.value)}
              placeholder="Describe fraudulent discrepancies, deposit demands, or forged stamps..."
              className="w-full p-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-rose-500"
            />
          </div>

          <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 text-[11px] text-slate-500 leading-relaxed">
            <strong>Fair Investigation Guarantee:</strong> Reports do not trigger automatic blacklisting. Every submission enters the Admin Review Queue as <code>Under Investigation</code> with strict evidentiary standards.
          </div>

          {/* Buttons */}
          <div className="pt-2 flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors shadow-sm flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              {isSubmitting ? 'Submitting...' : 'Submit Fraud Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
