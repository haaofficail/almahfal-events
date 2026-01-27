import fs from 'fs';

const content = fs.readFileSync('drizzle/schema.ts', 'utf8');
const lines = content.split('\n');
const exports = {};

lines.forEach((line, idx) => {
  const match = line.match(/^export const (\w+)\s*=/);
  if (match) {
    const name = match[1];
    if (!exports[name]) exports[name] = [];
    exports[name].push(idx + 1);
  }
});

Object.entries(exports).filter(([k, v]) => v.length > 1).forEach(([k, v]) => {
  console.log(k + ': lines ' + v.join(', '));
});

console.log('Total unique exports:', Object.keys(exports).length);
