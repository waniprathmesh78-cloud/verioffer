/**
 * @file AuditTrailView.jsx
 * @description Chained SHA-256 Digital Audit Trail ledger table with interactive
 * cryptographic chain integrity verification and live tamper detection.
 */

import React, { useState } from 'react';
import {
  History,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Bug,
  RefreshCw,
  Hash,
  ArrowRight,
  Clock,
} from 'lucide-react';
import { useApp } from '../../context/useApp.js';
import { verifyAuditChain } from '../../utils/crypto.js';
import { formatDate, truncateHash } from '../../utils/formatters.js';

export function AuditTrailView() {
  const { auditTrail, addToast } = useApp();

  // Local chain state to support live tamper simulation without permanently destroying database
  const [activeChain, setActiveChain] = useState(auditTrail);
  const [isVerifying, setIsVerifying] = useState(false);
  const [integrityReport, setIntegrityReport] = useState(null);
  const [isTamperedSimulated, setIsTamperedSimulated] = useState(false);

  // Sync if auditTrail adds new blocks
  React.useEffect(() => {
    if (!isTamperedSimulated) {
      setActiveChain(auditTrail);
    }
  }, [auditTrail, isTamperedSimulated]);

  // Run sequential SHA-256 verification
  const handleVerifyIntegrity = async () => {
    setIsVerifying(true);
    try {
      const result = await verifyAuditChain(activeChain);
      setIntegrityReport(result);
      if (result.isValid) {
        addToast('Cryptographic chain verified! All SHA-256 parent hashes match perfectly.', 'success');
      } else {
        addToast(`Chain tampering detected at Block #${result.errorIndex}!`, 'error');
      }
    } catch (err) {
      addToast('Integrity verification failed: ' + err.message, 'error');
    } finally {
      setIsVerifying(false);
    }
  };

  // Simulate malicious alteration of Block #2 details
  const handleSimulateTamper = () => {
    if (activeChain.length < 3) return;
    const modified = activeChain.map((block, idx) => {
      if (idx === 2) {
        return {
          ...block,
          details: 'MALICIOUS_ALTERATION: Candidate salary secretly rewritten to ₹90 LPA by attacker.',
        };
      }
      return block;
    });

    setActiveChain(modified);
    setIsTamperedSimulated(true);
    setIntegrityReport(null);
    addToast('Simulated payload tamper injected into Block #2. Click "Verify Chain Integrity" to test detection!', 'warning');
  };

  const handleResetChain = () => {
    setActiveChain(auditTrail);
    setIsTamperedSimulated(false);
    setIntegrityReport(null);
    addToast('Chain restored to authentic ledger state.', 'info');
  };

  return (
    <div className="space-y-5">
      {/* Header and Integrity Validator */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-xl">
              <History className="w-5 h-5 text-emerald-700" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Immutable SHA-256 Digital Audit Trail
              </h2>
              <p className="text-xs text-slate-500">
                Blockchain-inspired Merkle chained ledger logging every issuance, verification, and consent change.
              </p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {!isTamperedSimulated ? (
              <button
                type="button"
                onClick={handleSimulateTamper}
                title="Test tamper detection by injecting an unauthorized modification"
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 flex items-center gap-1.5 transition-colors"
              >
                <Bug className="w-3.5 h-3.5" />
                Simulate Tamper
              </button>
            ) : (
              <button
                type="button"
                onClick={handleResetChain}
                className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-stone-100 hover:bg-stone-200 border border-stone-300 flex items-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restore Authentic Chain
              </button>
            )}

            <button
              type="button"
              onClick={handleVerifyIntegrity}
              disabled={isVerifying}
              className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-emerald-700 hover:bg-emerald-800 flex items-center gap-2 transition-all shadow-sm"
            >
              {isVerifying ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <ShieldCheck className="w-4 h-4" />
              )}
              Verify Chain Integrity
            </button>
          </div>
        </div>

        {/* Live Integrity Banner */}
        {integrityReport && (
          <div
            className={`p-4 rounded-xl border flex items-start gap-3 text-xs ${
              integrityReport.isValid
                ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
                : 'bg-rose-50 border-rose-200 text-rose-950'
            }`}
          >
            {integrityReport.isValid ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
            )}
            <div className="flex-1 space-y-1">
              <div className="font-bold text-sm">
                {integrityReport.isValid
                  ? 'Cryptographic Chain Integrity 100% Valid'
                  : 'Ledger Tampering Detected by Forensic Audit Engine'}
              </div>
              <p className="leading-relaxed">
                {integrityReport.isValid
                  ? `All ${activeChain.length} blocks sequentially re-hashed from genesis anchor (0x00...00). Zero inconsistencies or unauthorized mutations found.`
                  : integrityReport.reason}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Audit Blocks Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between text-xs text-slate-500 font-semibold bg-stone-50">
          <span>Sequential Block Ledger ({activeChain.length} blocks)</span>
          <span className="font-mono text-emerald-800">SHA-256 Chained Hash Algorithm</span>
        </div>

        <div className="divide-y divide-slate-100 overflow-x-auto">
          {activeChain.map((block) => {
            const isGenesis = block.index === 0;
            const isCompromised =
              integrityReport && !integrityReport.isValid && integrityReport.errorIndex === block.index;

            return (
              <div
                key={block.index}
                className={`p-4 sm:p-5 transition-colors ${
                  isCompromised
                    ? 'bg-rose-50/70 border-l-4 border-rose-600'
                    : isGenesis
                    ? 'bg-stone-50/40'
                    : 'hover:bg-stone-50/50'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-2">
                  {/* Block Height and Role Badge */}
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-extrabold text-sm text-slate-900 bg-stone-100 px-2 py-0.5 rounded-lg border border-stone-200">
                      Block #{block.index}
                    </span>

                    <span
                      className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                        block.actorRole === 'Placement Admin'
                          ? 'bg-purple-100 text-purple-800'
                          : block.actorRole === 'HR / Company'
                          ? 'bg-teal-100 text-teal-800'
                          : block.actorRole === 'Candidate'
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-800'
                      }`}
                    >
                      {block.actorRole}
                    </span>

                    <span className="font-mono text-xs font-bold text-slate-700">
                      {block.action}
                    </span>
                  </div>

                  {/* Timestamp */}
                  <div className="text-[11px] text-slate-400 flex items-center gap-1 font-mono">
                    <Clock className="w-3.5 h-3.5" />
                    {formatDate(block.timestamp)} ({new Date(block.timestamp).toLocaleTimeString()})
                  </div>
                </div>

                {/* Details text */}
                <p className="text-xs text-slate-700 mb-3 leading-relaxed font-medium">
                  {block.details}
                </p>

                {/* Hash Pipeline: Previous -> Current */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 text-[11px] font-mono text-slate-500">
                  <div className="flex items-center gap-1" title={block.previousHash}>
                    <span className="text-slate-400">Prev Hash:</span>
                    <span className="text-slate-700 font-bold">
                      {isGenesis ? '0x000...000 (Genesis)' : truncateHash(block.previousHash, 8, 6)}
                    </span>
                  </div>

                  <ArrowRight className="w-3.5 h-3.5 text-slate-300 hidden sm:inline" />

                  <div className="flex items-center gap-1" title={block.currentHash}>
                    <span className="text-slate-400">Block Hash:</span>
                    <span className={`font-bold ${isCompromised ? 'text-rose-600 line-through' : 'text-emerald-800'}`}>
                      {truncateHash(block.currentHash, 8, 6)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
