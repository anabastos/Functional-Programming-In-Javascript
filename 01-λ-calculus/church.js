// Church encoding em JavaScript
// Tudo aqui é feito só com funções de um argumento: nada de números,
// booleanos, if, loops ou recursão por nome.
// Baseado no gist "meus churchezinhos":
// https://gist.github.com/anabastos/a79a860f39bd4d884e3dd036f1445259

// ---------- Booleanos ----------
const TRUE = a => b => a
const FALSE = a => b => b
const IF = cond => then => otherwise => cond(then)(otherwise)

const NOT = p => p(FALSE)(TRUE)
const AND = p => q => p(q)(p)
const OR = p => q => p(p)(q)

const toBool = p => p(true)(false)

// ---------- Numerais ----------
// O número n é "aplicar f, n vezes, em x"
const ZERO = f => x => x
const SUCC = n => f => x => f(n(f)(x))

const ONE = SUCC(ZERO)
const TWO = SUCC(ONE)
const THREE = SUCC(TWO)
const FOUR = SUCC(THREE)

const toInt = n => n(x => x + 1)(0)

// ---------- Aritmética ----------
const ADD = m => n => f => x => m(f)(n(f)(x))
const MULT = m => n => f => m(n(f))
const EXP = m => n => n(m)

const FIVE = ADD(TWO)(THREE)

// ---------- Pares e predecessor ----------
const PAIR = a => b => f => f(a)(b)
const FIRST = p => p(TRUE)
const SECOND = p => p(FALSE)

// (a, b) -> (b, b + 1). Começando de (0, 0) e aplicando n vezes,
// o primeiro elemento termina em n - 1.
const SHIFT = p => PAIR(SECOND(p))(SUCC(SECOND(p)))
const PRED = n => FIRST(n(SHIFT)(PAIR(ZERO)(ZERO)))

const SUB = m => n => n(PRED)(m)

// ---------- Comparações ----------
const IS_ZERO = n => n(_ => FALSE)(TRUE)
const LEQ = m => n => IS_ZERO(SUB(m)(n))
const EQ = m => n => AND(LEQ(m)(n))(LEQ(n)(m))

// ---------- Recursão sem nome ----------
// O Y "de livro" (f => (x => f(x(x)))(x => f(x(x)))) entra em loop
// infinito em JavaScript, que avalia os argumentos antes de chamar a
// função. O Z adia a auto-aplicação embrulhando-a em v => ...(v).
const Z = f => (x => f(v => x(x)(v)))(x => f(v => x(x)(v)))

// Pelo mesmo motivo, os dois ramos do IF viram funções sem argumento
// (thunks), e só o ramo escolhido é chamado no final: (...)()
const FACT = Z(fact => n =>
  IS_ZERO(n)
    (() => ONE)
    (() => MULT(n)(fact(PRED(n))))
  ()
)

const FIB = Z(fib => n =>
  LEQ(n)(ONE)
    (() => n)
    (() => ADD(fib(PRED(n)))(fib(PRED(PRED(n)))))
  ()
)

module.exports = {
  TRUE, FALSE, IF, NOT, AND, OR, toBool,
  ZERO, SUCC, ONE, TWO, THREE, FOUR, FIVE, toInt,
  ADD, MULT, EXP,
  PAIR, FIRST, SECOND, SHIFT, PRED, SUB,
  IS_ZERO, LEQ, EQ,
  Z, FACT, FIB,
}
