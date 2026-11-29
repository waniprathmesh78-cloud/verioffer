/**
 * @file AISettingsModal.jsx
 * @description Modal for configuring optional session-only AI keys with automatic deterministic fallback.
 */

import React, { useState, useEffect } from 'react';
import { X, Sparkles, CheckCircle, ShieldAlert, Cpu, Key } from 'lucide-react';
import { useApp } from '../../context/useApp.js';

export function AISettingsModal({ isOpen, onClose }) {
  const { aiSettings, setAiSettings, addToast } = useApp();
  const [apiKey, setApiKey] = useState(aiSettings.apiKey || '');
  const [provider, setProvider] = useState(aiSettings.provider || 'gemini');

  useEffect(() => {
    setApiKey(aiSettings.apiKey || '');
    setProvider(aiSettings.provider || 'gemini');
  }, [aiSettings]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    setAiSettings({
      apiKey: apiKey.trim(),
      provider,
      isEnabled: Boolean(apiKey.trim()),
    });
    addToast(
      apiKey.trim()
        ? `Live ${provider.toUpperCase()} AI key configured for this session.`
        : 'Session key cleared. Running in 100% Deterministic Fallback mode.',
      'info'
    );
    onClose();
  };

  const handleClear = () => {
    setApiKey('');
    setAiSettings({
      apiKey: '',
      provider: 'gemini',
      isEnabled: false,
    });
    addToast('API key removed. Deterministic rule engine active.', 'info');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-fade-in">
      <div
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden"
        role="dialog"
        aria-modal="true"
        aria-label="AI Forensics Engine Settings"
      >
        {/* Header */}
        <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-stone-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-emerald-200" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">AI Forensics Engine Settings</h2>
              <p className="text-xs text-slate-500">Optional Live AI + Deterministic Fallback</p>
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
        <form onSubmit={handleSave} className="p-6 space-y-4">
          {/* Architecture Guarantee Banner */}
          <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-emerald-900">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              <span>Zero-Dependency Deterministic Guarantee</span>
            </div>
            <p className="text-[11px] leading-relaxed text-emerald-800">
              VeriOffer works <strong>100% client-side out of the box</strong> using its deterministic OCR, domain authenticity heuristics, and CTC math validators. An API key is completely optional!
            </p>
          </div>

          {/* Provider Select */}
          <div className="space-y-1.5">
            <label htmlFor="ai-provider" className="block text-xs font-bold text-slate-700">
              AI Provider
            </label>
            <select
              id="ai-provider"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full px-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 bg-white"
            >
              <option value="gemini">Google Gemini (gemini-1.5-flash)</option>
              <option value="openai">OpenAI (gpt-4o-mini)</option>
            </select>
          </div>

          {/* Session Key Input */}
          <div className="space-y-1.5">
            <label htmlFor="session-api-key" className="block text-xs font-bold text-slate-700">
              Session API Key (Optional)
            </label>
            <div className="relative">
              <input
                id="session-api-key"
                type="password"
                placeholder="Enter API key for live LLM extraction..."
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-emerald-600 font-mono"
              />
              <Key className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            </div>
            <p className="text-[10px] text-slate-500">
              Stored only in volatile memory for your active browser session. Never saved to localStorage, source code, or git.
            </p>
          </div>

          {/* Fallback status */}
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
            <span className="text-slate-600">Active Engine Mode:</span>
            <span className="font-semibold text-emerald-800 flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-emerald-600" />
              {apiKey ? 'Live LLM + Rules Fallback' : 'Pure Deterministic Forensics'}
            </span>
          </div>

          {/* Actions */}
          <div className="pt-2 flex items-center justify-between gap-3">
            {apiKey && (
              <button
                type="button"
                onClick={handleClear}
                className="px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 rounded-lg transition-colors border border-rose-200"
              >
                Clear Key
              </button>
            )}
            <div className="flex gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-emerald-700 hover:bg-emerald-800 rounded-lg transition-colors shadow-sm"
              >
                Save Settings
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
