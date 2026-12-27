// Read audit candidates, not the computed cascade. Keep every declaration
// for cross-file reports and expose the winning value within each rule to tests.
function scan(text, delimiters, visit) {
  let quote = '', depth = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === '\\') { i++; continue; }
    if (quote) { if (ch === quote) quote = ''; continue; }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === '(' || ch === '[') { depth++; continue; }
    if (ch === ')' || ch === ']') { depth = Math.max(0, depth - 1); continue; }
    if (!depth && delimiters.includes(ch)) visit(ch, i);
  }
}

function selectors(header) {
  const list = [];
  let from = 0;
  scan(header, ',', (_, i) => {
    list.push(header.slice(from, i).trim());
    from = i + 1;
  });
  list.push(header.slice(from).trim());
  return list.filter(Boolean);
}

function record(node, text) {
  if (!node?.declarations) return;
  const colon = text.indexOf(':');
  if (colon < 1) return;
  const name = text.slice(0, colon).trim();
  const property = name.startsWith('--') ? name : name.toLowerCase();
  const value = text.slice(colon + 1).trim();
  if (!property || !value) return;
  const important = /!\s*important\s*$/i.test(value);
  node.entries.push({property, value});
  if (important || !node.declarations[property]?.important) {
    node.declarations[property] = {value, important};
  }
}

export function ruleBlocks(source) {
  // Leave quoted comment markers alone and preserve line numbers.
  const clean = source.replace(/"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|\/\*[\s\S]*?\*\//g,
    token => token.startsWith('/*') ? token.replace(/[^\n]/g, ' ') : token);
  const blocks = [], stack = [];
  let from = 0, line = 1, cursor = 0;
  scan(clean, '{};', (ch, i) => {
    const segment = clean.slice(from, i);
    const parent = stack.at(-1);
    if (ch === '{') {
      const start = from + segment.search(/\S|$/);
      while (cursor < start) if (clean[cursor++] === '\n') line++;
      const header = segment.trim();
      const rule = header && !header.startsWith('@');
      const node = {header};
      if (rule && !stack.some(item => /^@(?:-\w+-)?keyframes\b/i.test(item.header))) {
        const block = {
          selector:header, selectors:selectors(header), line,
          context:stack.map(item => item.header).join(' > '),
          declarations:Object.create(null), entries:[]
        };
        node.block = block;
        blocks.push(block);
      }
      stack.push(node);
    } else {
      record(parent?.block, segment);
      if (ch === '}') stack.pop();
    }
    from = i + 1;
  });
  return blocks;
}
