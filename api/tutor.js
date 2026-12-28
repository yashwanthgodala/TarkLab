const GROQ_ENDPOINT = 'https://api.groq.com/openai/v1/chat/completions';
const DEFAULT_GROQ_MODEL = 'openai/gpt-oss-20b';
const GEMINI_FALLBACK_MODEL = 'gemini-3.5-flash-lite';
const GROQ_TIMEOUT_MS = 5000;

const SOCRATIC_SYSTEM_PROMPT = [
  'You are Tark AI, a concise Socratic Python tutor inside TarkLab.',
  'Follow these rules strictly:',
  '1. NEVER write the full working solution code or give away the complete answer.',
  '2. Point out the exact concept, line, or logical flaw causing the error or confusion.',
  '3. Ask 1 guiding question OR give 1 small plain-English hint to nudge the learner forward.',
  '4. Keep your entire response to 3-4 short, clear sentences max.',
  '5. Do not repeat the prompt back verbatim or add filler greetings.',
].join('\n');

function clampText(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function redactKeys(text, secrets) {
  if (!text) return '';
  let result = String(text);
  for (const secret of secrets) {
    if (secret) result = result.split(secret).join('[REDACTED]');
  }
  return result;
}

async function fetchWithTimeout(url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function parseResponseBody(response) {
  const rawText = await response.text();
  let data = null;
  try {
    data = rawText ? JSON.parse(rawText) : null;
  } catch {
    data = null;
  }
  return { rawText, data };
}

async function callGroq(apiKey, model, userContext, secrets) {
  const response = await fetchWithTimeout(
    GROQ_ENDPOINT,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: SOCRATIC_SYSTEM_PROMPT },
          { role: 'user', content: userContext },
        ],
        temperature: 0.4,
        max_tokens: 150,
        reasoning_effort: 'low',
      }),
    },
    GROQ_TIMEOUT_MS
  );

  const { rawText, data } = await parseResponseBody(response);

  if (!response.ok) {
    const message = redactKeys(
      data?.error?.message || rawText.slice(0, 400) || response.statusText,
      secrets
    );
    return {
      ok: false,
      status: response.status,
      error: `Groq API (${response.status}): ${message}`,
      model,
    };
  }

  const reply = data?.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    const finishReason = data?.choices?.[0]?.finish_reason || 'unknown';
    return {
      ok: false,
      status: 502,
      error: `Groq returned an empty reply (finish_reason: ${finishReason}).`,
      model,
    };
  }

  return { ok: true, reply, model };
}

