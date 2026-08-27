import { afterEach, describe, expect, it } from "vitest";

import { withBasePath } from "@/lib/basePath";

describe("withBasePath — resolve asset path pro basePath do GitHub Pages", () => {
  const originalBasePath = process.env.NEXT_PUBLIC_BASE_PATH;

  afterEach(() => {
    process.env.NEXT_PUBLIC_BASE_PATH = originalBasePath;
  });

  it("não adiciona prefixo quando NEXT_PUBLIC_BASE_PATH está vazia (dev local)", () => {
    process.env.NEXT_PUBLIC_BASE_PATH = "";
    expect(withBasePath("/data/sc/2026/photos/abc.jpg")).toBe("/data/sc/2026/photos/abc.jpg");
  });

  it("adiciona o prefixo /lastro quando NEXT_PUBLIC_BASE_PATH está setada (build GitHub Pages)", () => {
    process.env.NEXT_PUBLIC_BASE_PATH = "/lastro";
    expect(withBasePath("/data/sc/2026/photos/abc.jpg")).toBe(
      "/lastro/data/sc/2026/photos/abc.jpg",
    );
  });

  it("nunca aponta pro CDN do TSE — só resolve paths locais do próprio site", () => {
    process.env.NEXT_PUBLIC_BASE_PATH = "/lastro";
    const resolved = withBasePath("/data/sc/2026/photos/abc.jpg");
    expect(resolved).not.toContain("tse.jus.br");
    expect(resolved).not.toContain("http");
  });

  it("rejeita path relativo (sem barra inicial) — contrato exige path absoluto", () => {
    process.env.NEXT_PUBLIC_BASE_PATH = "";
    expect(() => withBasePath("data/sc/2026/photos/abc.jpg")).toThrow();
  });
});
