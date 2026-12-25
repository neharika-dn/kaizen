import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { generateAiPlan, getAiConfig, type AiPlanRequest } from './api/ai/_handler';

function aiDevApiPlugin(): Plugin {
  return {
    name: 'kaizen-ai-dev-api',
    configureServer(server) {
      server.middlewares.use('/api/ai/plan', async (req, res) => {
        res.setHeader('Content-Type', 'application/json');
        if (req.method === 'GET') {
          const cfg = getAiConfig();
          res.statusCode = 200;
          res.end(JSON.stringify({ configured: cfg.configured, provider: cfg.provider }));
          return;
        }
        if (req.method !== 'POST') {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: 'Method not allowed' }));
          return;
        }
        try {
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(Buffer.from(chunk));
          }
          const body = JSON.parse(Buffer.concat(chunks).toString('utf8')) as AiPlanRequest;
          const result = await generateAiPlan(body);
          res.statusCode = 200;
          res.end(JSON.stringify(result));
        } catch (err) {
          const error = err as Error & { code?: string };
          res.statusCode = error.code === 'AI_NOT_CONFIGURED' ? 503 : 500;
          res.end(
            JSON.stringify({
              error: error.code || 'AI_PLAN_FAILED',
              message: error.message || 'Failed to generate AI plan',
            })
          );
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  Object.assign(process.env, env);

  return {
    plugins: [react(), tailwindcss(), aiDevApiPlugin()],
    build: {
      rollupOptions: {
        output: {
          manualChunks: {
            react: ['react', 'react-dom', 'react-router-dom'],
            motion: ['framer-motion'],
            charts: ['recharts'],
            supabase: ['@supabase/supabase-js'],
          },
        },
      },
    },
  };
});
