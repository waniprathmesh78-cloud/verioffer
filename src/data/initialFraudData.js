/**
 * @file initialFraudData.js
 * @description Pre-seeded fraud investigation records, blacklist registry, and system notifications.
 */

export const INITIAL_FRAUD_REPORTS = [
  {
    id: 'FR-2026-001',
    targetType: 'HR / Recruiter',
    targetName: 'Fake Zepto Recruiter (Vikram Malhotra)',
    targetEmail: 'zepto.hr.campus@gmail.com',
    offerId: 'VO-2026-ZP00',
    fraudType: 'Spoofed Domain & Upfront Deposit Scam',
    reporterRole: 'Candidate',
    reporterName: 'Ananya Verma',
    reporterEmail: 'ananya.verma@iitb.ac.in',
    evidenceText: 'Received unsolicited appointment letter for SDE-2 demanding ₹25,000 security deposit for company hardware to a personal UPI handle. Claimed CTC of ₹75 LPA with arithmetic errors.',
    status: 'Under Investigation', // 'Under Investigation' | 'Confirmed Fraud' | 'Dismissed'
    createdAt: '2026-02-28T16:00:00.000Z',
    riskScore: 95,
    decisionReason: '',
    adjudicatedAt: null,
    adjudicatedBy: null,
  },
  {
    id: 'FR-2026-002',
    targetType: 'Candidate',
    targetName: 'Suspected Inflated Resume Profile',
    targetEmail: 'candidate-check@example.com',
    offerId: 'VO-2026-CR77',
    fraudType: 'Inflated CTC Claim',
    reporterRole: 'HR / Company',
    reporterName: 'Cred Talent Lead',
    reporterEmail: 'talent@cred.club',
    evidenceText: 'Candidate presented an unverified counter-offer claiming ₹55 LPA base compensation at a competing firm without authentic digital signature hash.',
    status: 'Dismissed',
    createdAt: '2026-01-12T14:30:00.000Z',
    riskScore: 30,
    decisionReason: 'Candidate clarified that they uploaded an unfinalized exploratory draft. No malicious forgery confirmed.',
    adjudicatedAt: '2026-01-14T11:00:00.000Z',
    adjudicatedBy: 'Placement Admin (admin@verioffer.edu)',
  },
];

export const INITIAL_BLACKLIST = [
  {
    id: 'BL-2025-014',
    entityType: 'Agency / Recruiter',
    entityName: 'Apex Talent Recruitment Solutions',
    entityDomain: 'apex-recruit.in',
    contactEmail: 'contact@apex-recruit.in',
    reason: 'Fabricated 14 counterfeit Flipkart campus appointment letters using forged digital logos and altered CTC schedules.',
    blacklistedAt: '2025-11-20T10:00:00.000Z',
    blacklistedBy: 'Placement Admin Council',
    status: 'Blacklisted - Appeal Pending', // 'Blacklisted' | 'Blacklisted - Appeal Pending' | 'Reinstated'
    appeal: {
      appealId: 'APP-2026-08',
      submittedAt: '2026-02-10T12:00:00.000Z',
      explanation: 'We have formally terminated Rogue Consultant Mr. Rajesh Kumar who acted without company authorization. We have registered formal Police FIR #402/2025 and enacted strict KYC verification for all recruiter credentials.',
      status: 'Under Appeal Review', // 'Under Appeal Review' | 'Appeal Approved' | 'Appeal Rejected'
      reviewedAt: null,
      adminComment: '',
    },
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    id: 'notif-1',
    title: 'Verification Request Queued',
    message: 'Your Flipkart offer (VO-2026-FK88) was submitted to university relations for cryptographic signing.',
    type: 'verification',
    timestamp: '2026-02-20T11:00:00.000Z',
    read: false,
    offerId: 'VO-2026-FK88',
  },
  {
    id: 'notif-2',
    title: 'HR Consent Request',
    message: 'PhonePe Talent Acquisition requested permission to view verified competing offers.',
    type: 'consent',
    timestamp: '2026-02-22T09:30:00.000Z',
    read: false,
    offerId: 'VO-2026-PP42',
  },
  {
    id: 'notif-3',
    title: 'Security Alert: Fraud Flagged',
    message: 'Offer VO-2026-ZP00 was flagged with a 95% AI Fraud Risk Score and forwarded to Admin Investigation.',
    type: 'fraud',
    timestamp: '2026-02-28T16:05:00.000Z',
    read: false,
    offerId: 'VO-2026-ZP00',
  },
  {
    id: 'notif-4',
    title: 'Offer Accepted Successfully',
    message: 'You have accepted the offer from Atlassian (VO-2026-AT01). Block #5 appended to digital audit chain.',
    type: 'success',
    timestamp: '2026-03-01T09:15:00.000Z',
    read: true,
    offerId: 'VO-2026-AT01',
  },
];
