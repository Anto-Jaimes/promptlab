import { useEffect, useState } from 'preact/hooks';

type AIModel = 'Gemini' | 'Claude' | 'ChatGPT' | 'DeepSeek';

interface PromptTemplate {
  id: string;
  title: string;
  category: string;
  model: AIModel;
  template: string;
  variables: string[];
  runs: number;
}

interface RunResult {
  promptId: string;
  model: AIModel;
  renderedPrompt: string;
  estimatedTokens: number;
  latencyMs: number;
  simulatedOutput: string;
}

const MODELS: ('Todos' | AIModel)[] = ['Todos', 'Gemini', 'Claude', 'ChatGPT', 'DeepSeek'];

const MODEL_COLORS: Record<AIModel, string> = {
  Gemini: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
  Claude: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
  ChatGPT: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  DeepSeek: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
};

export function App() {
  const [prompts, setPrompts] = useState<PromptTemplate[]>([]);
  const [selected, setSelected] = useState<PromptTemplate | null>(null);
  const [modelFilter, setModelFilter] = useState<'Todos' | AIModel>('Todos');
  const [search, setSearch] = useState('');

  const [varValues, setVarValues] = useState<Record<string, string>>({});
  const [runResult, setRunResult] = useState<RunResult | null>(null);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Desarrollo');
  const [newModel, setNewModel] = useState<AIModel>('Gemini');
  const [newTemplate, setNewTemplate] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  async function loadPrompts() {
    const qs = new URLSearchParams();
    if (modelFilter !== 'Todos') qs.set('model', modelFilter);
    if (search.trim()) qs.set('search', search.trim());
    const res = await fetch(`/api/prompts${qs.toString() ? `?${qs.toString()}` : ''}`).then((r) =>
      r.json()
    );
    const list: PromptTemplate[] = res.data || [];
    setPrompts(list);
    if (!selected && list.length > 0) {
      setSelected(list[0]);
    }
  }

  useEffect(() => {
    void loadPrompts();
  }, [modelFilter, search]);

  async function handleRun() {
    if (!selected) return;
    const res = await fetch(`/api/prompts/${selected.id}/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ values: varValues }),
    }).then((r) => r.json());
    setRunResult(res.data || null);
    await loadPrompts();
  }

  async function handleCreate(e: Event) {
    e.preventDefault();
    if (!newTitle.trim() || !newTemplate.trim()) return;
    const res = await fetch('/api/prompts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: newTitle,
        category: newCategory,
        model: newModel,
        template: newTemplate,
      }),
    }).then((r) => r.json());
    if (res.data) {
      setSelected(res.data);
      setVarValues({});
      setRunResult(null);
      setNewTitle('');
      setNewTemplate('');
      setShowCreate(false);
      await loadPrompts();
    }
  }

  return (
    <div class="min-h-screen bg-slate-950 text-slate-100">
      <header class="border-b border-slate-800/80 bg-slate-900/70 backdrop-blur">
        <div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-6 py-4">
          <div class="flex items-center gap-3">
            <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500 text-sm font-bold text-slate-950 shadow-lg shadow-amber-500/20">
              AI
            </div>
            <div>
              <h1 class="text-xl font-bold tracking-tight text-white">PromptLab</h1>
              <p class="text-xs text-slate-400">
                Preact + Tailwind CSS · Hono Edge/Node API · AI Prompt Studio
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowCreate(!showCreate)}
            class="rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
          >
            {showCreate ? 'Cerrar formulario' : '+ Nueva plantilla'}
          </button>
        </div>
      </header>

      <main class="mx-auto max-w-7xl px-6 py-6">
        {showCreate && (
          <form
            onSubmit={handleCreate}
            class="mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-amber-500/30 bg-slate-900 p-5 md:grid-cols-3"
          >
            <input
              type="text"
              required
              value={newTitle}
              onInput={(e) => setNewTitle((e.target as HTMLInputElement).value)}
              placeholder="Título de la plantilla"
              class="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500"
            />
            <input
              type="text"
              value={newCategory}
              onInput={(e) => setNewCategory((e.target as HTMLInputElement).value)}
              placeholder="Categoría (Desarrollo, Testing...)"
              class="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500"
            />
            <select
              value={newModel}
              onChange={(e) => setNewModel((e.target as HTMLSelectElement).value as AIModel)}
              class="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500"
            >
              <option value="Gemini">Gemini</option>
              <option value="Claude">Claude</option>
              <option value="ChatGPT">ChatGPT</option>
              <option value="DeepSeek">DeepSeek</option>
            </select>
            <textarea
              required
              rows={3}
              value={newTemplate}
              onInput={(e) => setNewTemplate((e.target as HTMLTextAreaElement).value)}
              placeholder="Escribe tu prompt usando variables como {{tema}} o {{lenguaje}}..."
              class="rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white outline-none focus:border-amber-500 md:col-span-3"
            />
            <div class="md:col-span-3 flex justify-end">
              <button
                type="submit"
                class="rounded-xl bg-amber-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
              >
                Guardar plantilla
              </button>
            </div>
          </form>
        )}

        {/* Filters */}
        <div class="mb-6 flex flex-wrap items-center justify-between gap-3">
          <input
            type="text"
            value={search}
            onInput={(e) => setSearch((e.target as HTMLInputElement).value)}
            placeholder="Buscar plantillas de prompts..."
            class="w-full max-w-sm rounded-xl border border-slate-800 bg-slate-900 px-4 py-2 text-sm text-white outline-none focus:border-amber-500"
          />

          <div class="flex flex-wrap gap-2">
            {MODELS.map((m) => (
              <button
                key={m}
                onClick={() => setModelFilter(m)}
                class={`rounded-xl border px-3.5 py-1.5 text-xs font-medium transition ${
                  modelFilter === m
                    ? 'border-amber-500 bg-amber-500/20 text-amber-200'
                    : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        <div class="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Library */}
          <section class="space-y-3 lg:col-span-5">
            {prompts.map((p) => (
              <button
                key={p.id}
                onClick={() => {
                  setSelected(p);
                  setVarValues({});
                  setRunResult(null);
                }}
                class={`w-full rounded-2xl border p-4 text-left transition ${
                  selected?.id === p.id
                    ? 'border-amber-500 bg-amber-500/10'
                    : 'border-slate-800 bg-slate-900/70 hover:border-slate-700'
                }`}
              >
                <div class="flex items-center justify-between gap-2">
                  <span
                    class={`rounded-md border px-2 py-0.5 text-[11px] font-semibold ${MODEL_COLORS[p.model]}`}
                  >
                    {p.model}
                  </span>
                  <span class="text-[11px] text-slate-400">{p.runs} ejecuciones</span>
                </div>
                <h2 class="mt-2 text-sm font-bold text-white">{p.title}</h2>
                <p class="mt-1 line-clamp-2 text-xs text-slate-400">{p.template}</p>
              </button>
            ))}
          </section>

          {/* Playground */}
          <section class="lg:col-span-7">
            {selected ? (
              <div class="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-5">
                <div class="flex items-center justify-between">
                  <div>
                    <h2 class="text-base font-bold text-white">{selected.title}</h2>
                    <p class="text-xs text-slate-400">
                      {selected.category} · Modelo objetivo: {selected.model}
                    </p>
                  </div>
                </div>

                <pre class="whitespace-pre-wrap rounded-xl border border-slate-800 bg-slate-950 p-4 text-xs text-slate-300">
                  {selected.template}
                </pre>

                {selected.variables.length > 0 && (
                  <div class="space-y-2.5">
                    <p class="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Variables detectadas
                    </p>
                    <div class="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      {selected.variables.map((v) => (
                        <input
                          key={v}
                          type="text"
                          value={varValues[v] || ''}
                          onInput={(e) =>
                            setVarValues({
                              ...varValues,
                              [v]: (e.target as HTMLInputElement).value,
                            })
                          }
                          placeholder={`Valor para {{${v}}}`}
                          class="rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white outline-none focus:border-amber-500"
                        />
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={() => void handleRun()}
                  class="w-full rounded-xl bg-amber-500 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-amber-400"
                >
                  Probar Prompt ({selected.model})
                </button>

                {runResult && (
                  <div class="space-y-3 rounded-xl border border-emerald-500/30 bg-slate-950 p-4">
                    <div class="flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span class="font-bold text-emerald-400">Resultado ({runResult.model})</span>
                      <span class="text-slate-400">
                        ~{runResult.estimatedTokens} tokens · {runResult.latencyMs} ms
                      </span>
                    </div>
                    <pre class="whitespace-pre-wrap text-xs text-slate-300">
                      {runResult.renderedPrompt}
                    </pre>
                    <div class="border-t border-slate-800 pt-3">
                      <pre class="whitespace-pre-wrap text-xs text-amber-200">
                        {runResult.simulatedOutput}
                      </pre>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div class="rounded-2xl border border-slate-800 bg-slate-900/50 p-10 text-center text-sm text-slate-500">
                Selecciona una plantilla para probarla.
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
