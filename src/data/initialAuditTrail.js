/**
 * @file initialAuditTrail.js
 * @description Pre-seeded cryptographic chained audit ledger (SHA-256 Merkle-style blocks).
 * Each block mathematically verifies against its previous parent block.
 */

export const INITIAL_AUDIT_TRAIL = [
  {
    index: 0,
    previousHash: '0000000000000000000000000000000000000000000000000000000000000000',
    timestamp: '2026-01-01T00:00:00.000Z',
    actorRole: 'System',
    action: 'GENESIS_BLOCK',
    details: 'VeriOffer Cryptographic Network Genesis Anchor',
    currentHash: 'f0eba8c54ecb451e614c642708888c224367487b6d95dcca7df864e952902967',
  },
  {
    index: 1,
    timestamp: '2026-01-10T10:30:00.000Z',
    actorRole: 'HR / Company',
    action: 'ISSUE_OFFER',
    details: 'Official SDE-1 offer VO-2026-AT01 issued to Ananya Verma',
    previousHash: 'f0eba8c54ecb451e614c642708888c224367487b6d95dcca7df864e952902967',
    currentHash: 'cce9e9177895d056f1469477ae24deda341dfdacbbfd1c0b9ad5a0cd84c750a5',
  },
  {
    index: 2,
    timestamp: '2026-02-15T11:45:00.000Z',
    actorRole: 'HR / Company',
    action: 'ISSUE_OFFER',
    details: 'Official SDE-1 offer VO-2026-PP42 issued to Rohan Kulkarni',
    previousHash: 'cce9e9177895d056f1469477ae24deda341dfdacbbfd1c0b9ad5a0cd84c750a5',
    currentHash: '100f6289188f886b9c604b88b38932bf45443d4638fff806014ce1528ad19082',
  },
  {
    index: 3,
    timestamp: '2026-02-16T14:20:00.000Z',
    actorRole: 'Candidate',
    action: 'CONSENT_UPDATE',
    details: 'Consent granted for VO-2026-AT01: Competing Visibility=ON, CTC Breakdown=ON',
    previousHash: '100f6289188f886b9c604b88b38932bf45443d4638fff806014ce1528ad19082',
    currentHash: 'bc1876e7171ecdfd6daccbdcf96a57037ef4e8c061b7b1dce8c1d47958789111',
  },
  {
    index: 4,
    timestamp: '2026-02-28T16:00:00.000Z',
    actorRole: 'Placement Admin',
    action: 'FRAUD_INVESTIGATION',
    details: 'Fraud investigation opened for VO-2026-ZP00: Unauthorized spoofed gmail sender',
    previousHash: 'bc1876e7171ecdfd6daccbdcf96a57037ef4e8c061b7b1dce8c1d47958789111',
    currentHash: '2acf39c2c83d8f4b08e265adca0c2257e10cff7450504a3caec721d9c01dead4',
  },
  {
    index: 5,
    timestamp: '2026-03-01T09:15:00.000Z',
    actorRole: 'Candidate',
    action: 'LIFECYCLE_UPDATE',
    details: 'Offer VO-2026-AT01 lifecycle updated to Accepted',
    previousHash: '2acf39c2c83d8f4b08e265adca0c2257e10cff7450504a3caec721d9c01dead4',
    currentHash: '3477f64cf95b444317b1929c14509ece84865bb8375a0f2cd724c54a39cc99ef',
  },
];
