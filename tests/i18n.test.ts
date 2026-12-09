import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { languages, localePath } from "@/lib/i18n";
import { LANGS, OTHER_LANGS } from "@/lib/routes";
import { MESSAGES } from "@/messages";

describe("localePath", () => {
  it("leaves English without a prefix", () => {
    expect(localePath("en")).toBe("/");
    expect(localePath("en", "/help/stick-drift-fix")).toBe("/help/stick-drift-fix");
  });

  it("puts the other languages under their code", () => {
    expect(localePath("pt")).toBe("/pt");
    expect(localePath("ja", "/controllers/dualsense")).toBe("/ja/controllers/dualsense");
  });
});

describe("languages", () => {
  it("lists every language and English as the default", () => {
    expect(languages("/help")).toEqual({
      en: "/help",
      "pt-BR": "/pt/help",
      es: "/es/help",
      fr: "/fr/help",
      ja: "/ja/help",
      "zh-CN": "/zh/help",
      "x-default": "/help",
    });
  });

  it("writes absolute URLs for the sitemap", () => {
    const abs = languages("/", true);
    expect(abs["x-default"]).toBe("https://opencontroller.com.br/");
    expect(abs["pt-BR"]).toBe("https://opencontroller.com.br/pt");
  });
});

describe("languages and messages", () => {
  const folders = readdirSync("messages", { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  it("OTHER_LANGS matches the messages folders", () => {
    expect([...OTHER_LANGS].sort()).toEqual(folders.filter((f) => f !== "en"));
    expect(folders).toContain("en");
  });

  it("every language has its text", () => {
    expect(Object.keys(MESSAGES).sort()).toEqual([...LANGS].sort());
  });
});
