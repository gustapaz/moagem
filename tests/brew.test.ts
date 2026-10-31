import { it, expect } from "vitest";
import {
  defaultParams,
  recipe,
  methods,
  validParams,
  fresh,
  begin,
  tick,
  toggleTimer,
  advance,
  parseData,
  exportText,
  key,
} from "../lib/brew";
it("calcula água e distribui as etapas sem perder ou duplicar volume", () => {
  for (const method of methods)
    for (const grams of [5, 21, 60])
      for (const strength of ["light", "balanced", "strong"] as const) {
        const r = recipe({ method: method.id, grams, strength });
        expect(r.water).toBe(grams * r.ratio);
        expect(r.steps.reduce((n, s) => n + s.amount, 0)).toBe(r.water);
        expect(r.steps[2].total).toBe(r.water);
      }
});
it("faz a prensa receber toda a água na primeira etapa", () => {
  expect(
    recipe({ ...defaultParams(), method: "press" }).steps.map((s) => s.amount),
  ).toEqual([300, 0, 0]);
});
it("valida limites e combinações antes de calcular", () => {
  expect(validParams(defaultParams())).toBe(true);
  expect(validParams({ ...defaultParams(), grams: 0 })).toBe(false);
  expect(validParams({ ...defaultParams(), grams: 61 })).toBe(false);
  expect(validParams({ ...defaultParams(), grams: 5.5 })).toBe(false);
});
it("timer usa prazo absoluto e não avança de etapa sozinho", () => {
  const b = toggleTimer(begin(defaultParams()), 1000);
  expect(b.deadline).toBe(31000);
  const n = tick(b, 90000);
  expect(n.left).toBe(0);
  expect(n.deadline).toBeNull();
  expect(n.phase).toBe(0);
  expect(tick(n, 99999)).toBe(n);
});
it("pausa e retoma sem incluir o intervalo pausado", () => {
  let b = toggleTimer(begin(defaultParams()), 1000);
  b = toggleTimer(b, 6000);
  expect(b.left).toBe(25);
  expect(b.deadline).toBeNull();
  b = toggleTimer(b, 100000);
  expect(b.deadline).toBe(125000);
});
it("marca avanço antecipado e preserva esse registro nas etapas seguintes", () => {
  const b = advance(begin(defaultParams()))!;
  expect(b.manual).toBe(true);
  expect(b.phase).toBe(1);
  expect(b.left).toBe(60);
  expect(advance(b)!.manual).toBe(true);
  expect(advance(advance(b)!)).toBeNull();
});
it("não marca como antecipado quando o tempo da etapa foi percorrido", () => {
  const b = tick(toggleTimer(begin(defaultParams()), 1000), 31000);
  expect(advance(b)!.manual).toBe(false);
});
it("restaura guia ativo e receitas sem duplicação", () => {
  const d = {
    ...fresh(),
    favorites: [defaultParams()],
    active: toggleTimer(begin(defaultParams()), 1000),
  };
  expect(parseData(JSON.stringify(d))).toEqual(d);
  expect(key(defaultParams())).toBe("paper:20:balanced");
});
it.each([
  null,
  "",
  "null",
  "{}",
  "{",
  JSON.stringify({
    ...fresh(),
    preferences: { ...defaultParams(), grams: 100 },
  }),
  JSON.stringify({ ...fresh(), favorites: [defaultParams(), defaultParams()] }),
  JSON.stringify({ ...fresh(), memo: "x".repeat(601) }),
  JSON.stringify({
    ...fresh(),
    active: { ...begin(defaultParams()), phase: 3 },
  }),
])("recusa estado inválido %s", (raw) => expect(parseData(raw)).toBeNull());
it("exporta apenas registros reais e mantém notas literais", () => {
  const d = { ...fresh(), memo: "<b>Meu café</b>" };
  expect(exportText(d)).toContain("Nenhum preparo concluído.");
  expect(exportText(d)).toContain("<b>Meu café</b>");
});
