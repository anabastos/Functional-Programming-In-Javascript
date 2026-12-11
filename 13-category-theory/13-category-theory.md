# Teoria das Categorias

Teoria das categorias é um ramo da matemática abstrata que estuda estruturas e as relações entre elas. O nome assusta, e a fama é merecida: a maior parte do assunto não muda uma linha de código JavaScript. Mas uma fatia pequena dele — objeto, morfismo, composição, functor, monoide e mônada — dá nome exato ao que você já faz quando compõe funções puras e chama `map`. É só nessa fatia que este capítulo entra.

A ideia central cabe numa frase: **teoria das categorias é sobre conectar pontos**. Você tem pontos (tipos) e setas entre eles (funções). O que interessa não é o que cada ponto "é por dentro", mas quais setas existem e como elas se encaixam. É a mesma mudança de perspectiva do capítulo de composição: paramos de olhar o corpo da função e passamos a olhar o seu tipo.

## O mínimo: objeto, morfismo, composição

Uma categoria tem três coisas, e só essas importam aqui:

- **Objetos** — os pontos. Em JavaScript, tipos: `number`, `string`, `User`, `Array<User>`.
- **Morfismos** (ou setas) — funções de um objeto para outro, escritos `f: A → B`. Em JavaScript, funções puras com tipo de entrada e de saída.
- **Composição** — se `f: A → B` e `g: B → C`, existe `g ∘ f: A → C`. Repare que o tipo do meio precisa bater: é o mesmo motivo pelo qual `compose` só funciona quando a saída de uma função é a entrada da outra.

```js
// f: number → number
const f = x => x + 1;
// g: number → number
const g = x => x * 2;
// g ∘ f: number → number
const h = x => g(f(x)); // (x + 1) * 2
```

Duas leis governam essa composição. **Associatividade** — agrupar os parênteses de outro jeito não muda o resultado:

```js
const compose = (f, g) => x => f(g(x));

compose(h, compose(g, f))(3) === compose(compose(h, g), f)(3); // true
```

**Identidade** — para cada objeto `A` existe `idA: A → A` que não faz nada, e compor com ela não altera ninguém: `idA ∘ f = f` e `g ∘ idA = g`. Em JavaScript, `x => x`.

```js
const id = x => x;

compose(id, f)(3) === compose(f, id)(3); // true, ambos 4
```

Associatividade parece trivia, mas é o que autoriza você a reagrupar um pipeline sem medo: `pipe(a, b, c)` e `pipe(a, pipe(b, c))` têm que dar o mesmo. É também o que permite ao motor escolher a ordem de avaliação que quiser.

## Functor: `map` é a assinatura

Um functor é um mapa entre categorias: leva objetos em objetos e morfismos em morfismos, preservando composição e identidade. Traduzindo para JavaScript: **functor é uma "caixa" com `map` que obedece a duas leis.**

As leis são:

1. **Identidade:** `caixa.map(id)` devolve a mesma coisa que `caixa` — mesmos valores, não a mesma referência.
2. **Composição:** `caixa.map(x => f(g(x)))` é o mesmo que `caixa.map(g).map(f)`.

Array é functor porque `map` cumpre as duas: não muda tamanho nem ordem, e dois `map` seguidos podem ser agrupados num só.

```js
const box = [1, 2, 3];
const id = x => x;
const inc = x => x + 1;
const dbl = x => x * 2;

box.map(id);                 // [1, 2, 3]
box.map(x => inc(dbl(x)));   // [5, 7, 9]
box.map(dbl).map(inc);       // [5, 7, 9]
```

O ganho não é o array — é o **contrato**. Qualquer coisa com `map` que obedeça às leis entra num pipeline e é tratada igual: `Maybe.map`, `Either.map`, `Task.map`. Você escreve `map(f)` sem saber se dentro há um valor, zero valores (array vazio) ou um erro (`Either`). O código para de perguntar "que tipo é esse?" e passa a perguntar "isso tem `map`?".

Um aviso honesto: `Promise.prototype.then` se comporta como `map` na maioria dos casos, mas achata promises aninhadas e também faz o papel de `flatMap`. Para intuição, serve; para provar lei, não.

## Monoide: o formato de `reduce`

Monoide é a estrutura mais simples desta lista: um conjunto, uma operação binária **associativa** e um **elemento neutro**.

