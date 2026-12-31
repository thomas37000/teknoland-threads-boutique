import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { sortStockRecords, stockValueToNumber, type StockRecord } from './stock-distributeurs'

const record = (id: string, distributor: string, stock: unknown): StockRecord => ({
  id,
  fields: { Distributeur: distributor, 'Total Stock distributeur': stock },
})

describe('tri des stocks distributeurs', () => {
  it('garde la ligne Total en première position', () => {
    const records = [record('a', 'Alpha', 120), record('total', 'Total', 9999), record('b', 'Beta', 350)]
    assert.equal(sortStockRecords(records)[0].fields.Distributeur, 'Total')
  })

  it('classe les autres distributeurs par stock décroissant', () => {
    const records = [
      record('a', 'Alpha', [120]),
      record('total', 'Total', 9999),
      record('b', 'Beta', '1 250'),
      record('g', 'Gamma', { value: 70 }),
      record('d', 'Delta', 500),
      record('e', 'Epsilon', [600]),
    ]
    assert.deepEqual(
      sortStockRecords(records).map((item) => item.fields.Distributeur),
      ['Total', 'Beta', 'Epsilon', 'Delta', 'Alpha', 'Gamma'],
    )
  })

  it('convertit les listes, objets et nombres formatés renvoyés par Airtable', () => {
    assert.equal(stockValueToNumber([600]), 600)
    assert.equal(stockValueToNumber({ value: 70 }), 70)
    assert.equal(stockValueToNumber('1 250'), 1250)
    assert.equal(stockValueToNumber('1.250'), 1250)
    assert.equal(stockValueToNumber('12,5'), 12.5)
  })
})
