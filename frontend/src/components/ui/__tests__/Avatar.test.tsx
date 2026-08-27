import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Avatar } from "@/components/ui/Avatar";

describe("Avatar — foto real com fallback pra iniciais", () => {
  it("renderiza a foto real quando photoUrl existe", () => {
    render(
      <Avatar initials="MT" color="#2F5D50" name="MARIA TESTE" photoUrl="/data/sc/2026/photos/abc.jpg" />,
    );
    const img = screen.getByRole("img", { name: "MARIA TESTE" });
    expect(img.tagName).toBe("IMG");
    expect(img).toHaveAttribute("src", "/data/sc/2026/photos/abc.jpg");
  });

  it("mostra o avatar de iniciais quando photoUrl não existe (candidato sem foto)", () => {
    const { container } = render(<Avatar initials="MT" color="#2F5D50" name="MARIA TESTE" />);
    expect(screen.getByText("MT")).toBeInTheDocument();
    // O fallback também tem role="img" (acessibilidade) — o que garante
    // "nenhuma foto real" é a ausência da tag <img> de verdade.
    expect(container.querySelector("img")).not.toBeInTheDocument();
  });

  it("cai pro avatar de iniciais se a foto falhar ao carregar no navegador", () => {
    const { container } = render(
      <Avatar initials="MT" color="#2F5D50" name="MARIA TESTE" photoUrl="/data/sc/2026/photos/abc.jpg" />,
    );
    const img = container.querySelector("img");
    expect(img).not.toBeNull();
    fireEvent.error(img!);
    expect(screen.getByText("MT")).toBeInTheDocument();
    expect(container.querySelector("img")).not.toBeInTheDocument();
  });

  it("nunca monta a foto a partir do nome — só do photoUrl explícito", () => {
    const { container, rerender } = render(<Avatar initials="MT" color="#2F5D50" name="MARIA TESTE" />);
    expect(container.querySelector("img")).not.toBeInTheDocument();
    rerender(<Avatar initials="JS" color="#8A4B2E" name="JOAO SOUZA" />);
    expect(container.querySelector("img")).not.toBeInTheDocument();
  });
});
