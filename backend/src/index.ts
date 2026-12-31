import { serve } from '@hono/node-server';
import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { AIModel, promptStore } from './store/promptStore';

const app = new Hono();
const ALLOWED_MODELS: AIModel[] = ['Gemini', 'Claude', 'ChatGPT', 'DeepSeek'];

app.use('/api/*', cors());

app.get('/api/health', (c) =>
  c.json({
    status: 'ok',
    service: 'promptlab-hono-backend',
    timestamp: new Date().toISOString(),
  })
);

app.get('/api/prompts', (c) => {
  const category = c.req.query('category');
  const model = c.req.query('model');
  const search = c.req.query('search');
  const data = promptStore.list({ category, model, search });
  return c.json({ data, count: data.length });
});

app.post('/api/prompts', async (c) => {
  const body = await c.req.json<{
    title?: string;
    category?: string;
    model?: AIModel;
    template?: string;
  }>();

  if (!body?.title?.trim() || !body?.template?.trim()) {
    return c.json({ error: 'Título y plantilla son obligatorios' }, 400);
  }

  const model: AIModel =
    body.model && ALLOWED_MODELS.includes(body.model) ? body.model : 'Gemini';

  const created = promptStore.create({
    title: body.title,
    category: body.category || 'General',
    model,
    template: body.template,
  });

  return c.json({ data: created }, 201);
});

app.post('/api/prompts/:id/run', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json<{ values?: Record<string, string> }>().catch(() => ({ values: {} }));
  const result = promptStore.run(id, body.values || {});
  if (!result) {
    return c.json({ error: 'Prompt no encontrado' }, 404);
  }
  return c.json({ data: result });
});

app.delete('/api/prompts/:id', (c) => {
  const deleted = promptStore.remove(c.req.param('id'));
  if (!deleted) {
    return c.json({ error: 'Prompt no encontrado' }, 404);
  }
  return c.body(null, 204);
});

const PORT = Number(process.env.PORT) || 4006;
serve({ fetch: app.fetch, port: PORT }, () => {
  console.log(`PromptLab Hono API running on http://localhost:${PORT}`);
});
