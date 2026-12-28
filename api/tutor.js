const DEFAULT_MODEL = 'gemini-3.8-flash';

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

function redactKey(text, apiKey) {
  if (!text || !apiKey) return text;
  return String(text).split(apiKey).join('[REDACTED]');
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return res.status(503).json({
      error:
        'Tark AI is not configured yet. Add GEMINI_API_KEY in Vercel Environment Variables and redeploy.',
    });
  }

  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_MODEL;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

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

  try {
    const geminiResponse = await fetch(endpoint, {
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

    const rawText = await geminiResponse.text();
    let data = null;
    try {
      data = rawText ? JSON.parse(rawText) : null;
    } catch {
      data = null;
    }

    if (!geminiResponse.ok) {
      const googleMessage = redactKey(
        data?.error?.message || rawText.slice(0, 400) || geminiResponse.statusText,
        apiKey
      );
      console.error('Gemini API error:', {
        status: geminiResponse.status,
        model,
        message: googleMessage,
      });

      return res.status(geminiResponse.status).json({
        error: `Gemini API (${geminiResponse.status}): ${googleMessage}`,
        status: geminiResponse.status,
        model,
      });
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
      return res.status(502).json({
        error: `Gemini returned an empty reply (finishReason: ${finishReason}).`,
        finishReason,
        model,
      });
    }

    return res.status(200).json({ reply });
  } catch (err) {
    const message = redactKey(
      err instanceof Error ? err.message : String(err),
      apiKey
    );
    console.error('Unexpected /api/tutor error:', message);
    return res.status(500).json({
      error: `Unexpected server error while contacting Gemini: ${message}`,
    });
  }
}
