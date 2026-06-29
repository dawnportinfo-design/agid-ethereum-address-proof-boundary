const fs = require('node:fs');
const path = require('node:path');

const required = new Set([
  'ethereum-anchor.schema.json',
  'verifier-policy-anchor.schema.json',
]);

const files = fs.readdirSync('specs').filter((file) => file.endsWith('.schema.json'));
for (const file of files) {
  required.delete(file);
  const parsed = JSON.parse(fs.readFileSync(path.join('specs', file), 'utf8'));
  if (!parsed.$schema || !parsed.title || parsed.type !== 'object') {
    throw new Error(`Invalid schema header: ${file}`);
  }
}

if (required.size > 0) {
  throw new Error(`Missing schema(s): ${Array.from(required).join(', ')}`);
}

console.log(`Verified ${files.length} schema file(s).`);

