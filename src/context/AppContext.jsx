/**
 * @file AppContext.jsx
 * @description Central application context managing state for Candidate, HR, and Admin portals,
 * cryptographic chained audit logging, localStorage persistence, and real-time notifications.
 */

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { INITIAL_OFFERS } from '../data/initialOffers.js';
import { INITIAL_COMPANIES } from '../data/initialCompanies.js';
import { INITIAL_AUDIT_TRAIL } from '../data/initialAuditTrail.js';
import { INITIAL_FRAUD_REPORTS, INITIAL_BLACKLIST, INITIAL_NOTIFICATIONS } from '../data/initialFraudData.js';
import { sha256, computeBlockHash, generateOfferId } from '../utils/crypto.js';
import { sanitizeObject } from '../utils/sanitize.js';

const AppContext = createContext(null);

const STORAGE_KEYS = {
  ROLE: 'verioffer_role_v1',
  OFFERS: 'verioffer_offers_v1',
  AUDIT: 'verioffer_audit_v1',
  FRAUD: 'verioffer_fraud_v1',
  BLACKLIST: 'verioffer_blacklist_v1',
  NOTIFICATIONS: 'verioffer_notifs_v1',
  COMPANIES: 'verioffer_companies_v1',
};

// Default persona accounts corresponding to roles
export const USER_PERSONAS = {
  candidate: {
    role: 'candidate',
    name: 'Ananya Verma',
    email: 'ananya.verma@iitb.ac.in',
    rollNo: '210050012',
    university: 'IIT Bombay',
    trustScore: 98,
  },
  hr: {
    role: 'hr',
    name: 'Priya Sundaram',
    email: 'campus-hiring@phonepe.com',
    company: 'PhonePe',
    companyId: 'phonepe',
    officialDomain: 'phonepe.com',
  },
  admin: {
    role: 'admin',
    name: 'Prof. R. K. Saxena',
    email: 'admin@verioffer.edu',
    title: 'Chief Placement Admin & Verification Officer',
    institution: 'Central Inter-University Placement Consortium',
  },
};

