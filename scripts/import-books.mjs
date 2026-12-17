import fs from 'node:fs';

const [, , input = 'data/LEDGER_Lulu_Fields.csv', output = 'src/data/content.json'] = process.argv;
const text = fs.readFileSync(input, 'utf8');

function parse(s) {
  const rows = [];
  let row = [], f = '', q = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) {
      if (c === '"') { if (s[i + 1] === '"') { f += '"'; i++; } else q = false; }
      else f += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(f); f = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && s[i + 1] === '\n') i++;
      row.push(f); f = ''; rows.push(row); row = [];
    } else f += c;
  }
  if (f || row.length) { row.push(f); rows.push(row); }
  return rows.filter((r) => r.length > 1);
}

const [header, ...rows] = parse(text);
const col = Object.fromEntries(header.map((h, i) => [h.trim(), i]));
const list = (v) => v.split(',').map((x) => x.trim()).filter(Boolean);
const out = {};
for (const r of rows) {
  out[String(Number(r[col['Book']]))] = {
    description: r[col['Description']].trim(),
    keywords: list(r[col['Keywords']]),
    toc: list(r[col['Table of contents']]),
    seoTitle: r[col['SEO title']].trim(),
    seoDescription: r[col['SEO description']].trim(),
  };
}
fs.mkdirSync('src/data', { recursive: true });
fs.writeFileSync(output, JSON.stringify(out, null, 2) + '\n');
console.log(`Wrote ${Object.keys(out).length} books to ${output}`);
