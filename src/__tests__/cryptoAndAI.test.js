/**
 * @file cryptoAndAI.test.js
 * @description Unit tests for Web Crypto SHA-256 determinism, chained audit hashing,
 * deterministic OCR entity extraction, AI fraud risk heuristics, and input sanitization.
 */

import { describe, it, expect } from 'vitest';
import { sha256, computeBlockHash, verifyAuditChain, generateOfferId, generatePublicProof } from '../utils/crypto.js';
import { extractOfferDetails, analyzeFraudRisk, checkForDuplicates } from '../utils/ocrAndFraudEngine.js';
import { sanitizeInput, sanitizeObject } from '../utils/sanitize.js';
import { scanOfferWithAI } from '../utils/aiService.js';
import { SAMPLE_GENUINE_OFFER, SAMPLE_FAKE_OFFER, SAMPLE_DUPLICATE_OFFER } from '../data/sampleOfferTexts.js';

describe('Cryptographic Engine & Web Crypto SHA-256', () => {
  it('computes deterministic 64-character hex SHA-256 hashes', async () => {
    const text = 'VeriOffer recruitment offer verification payload';
    const hash1 = await sha256(text);
    const hash2 = await sha256(text);

    expect(hash1).toBeDefined();
    expect(hash1).toHaveLength(64);
    expect(hash1).toMatch(/^[a-f0-9]{64}$/);
    expect(hash1).toBe(hash2);
  });

  it('normalizes Windows CRLF and Unix LF to ensure deterministic cross-platform hashes', async () => {
    const textUnix = 'Line 1\nLine 2\nLine 3';
    const textWindows = 'Line 1\r\nLine 2\r\nLine 3';

    const hashUnix = await sha256(textUnix);
    const hashWindows = await sha256(textWindows);

    expect(hashUnix).toBe(hashWindows);
  });

  it('generates valid unique offer IDs matching format VO-2026-XXXX', () => {
    const id = generateOfferId();
    expect(id).toMatch(/^VO-2026-[A-Z0-9]{4}$/);
  });

  it('generates zero-PII public verification proofs without leaking candidate name or salary', () => {
    const confidentialOffer = {
      offerId: 'VO-2026-TEST',
      company: 'Atlassian',
      role: 'SDE-1',
      candidateName: 'Secret Candidate',
      candidateEmail: 'candidate@iitb.ac.in',
      candidateRollNo: '210050012',
      totalCtc: 3200000,
      fixedPay: 2400000,
      variablePay: 800000,
      issuanceDate: '2026-01-10',
      validUntil: '2026-08-31',
      verificationStatus: 'Verified',
      issuingOrgVerified: true,
      sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      officialDomain: 'atlassian.com',
    };

    const publicProof = generatePublicProof(confidentialOffer);

    // Assert public proofs include only verification metadata
    expect(publicProof.offerId).toBe('VO-2026-TEST');
    expect(publicProof.company).toBe('Atlassian');
    expect(publicProof.verificationStatus).toBe('Verified');
    expect(publicProof.issuingOrgVerified).toBe(true);

    // CRITICAL: Assert candidate personal details and compensation are NEVER present in public proof
    expect(publicProof.candidateName).toBeUndefined();
    expect(publicProof.candidateEmail).toBeUndefined();
    expect(publicProof.candidateRollNo).toBeUndefined();
    expect(publicProof.totalCtc).toBeUndefined();
    expect(publicProof.fixedPay).toBeUndefined();
    expect(publicProof.variablePay).toBeUndefined();
  });

  it('verifies chained audit trail and flags cryptographic tampering', async () => {
    const genesisHash = await computeBlockHash(0, '0'.repeat(64), '2026-01-01T00:00:00Z', 'System', 'GENESIS', 'Anchor');
    const block1Hash = await computeBlockHash(1, genesisHash, '2026-01-02T00:00:00Z', 'HR', 'ISSUE', 'Offer 1');

    const validChain = [
      { index: 0, previousHash: '0'.repeat(64), timestamp: '2026-01-01T00:00:00Z', actorRole: 'System', action: 'GENESIS', details: 'Anchor', currentHash: genesisHash },
      { index: 1, previousHash: genesisHash, timestamp: '2026-01-02T00:00:00Z', actorRole: 'HR', action: 'ISSUE', details: 'Offer 1', currentHash: block1Hash },
    ];

    const result = await verifyAuditChain(validChain);
    expect(result.isValid).toBe(true);
    expect(result.errorIndex).toBeNull();

    // Tamper with block 1 payload
    const tamperedChain = [
      validChain[0],
      { ...validChain[1], details: 'TAMPERED: Illegitimate salary change' },
    ];

    const tamperedResult = await verifyAuditChain(tamperedChain);
    expect(tamperedResult.isValid).toBe(false);
    expect(tamperedResult.errorIndex).toBe(1);
  });
});

