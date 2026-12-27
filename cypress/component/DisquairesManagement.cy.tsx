import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import DisquairesManagement from '@/components/admin/DisquairesManagement'

const fields = [
  { id: 'fldNom', name: 'Nom', type: 'singleLineText', writable: true },
  { id: 'fldPays', name: 'Pays', type: 'singleLineText', writable: true },
  { id: 'fldEmail', name: 'Email', type: 'email', writable: true },
  { id: 'fldCalc', name: 'Total', type: 'formula', writable: false },
]
const mountAdmin = () => {
  cy.intercept('POST', '**/functions/v1/manage-disquaires*', req => {
    if (req.body.action === 'list') req.reply({ records: [{ id: 'recTest', fields: { Nom: 'Disquaire test', Pays: 'France', Email: 'test@example.com', Total: 5 } }], fields })
    else req.reply({ id: 'recTest', fields: req.body.fields, deleted: req.body.action === 'delete' })
  }).as('adminRequest')
  cy.mount(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}><DisquairesManagement /></QueryClientProvider>)
  cy.contains('td', 'Disquaire test').should('be.visible')
}
describe('Gestion admin des disquaires', () => {
  it('affiche les champs privés et cherche dans tous les champs', () => {
    mountAdmin()
    cy.contains('td', 'test@example.com').should('be.visible')
    cy.get('[aria-label="Rechercher un disquaire"]').type('inconnu')
    cy.contains('td', 'Disquaire test').should('not.exist')
  })
  it('ajoute un disquaire dans Airtable', () => {
    mountAdmin()
    cy.contains('button', 'Ajouter un disquaire').click()
    cy.get('#disquaire-fldNom').type('Nouveau magasin')
    cy.get('#disquaire-fldEmail').type('nouveau@example.com')
    cy.intercept('POST', '**/functions/v1/manage-disquaires*', req => {
      if (req.body.action === 'create') {
        expect(req.body.fields).to.deep.equal({ Nom: 'Nouveau magasin', Email: 'nouveau@example.com' })
        req.reply({ id: 'recNew' })
      }
    }).as('create')
    cy.contains('button', 'Enregistrer').click()
    cy.contains('Modification enregistrée dans Airtable.').should('be.visible')
  })
  it('modifie uniquement les champs changés et protège les champs calculés', () => {
    mountAdmin()
    cy.get('[aria-label="Modifier Disquaire test"]').click()
    cy.get('#disquaire-fldCalc').should('have.attr', 'readonly')
    cy.get('#disquaire-fldPays').clear().type('Belgique')
    cy.intercept('POST', '**/functions/v1/manage-disquaires*', req => {
      if (req.body.action === 'update') {
        expect(req.body.recordId).to.equal('recTest')
        expect(req.body.fields).to.deep.equal({ Pays: 'Belgique' })
        req.reply({ id: 'recTest' })
      }
    })
    cy.contains('button', 'Enregistrer').click()
    cy.contains('Modification enregistrée dans Airtable.').should('be.visible')
  })
  it('demande confirmation avant de supprimer', () => {
    mountAdmin()
    cy.get('[aria-label="Supprimer Disquaire test"]').click()
    cy.contains('button', 'Annuler').click()
    cy.contains('td', 'Disquaire test').should('be.visible')
    cy.get('[aria-label="Supprimer Disquaire test"]').click()
    cy.intercept('POST', '**/functions/v1/manage-disquaires*', req => {
      if (req.body.action === 'delete') {
        expect(req.body.recordId).to.equal('recTest')
        req.reply({ deleted: true })
      }
    })
    cy.contains('button', 'Supprimer définitivement').click()
    cy.contains('Modification enregistrée dans Airtable.').should('be.visible')
  })
})