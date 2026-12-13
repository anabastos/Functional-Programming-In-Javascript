# Arquitetura Funcional

Depois de funções puras, composição, imutabilidade e currying, sobra a pergunta do primeiro dia de trabalho: **e num sistema real, com banco, HTTP, fila e relógio?**

A resposta não é "elimine os efeitos colaterais" — isso é impossível. É **empurrar os efeitos para as bordas** e manter o miolo da aplicação puro. Todo o resto deste capítulo é consequência dessa decisão.

## Núcleo puro, casca imperativa

```
        HTTP / CLI / cron            <- casca: impura, fina, sem regra de negócio
              |
        caso de uso (orquestra)      <- lê, decide, grava
              |
        domínio (puro)               <- entram dados, sai decisão
              |
        adaptadores                  <- banco, fila, e-mail, APIs
```

Esse desenho se chama *functional core, imperative shell*: o núcleo recebe valores e devolve valores, a casca fala com o mundo. `Date.now()`, `Math.random()`, `fetch`, `fs`, `process.env` e `console` moram na casca — quando o núcleo precisa deles, entram como argumento, exatamente como a `taxa` do capítulo de funções puras deixou de ser global e virou parâmetro.

## Injeção de dependência por função

Não precisa de container nem de decorators: dependência é argumento. Uma *factory* que fecha sobre as dependências (closure, capítulo 10) devolve a função já montada:

```js
// errado: depende de um singleton importado
import { db } from './db'
export const findUser = id => db.query('select * from users where id = $1', [id])

// certo: a dependência entra como argumento
export const makeFindUser = ({ query }) => id => query('select * from users where id = $1', [id])

// na borda, você escolhe a implementação concreta
const buscarUsuario = makeFindUser({ query: pool.query })
```

O mesmo vale para relógio (`const makeGreeter = ({ clock }) => name => \`Oi, ${name}! ${clock.now()}\``), gerador de id, logger, cliente HTTP. Isso mata três problemas de uma vez: nada de estado global mutável, nada de `jest.mock` no teste, e trocar implementação é passar outro objeto. Currying ajuda a montar as peças: `const save = repo => events => repo.save(events)`.

## Ports & Adapters (hexagonal)

Arquitetura hexagonal dá nome a isso: o domínio **declara as portas** que precisa e a infraestrutura fornece os **adaptadores**. A dependência aponta sempre para dentro — o domínio nunca importa infra. Uma porta é um contrato com nomes do negócio, não do banco: `orders.save(events)`, `orders.byCustomer(id)`, `clock.now()`, `ids.next()`. Nenhum SQL, nenhum driver.

```js
// adapters/memory.js — usado em teste
export const memoryOrders = () => {
  const log = []
  return {
    save: async events => { log.push(...events); return events.length },
    byCustomer: async id => log.filter(e => e.customerId === id),
  }
}
```

```js
// adapters/postgres.js — usado em produção
export const sqlOrders = pool => ({
  save: async events => {
    const client = await pool.connect()
    try {
      await client.query('BEGIN')
      for (const e of events) {
        await client.query(
          'insert into events (order_id, type, payload, at) values ($1, $2, $3, $4)',
          [e.orderId, e.type, JSON.stringify(e), e.at]
        )
      }
      await client.query('COMMIT')
      return events.length
    } catch (err) {
      await client.query('ROLLBACK')
      throw err
    } finally {
      client.release()
    }
  },
})
```

O adaptador é o único lugar do sistema que conhece SQL. Se o banco virar DynamoDB amanhã, domínio e testes seguem idênticos.

## Separando domínio de infraestrutura

| Domínio | Infraestrutura |
| --- | --- |
| funções puras, decisões, cálculos | I/O, SQL, HTTP, filas |
| recebe tudo por argumento | lê config, abre conexão, loga |
| testa sem mock | testado por integração, com parcimônia |
| muda quando a regra muda | muda quando a tecnologia muda |

A regra de dependência pode ser automatizada com lint (`import/no-restricted-paths`, `eslint-plugin-boundaries`): `domain/` não importa `infra/`, e não há ciclos entre camadas.

## Efeitos como dados

Se o núcleo não pode escrever no banco, como ele diz o que quer que aconteça? Devolvendo **descrições** — comandos e eventos — em vez de executar. Efeito vira valor; valor é dado; e dado se compõe, serializa, loga e testa.

```js
// o domínio decide e devolve fatos; não executa nada
const placeOrder = ({ orderId, items, customer, now }) => {
  if (items.length === 0) return err('EMPTY_ORDER')
  if (items.some(i => i.qty <= 0)) return err('INVALID_QTY')

  return ok([
    { type: 'OrderPlaced', orderId, customerId: customer.id, total: total(items, customer), at: now },
    { type: 'CardCharged', orderId, amount: total(items, customer), at: now },
  ])
}
```

Um interpretador na borda transforma dados em ação — e é aí, só aí, que o `await` aparece:

