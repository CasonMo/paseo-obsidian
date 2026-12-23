import { defineTranslations } from "@getpaseo/plugin/client";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const LOCALES = {
  en: "i18n-en.json",
  "zh-CN": "i18n-zh.json",
  fr: "i18n-fr.json",
};
const PLURAL = /_(zero|one|two|few|many|other)$/;

function loadCatalogs() {
  return Object.fromEntries(Object.entries(LOCALES).map(([tag, file]) => [
    tag, JSON.parse(fs.readFileSync(new URL(file, import.meta.url), "utf8")),
  ]));
}

function validateKeys(tag, dict, englishKeys) {
  const { pluralCategories } = new Intl.PluralRules(tag).resolvedOptions();
  const expected = new Set();
  for (const key of englishKeys) {
    if (PLURAL.test(key)) {
      for (const category of pluralCategories) expected.add(key.replace(PLURAL, "_" + category));
    } else {
      expected.add(key);
    }
  }
  const missing = [...expected].filter((key) => !Object.hasOwn(dict, key));
  const extra = Object.keys(dict).filter((key) => !expected.has(key));
  const problems = [];
  if (missing.length) problems.push(`MISSING: ${missing.join(", ")}`);
  if (extra.length) problems.push(`EXTRA: ${extra.join(", ")}`);
  if (problems.length) throw new Error(`[${tag}] ${problems.join("; ")}`);
}

function nest(tag, dict) {
  const root = Object.create(null);
  for (const [key, value] of Object.entries(dict)) {
    if (typeof value !== "string") throw new Error(`[${tag}] EXPECTED-STRING: ${key}`);
    const parts = key.split(".");
    let node = root;
    for (const part of parts.slice(0, -1)) node = node[part] ??= Object.create(null);
    node[parts.at(-1)] = value;
  }
  return root;
}

export function renderResources(catalogs = loadCatalogs()) {
  const englishKeys = Object.keys(catalogs.en);
  const resources = {};
  for (const [tag, dict] of Object.entries(catalogs)) {
    validateKeys(tag, dict, englishKeys);
    resources[tag] = nest(tag, dict);
  }
  defineTranslations({ resources });

  const entries = Object.entries(resources).map(([tag, resource]) => {
    const name = tag === "en" ? tag : JSON.stringify(tag);
    return `  ${name}: ${JSON.stringify(resource, null, 2)},`;
  });
  const header =
    "// 由 tools/i18n-build.mjs 生成（node tools/i18n-build.mjs），源为 tools/i18n-*.json；请勿手改。\n" +
    `// 多语言 catalog（${Object.keys(resources).join(", ")}；按 key 路径嵌套，与调用点 t() 对应）。\n`;
  return `${header}export const resources = {\n${entries.join("\n")}\n} as const;\n`;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const catalogs = loadCatalogs();
  fs.writeFileSync(new URL("../client/i18n-resources.ts", import.meta.url), renderResources(catalogs));
  console.log("resources written:", Object.entries(catalogs).map(([tag, dict]) =>
    `${Object.keys(dict).length} ${tag} keys`).join(", "));
}
