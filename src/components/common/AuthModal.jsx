/**
 * @file AuthModal.jsx
 * @description Authentication & Persona Switcher modal allowing instant 1-click persona testing.
 */

import React, { useEffect, useState } from 'react';
import { X, User, Building2, SlidersHorizontal, CheckCircle2, Shield } from 'lucide-react';
import { useApp, USER_PERSONAS } from '../../context/AppContext.jsx';

export function AuthModal({ isOpen, onClose }) {
  const { role, setRole, currentUser, addToast } = useApp();
  const [activeTab, setActiveTab] = useState('personas'); // 'personas' | 'custom'

  // Custom form state
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [selectedRole, setSelectedRole] = useState(role);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSelectPersona = (targetRole) => {
    setRole(targetRole);
    addToast(`Signed in as ${USER_PERSONAS[targetRole]?.name} (${targetRole.toUpperCase()})`, 'success');
    onClose();
  };

  const handleCustomLogin = (e) => {
    e.preventDefault();
    setRole(selectedRole);
    addToast(`Authenticated as ${name || 'Evaluator'} (${selectedRole.toUpperCase()})`, 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="User sign in and persona selector"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Evaluator Persona Switcher</h2>
              <p className="text-xs text-slate-500">1-Click switch between pre-seeded test accounts</p>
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
        <div className="p-6 space-y-5">
          {/* Quick Persona Cards */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Select Pre-Configured Test Persona
            </h3>

            {/* Candidate Persona */}
            <button
              type="button"
              onClick={() => handleSelectPersona('candidate')}
              className={`w-full p-3.5 rounded-xl border text-left flex items-start gap-3.5 transition-all ${
                role === 'candidate'
                  ? 'bg-emerald-50/70 border-emerald-300 ring-1 ring-emerald-300'
                  : 'bg-white border-slate-200 hover:bg-stone-50'
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center shrink-0">
                <User className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-slate-900 text-sm">Ananya Verma (Candidate)</div>
                  {role === 'candidate' && (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Active
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500">ananya.verma@iitb.ac.in • IIT Bombay</div>
                <div className="text-[11px] text-slate-600 mt-1">
                  Features: 2 verified offers, 1 duplicate alert, consent control switchboard.
                </div>
              </div>
            </button>

            {/* HR / Company Persona */}
            <button
              type="button"
              onClick={() => handleSelectPersona('hr')}
              className={`w-full p-3.5 rounded-xl border text-left flex items-start gap-3.5 transition-all ${
                role === 'hr'
                  ? 'bg-teal-50/70 border-teal-300 ring-1 ring-teal-300'
                  : 'bg-white border-slate-200 hover:bg-stone-50'
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-teal-100 text-teal-800 flex items-center justify-center shrink-0">
                <Building2 className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-slate-900 text-sm">Priya Sundaram (HR Lead)</div>
                  {role === 'hr' && (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-teal-700">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Active
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500">campus-hiring@phonepe.com • PhonePe Private Ltd</div>
                <div className="text-[11px] text-slate-600 mt-1">
                  Features: Issue SHA-256 official offers, verification queue, consent-gated competing offer search.
                </div>
              </div>
            </button>

            {/* Placement Admin Persona */}
            <button
              type="button"
              onClick={() => handleSelectPersona('admin')}
              className={`w-full p-3.5 rounded-xl border text-left flex items-start gap-3.5 transition-all ${
                role === 'admin'
                  ? 'bg-slate-100 border-slate-400 ring-1 ring-slate-400'
                  : 'bg-white border-slate-200 hover:bg-stone-50'
              }`}
            >
              <div className="w-9 h-9 rounded-xl bg-slate-200 text-slate-800 flex items-center justify-center shrink-0">
                <SlidersHorizontal className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-slate-900 text-sm">Prof. R. K. Saxena (Placement Admin)</div>
                  {role === 'admin' && (
                    <span className="flex items-center gap-1 text-[11px] font-bold text-slate-800">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Active
                    </span>
                  )}
                </div>
                <div className="text-xs text-slate-500">admin@verioffer.edu • Central Placement Cell</div>
                <div className="text-[11px] text-slate-600 mt-1">
                  Features: Adjudicate fraud investigations, blacklist review, appeals approval, audit chain validator.
                </div>
              </div>
            </button>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-stone-50 border-t border-slate-100 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
