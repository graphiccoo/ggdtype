/*
 * Solo lectura. Se pega en `use_figma` (MCP de Figma) sobre el archivo de
 * Pronto, fileKey PCTIUMrs0ImVqiETl3EyxK; lo que devuelve sustituye a
 * src/casos/pronto/tokens/figma-export.json. Después,
 * node scripts/tokens-pronto.mjs.
 *
 * La segunda parte, al final, saca los estilos de texto de la librería
 * publicada que usan los frames, y sustituye a figma-libreria.json.
 */
const hex = c => '#' + [c.r, c.g, c.b].map(v => Math.round(v * 255).toString(16).padStart(2, '0')).join('').toUpperCase() + (c.a !== undefined && c.a < 1 ? Math.round(c.a * 255).toString(16).padStart(2, '0').toUpperCase() : '');
const cols = await figma.variables.getLocalVariableCollectionsAsync();
const out = { collections: [], textStyles: [], effectStyles: [] };
/* Solo el sistema: Sitio y Visor son de la recreación del visor en Figma. */
const SISTEMA = ['Primitives', 'Color', 'Spacing', 'Typography'];
for (const col of cols.filter((c) => SISTEMA.includes(c.name))) {
  const c = { name: col.name, modes: col.modes.map(m => m.name), variables: [] };
  for (const id of col.variableIds) {
    const v = await figma.variables.getVariableByIdAsync(id);
    const values = {};
    for (const m of col.modes) {
      const raw = v.valuesByMode[m.modeId];
      if (raw && raw.type === 'VARIABLE_ALIAS') {
        const t = await figma.variables.getVariableByIdAsync(raw.id);
        values[m.name] = { alias: t.name, aliasWeb: t.codeSyntax.WEB || null };
      } else if (raw && typeof raw === 'object' && 'r' in raw) values[m.name] = hex(raw);
      else values[m.name] = raw;
    }
    c.variables.push({ name: v.name, type: v.resolvedType, web: v.codeSyntax.WEB || null, scopes: v.scopes, values });
  }
  out.collections.push(c);
}
for (const s of (await figma.getLocalTextStylesAsync()).filter((s) => !s.name.startsWith('Visor/'))) out.textStyles.push({ name: s.name, font: s.fontName, size: s.fontSize, lineHeight: s.lineHeight, letterSpacing: s.letterSpacing, paragraphSpacing: s.paragraphSpacing, textDecoration: s.textDecoration, bound: Object.keys(s.boundVariables || {}) });
for (const s of await figma.getLocalEffectStylesAsync()) out.effectStyles.push({ name: s.name, effects: s.effects.map(e => ({ type: e.type, color: e.color ? hex(e.color) : null, offset: e.offset, radius: e.radius, spread: e.spread })) });
return out;

/* Librería (en otra llamada):
const raiz = await figma.getNodeByIdAsync('4040:11955');
let p = raiz; while (p && p.type !== 'PAGE') p = p.parent;
await figma.setCurrentPageAsync(p);
const nodos = [raiz, await figma.getNodeByIdAsync('4131:13243')].filter(Boolean);
const vistos = new Map();
for (const n of nodos) for (const t of n.findAllWithCriteria({ types: ['TEXT'] })) {
  const id = t.textStyleId; if (!id || id === figma.mixed || vistos.has(id)) continue;
  const s = await figma.getStyleByIdAsync(id); if (!s || !s.remote) continue;
  vistos.set(id, { name: s.name, font: s.fontName, size: s.fontSize, lineHeight: s.lineHeight, letterSpacing: s.letterSpacing, paragraphSpacing: s.paragraphSpacing, textDecoration: s.textDecoration, key: s.key });
}
return { libreriaTextStyles: [...vistos.values()] };
*/