- `number` com `+`/`0` e com `*`/`1`
- `string` com `+` e `''`
- `Array` com `concat` e `[]`
- `boolean` com `&&` e `true`

```js
[1, 2, 3].reduce((acc, x) => acc + x, 0);          // 6
['a', 'b'].reduce((acc, x) => acc + x, '');        // 'ab'
[[1], [2]].reduce((acc, x) => acc.concat(x), []);  // [1, 2]
```

O `0`, o `''` e o `[]` são o neutro: somar zero ou concatenar vazio não muda nada. A associatividade é o que permite ao `reduce` agrupar como quiser — e é por isso que `reduce` sem valor inicial é armadilha: `[].reduce((a, b) => a + b)` estoura, porque o neutro é justamente o que falta para começar.

```js
[].reduce((a, b) => a + b);    // TypeError: Reduce of empty array with no initial value
[].reduce((a, b) => a + b, 0); // 0
```

Sempre que você vê "valor inicial + função que combina dois", está vendo um monoide — inclusive fora de arrays, em acumuladores.

## Mônada: functor com `flatMap`

Se functor é uma caixa com `map`, mônada é uma caixa com `map` **e** um jeito de achatar: `flatMap` (também chamado `chain`, `bind`, `>>=`). No JavaScript, `Array.prototype.flatMap` e `Promise.prototype.then` fazem esse papel.

O problema que ela resolve: quando a função passada para `map` **também devolve uma caixa**, você fica com caixa dentro de caixa. Veja com um `Maybe` mínimo:

```js
const Some = value => ({
  map:     fn => Some(fn(value)),
  flatMap: fn => fn(value),
  toString: () => `Some(${value})`
});

const None = () => ({
  map:     () => None(),
  flatMap: () => None(),
  toString: () => 'None'
});
```

Um accessor seguro precisa devolver `Maybe`, e aí `map` já não basta para encadear:

```js
const safeProp = key => obj => obj == null ? None() : Some(obj[key]);

Some({ address: { city: 'Recife' } })
  .flatMap(safeProp('address'))  // Some({ city: 'Recife' })
  .flatMap(safeProp('city'));    // Some('Recife')

Some({})
  .flatMap(safeProp('address'))  // Some(undefined)
  .flatMap(safeProp('city'));    // None — safeProp barra o undefined
```

Repare que `map` não protege nada: `Some({}).map(u => u.address).map(a => a.city)` estoura com `TypeError`, porque `Some(undefined)` é uma caixa com valor inválido dentro. Quem decide o que conta como falha é o `safeProp`; o `map` só carrega o valor adiante.

O que `flatMap` resolve fica nítido quando a função que você quer encadear já devolve `Maybe` — com `map`, o resultado é caixa dentro de caixa:

```js
const getUser   = id  => id > 0 ? Some({ id, name: 'Ana' }) : None();
const getOrders = user => Some([{ id: 10 }, { id: 11 }]);

getUser(1).map(getOrders);        // Some(Some([...]))  ← caixa dentro de caixa
getUser(1).flatMap(getOrders);    // Some([...])        ← achatado
```

`flatMap` é a operação que "desembrulha um nível" — e é por isso que ele, e não `map`, é o que caracteriza a mônada.

### A frase clássica

> "A monad is just a monoid in the category of endofunctors, what's the problem?"

A frase, sem o deboche, é de Saunders Mac Lane, em *Categories for the Working Mathematician*; o "what's the problem?" é de James Iry. Ela é literalmente verdadeira e completamente inútil como definição. Traduzindo:

- Um **endofunctor** é um functor de uma categoria para ela mesma. Em JavaScript, um tipo que embrulha valores do mesmo tipo: `Array<T>`, `Maybe<T>`, `Promise<T>`.
- Na "categoria de endofunctors", os objetos são esses embrulhos e as setas são composição de functores.
- Um **monoide** nessa categoria é: um embrulho `T`, uma operação que combina dois níveis em um (`T<T<A>> → T<A>`, que é o `flatMap`/`join`) e um neutro que põe um valor puro dentro do embrulho (`A → T<A>`, que é o `pure`/`Some`/`Promise.resolve`).

Ou seja, a frase só diz: **mônada tem `pure` e `flatMap`, e esses dois obedecem às leis de monoide** (associatividade e neutro). É uma piada interna sobre o quanto a definição formal é circular para quem só quer programar. As três leis, em JavaScript:

