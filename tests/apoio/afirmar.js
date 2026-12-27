// Substituto mínimo de node:assert/strict para tests/navegador.html.
const ok = (v, m) => { if (!v) throw new Error(m ?? 'esperava verdadeiro'); };
const equal = (a, b, m) => ok(Object.is(a, b), m ?? `${a} diferente de ${b}`);
const ordenado = (v) => JSON.stringify(v, (_, o) => (o && typeof o === 'object' && !Array.isArray(o) ? Object.fromEntries(Object.entries(o).sort()) : o));
const deepEqual = (a, b, m) => equal(ordenado(a), ordenado(b), m);
export default { ok, equal, deepEqual };
