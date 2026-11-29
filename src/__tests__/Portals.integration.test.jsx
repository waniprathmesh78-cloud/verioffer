/**
 * @file Portals.integration.test.jsx
 * @description Integration tests for 1-Click Role Switcher, AI Scanner presets,
 * HR consent-gated checker, and Zero-PII Public Verify Lookup.
 */

import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import App from '../App.jsx';
import { AppProvider } from '../context/AppContext.jsx';

describe('Portal Navigation & Integration Tests', () => {
  it('renders application without crashing and allows 1-click role switching across all 3 portals', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    // Initial load: Candidate portal
    expect(screen.getAllByText(/VeriOffer/i).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Ananya Verma/i).length).toBeGreaterThan(0);
    expect(screen.getByText(/My Verified Offers Repository/i)).toBeInTheDocument();

    // 1-Click Switch to HR / Company Portal
    const hrBtn = screen.getByRole('button', { name: /HR \/ Company/i });
    fireEvent.click(hrBtn);

    await waitFor(() => {
      expect(screen.getByText(/Verified Corporate Anchor/i)).toBeInTheDocument();
      expect(screen.getByText(/Pending Candidate Verification Queue/i)).toBeInTheDocument();
    });

    // 1-Click Switch to Placement Admin Portal
    const adminBtn = screen.getByRole('button', { name: /Placement Admin/i });
    fireEvent.click(adminBtn);

    await waitFor(() => {
      expect(screen.getByText(/Admin Fraud Investigation & Review Queue/i)).toBeInTheDocument();
      expect(screen.getByText(/Placement Blacklist & Appeals Registry/i)).toBeInTheDocument();
    });

    // Switch back to Candidate Portal cleanly
    const candidateBtn = screen.getByRole('button', { name: /Candidate/i });
    fireEvent.click(candidateBtn);

    await waitFor(() => {
      expect(screen.getByText(/My Verified Offers Repository/i)).toBeInTheDocument();
    });
  });

  it('runs AI scanner demo presets and displays real-time forensic risk analysis', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    // Navigate to AI Scanner tab via sidebar
    const scannerTab = screen.getByRole('button', { name: /AI Offer Letter Scanner/i });
    fireEvent.click(scannerTab);

    expect(screen.getByText(/AI Offer Letter Scanner & Forensic OCR/i)).toBeInTheDocument();

    // Click "Sample Fake" preset
    const sampleFakeBtn = screen.getByRole('button', { name: /Sample Fake/i });
    fireEvent.click(sampleFakeBtn);

    // Wait for OCR extraction & fraud analysis to render
    await waitFor(
      () => {
        expect(screen.getByText(/HIGH RISK/i)).toBeInTheDocument();
        expect(screen.getAllByText(/AI Fraud Risk Score/i).length).toBeGreaterThan(0);
      },
      { timeout: 3000 }
    );

    // Click "Sample Genuine" preset
    const sampleGenuineBtn = screen.getByRole('button', { name: /Sample Genuine/i });
    fireEvent.click(sampleGenuineBtn);

    await waitFor(
      () => {
        expect(screen.getByText(/LOW RISK/i)).toBeInTheDocument();
        expect(screen.getAllByText(/PhonePe/i).length).toBeGreaterThan(0);
      },
      { timeout: 3000 }
    );
  });

  it('validates Public Verify Lookup and ensures zero candidate PII or salary leakage', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    // Navigate to Public Verify tab
    const publicVerifyTab = screen.getByRole('button', { name: /Public Verify Lookup/i });
    fireEvent.click(publicVerifyTab);

    expect(screen.getByText(/Public Cryptographic Offer Verification/i)).toBeInTheDocument();

    // Click quick test ID: VO-2026-AT01
    const testIdBtn = screen.getByRole('button', { name: /VO-2026-AT01/i });
    fireEvent.click(testIdBtn);

    // Verify authenticated result displays
    await waitFor(() => {
      expect(screen.getByText(/Cryptographically Authenticated Offer/i)).toBeInTheDocument();
      expect(screen.getAllByText(/Atlassian/i).length).toBeGreaterThan(0);
      expect(screen.getByText(/Zero Candidate PII & Salary Data Disclosure Guarantee/i)).toBeInTheDocument();
    });

    // Ensure candidate private email or roll number are NOT rendered in the public lookup view
    const mainSection = screen.getByRole('main');
    expect(mainSection).not.toHaveTextContent('ananya.verma@iitb.ac.in');
    expect(mainSection).not.toHaveTextContent('210050012');
  });

  it('allows HR to inspect competing offer consent states and request consent if locked', async () => {
    render(
      <AppProvider>
        <App />
      </AppProvider>
    );

    // Switch to HR role
    fireEvent.click(screen.getByRole('button', { name: /HR \/ Company/i }));

    // Navigate to Competing Offer Checker
    const competingTab = screen.getByRole('button', { name: /Competing Offer Checker/i });
    fireEvent.click(competingTab);

    expect(screen.getByText(/Consent-Gated Competing Offer Checker/i)).toBeInTheDocument();

    // Click test candidate with Consent OFF (Rohan Kulkarni)
    const rohanBtn = screen.getByRole('button', { name: /rohan.kulkarni@... \(Consent OFF\)/i });
    fireEvent.click(rohanBtn);

    await waitFor(() => {
      expect(screen.getByText(/Restricted by Candidate Privacy Settings/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Request Candidate Consent/i })).toBeInTheDocument();
    });

    // Click test candidate with Consent ON (Ananya Verma)
    const ananyaBtn = screen.getByRole('button', { name: /ananya.verma@iitb.ac.in \(Consent ON\)/i });
    fireEvent.click(ananyaBtn);

    await waitFor(() => {
      expect(screen.getAllByText(/Cryptographically Verified Competing Offer Exists/i).length).toBeGreaterThan(0);
      expect(screen.getAllByText(/Consent Granted by Candidate/i).length).toBeGreaterThan(0);
    });
  });
});
