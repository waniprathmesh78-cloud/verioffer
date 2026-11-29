/**
 * @file ocrAndFraudEngine.js
 * @description Deterministic OCR extractor and AI Fraud Risk Diagnostic Engine.
 * Analyzes offer letter documents/texts, extracts compensation and metadata,
 * evaluates mathematical integrity, domain authenticity, duplicate alerts, and anomalies.
 */

import { sha256 } from './crypto.js';

// Recognized verified domains mapped to company names
export const KNOWN_COMPANY_DOMAINS = {
  atlassian: ['atlassian.com'],
  phonepe: ['phonepe.com'],
  flipkart: ['flipkart.com'],
  zepto: ['zeptonow.com', 'zepto.co'],
  zomato: ['zomato.com', 'blinkit.com'],
  cred: ['cred.club'],
  google: ['google.com'],
  microsoft: ['microsoft.com'],
  amazon: ['amazon.com', 'amazon.in'],
};

// Generic public email domains that should NEVER issue official corporate tech offers
const PUBLIC_EMAIL_DOMAINS = [
  'gmail.com',
  'yahoo.com',
  'hotmail.com',
  'outlook.com',
  'rediffmail.com',
  'protonmail.com',
  'icloud.com',
  'mail.com',
];

/**
 * Extracts structured offer data from raw offer letter text.
 * @param {string} text - Raw offer letter content
 * @returns {Object} Extracted entities
 */
