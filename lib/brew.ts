export type Params = {
  method: "paper" | "press";
  grams: number;
  strength: "light" | "balanced" | "strong";
};
export const methods = [
  {
    id: "paper",
    name: "Coado no papel",
    number: "01",
    photo: "filter",
    alt: "Café sendo preparado em um filtro sobre uma mesa de madeira.",
    grind: "Média",
    temperature: "92–96 °C",
    body: "Limpo, delicado, com espaço para perceber as notas.",
    description:
      "Água passando pelo café e pelo papel. Uma receita em três movimentos, para ajustar ao seu gosto.",
    ratios: { light: 17, balanced: 16, strong: 14 },
    steps: [
      {
        name: "Acordar o café",
        duration: 30,
        fraction: 0.18,
        text: "Com o filtro já enxaguado e o café nivelado, molhe toda a superfície. Espere a água encontrar o pó.",
      },
      {
        name: "Encontrar o ritmo",
        duration: 60,
        fraction: 0.62,
        text: "Despeje devagar, em círculos pequenos. Evite jogar água diretamente nas bordas do papel.",
      },
      {
        name: "Deixar passar",
        duration: 90,
        fraction: 1,
        text: "Complete a água e deixe escorrer. O tempo é uma referência: observe o fluxo e ajuste a moagem na próxima vez.",
      },
    ],
  },
  {
    id: "press",
    name: "Prensa francesa",
    number: "02",
    photo: "press",
    alt: "Prensa francesa com café sobre uma mesa de madeira.",
    grind: "Grossa",
    temperature: "92–96 °C",
    body: "Mais corpo, textura presente e óleos na xícara.",
    description:
      "O café fica em contato com a água antes de ser separado pelo êmbolo. Simples, encorpado e sem papel.",
    ratios: { light: 16, balanced: 15, strong: 13 },
    steps: [
      {
        name: "Misturar com calma",
        duration: 45,
        fraction: 1,
        text: "Coloque o café na prensa aquecida e adicione toda a água. Misture suavemente para molhar o pó por igual.",
      },
      {
        name: "Dar tempo ao tempo",
        duration: 195,
        fraction: 1,
        text: "Aguarde a infusão. Posicione a tampa sem pressionar o êmbolo. A extração acontece durante esse contato.",
      },
      {
        name: "Separar e servir",
        duration: 15,
        fraction: 1,
        text: "Pressione o êmbolo lentamente e sirva tudo em outra jarra ou nas xícaras, para não prolongar o contato com o pó.",
      },
    ],
  },
] as const;
export const defaultParams = (): Params => ({
  method: "paper",
  grams: 20,
  strength: "balanced",
});
export function validParams(p: unknown): p is Params {
  const a = p as Params;
  return (
    !!a &&
    ["paper", "press"].includes(a.method) &&
    Number.isInteger(a.grams) &&
    a.grams >= 5 &&
    a.grams <= 60 &&
    ["light", "balanced", "strong"].includes(a.strength)
  );
}
export function recipe(p: Params) {
  const method = methods.find((m) => m.id === p.method)!;
  const ratio = method.ratios[p.strength],
    water = p.grams * ratio;
  let previous = 0;
  const steps = method.steps.map((s) => {
    const total = Math.round(water * s.fraction),
      amount = total - previous;
    previous = total;
    return { ...s, total, amount };
  });
  return {
    method,
    ratio,
    water,
    steps,
    totalTime: steps.reduce((n, s) => n + s.duration, 0),
  };
}
export type Brew = {
  params: Params;
  phase: number;
  left: number;
  deadline: number | null;
  manual: boolean;
};
export type RecordItem = {
  id: string;
  params: Params;
  at: number;
  rating: number;
  manual: boolean;
};
export type Data = {
  version: 1;
  preferences: Params;
  favorites: Params[];
  history: RecordItem[];
  memo: string;
  active: Brew | null;
};
export const fresh = (): Data => ({
  version: 1,
  preferences: defaultParams(),
  favorites: [],
  history: [],
  memo: "",
  active: null,
});
export function begin(p: Params): Brew {
  return {
    params: { ...p },
    phase: 0,
    left: recipe(p).steps[0].duration,
    deadline: null,
    manual: false,
  };
}
export function tick(b: Brew, now: number): Brew {
  if (b.deadline === null) return b;
  const left = Math.max(
    0,
    Math.min(
      recipe(b.params).steps[b.phase].duration,
      Math.ceil((b.deadline - now) / 1000),
    ),
  );
  if (left === b.left && left > 0) return b;
  return { ...b, left, deadline: left === 0 ? null : b.deadline };
}
export function toggleTimer(b: Brew, now: number): Brew {
  const n = tick(b, now);
  if (n.left === 0) return n;
  return { ...n, deadline: n.deadline === null ? now + n.left * 1000 : null };
}
export function advance(b: Brew): Brew | null {
  if (b.phase === 2) return null;
  const phase = b.phase + 1;
  return {
    ...b,
    phase,
    left: recipe(b.params).steps[phase].duration,
    deadline: null,
    manual: b.manual || b.left > 0,
  };
}
export const key = (p: Params) => `${p.method}:${p.grams}:${p.strength}`;
export const time = (n: number) =>
  `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
export function parseData(raw: string | null): Data | null {
  try {
    if (!raw || raw.length > 30000) return null;
    const d = JSON.parse(raw);
    if (
      d.version !== 1 ||
      !validParams(d.preferences) ||
      !Array.isArray(d.favorites) ||
      d.favorites.length > 12 ||
      d.favorites.some((p: unknown) => !validParams(p)) ||
      new Set(d.favorites.map(key)).size !== d.favorites.length ||
      typeof d.memo !== "string" ||
      d.memo.length > 600 ||
      !Array.isArray(d.history) ||
      d.history.length > 30
    )
      return null;
    if (
      d.history.some(
        (h: RecordItem) =>
          !h ||
          typeof h.id !== "string" ||
          h.id.length > 80 ||
          !validParams(h.params) ||
          !Number.isSafeInteger(h.at) ||
          h.at <= 0 ||
          !Number.isInteger(h.rating) ||
          h.rating < 0 ||
          h.rating > 5 ||
          typeof h.manual !== "boolean",
      ) ||
      new Set(d.history.map((h: RecordItem) => h.id)).size !== d.history.length
    )
      return null;
    if (d.active !== null) {
      const b = d.active;
      if (
        !b ||
        !validParams(b.params) ||
        !Number.isInteger(b.phase) ||
        b.phase < 0 ||
        b.phase > 2 ||
        !Number.isInteger(b.left) ||
        b.left < 0 ||
        b.left > recipe(b.params).steps[b.phase].duration ||
        typeof b.manual !== "boolean" ||
        (b.deadline !== null &&
          (!Number.isSafeInteger(b.deadline) ||
            b.deadline <= 0 ||
            b.left === 0))
      )
        return null;
    }
    return d;
  } catch {
    return null;
  }
}
export function exportText(d: Data) {
  return `MOAGEM · Caderno de preparo\n\n${d.history.map((h) => `${new Date(h.at).toLocaleString("pt-BR")} · ${recipe(h.params).method.name}\n${h.params.grams} g / ${recipe(h.params).water} ml · 1:${recipe(h.params).ratio}\n${h.rating ? `${h.rating}/5 no seu gosto` : "Sem avaliação"} · ${h.manual ? "Etapas avançadas manualmente" : "Tempos do guia percorridos"}`).join("\n\n") || "Nenhum preparo concluído."}\n\nSUAS NOTAS\n${d.memo || "Sem anotações."}\n\nReceitas de referência, ajustáveis ao café e ao equipamento.\nhttps://gustapaz.github.io/moagem/`;
}
