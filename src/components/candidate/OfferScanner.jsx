/**
 * @file OfferScanner.jsx
 * @description AI Offer Letter Scanner & Forensic OCR Extractor with 1-click presets,
 * real-time SHA-256 calculation, duplicate detection, and red-flag risk diagnostics.
 */

import React, { useState, useEffect } from 'react';
import {
  ScanLine,
  Upload,
  FileText,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  ShieldAlert,
  Copy,
  Hash,
  Sparkles,
  ArrowRight,
  RefreshCw,
  PlusCircle,
  Clock,
  Layers,
  AlertCircle,
} from 'lucide-react';
import { useApp } from '../../context/useApp.js';
import {
  SAMPLE_GENUINE_OFFER,
  SAMPLE_FAKE_OFFER,
  SAMPLE_DUPLICATE_OFFER,
} from '../../data/sampleOfferTexts.js';
import { extractOfferDetails, analyzeFraudRisk, checkForDuplicates } from '../../utils/ocrAndFraudEngine.js';
import { sha256, generateOfferId } from '../../utils/crypto.js';
import { scanOfferWithAI } from '../../utils/aiService.js';
import { formatLPA, formatINR, truncateHash } from '../../utils/formatters.js';

export function OfferScanner({ onOfferAdded }) {
  const { offers, addCandidateOffer, aiSettings, addToast } = useApp();

  const [rawText, setRawText] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [extractedData, setExtractedData] = useState(null);
  const [fraudAnalysis, setFraudAnalysis] = useState(null);
  const [duplicateCheck, setDuplicateCheck] = useState(null);
  const [documentHash, setDocumentHash] = useState('');
  const [assignedOfferId, setAssignedOfferId] = useState('');

  // Run scanning and analysis on rawText change or on preset click
  const runAnalysis = async (textToScan) => {
    if (!textToScan || textToScan.trim().length === 0) {
      setExtractedData(null);
      setFraudAnalysis(null);
      setDuplicateCheck(null);
      setDocumentHash('');
      setAssignedOfferId('');
      return;
    }

    setIsScanning(true);

    try {
      // 1. Calculate Real Web Crypto API SHA-256 Hash of document
      const hash = await sha256(textToScan);
      setDocumentHash(hash);

      // 2. Perform OCR & Extraction (AI or Deterministic)
      const res = await scanOfferWithAI(textToScan, {
        apiKey: aiSettings.apiKey,
        provider: aiSettings.provider,
        existingOffers: offers,
      });

      const extracted = res.extracted;
      const analysis = res.analysis;

      // Assign or extract Offer ID
      const offerId = extracted.offerId || generateOfferId();
      setAssignedOfferId(offerId);

      // 3. Duplicate Detection against current offers
      const dup = checkForDuplicates(
        {
          offerId,
          sha256Hash: hash,
          company: extracted.company,
          role: extracted.role,
          candidateEmail: 'ananya.verma@iitb.ac.in',
        },
        offers
      );

      setExtractedData(extracted);
      setFraudAnalysis(analysis);
      setDuplicateCheck(dup);
    } catch (err) {
      addToast('Forensic analysis error: ' + err.message, 'error');
    } finally {
      setIsScanning(false);
    }
  };

  const handleLoadPreset = (presetText, label) => {
    setRawText(presetText);
    runAnalysis(presetText);
    addToast(`Loaded demo preset: ${label}`, 'info');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result;
      if (typeof text === 'string') {
        setRawText(text);
        runAnalysis(text);
        addToast(`Uploaded ${file.name}. Running forensic scanner...`, 'info');
      }
    };
    reader.readAsText(file);
  };

  const handleSaveToOffers = async () => {
    if (!extractedData) return;

    await addCandidateOffer({
      offerId: assignedOfferId,
      company: extractedData.company || 'Extracted Employer',
      role: extractedData.role || 'Software Engineer',
      totalCtc: extractedData.totalCtc,
      fixedPay: extractedData.fixedPay,
      variablePay: extractedData.variablePay,
      joiningDate: extractedData.joiningDate,
      hrEmail: extractedData.hrEmail,
      sha256Hash: documentHash,
      fraudScore: fraudAnalysis?.score || 0,
      fraudFlags: fraudAnalysis?.flags || [],
      notes: fraudAnalysis?.summary || 'Candidate uploaded document.',
    });

    if (onOfferAdded) {
      onOfferAdded();
    }
  };

  return (
    <div className="space-y-6">
      {/* Title & Presets Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 md:p-6 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-5">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-emerald-100 text-emerald-800 rounded-xl">
                <ScanLine className="w-5 h-5" />
              </div>
              <h2 className="text-lg font-bold text-slate-900">AI Offer Letter Scanner & Forensic OCR</h2>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Extract compensation parameters, evaluate domain authenticity, compute SHA-256 hashes, and detect fraud.
            </p>
          </div>

          {/* 3 Instant 1-Click Demo Presets for Evaluators */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1">
              Demo Presets:
            </span>

            <button
              type="button"
              onClick={() => handleLoadPreset(SAMPLE_GENUINE_OFFER, 'Sample Genuine Offer')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-800 hover:bg-emerald-100 border border-emerald-200 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              Sample Genuine
            </button>

            <button
              type="button"
              onClick={() => handleLoadPreset(SAMPLE_FAKE_OFFER, 'Sample Fake / Tampered Offer')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-rose-50 text-rose-800 hover:bg-rose-100 border border-rose-200 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
              Sample Fake
            </button>

            <button
              type="button"
              onClick={() => handleLoadPreset(SAMPLE_DUPLICATE_OFFER, 'Sample Duplicate Offer')}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 hover:bg-amber-100 border border-amber-200 transition-all flex items-center gap-1.5 shadow-sm"
            >
              <Layers className="w-3.5 h-3.5 text-amber-600" />
              Sample Duplicate
            </button>
          </div>
        </div>

        {/* Input Area */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Text Area & File Upload */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label htmlFor="offer-text-input" className="text-xs font-bold text-slate-700">
                Offer Letter Content
              </label>
              <label
                htmlFor="file-upload"
                className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 hover:text-emerald-800"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload File (.txt, .pdf)
                <input
                  id="file-upload"
                  type="file"
                  accept=".txt,.pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            <textarea
              id="offer-text-input"
              rows={11}
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                runAnalysis(e.target.value);
              }}
              placeholder="Paste recruitment offer letter text here, upload a document, or choose a preset above..."
              className="w-full p-3.5 text-xs font-mono bg-stone-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:bg-white resize-none text-slate-800 leading-relaxed"
            />

            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>{rawText.length} characters parsed</span>
              {isScanning && (
                <span className="flex items-center gap-1 text-emerald-700 font-semibold animate-pulse">
                  <RefreshCw className="w-3 h-3 animate-spin" />
                  Analyzing document...
                </span>
              )}
            </div>
          </div>

          {/* Real-time Forensic Extraction Card */}
          <div className="space-y-4">
            {!extractedData ? (
              <div className="h-full min-h-[260px] border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center p-6 text-center text-slate-400 bg-stone-50/50">
                <ScanLine className="w-10 h-10 text-slate-300 mb-2 stroke-[1.5]" />
                <p className="text-xs font-semibold text-slate-600">Awaiting Offer Document</p>
                <p className="text-[11px] text-slate-400 max-w-xs mt-1">
                  Select one of the 3 instant presets above or paste letter text to initiate AI extraction and cryptographic hashing.
                </p>
              </div>
            ) : (
              <div className="border border-slate-200 rounded-xl p-4 bg-white space-y-4 shadow-sm">
                {/* Header: Offer ID & Hash */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Target Offer ID
                    </span>
                    <span className="font-mono font-bold text-sm text-slate-900">
                      {assignedOfferId}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">
                      Web Crypto SHA-256
                    </span>
                    <span className="font-mono text-xs text-emerald-800 font-medium" title={documentHash}>
                      {truncateHash(documentHash, 8, 6)}
                    </span>
                  </div>
                </div>

                {/* Duplicate Detector Alert */}
                {duplicateCheck?.isDuplicate && (
                  <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2.5 animate-shake">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <div className="font-bold">Duplicate Offer Warning</div>
                      <p className="text-[11px] text-amber-800 mt-0.5">{duplicateCheck.duplicateReason}</p>
                    </div>
                  </div>
                )}

                {/* Extracted Compensation Grid */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-2.5 bg-stone-50 rounded-lg border border-stone-200/80">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">Company</span>
                    <span className="text-xs font-bold text-slate-900 truncate block">
                      {extractedData.company || 'Not detected'}
                    </span>
                  </div>

                  <div className="p-2.5 bg-stone-50 rounded-lg border border-stone-200/80">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">Role</span>
                    <span className="text-xs font-bold text-slate-900 truncate block">
                      {extractedData.role || 'Not detected'}
                    </span>
                  </div>

                  <div className="p-2.5 bg-emerald-50/70 rounded-lg border border-emerald-200/70">
                    <span className="text-[10px] text-emerald-700 uppercase font-semibold block">Total CTC</span>
                    <span className="text-sm font-bold text-emerald-950">
                      {formatLPA(extractedData.totalCtc)}
                    </span>
                  </div>

                  <div className="p-2.5 bg-stone-50 rounded-lg border border-stone-200/80">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">Fixed / Variable</span>
                    <span className="text-xs font-bold text-slate-800">
                      {formatLPA(extractedData.fixedPay)} / {formatLPA(extractedData.variablePay)}
                    </span>
                  </div>

                  <div className="p-2.5 bg-stone-50 rounded-lg border border-stone-200/80">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">HR Sender Contact</span>
                    <span className="text-xs font-mono text-slate-800 truncate block">
                      {extractedData.hrEmail || 'No email found'}
                    </span>
                  </div>

                  <div className="p-2.5 bg-stone-50 rounded-lg border border-stone-200/80">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block">Joining Date</span>
                    <span className="text-xs font-bold text-slate-800">
                      {extractedData.joiningDate || 'Immediate / TBD'}
                    </span>
                  </div>
                </div>

                {/* AI Fraud Risk Score Gauge */}
                {fraudAnalysis && (
                  <div
                    className={`p-3.5 rounded-xl border ${
                      fraudAnalysis.level === 'HIGH'
                        ? 'bg-rose-50 border-rose-200 text-rose-950'
                        : fraudAnalysis.level === 'MEDIUM'
                        ? 'bg-amber-50 border-amber-200 text-amber-950'
                        : 'bg-emerald-50 border-emerald-200 text-emerald-950'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-1.5 font-bold text-xs">
                        {fraudAnalysis.level === 'HIGH' ? (
                          <ShieldAlert className="w-4 h-4 text-rose-600" />
                        ) : fraudAnalysis.level === 'MEDIUM' ? (
                          <AlertTriangle className="w-4 h-4 text-amber-600" />
                        ) : (
                          <ShieldCheck className="w-4 h-4 text-emerald-600" />
                        )}
                        <span>AI Fraud Risk Score: {fraudAnalysis.score}%</span>
                      </div>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider ${
                          fraudAnalysis.level === 'HIGH'
                            ? 'bg-rose-200 text-rose-900'
                            : fraudAnalysis.level === 'MEDIUM'
                            ? 'bg-amber-200 text-amber-900'
                            : 'bg-emerald-200 text-emerald-900'
                        }`}
                      >
                        {fraudAnalysis.level} RISK
                      </span>
                    </div>

                    <p className="text-[11px] leading-relaxed mb-2 font-medium">
                      {fraudAnalysis.summary}
                    </p>

                    {/* Flags List */}
                    {fraudAnalysis.flags.length > 0 && (
                      <div className="space-y-1.5 pt-1 border-t border-black/5">
                        {fraudAnalysis.flags.map((flag, idx) => (
                          <div key={idx} className="flex items-start gap-1.5 text-[11px] leading-snug">
                            <span className="font-bold shrink-0">•</span>
                            <span>{flag.message}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Action: Add to My Offers */}
                <button
                  type="button"
                  onClick={handleSaveToOffers}
                  className="w-full py-2.5 px-4 rounded-xl font-bold text-xs bg-emerald-700 hover:bg-emerald-800 text-white flex items-center justify-center gap-2 transition-all shadow-sm"
                >
                  <PlusCircle className="w-4 h-4" />
                  Save to My Verified Offers & Queue Verification
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
