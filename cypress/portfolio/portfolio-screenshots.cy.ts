const screenshotOptions = { capture: "viewport" as const, overwrite: true };

describe("portfolio screenshots", () => {
  it("captures the complete product story", () => {
    cy.visit("/queue");
    cy.contains("Unexpected renewal charge after cancellation").should("be.visible");
    cy.screenshot("01-workspace", screenshotOptions);

    cy.contains("button", "Why this result?").click();
    cy.contains("source signals").should("be.visible");
    cy.screenshot("02-why-this-result", screenshotOptions);

    cy.contains("button", "Search or run a command").click();
    cy.get('input[aria-label="Search reviews or run a command"]').should("be.focused");
    cy.get(".mantine-Spotlight-action").should("have.length.greaterThan", 6);
    cy.screenshot("03-command-palette", screenshotOptions);
    cy.get("body").type("{esc}");

    cy.visit("/queue?item=rev_001");
    cy.get('button[aria-label="Ask AI"]').click();
    cy.contains("button", "What should I verify before approving?").click();
    cy.contains("Account context shows", { timeout: 8_000 }).should("be.visible");
    cy.get('button[aria-label="Stop response"]').should("not.exist");
    cy.screenshot("04-contextual-assistant", screenshotOptions);
    cy.get('button[aria-label="Close assistant"]').click();

    cy.visit("/queue?item=rev_011");
    cy.contains("Analysis could not be completed").should("be.visible");
    cy.screenshot("05-analysis-failed", screenshotOptions);

    cy.visit("/analytics");
    cy.contains("Category distribution").should("be.visible");
    cy.screenshot("06-analytics", screenshotOptions);
  });
});