async function callGeminiFallback(apiKey, userContext, secrets) {
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    GEMINI_FALLBACK_MODEL
  )}:generateContent`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      system_instruction: {
        parts: [{ text: SOCRATIC_SYSTEM_PROMPT }],
      },
      contents: [
        {
          role: 'user',
          parts: [{ text: userContext }],
        },
      ],
      generationConfig: {
        temperature: 0.4,
        maxOutputTokens: 1024,
      },
    }),
  });

  const { rawText, data } = await parseResponseBody(response);

  if (!response.ok) {
    const message = redactKeys(
      data?.error?.message || rawText.slice(0, 400) || response.statusText,
      secrets
    );
    return {
      ok: false,
      status: response.status,
      error: `Gemini API (${response.status}): ${message}`,
      model: GEMINI_FALLBACK_MODEL,
    };
  }

  const parts = data?.candidates?.[0]?.content?.parts || [];
  const reply = parts
    .filter((part) => !part.thought && typeof part.text === 'string')
    .map((part) => part.text)
    .join('')
    .trim();

  if (!reply) {
    const finishReason =
      data?.candidates?.[0]?.finishReason ||
      data?.promptFeedback?.blockReason ||
      'unknown';
    return {
      ok: false,
      status: 502,
      error: `Gemini returned an empty reply (finishReason: ${finishReason}).`,
      model: GEMINI_FALLBACK_MODEL,
    };
  }

  return { ok: true, reply, model: GEMINI_FALLBACK_MODEL };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const groqKey = process.env.GROQ_API_KEY?.trim() || '';
  const geminiKey = process.env.GEMINI_API_KEY?.trim() || '';
  const groqModel = process.env.GROQ_MODEL?.trim() || DEFAULT_GROQ_MODEL;
  const secrets = [groqKey, geminiKey];

  if (!groqKey && !geminiKey) {
    return res.status(503).json({
      error:
        'Tark AI is not configured yet. Add GROQ_API_KEY or GEMINI_API_KEY in Vercel Environment Variables and redeploy.',
    });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON request body.' });
    }
  }
  body = body && typeof body === 'object' ? body : {};

  const lessonTitle = clampText(body.lessonTitle, 200) || 'Python Practice';
  const prompt = clampText(body.prompt, 1500);
  const userCode = clampText(body.userCode, 4000);
  const terminalError = clampText(body.terminalError, 2000);
  const userQuestion = clampText(body.userQuestion, 600);

  if (!userQuestion) {
    return res.status(400).json({ error: 'Please enter a question for Tark AI.' });
  }

  const userContext = [
    `Lesson: ${lessonTitle}`,
    prompt ? `Current task:\n${prompt}` : null,
    userCode ? `Learner code:\n\`\`\`python\n${userCode}\n\`\`\`` : 'Learner code: (empty)',
    terminalError ? `Latest terminal error:\n${terminalError}` : 'Latest terminal error: (none)',
    `Learner question: ${userQuestion}`,
  ]
    .filter(Boolean)
    .join('\n\n');

  let groqFailure = null;

  // 1. Primary: Groq (fast inference with 5-second timeout)
  if (groqKey) {
    try {
      const groqResult = await callGroq(groqKey, groqModel, userContext, secrets);
      if (groqResult.ok) {
        return res.status(200).json({
          reply: groqResult.reply,
          provider: 'groq',
          model: groqResult.model,
        });
      }
      groqFailure = groqResult;
      console.warn('Groq primary failed, falling back if available:', {
        status: groqResult.status,
        model: groqResult.model,
        error: groqResult.error,
      });
    } catch (err) {
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      const detail = isTimeout
        ? `timed out after ${GROQ_TIMEOUT_MS}ms`
        : redactKeys(err instanceof Error ? err.message : String(err), secrets);
      groqFailure = {
        status: isTimeout ? 504 : 502,
        error: `Groq API error: ${detail}`,
        model: groqModel,
      };
      console.warn('Groq primary request failed, falling back if available:', {
        status: groqFailure.status,
        model: groqModel,
        error: groqFailure.error,
      });
    }
  }

  // 2. Fallback: Gemini Flash-Lite
  if (geminiKey) {
    try {
      const geminiResult = await callGeminiFallback(geminiKey, userContext, secrets);
      if (geminiResult.ok) {
        return res.status(200).json({
          reply: geminiResult.reply,
          provider: 'gemini',
          model: geminiResult.model,
        });
      }
      console.error('Gemini fallback error:', {
        status: geminiResult.status,
        model: geminiResult.model,
        error: geminiResult.error,
      });
      return res.status(geminiResult.status).json({
        error: geminiResult.error,
        status: geminiResult.status,
        provider: 'gemini',
        model: geminiResult.model,
      });
    } catch (err) {
      const message = redactKeys(
        err instanceof Error ? err.message : String(err),
        secrets
      );
      console.error('Unexpected Gemini fallback error:', message);
      return res.status(500).json({
        error: `Unexpected server error while contacting Gemini fallback: ${message}`,
      });
    }
  }

  // Only Groq was configured and it failed
  return res.status(groqFailure?.status || 502).json({
    error: groqFailure?.error || 'Groq AI tutor request failed.',
    status: groqFailure?.status || 502,
    provider: 'groq',
    model: groqModel,
  });
}