describe('OCR Extraction & AI Fraud Risk Diagnostics', () => {
  it('correctly extracts details from Sample Genuine Offer', () => {
    const extracted = extractOfferDetails(SAMPLE_GENUINE_OFFER);

    expect(extracted.company).toMatch(/PhonePe/i);
    expect(extracted.role).toMatch(/Software Development Engineer/i);
    expect(extracted.totalCtc).toBe(2600000);
    expect(extracted.fixedPay).toBe(2000000);
    expect(extracted.variablePay).toBe(600000);
    expect(extracted.hrEmail).toBe('campus-hiring@phonepe.com');
  });

  it('scores genuine offer with 0% fraud risk and zero red flags', () => {
    const extracted = extractOfferDetails(SAMPLE_GENUINE_OFFER);
    const analysis = analyzeFraudRisk(extracted, SAMPLE_GENUINE_OFFER);

    expect(analysis.score).toBe(0);
    expect(analysis.level).toBe('LOW');
    expect(analysis.isSuspicious).toBe(false);
    expect(analysis.flags).toHaveLength(0);
  });

  it('detects spoofed HR domain, CTC math mismatch, and upfront fee demand on fake offer', () => {
    const extracted = extractOfferDetails(SAMPLE_FAKE_OFFER);
    const analysis = analyzeFraudRisk(extracted, SAMPLE_FAKE_OFFER);

    expect(analysis.score).toBeGreaterThanOrEqual(70);
    expect(analysis.level).toBe('HIGH');
    expect(analysis.isSuspicious).toBe(true);

    const flagTypes = analysis.flags.map((f) => f.type);
    expect(flagTypes).toContain('SPOOFED_OR_FREE_DOMAIN');
    expect(flagTypes).toContain('CTC_MATH_MISMATCH');
    expect(flagTypes).toContain('UPFRONT_FEE_DEMAND');
  });

  it('detects duplicate offers by matching Offer ID, Hash, or Candidate+Company+Role', () => {
    const existing = [
      {
        offerId: 'VO-2026-AT01',
        sha256Hash: 'hash-abc-123',
        company: 'Atlassian',
        role: 'SDE-1',
        candidateEmail: 'ananya.verma@iitb.ac.in',
      },
    ];

    // Check duplicate by Offer ID
    const dup1 = checkForDuplicates({ offerId: 'VO-2026-AT01' }, existing);
    expect(dup1.isDuplicate).toBe(true);

    // Check duplicate by Hash
    const dup2 = checkForDuplicates({ offerId: 'VO-2026-DIFF', sha256Hash: 'hash-abc-123' }, existing);
    expect(dup2.isDuplicate).toBe(true);

    // Check distinct offer is not flagged
    const dup3 = checkForDuplicates(
      {
        offerId: 'VO-2026-NEW',
        sha256Hash: 'hash-unique',
        company: 'Google',
        role: 'Software Engineer',
        candidateEmail: 'ananya.verma@iitb.ac.in',
      },
      existing
    );
    expect(dup3.isDuplicate).toBe(false);
  });
});

describe('Security & AI Fallback Reliability', () => {
  it('sanitizes malicious script and HTML tags from user inputs', () => {
    const malicious = '<script>alert("xss")</script>Senior Engineer <img src=x onerror=alert(1)>';
    const cleaned = sanitizeInput(malicious);

    expect(cleaned).not.toContain('<script>');
    expect(cleaned).not.toContain('alert');
    expect(cleaned).toBe('Senior Engineer');
  });

  it('sanitizes objects recursively', () => {
    const dirtyObj = {
      role: '<b>Backend Lead</b>',
      details: {
        note: '<script>hack()</script>Official clearance',
      },
    };

    const cleanObj = sanitizeObject(dirtyObj);
    expect(cleanObj.role).toBe('Backend Lead');
    expect(cleanObj.details.note).toBe('Official clearance');
  });

  it('automatically falls back to deterministic rule engine when AI key is missing or invalid', async () => {
    // Calling scanOfferWithAI with empty options
    const result = await scanOfferWithAI(SAMPLE_GENUINE_OFFER, { apiKey: '' });

    expect(result.source).toBe('deterministic');
    expect(result.extracted.company).toMatch(/PhonePe/i);
    expect(result.analysis.score).toBe(0);
  });
});
