/**
 * @file AppContext.test.jsx
 * @description Integration tests for AppContext state transitions:
 * offer issuance, HR verification/rejection, candidate consent toggles,
 * fraud adjudication, blacklist appeal workflows, and audit trail chaining.
 */

import React from 'react';
import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { AppProvider } from '../context/AppContext.jsx';
import { useApp } from '../context/useApp.js';

const wrapper = ({ children }) => <AppProvider>{children}</AppProvider>;

describe('AppContext State & Workflow Transitions', () => {
  it('initializes with pre-seeded realistic offers, audit blocks, and blacklist data', () => {
    const { result } = renderHook(() => useApp(), { wrapper });

    expect(result.current.offers.length).toBeGreaterThanOrEqual(7);
    expect(result.current.auditTrail.length).toBeGreaterThanOrEqual(5);
    expect(result.current.fraudReports.length).toBeGreaterThanOrEqual(2);
    expect(result.current.blacklist.length).toBeGreaterThanOrEqual(1);
    expect(result.current.role).toBe('candidate');
  });

  it('allows HR to issue official verifiable offers with SHA-256 seal and audit block', async () => {
    const { result } = renderHook(() => useApp(), { wrapper });

    const initialOffersCount = result.current.offers.length;
    const initialAuditCount = result.current.auditTrail.length;

    await act(async () => {
      await result.current.issueOfficialOffer({
        company: 'PhonePe',
        role: 'Payments Platform Engineer',
        totalCtc: 3000000,
        fixedPay: 2400000,
        variablePay: 600000,
        candidateName: 'Rohan Kulkarni',
        candidateEmail: 'rohan.kulkarni@pilani.bits-pilani.ac.in',
      });
    });

    expect(result.current.offers.length).toBe(initialOffersCount + 1);
    const newestOffer = result.current.offers[0];
    expect(newestOffer.role).toBe('Payments Platform Engineer');
    expect(newestOffer.verificationStatus).toBe('Verified');
    expect(newestOffer.sha256Hash).toHaveLength(64);
    expect(result.current.auditTrail.length).toBeGreaterThan(initialAuditCount);
  });

  it('handles HR verification and rejection of candidate-submitted claims', async () => {
    const { result } = renderHook(() => useApp(), { wrapper });

    // Target the pending Flipkart offer VO-2026-FK88
    const targetId = 'VO-2026-FK88';

    await act(async () => {
      await result.current.verifyOfferByHR(targetId, 'verify', 'Verified by campus recruiter');
    });

    const verifiedOffer = result.current.offers.find((o) => o.offerId === targetId);
    expect(verifiedOffer.verificationStatus).toBe('Verified');
    expect(verifiedOffer.issuingOrgVerified).toBe(true);

    // Target Zepto pending offer VO-2026-ZP19 and reject it
    const rejectTargetId = 'VO-2026-ZP19';
    await act(async () => {
      await result.current.verifyOfferByHR(rejectTargetId, 'reject', 'Candidate failed qualification criteria');
    });

    const rejectedOffer = result.current.offers.find((o) => o.offerId === rejectTargetId);
    expect(rejectedOffer.verificationStatus).toBe('Rejected');
  });

  it('updates candidate granular privacy consent toggles', async () => {
    const { result } = renderHook(() => useApp(), { wrapper });

    const targetId = 'VO-2026-PP42';
    const initialOffer = result.current.offers.find((o) => o.offerId === targetId);
    const initialCompeting = initialOffer.consentShareCompeting;

    await act(async () => {
      await result.current.toggleCandidateConsent(targetId, 'competing');
    });

    const updatedOffer = result.current.offers.find((o) => o.offerId === targetId);
    expect(updatedOffer.consentShareCompeting).toBe(!initialCompeting);
  });

  it('runs complete fraud reporting -> investigation -> blacklist -> appeal workflow', async () => {
    const { result } = renderHook(() => useApp(), { wrapper });

    // 1. Report fraud
    let newReport = null;
    await act(async () => {
      newReport = await result.current.reportFraud({
        targetType: 'Company / Recruiter',
        targetName: 'Bogus Tech Staffing',
        targetEmail: 'recruitment@bogus-fake.com',
        offerId: 'VO-2026-TEST',
        fraudType: 'Spoofed Domain',
        evidenceText: 'Demanded ₹50,000 via UPI.',
      });
    });

    expect(newReport).toBeDefined();
    expect(newReport.status).toBe('Under Investigation');

    // 2. Admin adjudicates and confirms fraud -> adds to blacklist
    await act(async () => {
      await result.current.adjudicateFraudReport(
        newReport.id,
        'confirm',
        'Direct UPI extortion violation confirmed.'
      );
    });

    const updatedReport = result.current.fraudReports.find((r) => r.id === newReport.id);
    expect(updatedReport.status).toBe('Confirmed Fraud');

    const blacklistedItem = result.current.blacklist.find((b) => b.entityName === 'Bogus Tech Staffing');
    expect(blacklistedItem).toBeDefined();
    expect(blacklistedItem.status).toBe('Blacklisted');

    // 3. Entity submits formal appeal
    await act(async () => {
      await result.current.submitAppeal(
        blacklistedItem.id,
        'Rogue contractor dismissed and criminal charges filed.'
      );
    });

    const appealedItem = result.current.blacklist.find((b) => b.id === blacklistedItem.id);
    expect(appealedItem.status).toBe('Blacklisted - Appeal Pending');
    expect(appealedItem.appeal.status).toBe('Under Appeal Review');

    // 4. Admin Council adjudicates appeal -> approves and reinstates
    await act(async () => {
      await result.current.adjudicateAppeal(
        blacklistedItem.id,
        'approve',
        'Compliance documentation verified by university council.'
      );
    });

    const reinstatedItem = result.current.blacklist.find((b) => b.id === blacklistedItem.id);
    expect(reinstatedItem.status).toBe('Reinstated');
    expect(reinstatedItem.appeal.status).toBe('Appeal Approved');
  });

  it('resets demo data cleanly back to pristine defaults', () => {
    const { result } = renderHook(() => useApp(), { wrapper });

    act(() => {
      result.current.resetDemoData();
    });

    expect(result.current.role).toBe('candidate');
    expect(result.current.offers.length).toBeGreaterThanOrEqual(7);
  });
});
