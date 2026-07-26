describe("high-value product states", () => {
  it("explains a failed analysis and preserves the source content", () => {
    cy.visit("/queue?item=rev_011");

    cy.get('[class*="contentPanel"]').contains("Workspace data appears out of date").should("be.visible");
    cy.contains("Analysis could not be completed").should("be.visible");
    cy.contains("The source content is still available").should("be.visible");
    cy.contains("button", "Retry analysis").should("be.visible");
  });

  it("distinguishes no search results and offers a continuation after approval", () => {
    cy.visit("/queue?item=rev_001");

    cy.get('input[placeholder="Search reviews…"]').type("not a review");
    cy.contains("No reviews match your search.").should("be.visible");
    cy.contains("button", "Clear search").click();

    cy.contains("button", "Approve").click();
    cy.contains("Review approved").should("be.visible");
    cy.contains("button", "Next review").click();
    cy.location("search").should("not.eq", "?item=rev_001");
  });
});
