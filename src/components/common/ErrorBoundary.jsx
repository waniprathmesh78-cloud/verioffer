/**
 * @file ErrorBoundary.jsx
 * @description Crash-proof React Error Boundary to catch unexpected rendering exceptions,
 * providing one-click recovery and demo data reset to prevent black screens.
 */

import React, { Component } from 'react';
import { AlertTriangle, RefreshCw, RotateCcw } from 'lucide-react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Record error information defensively
    this.setState({ error, errorInfo });
  }

  handleReload = () => {
    window.location.reload();
  };

  handleResetData = () => {
    try {
      localStorage.clear();
      window.location.reload();
    } catch {
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-stone-50 flex items-center justify-center p-6 text-slate-900 font-sans">
          <div className="max-w-lg w-full bg-white rounded-2xl border border-rose-200 shadow-xl p-8 text-center space-y-6">
            <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-full flex items-center justify-center mx-auto border border-rose-100">
              <AlertTriangle className="w-8 h-8" aria-hidden="true" />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-bold text-slate-900">Application Error Caught</h1>
              <p className="text-sm text-slate-600">
                VeriOffer's safety boundary prevented a runtime crash. Your state and cryptographic audit logs are preserved.
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg text-left text-xs font-mono text-slate-700 overflow-x-auto max-h-36 border border-slate-200">
              {String(this.state.error?.message || 'Unknown runtime error')}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
              <button
                type="button"
                onClick={this.handleReload}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-medium text-sm transition-colors shadow-sm"
              >
                <RefreshCw className="w-4 h-4" />
                Reload Application
              </button>

              <button
                type="button"
                onClick={this.handleResetData}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-white hover:bg-rose-50 text-rose-700 border border-rose-300 font-medium text-sm transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                Reset Demo Data
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
