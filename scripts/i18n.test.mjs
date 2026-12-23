import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { renderResources } from "../tools/i18n-build.mjs";

const en = { "list.hits_one": "{{n}} match", "list.hits_other": "{{n}} matches" };
const fr = {
  "list.hits_one": "{{n}} résultat",
  "list.hits_many": "{{n}} résultats",
  "list.hits_other": "{{n}} résultats",
};

test("the committed resources match the validated catalogs", () => {
  const generated = readFileSync(new URL("../client/i18n-resources.ts", import.meta.url), "utf8");
  assert.ok(renderResources() === generated.replaceAll("\r\n", "\n"), "Run node tools/i18n-build.mjs");
});

test("plural categories follow the target language", () => {
  renderResources({ en, fr, "zh-CN": { "list.hits_other": "{{n}} 条结果" } });
  for (const key of Object.keys(fr)) {
    const incomplete = { ...fr };
    delete incomplete[key];
    assert.throws(() => renderResources({ en, fr: incomplete }), { message: `[fr] MISSING: ${key}` });
  }
});

test("a typo reports both the missing and unexpected key", () => {
  const catalogs = { en: { title: "Title" }, fr: { titlle: "Titre" } };
  assert.throws(() => renderResources(catalogs), { message: "[fr] MISSING: title; EXTRA: titlle" });
});

test("unexpected keys and non-string values identify the affected locale", () => {
  assert.throws(() => renderResources({ en, fr: { ...fr, other: "" } }), /\[fr\] EXTRA: other/);
  for (const value of [null, 42, {}]) {
    const invalid = { ...fr, "list.hits_many": value };
    assert.throws(() => renderResources({ en, fr: invalid }), /\[fr\] EXPECTED-STRING: list\.hits_many/);
  }
});

test("the SDK checks placeholders in locale-specific forms and formatted values", () => {
  const invalid = { ...fr, "list.hits_many": "{{n}} résultats {{field_1}}" };
  assert.throws(() => renderResources({ en, fr: invalid }), /placeholders differ in fr: list\.hits_many/);
  renderResources({ en: { value: "{{field_1}}" }, fr: { value: "{{field_1, number}}" } });
});
