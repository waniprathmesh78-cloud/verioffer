/**
 * @file IssueOfferModal.jsx
 * @description Official offer issuance form generating SHA-256 signatures,
 * verifiable Unique Offer IDs, candidate notification, and audit trail ledger records.
 */

import React, { useState, useEffect } from 'react';
import { X, PlusCircle, ShieldCheck, Hash, Calendar, DollarSign, User, Building2 } from 'lucide-react';
import { useApp } from '../../context/useApp.js';
import { generateOfferId } from '../../utils/crypto.js';
import { sanitizeInput } from '../../utils/sanitize.js';

export function IssueOfferModal({ isOpen, onClose }) {
  const { currentUser, issueOfficialOffer, addToast } = useApp();

  const [candidateName, setCandidateName] = useState('Ananya Verma');
  const [candidateEmail, setCandidateEmail] = useState('ananya.verma@iitb.ac.in');
  const [candidateRollNo, setCandidateRollNo] = useState('210050012');
  const [candidateUniversity, setCandidateUniversity] = useState('IIT Bombay');
  const [roleTitle, setRoleTitle] = useState('Software Development Engineer - 1');
  const [fixedPay, setFixedPay] = useState('2200000');
  const [variablePay, setVariablePay] = useState('600000');
  const [joiningDate, setJoiningDate] = useState('2026-08-01');
  const [validUntil, setValidUntil] = useState('2026-06-30');
  const [benefitsText, setBenefitsText] = useState('Comprehensive Health Cover, Relocation Allowance, Annual Learning Grant');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const totalCtc = (Number(fixedPay) || 0) + (Number(variablePay) || 0);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!candidateEmail || !roleTitle || totalCtc <= 0) {
      addToast('Please fill all required compensation and candidate fields.', 'error');
      return;
    }

    setIsSubmitting(true);

    try {
      const perks = benefitsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      await issueOfficialOffer({
        candidateName: sanitizeInput(candidateName),
        candidateEmail: sanitizeInput(candidateEmail),
        candidateRollNo: sanitizeInput(candidateRollNo),
        candidateUniversity: sanitizeInput(candidateUniversity),
        company: currentUser.company || 'PhonePe',
        role: sanitizeInput(roleTitle),
        fixedPay: Number(fixedPay),
        variablePay: Number(variablePay),
        totalCtc,
        joiningDate,
        validUntil,
        benefits: perks,
      });

      onClose();
    } catch (err) {
      addToast('Failed to issue offer: ' + err.message, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]"
        role="dialog"
        aria-modal="true"
        aria-label="Issue Official Offer Letter"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center">
              <PlusCircle className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Issue Official Verifiable Offer</h2>
              <p className="text-xs text-slate-500">
                Authorized by {currentUser.name} ({currentUser.company || 'Corporate HR'})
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
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          {/* Candidate Identity Section */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Candidate Information
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="cand-name" className="block text-xs font-bold text-slate-700 mb-1">
                  Candidate Full Name
                </label>
                <input
                  id="cand-name"
                  type="text"
                  required
                  value={candidateName}
                  onChange={(e) => setCandidateName(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label htmlFor="cand-email" className="block text-xs font-bold text-slate-700 mb-1">
                  Candidate Email
                </label>
                <input
                  id="cand-email"
                  type="email"
                  required
                  value={candidateEmail}
                  onChange={(e) => setCandidateEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label htmlFor="cand-roll" className="block text-xs font-bold text-slate-700 mb-1">
                  University Roll Number
                </label>
                <input
                  id="cand-roll"
                  type="text"
                  value={candidateRollNo}
                  onChange={(e) => setCandidateRollNo(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono"
                />
              </div>

              <div>
                <label htmlFor="cand-univ" className="block text-xs font-bold text-slate-700 mb-1">
                  University / Campus
                </label>
                <input
                  id="cand-univ"
                  type="text"
                  value={candidateUniversity}
                  onChange={(e) => setCandidateUniversity(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>
            </div>
          </div>

          {/* Role & Dates */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Role & Timeline
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-3">
                <label htmlFor="offer-role" className="block text-xs font-bold text-slate-700 mb-1">
                  Designation / Role Title
                </label>
                <input
                  id="offer-role"
                  type="text"
                  required
                  value={roleTitle}
                  onChange={(e) => setRoleTitle(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label htmlFor="join-date" className="block text-xs font-bold text-slate-700 mb-1">
                  Date of Joining
                </label>
                <input
                  id="join-date"
                  type="date"
                  value={joiningDate}
                  onChange={(e) => setJoiningDate(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label htmlFor="valid-until" className="block text-xs font-bold text-slate-700 mb-1">
                  Acceptance Deadline
                </label>
                <input
                  id="valid-until"
                  type="date"
                  value={validUntil}
                  onChange={(e) => setValidUntil(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Cryptographic Seal
                </label>
                <div className="px-3 py-2 text-xs rounded-xl bg-emerald-50 text-emerald-800 font-bold border border-emerald-200 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  Auto SHA-256
                </div>
              </div>
            </div>
          </div>

          {/* Compensation Breakdown */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Compensation Breakdown (INR)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label htmlFor="fixed-pay" className="block text-xs font-bold text-slate-700 mb-1">
                  Fixed Base Pay (₹)
                </label>
                <input
                  id="fixed-pay"
                  type="number"
                  required
                  min="0"
                  step="50000"
                  value={fixedPay}
                  onChange={(e) => setFixedPay(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono"
                />
              </div>

              <div>
                <label htmlFor="var-pay" className="block text-xs font-bold text-slate-700 mb-1">
                  Variable / Bonus (₹)
                </label>
                <input
                  id="var-pay"
                  type="number"
                  min="0"
                  step="25000"
                  value={variablePay}
                  onChange={(e) => setVariablePay(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Total Annual CTC (₹)
                </label>
                <div className="px-3 py-2 text-xs rounded-xl bg-stone-100 text-slate-900 font-bold font-mono border border-slate-200">
                  ₹{(totalCtc / 100000).toFixed(1)} LPA (₹{totalCtc.toLocaleString('en-IN')})
                </div>
              </div>
            </div>
          </div>

          {/* Perks Text */}
          <div className="space-y-1 pt-2 border-t border-slate-100">
            <label htmlFor="perks" className="block text-xs font-bold text-slate-700">
              Benefits & Perks (Comma-separated)
            </label>
            <input
              id="perks"
              type="text"
              value={benefitsText}
              onChange={(e) => setBenefitsText(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          {/* Submit */}
          <div className="pt-3 flex justify-end gap-2">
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
              className="px-5 py-2 text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 rounded-xl transition-colors shadow-sm flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" />
              {isSubmitting ? 'Signing...' : 'Sign & Issue Offer'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