```js
const interpret = handlers => async effect => {
  const handler = handlers[effect.type]
  if (!handler) throw new Error(`efeito desconhecido: ${effect.type}`)
  return handler(effect)
}
```

O mesmo domínio serve ao servidor, a um script de migração e a um teste, porque não sabe onde está rodando. Efeitos como dados destravam *replay*, *audit log*, retry com backoff e **Event Sourcing** — o log de eventos é a fonte de verdade e o estado atual é só um `reduce` sobre ele. Erro segue a mesma lógica do capítulo 9: `Result`/`Either` no lugar de `try/catch` espalhado, `Maybe` no lugar de checar `null`. Quem pode falhar devolve `{ ok: true, value }` ou `{ ok: false, error }`, e o `if (!decision.ok) return decision` mantém o fluxo explícito — exceção fica só para bug, disco cheio, processo morto.

## Testabilidade como consequência

Nada disso foi feito "para testar", mas o teste sai de graça: o núcleo é puro, entra valor e sai valor, sem mock, sem banco, sem espera.

```js
import { total, placeOrder } from './domain/order'

test('cliente gold ganha 10%', () => {
  expect(total([{ price: 100, qty: 2 }], { tier: 'gold' })).toBe(180)
})

test('pedido vazio é rejeitado', () => {
  const r = placeOrder({ orderId: 'o1', items: [], customer: { id: 'c1' }, now: '2026-01-01' })
  expect(r).toEqual({ ok: false, error: 'EMPTY_ORDER' })
})
```

O caso de uso roda com um *fake* (`memoryOrders`) e um relógio fixo: determinístico e rápido. Os adaptadores reais ganham poucos testes de integração, porque quase não têm lógica — é o inverso da pirâmide de mocks.

## Exemplo: domínio, caso de uso e adaptador

```js
// domain/order.js — puro, sem import nenhum
const round2 = n => Math.round(n * 100) / 100
const lineTotal = item => round2(item.price * item.qty)
const subtotal = items => round2(items.reduce((acc, i) => acc + lineTotal(i), 0))
const discount = ({ tier }) => (tier === 'gold' ? 0.1 : tier === 'silver' ? 0.05 : 0)
const total = (items, customer) => round2(subtotal(items) * (1 - discount(customer)))
```

```js
// app/place-order.js — orquestra, mas não conhece banco
export const makePlaceOrder = ({ orders, clock, ids }) => async input => {
  const decision = placeOrder({
    orderId: ids.next(),
    items: input.items,
    customer: input.customer,
    now: clock.now(),
  })

  if (!decision.ok) return decision
  await orders.save(decision.value)   // porta injetada
  return decision
}
```

```js
// composition root: único lugar que junta as peças concretas
import pg from 'pg'
import { sqlOrders } from './adapters/postgres'
import { makePlaceOrder } from './app/place-order'
import { systemClock, uuidIds } from './adapters/system'

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL })
export const placeOrder = makePlaceOrder({ orders: sqlOrders(pool), clock: systemClock, ids: uuidIds })
```

Em teste, só a composição muda: `makePlaceOrder({ orders: memoryOrders(), clock: fixedClock('2026-01-01'), ids: counterIds() })`.

## Design patterns que sobrevivem

Quase todo pattern do GoF vira uma função quando você para de pensar em classes:

- **Strategy** → função passada como argumento (`discount` acima).
- **Decorator** → composição: `withLog(withRetry(save))`.
- **Factory** → closure que fecha sobre dependências (`makePlaceOrder`).
- **Observer** → lista de callbacks, ou eventos publicados na borda.
- **Template Method** → função de ordem superior que recebe os passos.

Arquitetura, em escala maior, é isso: funções puras no centro, dependências explícitas na composição e uma casca fina traduzindo HTTP/SQL/JSON ↔ domínio.

## Resumo

- Arquitetura funcional não é ausência de efeitos: é **confinamento** deles na borda.
- Núcleo puro recebe dados e devolve decisões; a casca traduz mundo ↔ valores.
- Dependência é argumento: factory + closure no lugar de container e singleton.
- Portas são contratos do negócio; adaptadores são detalhes substituíveis.
- Efeitos como dados (`OrderPlaced`, `CardCharged`) dão replay, auditoria e testes triviais.
- Erros como `Result`/`Maybe` mantêm o fluxo explícito; `try/catch` só para o excepcional.
- Testar fácil não é o objetivo — é o sintoma de que o desenho está certo.

## Pra ir além

- [Solid is FP](https://gist.github.com/anabastos/d32741ed49305169a73ee85792ebdc03), de Luiz Stangarlin — passa pelos cinco princípios SOLID com um exemplo em C# e outro em F# para cada um, e argumenta que FP cumpre SOLID de forma mais natural que OO com classes. Combina com a seção "Design patterns que sobrevivem"
- [Functional Core, Imperative Shell](https://www.destroyallsoftware.com/screencasts/catalog/functional-core-imperative-shell) — o screencast do Gary Bernhardt que deu nome ao padrão "núcleo puro, casca imperativa"
