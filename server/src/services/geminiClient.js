const https = require('https');

const PRIMARY_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const FALLBACK_GEMINI_MODEL = 'gemini-3.5-flash';

const invokeSingleModel = ({
  model,
  apiKey,
  systemInstruction,
  contents,
  prompt,
  temperature,
  maxOutputTokens,
  timeoutMs,
  responseMimeType,
}) => {
  return new Promise((resolve, reject) => {
    const requestContents =
      contents && contents.length > 0
        ? contents
        : [{ role: 'user', parts: [{ text: prompt || '' }] }];

    const bodyObj = {
      contents: requestContents,
      generationConfig: {
        temperature,
        maxOutputTokens,
      },
    };

    if (responseMimeType) {
      bodyObj.generationConfig.responseMimeType = responseMimeType;
    }

    if (systemInstruction) {
      bodyObj.system_instruction = {
        parts: [{ text: systemInstruction }],
      };
    }

    const payload = JSON.stringify(bodyObj);
    const url = new URL(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        apiKey.trim()
      )}`
    );

    const req = https.request(
      url,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
        },
        timeout: timeoutMs,
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => {
          data += chunk;
        });
        res.on('end', () => {
          try {
            if (res.statusCode >= 200 && res.statusCode < 300) {
              const parsed = JSON.parse(data);
              const text = parsed?.candidates?.[0]?.content?.parts?.[0]?.text;
              if (text) return resolve(text);
            }
            const err = new Error(`Gemini API HTTP ${res.statusCode}: ${data.slice(0, 300)}`);
            err.statusCode = res.statusCode;
            reject(err);
          } catch (err) {
            reject(err);
          }
        });
      }
    );

    req.on('error', (err) => reject(err));
    req.on('timeout', () => {
      req.destroy();
      const err = new Error('Gemini API call timed out');
      err.statusCode = 504;
      reject(err);
    });

    req.write(payload);
    req.end();
  });
};

/**
 * Shared Gemini REST API helper with automatic retry + secondary model fallback on transient 503/network errors
 */
const callGemini = async ({
  apiKey,
  systemInstruction = null,
  contents = null,
  prompt = null,
  temperature = 0.6,
  maxOutputTokens = 2048,
  timeoutMs = 18000,
  responseMimeType = null,
}) => {
  if (!apiKey || apiKey.trim() === '') {
    throw new Error('GEMINI_API_KEY is not configured');
  }

  const attempts = [
    { model: PRIMARY_GEMINI_MODEL, delayMs: 0 },
    { model: PRIMARY_GEMINI_MODEL, delayMs: 700 },
    { model: FALLBACK_GEMINI_MODEL, delayMs: 300 },
  ];

  let lastError = null;
  for (const attempt of attempts) {
    if (attempt.delayMs > 0) {
      await new Promise((r) => setTimeout(r, attempt.delayMs));
    }
    try {
      return await invokeSingleModel({
        model: attempt.model,
        apiKey,
        systemInstruction,
        contents,
        prompt,
        temperature,
        maxOutputTokens,
        timeoutMs,
        responseMimeType,
      });
    } catch (err) {
      lastError = err;
      // Don't retry on hard auth/quota errors (400/401/403)
      if (err.statusCode && err.statusCode >= 400 && err.statusCode < 500 && err.statusCode !== 429) {
        throw err;
      }
    }
  }

  throw lastError || new Error('Gemini API unavailable after retries');
};

module.exports = { callGemini, DEFAULT_GEMINI_MODEL: PRIMARY_GEMINI_MODEL };