export function AppProvider({ children }) {
  // 1. Role State
  const [role, setRoleState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ROLE);
      return saved && ['candidate', 'hr', 'admin'].includes(saved) ? saved : 'candidate';
    } catch {
      return 'candidate';
    }
  });

  // Active user profile based on role
  const currentUser = useMemo(() => USER_PERSONAS[role] || USER_PERSONAS.candidate, [role]);

  // 2. Offers State
  const [offers, setOffers] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.OFFERS);
      return saved ? JSON.parse(saved) : INITIAL_OFFERS;
    } catch {
      return INITIAL_OFFERS;
    }
  });

  // 3. Audit Trail State
  const [auditTrail, setAuditTrail] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AUDIT);
      return saved ? JSON.parse(saved) : INITIAL_AUDIT_TRAIL;
    } catch {
      return INITIAL_AUDIT_TRAIL;
    }
  });

  // 4. Companies State
  const [companies] = useState(INITIAL_COMPANIES);

  // 5. Fraud Reports State
  const [fraudReports, setFraudReports] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FRAUD);
      return saved ? JSON.parse(saved) : INITIAL_FRAUD_REPORTS;
    } catch {
      return INITIAL_FRAUD_REPORTS;
    }
  });

  // 6. Blacklist State
  const [blacklist, setBlacklist] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.BLACKLIST);
      return saved ? JSON.parse(saved) : INITIAL_BLACKLIST;
    } catch {
      return INITIAL_BLACKLIST;
    }
  });

  // 7. Notifications State
  const [notifications, setNotifications] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS);
      return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
    } catch {
      return INITIAL_NOTIFICATIONS;
    }
  });

  // 8. Session-only AI Settings (Never stored in permanent storage or committed)
  const [aiSettings, setAiSettings] = useState({
    apiKey: '',
    provider: 'gemini',
    isEnabled: false,
  });

  // 9. Toast alerts system
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random().toString(36).substring(2, 6);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Save to localStorage whenever state updates
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ROLE, role);
      localStorage.setItem(STORAGE_KEYS.OFFERS, JSON.stringify(offers));
      localStorage.setItem(STORAGE_KEYS.AUDIT, JSON.stringify(auditTrail));
      localStorage.setItem(STORAGE_KEYS.FRAUD, JSON.stringify(fraudReports));
      localStorage.setItem(STORAGE_KEYS.BLACKLIST, JSON.stringify(blacklist));
      localStorage.setItem(STORAGE_KEYS.NOTIFICATIONS, JSON.stringify(notifications));
    } catch {
      // ignore storage quota errors defensively
    }
  }, [role, offers, auditTrail, fraudReports, blacklist, notifications]);

  // Helper to append a new cryptographically chained block to the audit trail
  const appendAuditBlock = useCallback(
    async (actorRole, action, details) => {
      setAuditTrail((prevChain) => {
        const index = prevChain.length;
        const lastBlock = prevChain[prevChain.length - 1];
        const previousHash = lastBlock ? lastBlock.currentHash : '0'.repeat(64);
        const timestamp = new Date().toISOString();

        // compute new block synchronously placeholder, then calculate sha256
        const newBlock = {
          index,
          previousHash,
          timestamp,
          actorRole,
          action,
          details: typeof details === 'string' ? details : JSON.stringify(details),
          currentHash: 'pending...',
        };

        // Asynchronously update hash
        computeBlockHash(index, previousHash, timestamp, actorRole, action, details).then((hash) => {
          setAuditTrail((current) =>
            current.map((b) => (b.index === index ? { ...b, currentHash: hash } : b))
          );
        });

        return [...prevChain, newBlock];
      });
    },
    []
  );

  // Helper to switch active role
  const setRole = useCallback(
    (newRole) => {
      if (['candidate', 'hr', 'admin'].includes(newRole)) {
        setRoleState(newRole);
        addToast(`Switched active view to ${newRole.toUpperCase()} Portal`, 'info');
      }
    },
    [addToast]
  );

  // Reset demo state back to pristine pre-seeded defaults
  const resetDemoData = useCallback(() => {
    try {
      localStorage.clear();
      setRoleState('candidate');
      setOffers(INITIAL_OFFERS);
      setAuditTrail(INITIAL_AUDIT_TRAIL);
      setFraudReports(INITIAL_FRAUD_REPORTS);
      setBlacklist(INITIAL_BLACKLIST);
      setNotifications(INITIAL_NOTIFICATIONS);
      addToast('Demo data successfully reset to pristine pre-seeded state.', 'success');
    } catch {
      setOffers(INITIAL_OFFERS);
      setAuditTrail(INITIAL_AUDIT_TRAIL);
    }
  }, [addToast]);

  // 1. Issue Official Offer (HR Action)
  const issueOfficialOffer = useCallback(
    async (offerData) => {
      const sanitized = sanitizeObject(offerData);
      const offerId = sanitized.offerId || generateOfferId();
      const rawTextToHash = `${offerId}|${sanitized.company}|${sanitized.role}|${sanitized.totalCtc}|${sanitized.fixedPay}|${sanitized.candidateEmail}|${new Date().toISOString()}`;
      const sha256Hash = await sha256(rawTextToHash);

      const newOffer = {
        offerId,
        company: sanitized.company || 'PhonePe',
        role: sanitized.role || 'Software Development Engineer - 1',
        totalCtc: Number(sanitized.totalCtc) || 2400000,
        fixedPay: Number(sanitized.fixedPay) || 2000000,
        variablePay: Number(sanitized.variablePay) || 400000,
        joiningDate: sanitized.joiningDate || '2026-08-01',
        candidateName: sanitized.candidateName || 'Ananya Verma',
        candidateEmail: sanitized.candidateEmail || 'ananya.verma@iitb.ac.in',
        candidateRollNo: sanitized.candidateRollNo || '210050012',
        candidateUniversity: sanitized.candidateUniversity || 'IIT Bombay',
        verificationStatus: 'Verified',
        lifecycleStatus: 'Offered',
        issuanceDate: new Date().toISOString().split('T')[0],
        validUntil: sanitized.validUntil || '2026-06-30',
        hrEmail: currentUser.email || 'campus-hiring@phonepe.com',
        officialDomain: currentUser.officialDomain || 'phonepe.com',
        issuingOrgVerified: true,
        sha256Hash,
        consentShareCompeting: false,
        consentShareCtc: false,
        fraudScore: 0,
        fraudFlags: [],
        benefits: sanitized.benefits || ['Comprehensive Health Cover', 'Relocation Allowance'],
        notes: `Officially issued and counter-signed by ${currentUser.name} (${currentUser.company || 'HR'}).`,
      };

      setOffers((prev) => [newOffer, ...prev]);

      // Add to notifications
      const newNotif = {
        id: `notif-${Date.now()}`,
        title: 'New Official Offer Issued',
        message: `${newOffer.company} issued an official verified offer (${newOffer.offerId}) for ${newOffer.role}.`,
        type: 'verification',
        timestamp: new Date().toISOString(),
        read: false,
        offerId: newOffer.offerId,
      };
      setNotifications((prev) => [newNotif, ...prev]);

      // Append to audit trail
      await appendAuditBlock(
        'HR / Company',
        'ISSUE_OFFER',
        `Official offer ${offerId} issued by ${newOffer.company} to ${newOffer.candidateEmail}`
      );

      addToast(`Offer ${offerId} successfully issued and cryptographically recorded.`, 'success');
      return newOffer;
    },
    [appendAuditBlock, currentUser, addToast]
  );

  // 2. Add / Scan candidate-submitted offer
  const addCandidateOffer = useCallback(
    async (scannedOffer) => {
      const sanitized = sanitizeObject(scannedOffer);
      const offerId = sanitized.offerId || generateOfferId();
      const rawText = `${offerId}|${sanitized.company}|${sanitized.role}|${sanitized.totalCtc}|${sanitized.candidateEmail || currentUser.email}`;
      const sha256Hash = sanitized.sha256Hash || (await sha256(rawText));

      const newOffer = {
        offerId,
        company: sanitized.company || 'Unknown Employer',
        role: sanitized.role || 'Software Engineer',
        totalCtc: Number(sanitized.totalCtc) || 0,
        fixedPay: Number(sanitized.fixedPay) || 0,
        variablePay: Number(sanitized.variablePay) || 0,
        joiningDate: sanitized.joiningDate || '2026-07-01',
        candidateName: currentUser.name || 'Ananya Verma',
        candidateEmail: currentUser.email || 'ananya.verma@iitb.ac.in',
        candidateRollNo: currentUser.rollNo || '210050012',
        candidateUniversity: currentUser.university || 'IIT Bombay',
        verificationStatus: sanitized.fraudScore >= 60 ? 'Rejected' : 'Pending Verification',
        lifecycleStatus: 'Offered',
        issuanceDate: new Date().toISOString().split('T')[0],
        validUntil: '2026-06-30',
        hrEmail: sanitized.hrEmail || '',
        officialDomain: (sanitized.hrEmail || '').split('@')[1] || '',
        issuingOrgVerified: false,
        sha256Hash,
        consentShareCompeting: true,
        consentShareCtc: false,
        fraudScore: sanitized.fraudScore || 0,
        fraudFlags: sanitized.fraudFlags || [],
        benefits: ['Standard corporate coverage'],
        notes: sanitized.notes || 'Candidate-submitted document uploaded via AI Scanner.',
      };

      setOffers((prev) => [newOffer, ...prev]);

      await appendAuditBlock(
        'Candidate',
        'SUBMIT_OFFER_SCAN',
        `Candidate submitted offer ${offerId} (${newOffer.company}) for cryptographic verification.`
      );

      addToast(`Offer ${offerId} added to your portal. Verification status: ${newOffer.verificationStatus}`, 'info');
      return newOffer;
    },
    [appendAuditBlock, currentUser, addToast]
  );

  // 3. HR Verification / Rejection of Candidate Claims
  const verifyOfferByHR = useCallback(
    async (offerId, decision, reason = '') => {
      const isApproved = decision === 'verify';
      const cleanReason = sanitizeObject({ reason }).reason;

      setOffers((prev) =>
        prev.map((off) => {
          if (off.offerId === offerId) {
            return {
              ...off,
              verificationStatus: isApproved ? 'Verified' : 'Rejected',
              issuingOrgVerified: isApproved,
              notes: isApproved
                ? `Cryptographically verified by ${currentUser.name} (${currentUser.company || 'Authorized HR'}).`
                : `Verification rejected: ${cleanReason}`,
            };
          }
          return off;
        })
      );

      // Audit entry
      await appendAuditBlock(
        'HR / Company',
        isApproved ? 'VERIFY_OFFER' : 'REJECT_OFFER',
        `HR ${currentUser.name} ${isApproved ? 'verified' : 'rejected'} offer ${offerId}. Reason: ${cleanReason || 'Formal corporate clearance.'}`
      );

      // Notification
      const newNotif = {
        id: `notif-${Date.now()}`,
        title: isApproved ? 'Offer Verified by HR' : 'Offer Verification Rejected',
        message: `Your offer (${offerId}) was ${isApproved ? 'cryptographically signed & verified' : `rejected (${cleanReason})`}.`,
        type: isApproved ? 'success' : 'fraud',
        timestamp: new Date().toISOString(),
        read: false,
        offerId,
      };
      setNotifications((prev) => [newNotif, ...prev]);

      addToast(`Offer ${offerId} has been ${isApproved ? 'verified' : 'rejected'}.`, isApproved ? 'success' : 'error');
    },
    [appendAuditBlock, currentUser, addToast]
  );

  // 4. Update Offer Lifecycle Status (Offered, Accepted, Declined, Withdrawn, Joined)
  const updateOfferLifecycle = useCallback(
    async (offerId, newLifecycleStatus) => {
      if (!['Offered', 'Accepted', 'Declined', 'Withdrawn', 'Joined'].includes(newLifecycleStatus)) {
        return;
      }

      setOffers((prev) =>
        prev.map((off) => {
          if (off.offerId === offerId) {
            return { ...off, lifecycleStatus: newLifecycleStatus };
          }
          return off;
        })
      );

      await appendAuditBlock(
        role === 'candidate' ? 'Candidate' : 'HR / Company',
        'LIFECYCLE_UPDATE',
        `Offer ${offerId} lifecycle transitioned to "${newLifecycleStatus}".`
      );

      addToast(`Offer ${offerId} status updated to ${newLifecycleStatus}.`, 'success');
    },
    [appendAuditBlock, role, addToast]
  );

  // 5. Granular Privacy & Consent Controls (Candidate)
  const toggleCandidateConsent = useCallback(
    async (offerId, consentType) => {
      let updatedVal = false;
      setOffers((prev) =>
        prev.map((off) => {
          if (off.offerId === offerId) {
            if (consentType === 'competing') {
              updatedVal = !off.consentShareCompeting;
              return { ...off, consentShareCompeting: updatedVal };
            }
            if (consentType === 'ctc') {
              updatedVal = !off.consentShareCtc;
              return { ...off, consentShareCtc: updatedVal };
            }
          }
          return off;
        })
      );

      await appendAuditBlock(
        'Candidate',
        'CONSENT_UPDATE',
        `Offer ${offerId} consent toggle: ${consentType.toUpperCase()} set to ${updatedVal ? 'ENABLED' : 'DISABLED'}.`
      );

      addToast(`Privacy consent preference updated for offer ${offerId}.`, 'info');
    },
    [appendAuditBlock, addToast]
  );

  // 6. Request Candidate Consent (HR Action)
  const requestCandidateConsent = useCallback(
    async (candidateEmail, requestingCompany = 'PhonePe') => {
      const newNotif = {
        id: `notif-${Date.now()}`,
        title: 'HR Consent Request',
        message: `${requestingCompany} Talent Acquisition requested your consent to verify competing offers for background evaluation.`,
        type: 'consent',
        timestamp: new Date().toISOString(),
        read: false,
      };
      setNotifications((prev) => [newNotif, ...prev]);

      await appendAuditBlock(
        'HR / Company',
        'CONSENT_REQUEST',
        `${requestingCompany} HR sent a consent verification request to candidate ${candidateEmail}.`
      );

      addToast(`Consent request dispatched to candidate ${candidateEmail}.`, 'success');
    },
    [appendAuditBlock, addToast]
  );

  // 7. Submit Fraud Report (Candidate or HR)
  const reportFraud = useCallback(
    async (reportData) => {
      const sanitized = sanitizeObject(reportData);
      const reportId = `FR-2026-${String(fraudReports.length + 1).padStart(3, '0')}`;

      const newReport = {
        id: reportId,
        targetType: sanitized.targetType || 'Recruiter',
        targetName: sanitized.targetName || 'Suspicious Entity',
        targetEmail: sanitized.targetEmail || '',
        offerId: sanitized.offerId || 'N/A',
        fraudType: sanitized.fraudType || 'Fake Letter / Spoofed Domain',
        reporterRole: role === 'candidate' ? 'Candidate' : 'HR / Company',
        reporterName: currentUser.name,
        reporterEmail: currentUser.email,
        evidenceText: sanitized.evidenceText || '',
        status: 'Under Investigation',
        createdAt: new Date().toISOString(),
        riskScore: sanitized.riskScore || 85,
        decisionReason: '',
        adjudicatedAt: null,
        adjudicatedBy: null,
      };

      setFraudReports((prev) => [newReport, ...prev]);

      await appendAuditBlock(
        role === 'candidate' ? 'Candidate' : 'HR / Company',
        'FRAUD_REPORTED',
        `Fraud report ${reportId} logged against ${newReport.targetName} for ${newReport.fraudType}.`
      );

      // System notification for admin
      const adminNotif = {
        id: `notif-${Date.now()}`,
        title: 'New Fraud Investigation Queued',
        message: `Report ${reportId} filed against ${newReport.targetName}. Ready for Admin review.`,
        type: 'fraud',
        timestamp: new Date().toISOString(),
        read: false,
      };
      setNotifications((prev) => [adminNotif, ...prev]);

      addToast(`Fraud report ${reportId} submitted. It is now Under Investigation.`, 'warning');
      return newReport;
    },
    [appendAuditBlock, currentUser, fraudReports.length, role, addToast]
  );

  // 8. Admin Adjudicate Fraud Report
  const adjudicateFraudReport = useCallback(
    async (reportId, decision, reason) => {
      if (!reason || reason.trim().length === 0) {
        addToast('A mandatory decision rationale must be entered before adjudicating.', 'error');
        return false;
      }

      const cleanReason = sanitizeObject({ reason }).reason;
      const target = fraudReports.find((r) => r.id === reportId);

      setFraudReports((prev) =>
        prev.map((rep) =>
          rep.id === reportId
            ? {
                ...rep,
                status: decision === 'confirm' ? 'Confirmed Fraud' : 'Dismissed',
                decisionReason: cleanReason,
                adjudicatedAt: new Date().toISOString(),
                adjudicatedBy: currentUser.name,
              }
            : rep
        )
      );

      if (decision === 'confirm' && target) {
        setBlacklist((prevBlacklist) => [
          {
            id: `BL-2026-${String(prevBlacklist.length + 1).padStart(3, '0')}`,
            entityType: target.targetType,
            entityName: target.targetName,
            entityDomain: target.targetEmail?.split('@')[1] || 'unverified',
            contactEmail: target.targetEmail || 'N/A',
            reason: cleanReason,
            blacklistedAt: new Date().toISOString(),
            blacklistedBy: currentUser.name,
            status: 'Blacklisted',
            appeal: null,
          },
          ...prevBlacklist,
        ]);
      }

      await appendAuditBlock(
        'Placement Admin',
        decision === 'confirm' ? 'FRAUD_CONFIRMED' : 'FRAUD_DISMISSED',
        `Admin ${currentUser.name} ${decision === 'confirm' ? 'confirmed fraud and blacklisted' : 'dismissed report'} ${reportId}. Reason: ${cleanReason}`
      );

      addToast(
        decision === 'confirm'
          ? `Report ${reportId} confirmed as fraud. Entity has been blacklisted.`
          : `Report ${reportId} dismissed.`,
        decision === 'confirm' ? 'error' : 'info'
      );
      return true;
    },
    [appendAuditBlock, currentUser.name, fraudReports, addToast]
  );

  // 9. Submit Formal Appeal (For blacklisted entities)
  const submitAppeal = useCallback(
    async (blacklistId, appealExplanation) => {
      if (!appealExplanation || appealExplanation.trim().length === 0) {
        addToast('Please provide a detailed justification for the appeal.', 'error');
        return false;
      }

      const cleanText = sanitizeObject({ appealExplanation }).appealExplanation;
      const appealId = `APP-2026-${Date.now().toString().slice(-4)}`;

      setBlacklist((prev) =>
        prev.map((entry) => {
          if (entry.id === blacklistId) {
            return {
              ...entry,
              status: 'Blacklisted - Appeal Pending',
              appeal: {
                appealId,
                submittedAt: new Date().toISOString(),
                explanation: cleanText,
                status: 'Under Appeal Review',
                reviewedAt: null,
                adminComment: '',
              },
            };
          }
          return entry;
        })
      );

      await appendAuditBlock(
        'System',
        'APPEAL_SUBMITTED',
        `Formal appeal ${appealId} registered for blacklist record ${blacklistId}.`
      );

      addToast(`Formal appeal ${appealId} submitted for Admin Council review.`, 'info');
      return true;
    },
    [appendAuditBlock, addToast]
  );

  // 10. Admin Adjudicate Appeal
  const adjudicateAppeal = useCallback(
    async (blacklistId, decision, adminComment) => {
      const cleanComment = sanitizeObject({ adminComment }).adminComment || 'Administrative ruling.';
      const isApproved = decision === 'approve';

      setBlacklist((prev) =>
        prev.map((entry) => {
          if (entry.id === blacklistId && entry.appeal) {
            return {
              ...entry,
              status: isApproved ? 'Reinstated' : 'Blacklisted',
              appeal: {
                ...entry.appeal,
                status: isApproved ? 'Appeal Approved' : 'Appeal Rejected',
                reviewedAt: new Date().toISOString(),
                adminComment: cleanComment,
              },
            };
          }
          return entry;
        })
      );

      await appendAuditBlock(
        'Placement Admin',
        isApproved ? 'APPEAL_APPROVED' : 'APPEAL_REJECTED',
        `Admin Council ${isApproved ? 'approved and reinstated' : 'rejected'} appeal for ${blacklistId}. Note: ${cleanComment}`
      );

      addToast(
        isApproved
          ? `Appeal approved. Entity reinstated to good standing.`
          : `Appeal rejected. Blacklist status upheld permanently.`,
        isApproved ? 'success' : 'error'
      );
      return true;
    },
    [appendAuditBlock, addToast]
  );

  // Notification actions
  const markNotificationAsRead = useCallback((id) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const clearAllNotifications = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const value = useMemo(
    () => ({
      role,
      setRole,
      currentUser,
      offers,
      auditTrail,
      companies,
      fraudReports,
      blacklist,
      notifications,
      aiSettings,
      setAiSettings,
      toasts,
      addToast,
      removeToast,
      resetDemoData,
      issueOfficialOffer,
      addCandidateOffer,
      verifyOfferByHR,
      updateOfferLifecycle,
      toggleCandidateConsent,
      requestCandidateConsent,
      reportFraud,
      adjudicateFraudReport,
      submitAppeal,
      adjudicateAppeal,
      markNotificationAsRead,
      clearAllNotifications,
      appendAuditBlock,
    }),
    [
      role,
      setRole,
      currentUser,
      offers,
      auditTrail,
      companies,
      fraudReports,
      blacklist,
      notifications,
      aiSettings,
      toasts,
      addToast,
      removeToast,
      resetDemoData,
      issueOfficialOffer,
      addCandidateOffer,
      verifyOfferByHR,
      updateOfferLifecycle,
      toggleCandidateConsent,
      requestCandidateConsent,
      reportFraud,
      adjudicateFraudReport,
      submitAppeal,
      adjudicateAppeal,
      markNotificationAsRead,
      clearAllNotifications,
      appendAuditBlock,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

/**
 * Custom hook to safely consume AppContext.
 */
export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

export { AppContext };
