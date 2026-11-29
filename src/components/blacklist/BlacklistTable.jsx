/**
 * @file BlacklistTable.jsx
 * @description Central registry of confirmed fraudulent entities, recruiters, and agencies,
 * with real-time appeal status indicators and formal due-process workflows.
 */

import React, { useState } from 'react';
import {
  AlertTriangle,
  Scale,
  ShieldAlert,
  CheckCircle2,
  Clock,
  ExternalLink,
  PlusCircle,
} from 'lucide-react';
import { useApp } from '../../context/useApp.js';
import { AppealModal } from './AppealModal.jsx';
import { formatDate } from '../../utils/formatters.js';

export function BlacklistTable() {
  const { blacklist, role } = useApp();
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [modalMode, setModalMode] = useState('review'); // 'submit' | 'review'

  const handleOpenAppealSubmit = (entry) => {
    setSelectedEntry(entry);
    setModalMode('submit');
  };

  const handleOpenAppealReview = (entry) => {
    setSelectedEntry(entry);
    setModalMode('review');
  };

  return (
    <div className="space-y-5">
      {/* Table Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-rose-50 text-rose-700 rounded-xl">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Placement Blacklist & Appeals Registry
            </h2>
            <p className="text-xs text-slate-500">
              Public record of confirmed fraudulent recruiting agencies, spoofed domains, and active appeals
            </p>
          </div>
        </div>

        <span className="px-3 py-1 bg-rose-100 text-rose-900 font-bold text-xs rounded-full">
          {blacklist.length} Flagged Entities
        </span>
      </div>

      {/* Registry Table */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm overflow-hidden">
        <div className="divide-y divide-slate-100">
          {blacklist.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs">
              No blacklisted entities recorded. Clean placement record.
            </div>
          ) : (
            blacklist.map((entry) => {
              const hasAppeal = Boolean(entry.appeal);
              const isUnderAppeal = entry.status === 'Blacklisted - Appeal Pending';
              const isReinstated = entry.status === 'Reinstated';

              return (
                <div key={entry.id} className="p-5 space-y-4 hover:bg-stone-50/50 transition-colors">
                  {/* Row Top */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                    <div className="flex items-center gap-2.5">
                      <span className="font-extrabold text-base text-slate-900">
                        {entry.entityName}
                      </span>
                      <span className="text-xs font-mono font-bold text-slate-600 bg-stone-100 px-2 py-0.5 rounded-lg border border-stone-200">
                        {entry.id}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                          isReinstated
                            ? 'bg-emerald-100 text-emerald-800'
                            : isUnderAppeal
                            ? 'bg-purple-100 text-purple-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {entry.status}
                      </span>
                    </div>

                    <div className="text-xs text-slate-400 font-mono">
                      Logged: {formatDate(entry.blacklistedAt)}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-1">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Entity Category & Domain
                      </span>
                      <div className="font-bold text-slate-800">{entry.entityType}</div>
                      <div className="font-mono text-slate-600">Domain: {entry.entityDomain}</div>
                      <div className="text-[11px] text-slate-500">Contact: {entry.contactEmail}</div>
                    </div>

                    <div className="p-3 bg-stone-50 rounded-xl border border-stone-200 space-y-1 md:col-span-2">
                      <span className="text-[10px] uppercase font-bold text-slate-400 block">
                        Finding Rationale & Evidence
                      </span>
                      <p className="text-slate-700 leading-relaxed text-[11px]">
                        "{entry.reason}"
                      </p>
                      <div className="text-[10px] text-slate-400 pt-1">
                        Adjudicated by: {entry.blacklistedBy}
                      </div>
                    </div>
                  </div>

                  {/* Appeal Status Callout if present */}
                  {hasAppeal && (
                    <div className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200 text-xs space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-purple-900 flex items-center gap-1.5">
                          <Scale className="w-4 h-4 text-purple-700" />
                          Appeal Status: {entry.appeal.status} ({entry.appeal.appealId})
                        </span>
                        <span className="text-[10px] font-mono text-purple-700">
                          Filed: {formatDate(entry.appeal.submittedAt)}
                        </span>
                      </div>
                      <p className="text-purple-950 text-[11px] leading-relaxed">
                        Explanation: "{entry.appeal.explanation}"
                      </p>
                      {entry.appeal.adminComment && (
                        <div className="text-[11px] text-purple-900 font-medium pt-1 border-t border-purple-200">
                          Council Ruling: {entry.appeal.adminComment}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex items-center justify-end gap-2 pt-1">
                    {/* Admin can adjudicate pending appeal */}
                    {role === 'admin' && hasAppeal && entry.appeal.status === 'Under Appeal Review' && (
                      <button
                        type="button"
                        onClick={() => handleOpenAppealReview(entry)}
                        className="px-4 py-2 rounded-xl text-xs font-bold text-white bg-purple-700 hover:bg-purple-800 flex items-center gap-1.5 transition-colors shadow-sm"
                      >
                        <Scale className="w-4 h-4" />
                        Adjudicate Pending Appeal
                      </button>
                    )}

                    {/* Any evaluator / candidate / entity can submit an appeal if not submitted or testing */}
                    {(!hasAppeal || entry.appeal.status === 'Appeal Rejected') && (
                      <button
                        type="button"
                        onClick={() => handleOpenAppealSubmit(entry)}
                        className="px-4 py-2 rounded-xl text-xs font-semibold text-purple-800 bg-purple-50 hover:bg-purple-100 border border-purple-200 flex items-center gap-1.5 transition-colors"
                      >
                        <PlusCircle className="w-4 h-4" />
                        Submit Formal Appeal
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Appeal Modal */}
      {selectedEntry && (
        <AppealModal
          isOpen={Boolean(selectedEntry)}
          onClose={() => setSelectedEntry(null)}
          blacklistEntry={selectedEntry}
          mode={modalMode}
        />
      )}
    </div>
  );
}
