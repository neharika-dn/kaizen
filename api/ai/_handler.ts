import type { AiPlanRequest, AiPlanResponse } from '../../src/types/ai.js';
export type { AiPlanRequest, AiPlanResponse, AiSuggestedChange } from '../../src/types/ai.js';

const DEFAULT_GEMINI_MODELS = ['gemini-3.5-flash-lite', 'gemini-2.5-flash-lite', 'gemini-2.5-flash'] as const;

export function getAiConfig() {
  const geminiKey = process.env.GEMINI_API_KEY?.trim();
  const openaiKey = process.env.OPENAI_API_KEY?.trim();
  if (geminiKey) {
    return {
      configured: true,
      provider: 'gemini' as const,
      key: geminiKey,
      model: process.env.AI_MODEL?.trim() || DEFAULT_GEMINI_MODELS[0],
    };
  }
  if (openaiKey) {
    return {
      configured: true,
      provider: 'openai' as const,
      key: openaiKey,
      model: process.env.AI_MODEL?.trim() || 'gpt-4o-mini',
    };
  }
  return { configured: false, provider: null, key: null, model: null };
}

function buildSystemPrompt(req: AiPlanRequest): string {
  const base = `You are KaiZen's intelligent life & productivity planning assistant.
Your job is to analyze the user's tasks, existing calendar events, upcoming deadlines, estimated durations, and preferences, and produce practical, realistic, non-overloading schedule suggestions.
NEVER pretend to modify anything silently — return structured suggestions for the user to review and approve.

Respond strictly with valid JSON matching this TypeScript schema:
{
  "summary": "2-4 sentence encouraging, practical overview",
  "workloadAssessment": {
    "status": "balanced" | "light" | "overloaded",
    "totalMinutesPlanned": number,
    "conflicts": ["short string describing any overlapping events/tasks or overloaded windows"],
    "highlights": ["key priorities or deadlines spotted"]
  },
  "suggestions": [
    {
      "id": "unique-short-id",
      "action": "reschedule" | "create_task" | "break_down" | "postpone" | "prioritize",
      "taskId": "existing task id if modifying/breaking down/postponing an existing task, else omit",
      "title": "clear task or step title",
      "reason": "brief practical rationale",
      "suggestedDate": "YYYY-MM-DD",
      "suggestedStartTime": "HH:MM" (24h, optional),
      "suggestedEndTime": "HH:MM" (24h, optional),
      "estimatedMinutes": number,
      "priority": "low" | "medium" | "high" | "urgent",
      "subtasks": ["only when action is break_down or helpful"]
    }
  ]
}`;

  const modeInstructions: Record<AiPlanRequest['mode'], string> = {
    'tomorrow-blueprint': `MODE: Tomorrow's Blueprint for targetDate=${req.targetDate}.
1. Review unfinished tasks (including overdue/today pending tasks) and tomorrow's existing schedule/events.
2. Spot conflicts or overloaded blocks.
3. Distribute top unfinished tasks into free realistic time slots tomorrow, respect existing events, recommend breaking down tasks > 90 mins, and suggest postponing low-priority overflow so the day stays realistic around the user's dailyTaskTarget.`,
    'weekly-plan': `MODE: Weekly Plan starting around ${req.targetDate}.
Distribute pending tasks evenly across the upcoming 7 days around existing events, avoiding overloaded days.`,
    breakdown: `MODE: Task Breakdown.
Break down the requested large task or goal into concrete 15-45 minute actionable steps/subtasks with realistic time estimates.`,
    assistant: `MODE: General AI Planning Assistant.
Answer the user's planning request using their actual tasks, deadlines, and events.`,
  };

  return `${base}\n\n${modeInstructions[req.mode]}`;
}

export async function generateAiPlan(req: AiPlanRequest): Promise<AiPlanResponse> {
  const cfg = getAiConfig();
  if (!cfg.configured || !cfg.key || !cfg.provider) {
    const err = new Error(
      'AI planning requires GEMINI_API_KEY or OPENAI_API_KEY to be configured on the server.'
    );
    (err as Error & { code?: string }).code = 'AI_NOT_CONFIGURED';
    throw err;
  }

  const systemPrompt = buildSystemPrompt(req);
  const userContent = JSON.stringify({
    mode: req.mode,
    targetDate: req.targetDate,
    userPrompt: req.prompt ?? '',
    context: req.context,
  });

  if (cfg.provider === 'gemini') {
    const candidateModels = process.env.AI_MODEL?.trim()
      ? [cfg.model]
      : [...DEFAULT_GEMINI_MODELS];

    let lastError = 'Failed to reach Gemini API';
    for (const modelName of candidateModels) {
      const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        modelName
      )}:generateContent?key=${encodeURIComponent(cfg.key)}`;
      const generationConfig: Record<string, unknown> = {
        responseMimeType: 'application/json',
      };
      if (!modelName.startsWith('gemini-3')) {
        generationConfig.temperature = 0.4;
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: 'user', parts: [{ text: userContent }] }],
          generationConfig,
        }),
      });

      if (response.ok) {
        const data = (await response.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const raw = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!raw) throw new Error('Empty response from Gemini API');
        const cleaned = raw.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/i, '').trim();
        const parsed = JSON.parse(cleaned) as Omit<AiPlanResponse, 'provider'>;
        return { ...parsed, provider: 'gemini' };
      }

      const detail = await response.text();
      lastError = `Gemini API error (${response.status}): ${detail}`;
      // Retry next model only when the model itself is unavailable (404 / NOT_FOUND)
      if (response.status !== 404) {
        throw new Error(lastError);
      }
    }

    throw new Error(lastError);
  }

  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${cfg.key}`,
    },
    body: JSON.stringify({
      model: cfg.model,
      temperature: 0.4,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userContent },
      ],
    }),
  });

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`OpenAI API error (${response.status}): ${detail}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const raw = data.choices?.[0]?.message?.content;
  if (!raw) throw new Error('Empty response from OpenAI API');
  const parsed = JSON.parse(raw) as Omit<AiPlanResponse, 'provider'>;
  return { ...parsed, provider: 'openai' };
}
