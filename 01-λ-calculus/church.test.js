const test = require('node:test')
const assert = require('node:assert/strict')
const C = require('./church')

const fromInt = n => (n === 0 ? C.ZERO : C.SUCC(fromInt(n - 1)))

test('booleanos', () => {
  assert.equal(C.toBool(C.TRUE), true)
  assert.equal(C.toBool(C.FALSE), false)
  assert.equal(C.toBool(C.NOT(C.TRUE)), false)
  assert.equal(C.IF(C.TRUE)('sim')('não'), 'sim')
  assert.equal(C.IF(C.FALSE)('sim')('não'), 'não')
  for (const [p, q] of [[true, true], [true, false], [false, true], [false, false]]) {
    const P = p ? C.TRUE : C.FALSE
    const Q = q ? C.TRUE : C.FALSE
    assert.equal(C.toBool(C.AND(P)(Q)), p && q, `AND ${p} ${q}`)
    assert.equal(C.toBool(C.OR(P)(Q)), p || q, `OR ${p} ${q}`)
  }
})

test('numerais', () => {
  assert.deepEqual([C.ZERO, C.ONE, C.TWO, C.THREE, C.FOUR, C.FIVE].map(C.toInt), [0, 1, 2, 3, 4, 5])
})

test('aritmética', () => {
  for (let m = 0; m <= 5; m++) {
    for (let n = 0; n <= 4; n++) {
      const M = fromInt(m)
      const N = fromInt(n)
      assert.equal(C.toInt(C.ADD(M)(N)), m + n, `${m} + ${n}`)
      assert.equal(C.toInt(C.MULT(M)(N)), m * n, `${m} * ${n}`)
      assert.equal(C.toInt(C.SUB(M)(N)), Math.max(0, m - n), `${m} - ${n}`)
      assert.equal(C.toInt(C.EXP(M)(N)), m ** n, `${m} ^ ${n}`)
    }
  }
})

test('pares e predecessor', () => {
  const p = C.PAIR('a')('b')
  assert.equal(C.FIRST(p), 'a')
  assert.equal(C.SECOND(p), 'b')
  assert.equal(C.toInt(C.PRED(C.ZERO)), 0)
  assert.equal(C.toInt(C.PRED(C.FIVE)), 4)
})

test('comparações', () => {
  for (let m = 0; m <= 4; m++) {
    for (let n = 0; n <= 4; n++) {
      assert.equal(C.toBool(C.LEQ(fromInt(m))(fromInt(n))), m <= n, `${m} <= ${n}`)
      assert.equal(C.toBool(C.EQ(fromInt(m))(fromInt(n))), m === n, `${m} == ${n}`)
    }
  }
  assert.equal(C.toBool(C.IS_ZERO(C.ZERO)), true)
  assert.equal(C.toBool(C.IS_ZERO(C.ONE)), false)
})

test('recursão com o combinador Z', () => {
  assert.deepEqual([0, 1, 2, 3, 4, 5].map(n => C.toInt(C.FACT(fromInt(n)))), [1, 1, 2, 6, 24, 120])
  assert.deepEqual([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => C.toInt(C.FIB(fromInt(n)))), [0, 1, 1, 2, 3, 5, 8, 13, 21, 34, 55])
})
