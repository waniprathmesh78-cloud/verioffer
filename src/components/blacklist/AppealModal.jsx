/**
 * @file AppealModal.jsx
 * @description Appeals modal enabling blacklisted entities to submit formal explanations,
 * and allowing Placement Admins to rule "Appeal Approved (Reinstated)" or "Appeal Rejected".
 */

import React, { useState, useEffect } from 'react';
import { X, Scale, FileText, CheckCircle2, XCircle, Send } from 'lucide-react';
import { useApp } from '../../context/useApp.js';
import { sanitizeInput } from '../../utils/sanitize.js';

export function AppealModal({ isOpen, onClose, blacklistEntry, mode = 'submit' }) {
  const { role, submitAppeal, adjudicateAppeal, addToast } = useApp();

  const [appealExplanation, setAppealExplanation] = useState(
    'We terminated the Rogue Consultant who operated without clearance, filed formal police FIR #402/2025, and implemented mandatory recruiter background checks.'
  );
  const [adminComment, setAdminComment] = useState('Reinstated on provisional basis following submission of verified police complaint and audit compliance.');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !blacklistEntry) return null;

  const handleSubmitAppeal = async (e) => {
    e.preventDefault();
    if (!appealExplanation.trim()) {
      addToast('Please enter an explanation for the appeal.', 'error');
      return;
    }

    setIsSubmitting(true);
    try {
      const ok = await submitAppeal(blacklistEntry.id, appealExplanation.trim());
      if (ok) onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAdjudicate = async (decision) => {
    setIsSubmitting(true);
    try {
      const ok = await adjudicateAppeal(blacklistEntry.id, decision, adminComment.trim());
      if (ok) onClose();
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
        aria-label="Appeals & Explanations"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-purple-700 text-white flex items-center justify-center">
              <Scale className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                {mode === 'review' ? 'Adjudicate Formal Appeal' : 'Submit Blacklist Appeal'}
              </h2>
              <p className="text-xs text-slate-500">
                Entity: {blacklistEntry.entityName} ({blacklistEntry.id})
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

        {/* Modal Body */}
        {mode === 'review' ? (
          /* Admin Review Mode */
          <div className="p-6 space-y-4">
            <div className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200 text-xs text-purple-950 space-y-1.5">
              <span className="font-bold uppercase tracking-wider text-[10px] text-purple-800 block">
                Submitted Appeal Justification
              </span>
              <p className="leading-relaxed">
                "{blacklistEntry.appeal?.explanation || 'No statement provided.'}"
              </p>
            </div>

            <div>
              <label htmlFor="admin-appeal-comment" className="block text-xs font-bold text-slate-700 mb-1">
                Admin Council Ruling Comment
              </label>
              <textarea
                id="admin-appeal-comment"
                rows={3}
                value={adminComment}
                onChange={(e) => setAdminComment(e.target.value)}
                placeholder="Enter mandatory decision note..."
                className="w-full p-2.5 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-600"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleAdjudicate('reject')}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 flex items-center gap-1.5 transition-colors"
              >
                <XCircle className="w-4 h-4 text-rose-600" />
                Reject Appeal (Uphold Blacklist)
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleAdjudicate('approve')}
                className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 flex items-center gap-1.5 transition-colors shadow-sm"
              >
                <CheckCircle2 className="w-4 h-4" />
                Approve & Reinstate Entity
              </button>
            </div>
          </div>
        ) : (
          /* Entity Submission Mode */
          <form onSubmit={handleSubmitAppeal} className="p-6 space-y-4">
            <div>
              <label htmlFor="appeal-explanation" className="block text-xs font-bold text-slate-700 mb-1">
                Formal Appeal Explanation & Corrective Measures
              </label>
              <textarea
                id="appeal-explanation"
                rows={4}
                required
                value={appealExplanation}
                onChange={(e) => setAppealExplanation(e.target.value)}
                placeholder="Explain the circumstances, remediation measures taken, legal FIR details, or personnel actions..."
                className="w-full p-3 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-purple-600 leading-relaxed font-sans"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 rounded-xl shadow-sm flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                Submit Appeal for Review
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