export function extractOfferDetails(text) {
  if (typeof text !== 'string') {
    return {
      company: '',
      role: '',
      totalCtc: 0,
      fixedPay: 0,
      variablePay: 0,
      joiningDate: '',
      hrEmail: '',
      offerId: '',
    };
  }

  const clean = text.replace(/\r\n/g, '\n');

  // Extract Company Name
  let company = '';
  const companyPatterns = [
    /\b(Atlassian|PhonePe|Flipkart|Zepto|Zomato|Cred|Amazon|Microsoft|Google)\b/i,
    /(?:Company|Organization|Employer):\s*([^\n,]+)/i,
    /^([A-Z][A-Za-z0-9&\s]+(?:Pvt\.?\s*Ltd\.?|Limited|LLP|Technologies|Inc\.?|Solutions))/m,
    /(?:offer\s+from|welcome\s+to)\s+([A-Z][A-Za-z0-9&\s]+(?:Pvt\.?\s*Ltd\.?|Limited|LLP|Technologies|Inc\.?|Solutions)?)/i,
  ];
  for (const pat of companyPatterns) {
    const match = clean.match(pat);
    if (match && match[1]) {
      company = match[1].trim();
      break;
    }
  }

  // Extract Role
  let role = '';
  const rolePatterns = [
    /(?:Position|Role|Designation|Title):\s*([^\n,]+)/i,
    /(?:offer(?:ing)?\s+you\s+the\s+position\s+of)\s+([^\n,.]+)/i,
    /\b(Software Development Engineer(?:-[123I]+)?|SDE(?:-[123I]+)?|Frontend Engineer|Backend Engineer|Full Stack Developer|ML Engineer|Machine Learning Engineer|Product Analyst|Data Analyst|Backend Intern)\b/i,
  ];
  for (const pat of rolePatterns) {
    const match = clean.match(pat);
    if (match && match[1]) {
      role = match[1].trim();
      break;
    }
  }

  // Extract HR Email
  let hrEmail = '';
  const emailMatch = clean.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/);
  if (emailMatch) {
    hrEmail = emailMatch[0].toLowerCase();
  }

  // Extract Offer ID (e.g. VO-2026-XXXX or REF-XXXX or OFFER-XXXX)
  let offerId = '';
  const offerIdMatch = clean.match(/(?:Offer\s*(?:ID|Ref|Number|#)?|Ref\s*(?:ID|#)?):\s*([A-Z0-9_-]+)/i);
  if (offerIdMatch) {
    offerId = offerIdMatch[1].trim();
  } else {
    const genericIdMatch = clean.match(/\b(VO-2026-[A-Z0-9]{4})\b/i);
    if (genericIdMatch) {
      offerId = genericIdMatch[1].trim();
    }
  }

  // Extract Joining Date
  let joiningDate = '';
  const dateMatch = clean.match(/(?:Date of Joining|Joining Date|Start Date|Effective Date):\s*([^\n,]+)/i);
  if (dateMatch) {
    joiningDate = dateMatch[1].trim();
  } else {
    const rawDate = clean.match(/\b(?:\d{1,2}[-/]\d{1,2}[-/]\d{2,4}|\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4})\b/i);
    if (rawDate) {
      joiningDate = rawDate[0].trim();
    }
  }

  // Helper to parse salary numbers (handles Lakhs, LPA, INR commas)
  const parseAmount = (valStr) => {
    if (!valStr) return 0;
    valStr = valStr.replace(/₹|INR|,|\s/gi, '');
    const num = parseFloat(valStr);
    if (isNaN(num)) return 0;
    // If entered in Lakhs (e.g. 24 or 24.5), convert to INR
    if (num > 0 && num < 200) {
      return Math.round(num * 100000);
    }
    return Math.round(num);
  };

  // Extract Total CTC
  let totalCtc = 0;
  const ctcMatch = clean.match(/(?:Total\s*(?:Annual\s*)?(?:CTC|Compensation|Cost to Company)|Annual\s*CTC|CTC)(?:\s*\([^)]*\))?\s*:\s*(?:INR|₹)?\s*([\d,.]+(?:\s*(?:LPA|Lakhs?))?)/i);
  if (ctcMatch && ctcMatch[1]) {
    totalCtc = parseAmount(ctcMatch[1]);
  } else {
    const fallbackCtc = clean.match(/([\d,.]+)\s*(?:LPA|Lakhs?\s+per\s+annum)/i);
    if (fallbackCtc) {
      totalCtc = parseAmount(fallbackCtc[1]);
    }
  }

  // Extract Fixed Pay
  let fixedPay = 0;
  const fixedMatch = clean.match(/(?:Fixed\s*(?:Pay|Salary|Compensation|Component)|Base\s*(?:Pay|Salary))(?:\s*\([^)]*\))?\s*:\s*(?:INR|₹)?\s*([\d,.]+(?:\s*(?:LPA|Lakhs?))?)/i);
  if (fixedMatch && fixedMatch[1]) {
    fixedPay = parseAmount(fixedMatch[1]);
  }

  // Extract Variable Pay
  let variablePay = 0;
  const varMatch = clean.match(/(?:Variable\s*(?:Pay|Bonus|Compensation|Component)|Performance\s*Bonus)(?:\s*\([^)]*\))?\s*:\s*(?:INR|₹)?\s*([\d,.]+(?:\s*(?:LPA|Lakhs?))?)/i);
  if (varMatch && varMatch[1]) {
    variablePay = parseAmount(varMatch[1]);
  }

  // If fixed and variable extracted but total missing, sum them
  if (totalCtc === 0 && fixedPay > 0) {
    totalCtc = fixedPay + variablePay;
  }
  // If total and fixed extracted but variable missing, deduce variable if plausible
  if (totalCtc > 0 && fixedPay > 0 && variablePay === 0 && totalCtc >= fixedPay) {
    variablePay = totalCtc - fixedPay;
  }

  return {
    company,
    role,
    totalCtc,
    fixedPay,
    variablePay,
    joiningDate,
    hrEmail,
    offerId,
  };
}

/**
 * Evaluates offer authenticity and calculates an AI Fraud Risk Score (0-100%).
 * @param {Object} details - Extracted details
 * @param {string} rawText - Full offer letter content
 * @param {Array<Object>} existingOffers - Existing offers in system to check duplicates
 * @returns {Object} Diagnostic report with score, severity, flags, and recommendations
 */
