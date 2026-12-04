const stubCount = () =>
  cy.intercept("POST", "**/count", { statusCode: 200, body: { count: 42 } }).as("count");

describe("Resume site", () => {
  beforeEach(() => stubCount()); 

  it("loads over HTTPS with the right title and heading", () => {
    cy.visit("/");
    cy.location("protocol").should("eq", "https:");
    cy.title().should("eq", "Nayera Shafik — Software Engineer");
    cy.get("h1").should("contain.text", "Nayera Shafik");
  });

  ["education", "experience", "projects", "skills", "certifications"].forEach((id) => {
    it(`nav link and section exist for #${id}`, () => {
      cy.visit("/");
      cy.get(`.topbar nav a[href="#${id}"]`).should("exist");
      cy.get(`section#${id}`).should("exist");
    });
  });

  it("theme toggle switches and the choice persists after reload", () => {
    cy.visit("/");
    cy.get("#theme-toggle").should("be.visible").invoke("text").then((before) => {
      cy.get("#theme-toggle").click();
      cy.get("#theme-toggle").invoke("text").should("not.eq", before);
      cy.get("html").invoke("attr", "data-theme").then((theme) => {
        cy.reload();
        cy.get("html").should("have.attr", "data-theme", theme);
      });
    });
  });
});

describe("Visitor counter", () => {
  it("shows a number from the live API", () => {
    cy.intercept("POST", "**/count").as("liveCount"); 
    cy.visit("/");
    cy.wait("@liveCount").its("response.statusCode").should("eq", 200);
    cy.get("#view-count").should(($el) => expect($el.text()).to.match(/^\d+$/));
  });

  it("shows 'unavailable' and keeps the page working when the API fails", () => {
    cy.intercept("POST", "**/count", { statusCode: 500, body: {} }).as("failCount");
    cy.visit("/");
    cy.wait("@failCount");
    cy.get("#view-count").should("have.text", "unavailable");
    cy.get("h1").should("contain.text", "Nayera Shafik");
  });
});

describe("Counter API (live)", () => {
  const url = `${Cypress.env("apiUrl")}/count`;

  it("increments the stored count on each POST", () => {
    cy.request("POST", url).then((first) => {
      expect(first.status).to.eq(200);
      expect(Number.isInteger(Number(first.body.count))).to.eq(true);
      cy.request("POST", url).then((second) => {
        expect(Number(second.body.count)).to.be.greaterThan(Number(first.body.count));
      });
    });
  });

  it("does not accept GET (only POST /count is routed)", () => {
    cy.request({ method: "GET", url, failOnStatusCode: false })
      .its("status").should("be.oneOf", [404, 405]);
  });

  it("does not crash on a malformed body", () => {
    cy.request({ method: "POST", url, body: "not json", failOnStatusCode: false })
      .its("status").should("be.lessThan", 500);
  });
});
