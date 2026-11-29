/**
 * @file crypto.js
 * @description Cryptographic utilities using the Web Crypto API for SHA-256 document hashing,
 * blockchain-inspired chained audit logs, and privacy-preserving verification.
 */

/**
 * Computes a deterministic SHA-256 hash of a string using Web Crypto API.
 * @param {string} text - Input string to hash
 * @returns {Promise<string>} Hexadecimal SHA-256 hash string (64 characters)
 */
export async function sha256(text) {
  if (typeof text !== 'string') {
    text = JSON.stringify(text ?? '');
  }
  // Normalize Windows/Unix newlines and trim surrounding whitespace for cross-platform determinism
  const normalized = text.replace(/\r\n/g, '\n').trim();
  const encoder = new TextEncoder();
  const data = encoder.encode(normalized);
  
  const cryptoObj = (typeof window !== 'undefined' && window.crypto) ? window.crypto : globalThis.crypto;
  if (!cryptoObj || !cryptoObj.subtle) {
    throw new Error('Web Crypto API is not available in the current environment.');
  }

  const hashBuffer = await cryptoObj.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hexHash = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hexHash;
}

/**
 * Computes the cryptographic hash for an audit trail block.
 * @param {number} blockIndex - Sequential block index
 * @param {string} previousHash - SHA-256 hash of the parent block
 * @param {string} timestamp - ISO timestamp of the action
 * @param {string} actorRole - Candidate | HR / Company | Placement Admin | System
 * @param {string} action - Action name (e.g. ISSUE_OFFER, VERIFY_OFFER, CONSENT_TOGGLE)
 * @param {Object|string} details - Serialized payload or summary description
 * @returns {Promise<string>} SHA-256 hash of the chained block
 */
export async function computeBlockHash(blockIndex, previousHash, timestamp, actorRole, action, details) {
  const detailsStr = typeof details === 'string' ? details : JSON.stringify(details);
  const payload = `${blockIndex}|${previousHash}|${timestamp}|${actorRole}|${action}|${detailsStr}`;
  return sha256(payload);
}

/**
 * Verifies the integrity of an entire chained audit trail.
 * @param {Array<Object>} chain - Array of audit log blocks
 * @returns {Promise<{ isValid: boolean, errorIndex: number | null, reason: string | null }>}
 */
export async function verifyAuditChain(chain) {
  if (!Array.isArray(chain) || chain.length === 0) {
    return { isValid: true, errorIndex: null, reason: 'Chain is empty.' };
  }

  for (let i = 0; i < chain.length; i++) {
    const block = chain[i];
    
    // Check genesis block previousHash
    if (i === 0) {
      if (block.previousHash !== '0'.repeat(64)) {
        return {
          isValid: false,
          errorIndex: 0,
          reason: `Genesis block must reference zero hash (0x0...0). Found: ${block.previousHash?.slice(0, 10)}...`
        };
      }
    } else {
      const prevBlock = chain[i - 1];
      if (block.previousHash !== prevBlock.currentHash) {
        return {
          isValid: false,
          errorIndex: i,
          reason: `Block #${block.index} previousHash does not match Block #${prevBlock.index} currentHash.`
        };
      }
    }

    // Recompute and verify currentHash
    const expectedHash = await computeBlockHash(
      block.index,
      block.previousHash,
      block.timestamp,
      block.actorRole,
      block.action,
      block.details
    );

    if (block.currentHash !== expectedHash) {
      return {
        isValid: false,
        errorIndex: i,
        reason: `Cryptographic tampering detected at Block #${block.index}. Expected ${expectedHash.slice(0, 12)}..., found ${block.currentHash?.slice(0, 12)}...`
      };
    }
  }

  return { isValid: true, errorIndex: null, reason: null };
}

/**
 * Generates a Unique Offer ID with standard prefix VO-2026-XXXX.
 * @returns {string} Formatted Offer ID
 */
export function generateOfferId() {
  const randomChars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let randomPart = '';
  for (let i = 0; i < 4; i++) {
    const idx = Math.floor(Math.random() * randomChars.length);
    randomPart += randomChars[idx];
  }
  return `VO-2026-${randomPart}`;
}

/**
 * Generates a privacy-preserving public verification proof.
 * Explicitly strips all candidate PII (Name, Email, Roll No) and Confidential Salary Data (CTC, Fixed, Variable).
 * @param {Object} offer - Complete offer record
 * @returns {Object} Zero-PII public verification metadata
 */
export function generatePublicProof(offer) {
  if (!offer) return null;
  return {
    offerId: offer.offerId,
    company: offer.company,
    role: offer.role,
    verificationStatus: offer.verificationStatus,
    lifecycleStatus: offer.lifecycleStatus || 'Offered',
    issuanceDate: offer.issuanceDate,
    validUntil: offer.validUntil || '2026-08-31',
    sha256Hash: offer.sha256Hash,
    issuingOrgVerified: Boolean(offer.issuingOrgVerified),
    officialDomain: offer.officialDomain || offer.hrEmail?.split('@')[1] || 'verified-org.com',
    isTampered: Boolean(offer.isTampered),
    trustSeal: offer.verificationStatus === 'Verified' ? 'CRYPTOGRAPHICALLY_VERIFIED' : 'PENDING_OR_UNVERIFIED'
  };
}
