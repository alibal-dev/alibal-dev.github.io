// Sayfada gösterilen kodu, örnekleri gerçekten çalıştıran rules.ts dosyasından üretir.
// `--check` yalnızca karşılaştırır; ikisi ayrışmışsa hata verir.
import { readFileSync, writeFileSync } from 'node:fs';

const folder = new URL('../src/app/sections/platform/', import.meta.url);
const target = new URL('rules.source.ts', folder);
const read = (url) => readFileSync(url, 'utf8').replace(/\r\n/g, '\n');
const parts = read(new URL('rules.ts', folder)).split(/^\/\/ # (\w+)\n/m).slice(1);
let out = '// Bu dosya scripts/rule-source.mjs ile üretilir, elle değiştirme.\nexport const ruleSource: Record<string, string> = {\n';
for (let i = 0; i < parts.length; i += 2) out += `  ${parts[i]}: ${JSON.stringify(parts[i + 1].trim().replaceAll('export ', ''))},\n`;
out += '};\n';

if (!process.argv.includes('--check')) writeFileSync(target, out);
else if (read(target) !== out) {
  console.error('rules.source.ts güncel değil: node scripts/rule-source.mjs');
  process.exit(1);
}
