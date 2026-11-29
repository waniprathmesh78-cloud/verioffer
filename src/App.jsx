/**
 * @file App.jsx
 * @description Master dashboard orchestrator connecting Candidate, HR, and Admin portals
 * with zero-crash defensive rendering and full keyboard / modal accessibility.
 */

import React, { useState, useEffect } from 'react';
import { useApp } from './context/useApp.js';
import { Header } from './components/common/Header.jsx';
import { Sidebar } from './components/common/Sidebar.jsx';
import { NotificationPopover } from './components/common/NotificationPopover.jsx';
import { AuthModal } from './components/common/AuthModal.jsx';
import { AISettingsModal } from './components/common/AISettingsModal.jsx';
import { ToastContainer } from './components/common/Toast.jsx';

// Candidate Portal Components
import { CandidateProfileHeader } from './components/candidate/CandidateProfileHeader.jsx';
import { OfferScanner } from './components/candidate/OfferScanner.jsx';
import { MyOffersManager } from './components/candidate/MyOffersManager.jsx';
import { OfferComparisonModal } from './components/candidate/OfferComparisonModal.jsx';
import { PrivacyControlsModal } from './components/candidate/PrivacyControlsModal.jsx';

// HR Portal Components
import { OrganizationBanner } from './components/hr/OrganizationBanner.jsx';
import { IssueOfferModal } from './components/hr/IssueOfferModal.jsx';
import { PendingVerificationQueue } from './components/hr/PendingVerificationQueue.jsx';
import { CompetingOfferChecker } from './components/hr/CompetingOfferChecker.jsx';

// Verification & Audit Trail Components
import { PublicVerifyLookup } from './components/verification/PublicVerifyLookup.jsx';
import { AuditTrailView } from './components/verification/AuditTrailView.jsx';

// Analytics Components
import { KPICards } from './components/analytics/KPICards.jsx';
import { CTCVsFixedChart } from './components/analytics/CTCVsFixedChart.jsx';
import { RoleSalaryRangesChart } from './components/analytics/RoleSalaryRangesChart.jsx';
import { TransparencyPrivacyNotice } from './components/analytics/TransparencyPrivacyNotice.jsx';

// Blacklist & Fraud Components
import { ReportFraudModal } from './components/blacklist/ReportFraudModal.jsx';
import { InvestigationQueue } from './components/blacklist/InvestigationQueue.jsx';
import { BlacklistTable } from './components/blacklist/BlacklistTable.jsx';

