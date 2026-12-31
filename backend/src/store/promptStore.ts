import crypto from 'node:crypto';

export type AIModel = 'Gemini' | 'Claude' | 'ChatGPT' | 'DeepSeek';

export interface PromptTemplate {
  id: string;
  title: string;
  category: string;
  model: AIModel;
  template: string;
  variables: string[];
  runs: number;
  createdAt: string;
}

export function extractVariables(template: string): string[] {
  const matches = template.matchAll(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g);
  return Array.from(new Set(Array.from(matches, (m) => m[1])));
}

let prompts: PromptTemplate[] = [
  {
    id: 'prm-1',
    title: 'Revisor de Código Senior',
    category: 'Desarrollo',
    model: 'Claude',
    template:
      'Actúa como ingeniero senior en {{lenguaje}}. Revisa el siguiente fragmento enfocado en seguridad, rendimiento y legibilidad:\n\n{{codigo}}',
    variables: ['lenguaje', 'codigo'],
    runs: 14,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prm-2',
    title: 'Arquitecto de APIs REST y GraphQL',
    category: 'Arquitectura',
    model: 'Gemini',
    template:
      'Diseña los endpoints, modelos de datos y estrategia de caché en Redis para una aplicación de {{dominio}} con {{usuarios}} usuarios activos.',
    variables: ['dominio', 'usuarios'],
    runs: 9,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prm-3',
    title: 'Generador de Casos de Prueba',
    category: 'Testing',
    model: 'ChatGPT',
    template:
      'Genera pruebas unitarias y casos borde usando {{framework}} para la funcionalidad: {{funcionalidad}}.',
    variables: ['framework', 'funcionalidad'],
    runs: 11,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'prm-4',
    title: 'Optimizador de Consultas SQL',
    category: 'Bases de Datos',
    model: 'DeepSeek',
    template:
      'Analiza esta consulta en {{motor_sql}}, propone índices óptimos y reescríbela reduciendo latencia:\n\n{{consulta}}',
    variables: ['motor_sql', 'consulta'],
    runs: 7,
    createdAt: new Date().toISOString(),
  },
];

export const promptStore = {
  list(filters?: { category?: string; model?: string; search?: string }): PromptTemplate[] {
    let list = [...prompts];
    if (filters?.category && filters.category !== 'Todas') {
      list = list.filter((p) => p.category.toLowerCase() === filters.category!.toLowerCase());
    }
    if (filters?.model && filters.model !== 'Todos') {
      list = list.filter((p) => p.model.toLowerCase() === filters.model!.toLowerCase());
    }
    if (filters?.search && filters.search.trim()) {
      const q = filters.search.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.template.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    return list;
  },

  create(input: { title: string; category: string; model: AIModel; template: string }): PromptTemplate {
    const item: PromptTemplate = {
      id: `prm-${crypto.randomBytes(3).toString('hex')}`,
      title: input.title.trim(),
      category: input.category.trim() || 'General',
      model: input.model,
      template: input.template.trim(),
      variables: extractVariables(input.template),
      runs: 0,
      createdAt: new Date().toISOString(),
    };
    prompts.unshift(item);
    return item;
  },

  run(id: string, values: Record<string, string>) {
    const prompt = prompts.find((p) => p.id === id);
    if (!prompt) return null;

    let rendered = prompt.template;
    for (const v of prompt.variables) {
      const val = values[v]?.trim() || `[${v}]`;
      rendered = rendered.replace(new RegExp(`\\{\\{\\s*${v}\\s*\\}\\}`, 'g'), val);
    }

    prompt.runs += 1;
    const estimatedTokens = Math.max(12, Math.ceil(rendered.length / 4));

    return {
      promptId: prompt.id,
      model: prompt.model,
      renderedPrompt: rendered,
      estimatedTokens,
      latencyMs: 120 + (estimatedTokens % 90),
      simulatedOutput: `[${prompt.model} · Modo Demo]\nPrompt procesado correctamente (${estimatedTokens} tokens estimados).\n\nRecomendación generada:\n1. Estructura clara y contexto bien definido.\n2. Variables interpoladas: ${prompt.variables.join(', ') || 'ninguna'}.\n3. Listo para enviar a la API de ${prompt.model} en producción.`,
    };
  },

  remove(id: string): boolean {
    const before = prompts.length;
    prompts = prompts.filter((p) => p.id !== id);
    return prompts.length < before;
  },
};
