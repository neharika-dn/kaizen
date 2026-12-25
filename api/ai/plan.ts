import type { IncomingMessage, ServerResponse } from 'node:http';
import { generateAiPlan, getAiConfig, type AiPlanRequest } from './_handler.js';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status(code: number): VercelResponse;
  json(data: unknown): void;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const cfg = getAiConfig();
    res.status(200).json({
      configured: cfg.configured,
      provider: cfg.provider,
    });
    return;
  }

  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = (typeof req.body === 'string' ? JSON.parse(req.body) : req.body) as AiPlanRequest;
    const plan = await generateAiPlan(body);
    res.status(200).json(plan);
  } catch (err) {
    const error = err as Error & { code?: string };
    if (error.code === 'AI_NOT_CONFIGURED') {
      res.status(503).json({ error: 'AI_NOT_CONFIGURED', message: error.message });
      return;
    }
    res.status(500).json({
      error: 'AI_PLAN_FAILED',
      message: error.message || 'Failed to generate plan',
    });
  }
}
