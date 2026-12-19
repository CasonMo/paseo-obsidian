// 由 tools/i18n-en.json、tools/i18n-zh.json、tools/i18n-fr.json 生成 client/i18n-resources.ts。
// 运行：node tools/i18n-build.mjs
// 校验：key 双向齐全（en 的复数变体 _zero/_one/_two/_few/_many 允许非 en 语言缺省，但必须有 _other）、
// 插值占位符一致；按 key 路径嵌套（SDK 要求顶层 key 不含点）。
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const en = JSON.parse(fs.readFileSync(path.join(root, "tools", "i18n-en.json"), "utf8"));
const LOCALES = [
  { tag: "zh-CN", file: "i18n-zh.json" },
  { tag: "fr", file: "i18n-fr.json" },
];

const PLURAL = /_(zero|one|two|few|many|other)$/;
const pluralOther = (k) => `${k.replace(PLURAL, "")}_other`;
const ph = (s) => (s.match(/\{\{[a-zA-Z]+\}\}/g) || []).sort().join(",");

const nest = (flat) => {
  const out = {};
  for (const [k, v] of Object.entries(flat)) {
    const parts = k.split(".");
    let node = out;
    for (const p of parts.slice(0, -1)) node = node[p] ??= {};
    node[parts[parts.length - 1]] = v;
  }
  return out;
};
const ser = (o) => JSON.stringify(o, null, 2);

const loaded = [];
for (const { tag, file } of LOCALES) {
  const dict = JSON.parse(fs.readFileSync(path.join(root, "tools", file), "utf8"));
  const missing = Object.keys(dict).filter((k) => !(k in en));
  const extra = Object.keys(en).filter((k) => !(k in dict) && !(PLURAL.test(k) && pluralOther(k) in dict));
  if (missing.length || extra.length) {
    console.error(`[${tag}] MISSING`, missing, "EXTRA", extra);
    process.exit(1);
  }
  const bad = Object.keys(en).filter((k) => {
    const counterpart = dict[k] ?? (PLURAL.test(k) ? dict[pluralOther(k)] : undefined);
    return counterpart !== undefined && ph(counterpart) !== ph(en[k]);
  });
  if (bad.length) {
    console.error(`[${tag}] PLACEHOLDER-MISMATCH`, bad);
    process.exit(1);
  }
  loaded.push({ tag, dict });
}

const entries = [
  `  en: ${ser(nest(en))},`,
  ...loaded.map(({ tag, dict }) => `  ${JSON.stringify(tag)}: ${ser(nest(dict))},`),
].join("\n");

const header =
  "// 由 tools/i18n-build.mjs 生成（node tools/i18n-build.mjs），源为 tools/i18n-*.json；请勿手改。\n" +
  `// 多语言 catalog（en, ${loaded.map((l) => l.tag).join(", ")}；按 key 路径嵌套，与调用点 t() 对应）。\n`;

fs.writeFileSync(
  path.join(root, "client", "i18n-resources.ts"),
  `${header}export const resources = {\n${entries}\n} as const;\n`,
);
console.log(
  "resources written:",
  Object.keys(en).length,
  "en keys,",
  loaded.map(({ tag, dict }) => `${Object.keys(dict).length} ${tag} keys`).join(", "),
);
