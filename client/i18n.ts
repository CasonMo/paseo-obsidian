import { defineTranslations, useTranslation } from "@getpaseo/plugin/client";
import { resources } from "./i18n-resources";

export const messages = defineTranslations({ resources });

/** 渲染期 t()：key 为 catalog 扁平路径（如 "list.searchPlaceholder"），args 供 {{占位符}} 与复数 count。 */
export type T = (key: string, args?: Record<string, string | number>) => string;

export function useT(): T {
  return useTranslation(messages).t as T;
}

export function vaultName(path: string, t: T): string {
  const name = path.split(/[\\/]/).filter(Boolean).pop();
  return name && !/^(?:[A-Za-z]:|~|\.{1,2})$/.test(name) ? name : t("vault.heading");
}

export function errorText(raw: unknown, t: T): string {
  const message = raw instanceof Error ? raw.message : raw;
  if (typeof message !== "string" || !message.startsWith("err.")) return t("err.unknown");
  const [key, arg, extra] = message.split(":");
  if (extra !== undefined || !Object.hasOwn(resources.en.err, key.slice(4))) return t("err.unknown");
  if (key === "err.fs") {
    return arg && /^E[A-Z0-9_]{1,20}$/.test(arg) ? t(key, { code: arg }) : t("err.unknown");
  }
  if (key === "err.note-too-large" || key === "err.image-too-large") {
    return arg && /^\d{1,4}$/.test(arg) ? t(key, { mb: arg }) : t("err.unknown");
  }
  return arg === undefined ? t(key) : t("err.unknown");
}
