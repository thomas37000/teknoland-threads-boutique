import { HelmetProvider } from "react-helmet-async"
import DisquairesPage from "@/pages/DisquairesPage"

const records = [
  {
    id: "rec-paris",
    fields: {
      Nom: "Disquaire de Paris",
      Pays: "France",
      Shop: "Shop physique",
      Ville: "Paris",
      Horaires: "10h–19h",
    },
  },
  {
    id: "rec-online",
    fields: { Nom: "Vinyles en Ligne", Pays: "Belgique", Shop: "Shop numérique", Shop_url: "https://example.com/" },
  },
  {
    id: "rec-both",
    fields: { Nom: "Planète Disque", Pays: "France", Shop: "Shop physique & numérique" },
  },
]

const mountPage = () => {
  cy.intercept("POST", "**/functions/v1/disquaires*", { body: { records } }).as("disquaires")
  cy.mount(<HelmetProvider><DisquairesPage /></HelmetProvider>)
  cy.wait("@disquaires")
  cy.getByTestId("record-store-card").should("have.length", 3)
}

describe("Page Disquaires", () => {
  it("filtre les disquaires par pays", () => {
    mountPage()
    cy.get('[aria-label="Filtrer par pays"]').click()
    cy.contains('[role="option"]', "France").click()
    cy.getByTestId("record-store-card").should("have.length", 2)
    cy.contains("Vinyles en Ligne").should("not.exist")
    cy.contains("Disquaire de Paris").should("be.visible")
    cy.contains("Planète Disque").should("be.visible")
  })

  it("filtre les disquaires numériques, y compris ceux qui sont aussi physiques", () => {
    mountPage()
    cy.get('[aria-label="Filtrer par physique ou numérique"]').click()
    cy.contains('[role="option"]', "Numérique").click()
    cy.getByTestId("record-store-card").should("have.length", 2)
    cy.contains("Disquaire de Paris").should("not.exist")
    cy.contains("Vinyles en Ligne").should("be.visible")
    cy.contains('[data-testid="record-store-card"]', "Vinyles en Ligne")
      .find('a').should("have.attr", "href", "https://example.com/")
    cy.contains("Planète Disque").should("be.visible")
  })

  it("combine les filtres pays et type", () => {
    mountPage()
    cy.get('[aria-label="Filtrer par pays"]').click()
    cy.contains('[role="option"]', "France").click()
    cy.get('[aria-label="Filtrer par physique ou numérique"]').click()
    cy.contains('[role="option"]', "Physique").click()
    cy.getByTestId("record-store-card").should("have.length", 2)
    cy.contains("Vinyles en Ligne").should("not.exist")
  })

  it("affiche les autres champs visibles et permet de réinitialiser les filtres", () => {
    mountPage()
    cy.contains("Horaires").should("be.visible")
    cy.contains("10h–19h").should("be.visible")
    cy.get('[aria-label="Filtrer par pays"]').click()
    cy.contains('[role="option"]', "Belgique").click()
    cy.getByTestId("record-store-card").should("have.length", 1)
    cy.contains("button", "Réinitialiser les filtres").click()
    cy.getByTestId("record-store-card").should("have.length", 3)
  })
})
