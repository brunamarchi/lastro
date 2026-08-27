import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { FavoriteButton } from "@/components/FavoriteButton";

describe("FavoriteButton — favoritos", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("alterna estado de favorito e persiste em localStorage", async () => {
    const user = userEvent.setup();
    render(<FavoriteButton candidateId="julia-martins" candidateName="Julia Martins" />);

    const button = screen.getByRole("button", { name: /favoritar julia martins/i });
    expect(button).toHaveAttribute("aria-pressed", "false");

    await user.click(button);

    expect(screen.getByRole("button", { name: /remover julia martins dos favoritos/i })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(window.localStorage.getItem("lastro:favorite-candidates")).toBe(
      JSON.stringify(["julia-martins"]),
    );
  });
});