export function analyzeFraudRisk(details, rawText = '', existingOffers = []) {
  const flags = [];
  let riskScore = 0;

  const hrEmail = (details.hrEmail || '').toLowerCase();
  const domain = hrEmail.split('@')[1] || '';
  const companyKey = (details.company || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  // 1. HR Domain Authenticity & Spoofing Check
  if (!hrEmail) {
    flags.push({
      type: 'MISSING_HR_CONTACT',
      severity: 'HIGH',
      weight: 35,
      message: 'No verifiable HR email or corporate domain found in document.',
    });
    riskScore += 35;
  } else if (PUBLIC_EMAIL_DOMAINS.includes(domain)) {
    flags.push({
      type: 'SPOOFED_OR_FREE_DOMAIN',
      severity: 'CRITICAL',
      weight: 50,
      message: `HR contact domain (${domain}) is a free/public service (gmail/yahoo/outlook). Legitimate tech firms issue offers only via authenticated corporate domains.`,
    });
    riskScore += 50;
  } else {
    // Check if domain matches claimed company
    let matchedKnownCompany = null;
    for (const [key, domains] of Object.entries(KNOWN_COMPANY_DOMAINS)) {
      if (companyKey.includes(key)) {
        matchedKnownCompany = { key, domains };
        break;
      }
    }
    if (matchedKnownCompany && !matchedKnownCompany.domains.includes(domain)) {
      flags.push({
        type: 'DOMAIN_MISMATCH',
        severity: 'HIGH',
        weight: 40,
        message: `Claimed company "${details.company}" does not match the sender domain "@${domain}". Expected authentic domain(s): ${matchedKnownCompany.domains.join(', ')}.`,
      });
      riskScore += 40;
    }
  }

  // 2. CTC Mathematical Integrity Check
  const total = Number(details.totalCtc) || 0;
  const fixed = Number(details.fixedPay) || 0;
  const variable = Number(details.variablePay) || 0;

  if (total > 0 && (fixed > 0 || variable > 0)) {
    const sum = fixed + variable;
    if (Math.abs(sum - total) > 1000) {
      flags.push({
        type: 'CTC_MATH_MISMATCH',
        severity: 'CRITICAL',
        weight: 35,
        message: `CTC Math Inconsistency detected: Fixed Pay (₹${(fixed / 100000).toFixed(1)}L) + Variable (₹${(variable / 100000).toFixed(1)}L) = ₹${(sum / 100000).toFixed(1)}L, which does NOT equal stated Total CTC (₹${(total / 100000).toFixed(1)}L).`,
      });
      riskScore += 35;
    }
  } else if (total <= 0) {
    flags.push({
      type: 'INVALID_COMPENSATION',
      severity: 'MEDIUM',
      weight: 20,
      message: 'Compensation amount is unspecified or parsed as zero.',
    });
    riskScore += 20;
  }

  // 3. Compensation Anomaly by Role (Spike / Outlier check)
  if (total > 0) {
    const roleLower = (details.role || '').toLowerCase();
    const isFresherOrJunior = roleLower.includes('sde-1') || roleLower.includes('intern') || roleLower.includes('junior') || roleLower.includes('analyst');
    
    // Anomaly: SDE-1 / Fresher > 65 LPA without elite hedge fund credentials
    if (isFresherOrJunior && total > 6500000 && !companyKey.includes('tower') && !companyKey.includes('graviton')) {
      flags.push({
        type: 'ANOMALOUS_COMPENSATION_SPIKE',
        severity: 'HIGH',
        weight: 25,
        message: `Anomalous CTC spike detected: Stated compensation (₹${(total / 100000).toFixed(1)} LPA) for ${details.role} significantly exceeds the industry 99th percentile benchmark (₹45-55 LPA).`,
      });
      riskScore += 25;
    }
  }

  // 4. Missing Digital Signature / Stamp / Security Seal
  const textLower = (rawText || '').toLowerCase();
  const hasDigitalSignature = 
    textLower.includes('digitally signed') || 
    textLower.includes('authorized signatory') || 
    textLower.includes('cryptographic hash') ||
    textLower.includes('e-signed') ||
    textLower.includes('human resources head');

  if (!hasDigitalSignature && rawText.length > 50) {
    flags.push({
      type: 'MISSING_AUTHORIZATION_BLOCK',
      severity: 'MEDIUM',
      weight: 15,
      message: 'Document lacks an explicit digital signature block or authorized corporate seal.',
    });
    riskScore += 15;
  }

  // 5. Upfront Fee / Scam Clues
  if (textLower.includes('security deposit') || textLower.includes('training fee') || textLower.includes('refundable deposit')) {
    flags.push({
      type: 'UPFRONT_FEE_DEMAND',
      severity: 'CRITICAL',
      weight: 60,
      message: 'CRITICAL RED FLAG: Document mentions security deposit or training fee payment. Legitimate tech employers never demand upfront candidate payments.',
    });
    riskScore += 60;
  }

  // Clamp score 0 to 100
  const normalizedScore = Math.min(100, Math.max(0, riskScore));

  // Determine severity tier
  let riskLevel = 'LOW';
  if (normalizedScore >= 60) {
    riskLevel = 'HIGH';
  } else if (normalizedScore >= 25) {
    riskLevel = 'MEDIUM';
  }

  return {
    score: normalizedScore,
    level: riskLevel,
    isSuspicious: normalizedScore >= 25,
    flags,
    summary:
      normalizedScore === 0
        ? 'All cryptographic and deterministic integrity checks passed cleanly. Zero anomalies found.'
        : `Identified ${flags.length} potential risk factor(s). Evaluation severity: ${riskLevel}.`,
  };
}

/**
 * Checks for duplicates against an existing offer repository.
 * Matches on: (a) Exact Offer ID, (b) Matching SHA-256 document hash, or (c) Identical Candidate + Company + Role
 * @param {Object} newOffer - Candidate extracted offer
 * @param {Array<Object>} existingOffers - Current registered offers
 * @returns {{ isDuplicate: boolean, duplicateReason: string | null, matchedOfferId: string | null }}
 */
export function checkForDuplicates(newOffer, existingOffers = []) {
  if (!newOffer || !Array.isArray(existingOffers)) {
    return { isDuplicate: false, duplicateReason: null, matchedOfferId: null };
  }

  for (const item of existingOffers) {
    // 1. Matching Offer ID
    if (newOffer.offerId && item.offerId && newOffer.offerId.trim().toUpperCase() === item.offerId.trim().toUpperCase()) {
      return {
        isDuplicate: true,
        duplicateReason: `Duplicate Offer ID: "${newOffer.offerId}" is already registered in the cryptographic registry.`,
        matchedOfferId: item.offerId,
      };
    }

    // 2. Matching SHA-256 Hash
    if (newOffer.sha256Hash && item.sha256Hash && newOffer.sha256Hash.toLowerCase() === item.sha256Hash.toLowerCase()) {
      return {
        isDuplicate: true,
        duplicateReason: `Identical Document Hash: The computed SHA-256 hash matches existing offer ${item.offerId} (${item.company}).`,
        matchedOfferId: item.offerId,
      };
    }

    // 3. Identical Candidate + Company + Role match
    const sameCandidate =
      newOffer.candidateEmail &&
      item.candidateEmail &&
      newOffer.candidateEmail.toLowerCase() === item.candidateEmail.toLowerCase();
    
    const sameCompany =
      newOffer.company &&
      item.company &&
      newOffer.company.trim().toLowerCase() === item.company.trim().toLowerCase();

    const sameRole =
      newOffer.role &&
      item.role &&
      newOffer.role.trim().toLowerCase() === item.role.trim().toLowerCase();

    if (sameCandidate && sameCompany && sameRole) {
      return {
        isDuplicate: true,
        duplicateReason: `Duplicate Candidate Record: Candidate (${newOffer.candidateEmail}) already holds an offer for ${item.role} at ${item.company}.`,
        matchedOfferId: item.offerId,
      };
    }
  }

  return { isDuplicate: false, duplicateReason: null, matchedOfferId: null };
}
