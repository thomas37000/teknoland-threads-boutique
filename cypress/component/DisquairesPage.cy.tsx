import { HelmetProvider } from "react-helmet-async"
import DisquairesPage from "@/pages/DisquairesPage"

const records = [
  {
    id: "rec-paris",
    fields: {
      Nom: "Disquaire de Paris",
      Pays: "France",
      Shop: "Shop physique",
      Image: [{ url: "https://example.com/disquaire-paris.jpg", filename: "disquaire-paris.jpg" }],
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

const recordsWithoutFrance = [
  { id: "rec-brussels", fields: { Nom: "Vinyles en Ligne", Pays: "Belgique", Shop: "Shop numérique" } },
  { id: "rec-geneva", fields: { Nom: "Disquaire de Genève", Pays: "Suisse", Shop: "Shop physique" } },
]

const mountPage = (rows = records) => {
  cy.intercept("POST", "**/functions/v1/disquaires*", { body: { records: rows } }).as("disquaires")
  cy.mount(<HelmetProvider><DisquairesPage /></HelmetProvider>)
  cy.wait("@disquaires")
}

const openCountry = () => cy.get('[aria-label="Filtrer par pays"]').click()
const openType = () => cy.get('[aria-label="Filtrer par physique ou numérique"]').click()

describe("Page Disquaires", () => {
  it("affiche par défaut les disquaires français physiques", () => {
    mountPage()
    cy.getByTestId("record-store-card").should("have.length", 2)
    cy.contains("Disquaire de Paris").should("be.visible")
    cy.contains("Planète Disque").should("be.visible")
    cy.contains("Vinyles en Ligne").should("not.exist")
  })

  it("affiche tous les disquaires après réinitialisation des filtres", () => {
    mountPage()
    cy.getByTestId("record-store-card").should("have.length", 2)
    cy.contains("button", "Réinitialiser les filtres").click()
    cy.getByTestId("record-store-card").should("have.length", 3)
  })

  it("filtre par pays une fois le type ouvert à tous", () => {
    mountPage()
    openType()
    cy.contains('[role="option"]', "Tous les types").click()
    cy.getByTestId("record-store-card").should("have.length", 2)
    cy.contains("Vinyles en Ligne").should("not.exist")
    openCountry()
    cy.contains('[role="option"]', "Belgique").click()
    cy.getByTestId("record-store-card").should("have.length", 1)
    cy.contains("Vinyles en Ligne").should("be.visible")
    cy.contains('[data-testid="record-store-card"]', "Vinyles en Ligne")
      .find('a').should("have.attr", "href", "https://example.com/")
  })

  it("filtre les disquaires numériques, y compris ceux qui sont aussi physiques", () => {
    mountPage()
    openType()
    cy.contains('[role="option"]', "Numérique").click()
    cy.getByTestId("record-store-card").should("have.length", 1)
    cy.contains("Planète Disque").should("be.visible")
    cy.contains("Disquaire de Paris").should("not.exist")
  })

  it("affiche l’image Airtable du disquaire", () => {
    mountPage()
    cy.contains('[data-testid="record-store-card"]', "Disquaire de Paris")
      .find('img[alt="Disquaire de Paris"]')
      .should("be.visible")
      .and("have.attr", "src", "https://example.com/disquaire-paris.jpg")
  })

  it("affiche les autres champs visibles de la vue Airtable", () => {
    mountPage()
    cy.contains("Horaires").should("be.visible")
    cy.contains("10h–19h").should("be.visible")
  })

  it("montre tous les pays quand aucun disquaire français n'est présent", () => {
    mountPage(recordsWithoutFrance)
    cy.getByTestId("record-store-card").should("have.length", 1)
    cy.contains("Disquaire de Genève").should("be.visible")
    cy.contains("button", "Réinitialiser les filtres").click()
    cy.getByTestId("record-store-card").should("have.length", 2)
  })
})
