describe("AI review workflow", () => {
  it("opens the command palette and searches for a review", () => {
    cy.visit("/queue?item=rev_001");

    cy.contains("button", "Search or run a command").click();
    cy.get('input[aria-label="Search reviews or run a command"]').should("be.focused").type("Northstar");
    cy.get(".mantine-Spotlight-action").contains("Unexpected renewal charge after cancellation").click();

    cy.location("search").should("eq", "?item=rev_001");
    cy.contains("Annual Pro").should("be.visible");
    cy.get('input[aria-label="Search reviews or run a command"]').should("not.exist");
  });

  it("executes a useful queue command from the palette", () => {
    cy.visit("/queue?item=rev_001");

    cy.contains("button", "Search or run a command").click();
    cy.get('input[aria-label="Search reviews or run a command"]').type("Flagged reviews");
    cy.contains("button", "Flagged reviews").click();

    cy.location("search").should("include", "view=flagged");
    cy.contains("Exported report contains incomplete records").should("be.visible");
    cy.contains("14 shown").should("not.exist");
  });

  it("searches the queue and shows a no-results state", () => {
    cy.visit("/queue");

    cy.contains("Unexpected renewal charge after cancellation").should("be.visible");
    cy.contains("Account context").should("be.visible");
    cy.contains("Annual Pro").should("be.visible");
    cy.contains("button", "Exported report contains incomplete records").click();
    cy.contains("Enterprise Compliance").should("be.visible");
    cy.contains("Customer since").should("be.visible");
    cy.get('input[placeholder="Search reviews…"]').type("Northstar");
    cy.contains("Unexpected renewal charge after cancellation").should("be.visible");
    cy.contains("button", "Exported report contains incomplete records").should("not.exist");

    cy.get('input[placeholder="Search reviews…"]').clear().type("no matching customer");
    cy.contains("No reviews match your search.").should("be.visible");
    cy.get('input[placeholder="Search reviews…"]').clear();
    cy.contains("Exported report contains incomplete records").should("be.visible");
  });

  it("edits and approves a structured analysis", () => {
    cy.visit("/queue?item=rev_001");
    cy.contains("Unexpected renewal charge after cancellation").should("be.visible");
    cy.contains("button", "Why this result?").click();
    cy.contains("“the card was charged this morning”").should("be.visible");

    cy.contains("button", "Edit").click();
    cy.get('textarea[name="summary"]').clear().type("Customer reports an unexpected renewal charge after cancelling before the billing date and requests an urgent reversal.");
    cy.contains("button", "Save changes").should("be.enabled").click();
    cy.contains("Customer reports an unexpected renewal charge after cancelling before the billing date and requests an urgent reversal.").should("be.visible");

    cy.contains("button", "Approve").click();
    cy.contains("Review approved").should("be.visible");
    cy.contains("button", "Approve").should("not.exist");
  });

  it("streams a contextual assistant response", () => {
    cy.visit("/queue?item=rev_002");
    cy.contains("Exported report contains incomplete records").should("be.visible");
    cy.get('button[aria-label="Ask AI"]').click();
    cy.contains("Review assistant").should("be.visible");

    cy.contains("button", "What evidence supports the product issue category?").click();
    cy.get('button[aria-label="Stop response"]').should("be.visible");
    cy.get(".mantine-Drawer-content").contains("“The July compliance export is missing approximately 120 records”", { timeout: 8_000 }).should("be.visible");
    cy.get('button[aria-label="Stop response"]').should("not.exist");

    cy.get('textarea[aria-label="Ask the review assistant"]').type("jkr");
    cy.location("search").should("eq", "?item=rev_002");
    cy.contains("Re-run AI analysis?").should("not.exist");
    cy.get('button[aria-label="Close assistant"]').click();
    cy.get('button[aria-label="Ask AI"]').should("be.focused");
  });

  it("supports guarded review keyboard shortcuts", () => {
    cy.visit("/queue?item=rev_001");
    cy.contains("Annual Pro").should("be.visible");

    cy.get("body").type("k");
    cy.location("search").should("eq", "?item=rev_002");
    cy.contains("Enterprise Compliance").should("be.visible");
    cy.get("body").type("j");
    cy.location("search").should("eq", "?item=rev_001");

    cy.get("body").type("e");
    cy.contains("Edit AI analysis").should("be.visible");
    cy.get('textarea[name="summary"]').focus().type(" xar");
    cy.contains("Edit AI analysis").should("be.visible");
    cy.contains("Review approved").should("not.exist");
    cy.contains("button", "Cancel").click();
    cy.contains("Edit AI analysis").should("not.exist");

    cy.get("body").click(600, 700).type("x");
    cy.contains("Reject AI analysis?").should("be.visible");
    cy.contains("button", "Cancel").click();
    cy.contains("Reject AI analysis?").should("not.exist");

    cy.get("body").click(600, 700).type("r");
    cy.contains("Re-run AI analysis?").should("be.visible");
    cy.contains("button", "Cancel").click();
    cy.contains("Re-run AI analysis?").should("not.exist");

    cy.get("body").click(600, 700).type("a");
    cy.contains("Review approved").should("be.visible");
  });

  it("renders reconciled analytics metrics", () => {
    cy.visit("/analytics");
    cy.contains("Processed").should("be.visible");
    cy.contains("13 of 14 received").should("be.visible");
    cy.contains("83%").should("be.visible");
    cy.contains("5 of 6 decisions").should("be.visible");
    cy.contains("3 items · 23%").should("be.visible");
  });
});
