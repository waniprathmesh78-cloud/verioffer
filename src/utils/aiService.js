/**
 * @file aiService.js
 * @description Optional Live AI service with automatic, zero-crash deterministic fallback.
 * Evaluates offer letters using OpenAI-compatible or Gemini endpoints if an optional
 * session key is supplied, otherwise immediately uses the deterministic OCR & fraud engine.
 */

import { extractOfferDetails, analyzeFraudRisk } from './ocrAndFraudEngine.js';

/**
 * Evaluates an offer letter text using Live AI if configured, or deterministic fallback.
 * @param {string} offerText - Raw text of the offer letter
 * @param {Object} [options]
 * @param {string} [options.apiKey] - Optional session-only API key
 * @param {string} [options.provider] - 'gemini' | 'openai'
 * @param {Array<Object>} [options.existingOffers] - Current offers list for duplicate detection
 * @returns {Promise<{ extracted: Object, analysis: Object, source: 'ai' | 'deterministic' }>}
 */
export async function scanOfferWithAI(offerText, options = {}) {
  const { apiKey, provider = 'gemini', existingOffers = [] } = options;

  // Run deterministic extractor as baseline
  const deterministicExtracted = extractOfferDetails(offerText);
  const deterministicAnalysis = analyzeFraudRisk(deterministicExtracted, offerText, existingOffers);

  // If no API key provided, immediately return deterministic results
  if (!apiKey || typeof apiKey !== 'string' || apiKey.trim().length === 0) {
    return {
      extracted: deterministicExtracted,
      analysis: deterministicAnalysis,
      source: 'deterministic',
    };
  }

  // Attempt live AI extraction and analysis with safety fallback
  try {
    const cleanKey = apiKey.trim();
    let prompt = `You are an AI Forensic Recruitment Offer Auditor for VeriOffer. Analyze the following offer letter and return ONLY valid JSON without markdown fences:\n\n${offerText}\n\nRequired JSON format:\n{\n  "company": "string",\n  "role": "string",\n  "totalCtc": number (in INR),\n  "fixedPay": number (in INR),\n  "variablePay": number (in INR),\n  "joiningDate": "string",\n  "hrEmail": "string",\n  "offerId": "string",\n  "riskScore": number (0-100),\n  "summary": "string",\n  "redFlags": ["string"]\n}`;

    let responseJson = null;

    if (provider === 'gemini') {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${cleanKey}`;
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      });

      if (!res.ok) {
        throw new Error(`Gemini API error status ${res.status}`);
      }
      const data = await res.json();
      const rawResponse = data.candidates?.[0]?.content?.parts?.[0]?.text;
      if (rawResponse) {
        responseJson = JSON.parse(rawResponse.replace(/```json\n?|```/g, '').trim());
      }
    } else {
      // OpenAI compatible
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${cleanKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: 'You are a recruitment fraud detection assistant that outputs strict JSON.' },
            { role: 'user', content: prompt },
          ],
          response_format: { type: 'json_object' },
        }),
      });

      if (!res.ok) {
        throw new Error(`OpenAI API error status ${res.status}`);
      }
      const data = await res.json();
      const rawContent = data.choices?.[0]?.message?.content;
      if (rawContent) {
        responseJson = JSON.parse(rawContent);
      }
    }

    if (responseJson && responseJson.company) {
      // Merge AI extraction with deterministic validation
      const mergedExtracted = {
        company: responseJson.company || deterministicExtracted.company,
        role: responseJson.role || deterministicExtracted.role,
        totalCtc: Number(responseJson.totalCtc) || deterministicExtracted.totalCtc,
        fixedPay: Number(responseJson.fixedPay) || deterministicExtracted.fixedPay,
        variablePay: Number(responseJson.variablePay) || deterministicExtracted.variablePay,
        joiningDate: responseJson.joiningDate || deterministicExtracted.joiningDate,
        hrEmail: responseJson.hrEmail || deterministicExtracted.hrEmail,
        offerId: responseJson.offerId || deterministicExtracted.offerId,
      };

      // Recalculate deterministic fraud flags on merged data
      const mergedAnalysis = analyzeFraudRisk(mergedExtracted, offerText, existingOffers);
      if (responseJson.summary) {
        mergedAnalysis.summary = `${responseJson.summary} (Validated by VeriOffer Forensic Engine)`;
      }

      return {
        extracted: mergedExtracted,
        analysis: mergedAnalysis,
        source: 'ai',
      };
    }
  } catch (err) {
    // Graceful fallback to deterministic engine on ANY failure
    // Never crash the app
    return {
      extracted: deterministicExtracted,
      analysis: {
        ...deterministicAnalysis,
        aiFallbackNote: `Live AI connection unavailable (${err.message || 'Network/Auth'}). Safely fell back to deterministic forensic rules.`,
      },
      source: 'deterministic',
    };
  }

  return {
    extracted: deterministicExtracted,
    analysis: deterministicAnalysis,
    source: 'deterministic',
  };
}