export default function App() {
  const { role, offers, notifications, toasts, removeToast } = useApp();

  // Navigation tab state based on active role
  const [activeTab, setActiveTab] = useState('my-offers');

  // Modals state
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [isAISettingsOpen, setIsAISettingsOpen] = useState(false);
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [isReportFraudModalOpen, setIsReportFraudModalOpen] = useState(false);
  const [reportOfferId, setReportOfferId] = useState('');

  // Comparison & Privacy modal payload
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [comparisonOfferIds, setComparisonOfferIds] = useState([]);

  const [isPrivacyModalOpen, setIsPrivacyModalOpen] = useState(false);
  const [privacyTargetOffer, setPrivacyTargetOffer] = useState(null);

  // Automatically adjust default active tab when role changes
  useEffect(() => {
    if (role === 'candidate') {
      setActiveTab('my-offers');
    } else if (role === 'hr') {
      setActiveTab('hr-dashboard');
    } else if (role === 'admin') {
      setActiveTab('admin-overview');
    }
  }, [role]);

  const unreadNotifsCount = notifications.filter((n) => !n.read).length;

  const handleOpenComparison = (selectedIds = []) => {
    if (selectedIds && selectedIds.length > 0) {
      setComparisonOfferIds(selectedIds);
    } else {
      // Default to first two verified offers
      const verified = offers.filter((o) => o.verificationStatus === 'Verified');
      setComparisonOfferIds(verified.slice(0, 2).map((o) => o.offerId));
    }
    setIsCompareModalOpen(true);
  };

  const handleOpenPrivacy = (offer) => {
    setPrivacyTargetOffer(offer);
    setIsPrivacyModalOpen(true);
  };

  const handleOpenReportFraud = (offerId = '') => {
    setReportOfferId(offerId);
    setIsReportFraudModalOpen(true);
  };

  const selectedOffersForComparison = offers.filter((o) =>
    comparisonOfferIds.includes(o.offerId)
  );

  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900 flex flex-col font-sans selection:bg-emerald-100 selection:text-emerald-900">
      {/* 1. Global Header */}
      <Header
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
        onOpenNotifications={() => setIsNotificationsOpen((prev) => !prev)}
        onOpenAISettings={() => setIsAISettingsOpen(true)}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
        unreadCount={unreadNotifsCount}
      />

      {/* 2. Main Workspace Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar */}
        <Sidebar
          activeTab={activeTab}
          onSelectTab={(tabId) => setActiveTab(tabId)}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        {/* Dynamic Main Stage */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {/* CANDIDATE PORTAL VIEWS */}
          {role === 'candidate' && (
            <>
              {activeTab === 'my-offers' && (
                <div className="space-y-6">
                  <CandidateProfileHeader />
                  <MyOffersManager
                    onOpenScanner={() => setActiveTab('scanner')}
                    onOpenComparison={handleOpenComparison}
                    onOpenPrivacy={handleOpenPrivacy}
                  />
                </div>
              )}

              {activeTab === 'scanner' && (
                <OfferScanner
                  onOfferAdded={() => {
                    setActiveTab('my-offers');
                  }}
                />
              )}

              {activeTab === 'compare' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-slate-900">Offer Comparison Hub</h2>
                      <p className="text-xs text-slate-500">
                        Evaluating verified offers side-by-side for net compensation and risk
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenComparison([])}
                      className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-sm transition-colors"
                    >
                      Open Full Comparison Grid
                    </button>
                  </div>
                  <MyOffersManager
                    onOpenScanner={() => setActiveTab('scanner')}
                    onOpenComparison={handleOpenComparison}
                    onOpenPrivacy={handleOpenPrivacy}
                  />
                </div>
              )}

              {activeTab === 'privacy' && (
                <div className="space-y-6">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                    <h2 className="text-base font-bold text-slate-900 mb-1">
                      Granular Privacy & Consent Controls
                    </h2>
                    <p className="text-xs text-slate-500">
                      Configure external recruiter visibility on an individual offer basis. Click the lock icon on any offer to edit permissions.
                    </p>
                  </div>
                  <MyOffersManager
                    onOpenScanner={() => setActiveTab('scanner')}
                    onOpenComparison={handleOpenComparison}
                    onOpenPrivacy={handleOpenPrivacy}
                  />
                </div>
              )}
            </>
          )}

          {/* HR PORTAL VIEWS */}
          {role === 'hr' && (
            <>
              {activeTab === 'hr-dashboard' && (
                <div className="space-y-6">
                  <OrganizationBanner onOpenIssueModal={() => setIsIssueModalOpen(true)} />
                  <PendingVerificationQueue />
                  <CompetingOfferChecker />
                </div>
              )}

              {activeTab === 'issue-offer' && (
                <div className="space-y-6">
                  <OrganizationBanner onOpenIssueModal={() => setIsIssueModalOpen(true)} />
                  <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
                    <h3 className="text-sm font-bold text-slate-900">Issue an Official Offer</h3>
                    <p className="text-xs text-slate-500 max-w-md mx-auto">
                      Click below to open the cryptographically signed offer issuance wizard with auto-generated SHA-256 seal.
                    </p>
                    <button
                      type="button"
                      onClick={() => setIsIssueModalOpen(true)}
                      className="px-5 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs rounded-xl shadow-sm transition-colors"
                    >
                      Open Issue Offer Wizard
                    </button>
                  </div>
                </div>
              )}

              {activeTab === 'verification-queue' && (
                <div className="space-y-6">
                  <OrganizationBanner onOpenIssueModal={() => setIsIssueModalOpen(true)} />
                  <PendingVerificationQueue />
                </div>
              )}

              {activeTab === 'competing-checker' && (
                <div className="space-y-6">
                  <OrganizationBanner onOpenIssueModal={() => setIsIssueModalOpen(true)} />
                  <CompetingOfferChecker />
                </div>
              )}
            </>
          )}

          {/* ADMIN PORTAL VIEWS */}
          {role === 'admin' && (
            <>
              {activeTab === 'admin-overview' && (
                <div className="space-y-6">
                  <KPICards />
                  <InvestigationQueue />
                  <BlacklistTable />
                </div>
              )}

              {activeTab === 'investigation-queue' && (
                <div className="space-y-6">
                  <InvestigationQueue />
                </div>
              )}

              {activeTab === 'blacklist-appeals' && (
                <div className="space-y-6">
                  <BlacklistTable />
                </div>
              )}
            </>
          )}

          {/* UNIVERSAL SHARED VIEWS (Available across all roles) */}
          {activeTab === 'public-verify' && <PublicVerifyLookup />}

          {activeTab === 'audit-trail' && <AuditTrailView />}

          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <KPICards />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <CTCVsFixedChart />
                <RoleSalaryRangesChart />
              </div>
              <TransparencyPrivacyNotice />
            </div>
          )}

          {activeTab === 'report-fraud' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-3">
                <h2 className="text-base font-bold text-slate-900">
                  Whistleblower Fraud Reporting
                </h2>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Report suspicious recruitment letters, spoofed domains, or upfront deposit scams for Admin due-process review.
                </p>
                <button
                  type="button"
                  onClick={() => setIsReportFraudModalOpen(true)}
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl shadow-sm transition-colors"
                >
                  Open Fraud Reporting Form
                </button>
              </div>
              <BlacklistTable />
            </div>
          )}
        </main>
      </div>

      {/* Global Modals & Drawers */}
      <NotificationPopover
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
      />

      <AISettingsModal
        isOpen={isAISettingsOpen}
        onClose={() => setIsAISettingsOpen(false)}
      />

      <IssueOfferModal
        isOpen={isIssueModalOpen}
        onClose={() => setIsIssueModalOpen(false)}
      />

      <ReportFraudModal
        isOpen={isReportFraudModalOpen}
        onClose={() => setIsReportFraudModalOpen(false)}
        defaultOfferId={reportOfferId}
      />

      <OfferComparisonModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        offers={selectedOffersForComparison.length > 0 ? selectedOffersForComparison : offers.slice(0, 2)}
      />

      <PrivacyControlsModal
        isOpen={isPrivacyModalOpen}
        onClose={() => setIsPrivacyModalOpen(false)}
        targetOffer={privacyTargetOffer}
      />

      {/* Accessible Toast System */}
      <ToastContainer toasts={toasts} onDismiss={removeToast} />
    </div>
  );
}
