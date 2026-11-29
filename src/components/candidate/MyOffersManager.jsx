/**
 * @file MyOffersManager.jsx
 * @description Manages candidate verified offers, interactive lifecycle transitions,
 * side-by-side comparison triggers, and privacy consent configuration.
 */

import React, { useState } from 'react';
import {
  FileText,
  ShieldCheck,
  Clock,
  AlertTriangle,
  GitCompare,
  Lock,
  ChevronRight,
  ExternalLink,
  Filter,
  CheckCircle2,
  XCircle,
  Building,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/useApp.js';
import { formatLPA, formatINR, formatDate, getStatusStyle, getLifecycleStyle, truncateHash } from '../../utils/formatters.js';

export function MyOffersManager({
  onOpenScanner,
  onOpenComparison,
  onOpenPrivacy,
  onSelectOffer,
}) {
  const { offers, updateOfferLifecycle, role } = useApp();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedOfferIds, setSelectedOfferIds] = useState([]);

  // Filter offers for the candidate
  const filteredOffers = offers.filter((o) => {
    if (statusFilter === 'ALL') return true;
    return o.verificationStatus === statusFilter;
  });

  const handleToggleSelect = (id) => {
    setSelectedOfferIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleLifecycleChange = (offerId, newStatus) => {
    updateOfferLifecycle(offerId, newStatus);
  };

  return (
    <div className="space-y-5">
      {/* Top Action Bar & Filter */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 md:p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-emerald-50 text-emerald-800 rounded-xl">
            <FileText className="w-5 h-5 text-emerald-700" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">My Verified Offers Repository</h2>
            <p className="text-xs text-slate-500">
              {offers.length} recorded offer(s) backed by SHA-256 cryptographic provenance
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <div className="flex items-center gap-1.5 bg-stone-100 p-1 rounded-xl text-xs">
            <button
              type="button"
              onClick={() => setStatusFilter('ALL')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                statusFilter === 'ALL'
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All ({offers.length})
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('Verified')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                statusFilter === 'Verified'
                  ? 'bg-emerald-600 text-white shadow-sm font-bold'
                  : 'text-emerald-700 hover:text-emerald-800'
              }`}
            >
              Verified
            </button>
            <button
              type="button"
              onClick={() => setStatusFilter('Pending Verification')}
              className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                statusFilter === 'Pending Verification'
                  ? 'bg-amber-600 text-white shadow-sm font-bold'
                  : 'text-amber-700 hover:text-amber-800'
              }`}
            >
              Pending
            </button>
          </div>

          {/* Compare Selected Offers Trigger */}
          <button
            type="button"
            onClick={() => onOpenComparison(selectedOfferIds)}
            disabled={selectedOfferIds.length < 2}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 border transition-all ${
              selectedOfferIds.length >= 2
                ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                : 'bg-slate-50 text-slate-400 border-slate-200 cursor-not-allowed'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" />
            Compare ({selectedOfferIds.length})
          </button>
        </div>
      </div>

      {/* Offers Cards List */}
      <div className="space-y-3.5">
        {filteredOffers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-3">
            <FileText className="w-10 h-10 text-slate-300 mx-auto" />
            <h3 className="text-sm font-bold text-slate-700">No Offers Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              No offers match the current filter. Use the AI Scanner to upload and verify a new offer letter.
            </p>
            <button
              type="button"
              onClick={onOpenScanner}
              className="mt-2 px-4 py-2 bg-emerald-700 text-white text-xs font-bold rounded-xl hover:bg-emerald-800 transition-colors"
            >
              Scan New Offer Letter
            </button>
          </div>
        ) : (
          filteredOffers.map((offer) => {
            const statusStyle = getStatusStyle(offer.verificationStatus);
            const isSelected = selectedOfferIds.includes(offer.offerId);

            return (
              <div
                key={offer.offerId}
                className={`bg-white rounded-2xl border transition-all hover:shadow-md p-4 sm:p-5 ${
                  isSelected ? 'border-emerald-400 ring-1 ring-emerald-400 bg-emerald-50/10' : 'border-slate-200/90'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  {/* Left: Checkbox + Title & Badges */}
                  <div className="flex items-start gap-3.5">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleSelect(offer.offerId)}
                      aria-label={`Select ${offer.company} offer for side-by-side comparison`}
                      className="mt-1 w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 cursor-pointer"
                    />

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-base text-slate-900">{offer.company}</span>
                        {offer.issuingOrgVerified && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                            <ShieldCheck className="w-3 h-3" /> Org Verified
                          </span>
                        )}
                        <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${statusStyle.badge}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${statusStyle.dot}`} />
                          {offer.verificationStatus}
                        </span>
                      </div>

                      <div className="text-xs text-slate-600 font-medium">
                        {offer.role}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 pt-0.5">
                        <span className="font-mono font-medium text-slate-700">ID: {offer.offerId}</span>
                        <span>•</span>
                        <span title={offer.sha256Hash} className="font-mono text-emerald-800">
                          Hash: {truncateHash(offer.sha256Hash, 6, 4)}
                        </span>
                        <span>•</span>
                        <span>Joined: {formatDate(offer.joiningDate)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Middle: Compensation Pills */}
                  <div className="flex flex-wrap items-center gap-3 py-2 lg:py-0 border-y lg:border-y-0 border-slate-100">
                    <div className="bg-emerald-50/70 border border-emerald-200/80 px-3.5 py-2 rounded-xl">
                      <div className="text-[10px] uppercase font-bold text-emerald-800">Total CTC</div>
                      <div className="text-sm font-extrabold text-emerald-950">{formatLPA(offer.totalCtc)}</div>
                    </div>

                    <div className="bg-stone-50 border border-stone-200 px-3 py-2 rounded-xl text-slate-700">
                      <div className="text-[10px] uppercase font-semibold text-slate-500">Fixed / Variable</div>
                      <div className="text-xs font-bold">
                        {formatLPA(offer.fixedPay)} / {formatLPA(offer.variablePay)}
                      </div>
                    </div>
                  </div>

                  {/* Right: Lifecycle Dropdown & Modals Trigger */}
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Lifecycle Selector */}
                    <div className="flex items-center gap-1.5 bg-stone-50 border border-stone-200 px-2 py-1.5 rounded-xl">
                      <span className="text-[10px] font-bold text-slate-500 uppercase">Stage:</span>
                      <select
                        value={offer.lifecycleStatus || 'Offered'}
                        onChange={(e) => handleLifecycleChange(offer.offerId, e.target.value)}
                        className="text-xs font-semibold bg-transparent border-none focus:outline-none cursor-pointer text-slate-800"
                        aria-label={`Update lifecycle stage for ${offer.company}`}
                      >
                        <option value="Offered">Offered</option>
                        <option value="Accepted">Accepted</option>
                        <option value="Declined">Declined</option>
                        <option value="Withdrawn">Withdrawn</option>
                        <option value="Joined">Joined</option>
                      </select>
                    </div>

                    {/* Privacy Button */}
                    <button
                      type="button"
                      onClick={() => onOpenPrivacy(offer)}
                      title="Configure HR consent and visibility"
                      className="p-2 rounded-xl text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 border border-slate-200 transition-colors"
                      aria-label={`Privacy controls for ${offer.company}`}
                    >
                      <Lock className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Fraud Warnings if any */}
                {offer.fraudScore > 20 && offer.fraudFlags?.length > 0 && (
                  <div className="mt-3 pt-3 border-t border-slate-100 flex items-start gap-2 text-xs text-rose-700 bg-rose-50/50 p-2.5 rounded-xl">
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
                    <div className="flex-1">
                      <span className="font-bold">Risk Assessment ({offer.fraudScore}%): </span>
                      <span>{offer.fraudFlags[0]?.message}</span>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
