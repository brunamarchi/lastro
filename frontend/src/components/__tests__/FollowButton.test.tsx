import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { FollowButton } from "@/components/FollowButton";

describe("FollowButton — seguir/deixar de seguir", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("alterna entre 'Seguir' e 'Seguindo' ao clicar", async () => {
    const user = userEvent.setup();
    render(<FollowButton candidateId="julia-martins" candidateName="Julia Martins" />);

    const button = screen.getByRole("button", { name: /seguir julia martins/i });
    expect(button).toHaveTextContent("Seguir");
    expect(button).toHaveAttribute("aria-pressed", "false");

    await user.click(button);

    expect(screen.getByRole("button", { name: /deixar de seguir julia martins/i })).toHaveTextContent(
      "Seguindo",
    );

    await user.click(screen.getByRole("button", { name: /deixar de seguir julia martins/i }));

    expect(screen.getByRole("button", { name: /seguir julia martins/i })).toHaveTextContent("Seguir");
  });
});