```js
// identidade à esquerda: pure(a).flatMap(f) ≡ f(a)
Some(1).flatMap(getUser).toString() === getUser(1).toString(); // true

// identidade à direita: m.flatMap(pure) ≡ m
Some(1).flatMap(Some).toString() === Some(1).toString();       // true

// associatividade: m.flatMap(f).flatMap(g) ≡ m.flatMap(x => f(x).flatMap(g))
const half = x => x % 2 ? None() : Some(x / 2);
const log2 = x => x > 0 ? Some(Math.log2(x)) : None();

Some(8).flatMap(half).flatMap(log2).toString();                 // Some(2)
Some(8).flatMap(x => half(x).flatMap(log2)).toString();         // Some(2)
```

Elas são o que garante que encadear `flatMap` não depende de onde você coloca os parênteses — a mesma promessa da composição de funções, um nível acima.

## Por que isso importa pra quem escreve JS

- **Vocabulário compartilhado.** `map`, `chain`, `ap` e `alt` significam a mesma coisa em Ramda, fp-ts, Effect e em qualquer biblioteca funcional. Saber os nomes economiza horas de documentação.
- **Contratos em vez de classes.** Você programa contra "algo que tem `map`", não contra `Array`. A mesma função serve para lista, valor opcional e resultado de erro.
- **Refatoração segura.** As leis são o que garante que trocar `map(f).map(g)` por `map(x => g(f(x)))` não muda nada. Sem elas, é fé; com elas, é álgebra.
- **Erros e assincronia.** `Either` e `Promise` são as mônadas que você já usa sem saber. Entender `flatMap` é entender por que `async/await` não devolve `Promise<Promise<T>>`.
- **Menos casos especiais.** Uma função genérica cobre array, `null` e falha, em vez de três `if`s diferentes.

## O que ignorar

- **A matemática de verdade:** limites, colimites, adjunções, lema de Yoneda, categorias enriquecidas, 2-categorias. Nada disso muda seu código.
- **Provar as leis formalmente.** Use-as como teste de sanidade — `box.map(id)` tem que devolver `box` —, não como tese de mestrado.
- **A notação grega** (`μ`, `η`, `∘`). É só `flatMap`, `pure` e `compose` com outro alfabeto.
- **A frase do monoide em endofunctors como resposta pronta** para "o que é mônada?". Você vai parecer que decorou — porque decorou.
- **A ideia de que "categoria = tipo" é rigorosa em JavaScript.** É uma aproximação útil: JS não tem tipos em tempo de execução e `null` existe.

## Fechando

Você já compõe funções desde o capítulo 8 e já usa `map` desde o capítulo 6; teoria das categorias só batiza o padrão e diz quais leis preservar para que a composição continue funcionando. Se ficarem três coisas, que sejam estas:

| Conceito | Em JavaScript | Lei |
| --- | --- | --- |
| Objeto | tipo | — |
| Morfismo | função pura | compõe quando os tipos encaixam |
| Composição | `compose`/`pipe` | associativa + identidade |
| Functor | `.map` | `map(id) = id` e `map(f∘g) = map(f)∘map(g)` |
| Monoide | `reduce` com neutro | associativa + elemento neutro |
| Mônada | `.flatMap` / `then` | identidade + associatividade |

O resto é matemática — bonita, mas não é código.

## Pra ir além

- [Category Theory for Programmers](https://bartoszmilewski.com/2014/10/28/category-theory-for-programmers-the-preface/) — o livro online do Bartosz Milewski, e as [aulas em vídeo](https://www.youtube.com/playlist?list=PLbgaMIhjbmEnaH_LTkxLI7FMa2HsnawM_)
- [Functors, Applicatives, And Monads In Pictures](http://adit.io/posts/2013-04-17-functors,_applicatives,_and_monads_in_pictures.html)
- [Don't fear the Monad — Brian Beckman](https://www.youtube.com/watch?v=ZhuHCtR3xq8)
- [Fantasy Land](https://github.com/fantasyland/fantasy-land) — a especificação das estruturas algébricas em JS; [Crocks](https://github.com/evilsoft/crocks) e [Folktale](https://github.com/origamitower/folktale) a implementam
- [Functional-Light JS, apêndice B — A humilde mônada](https://github.com/lambda-study-group/Functional-Light-JS/blob/master/manuscript/apB.md)
