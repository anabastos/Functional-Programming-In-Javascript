# Combinators

No capítulo de [funções de primeira classe](../06-higher-order-functions/06-higher-order-functions.md) vimos que funções podem ser passadas e devolvidas; no de [programação tácita](../11-tacit/11-tacit.md), que dá pra omitir os argumentos. Combinador é o nome dessas funções que só sabem **combinar outras funções**, sem nunca falar dos dados.

## O que é um combinador

Em cálculo lambda, combinador é um termo fechado: uma expressão lambda sem variáveis livres. Tudo que ela usa vem dos próprios parâmetros.

```js
const I = x => x;            // combinador: só usa x
const somaComY = x => x + y; // NÃO é: y é livre
```

A definição parece acadêmica, mas tem consequência prática: se um combinador não conhece nada além dos argumentos, ele serve pra qualquer tipo e qualquer dado. É por isso que eles são os tijolos de toda biblioteca funcional — e por isso os nomes são letras: **S**, **K** e **I** sozinhos já são Turing-completos (o cálculo SKI). O estilo que resulta disso é o *point-free*: em vez de `x => f(g(x))`, escrevemos `compose(f, g)` e deixamos o `x` implícito pra quem for chamar.

## Identity (I)

Recebe qualquer coisa e devolve igual. É o elemento neutro da composição (`pipe(identity, f)` é `f`), o valor padrão de um callback (`map(identity)` devolve cópia rasa do array) e o lugar de uma função que "não faz nada" sem quebrar uma assinatura. No Ramda, `R.identity`.

```js
const identity = x => x;
identity(42);        // 42
identity({ a: 1 });  // { a: 1 } — mesma referência, não é clone
```

## Constant (K)

Ignora o segundo argumento e devolve sempre o primeiro. É o K do cálculo lambda, `λx.λy.x`.

```js
const constant = x => () => x;
const sempreZero = constant(0);
sempreZero();                 // 0
[1, 2, 3].map(constant('a')); // ['a', 'a', 'a']
```

Serve quando uma higher-order function exige uma função mas você só tem um valor: `map(constant(null))` zera uma lista, `onError(constant(fallback))` define um padrão — `jest.fn().mockReturnValue(x)` é um K com outro nome. No Ramda, `R.always`.

## Composição como combinador (B)

Compor duas funções é o combinador **B** (bluebird): `B f g x = f (g x)`.

```js
const B = f => g => x => f(g(x));

B(s => s + '!')(s => s.toUpperCase())('oi'); // 'OI!'
```

`pipe` generaliza o B pra N funções, da esquerda pra direita; `compose` faz o mesmo da direita pra esquerda. Os dois são combinadores: não mencionam o dado em lugar nenhum. A diferença é só de leitura — `pipe` acompanha o fluxo (como o `|` do shell), `compose` acompanha a notação matemática `f ∘ g`.

```js
const pipe = (...fns) => x => fns.reduce((acc, fn) => fn(acc), x);
const compose = (...fns) => pipe(...fns.reverse());
const precoFinal = pipe(p => p * 0.9, p => p * 1.2, p => `R$ ${p.toFixed(2)}`);

precoFinal(100); // 'R$ 108.00'
```

## Curry e uncurry

Curry transforma uma função de N argumentos numa corrente de funções de um argumento. Na versão binária é literalmente uma troca de parênteses:

```js
const curry2 = fn => a => b => fn(a, b);
const uncurry2 = fn => (a, b) => fn(a)(b);
const soma = (a, b) => a + b;
curry2(soma)(1)(2);           // 3
uncurry2(curry2(soma))(1, 2); // 3
```

Isso importa porque só funções de **um** argumento entram direto num pipe: o valor que sai de uma etapa é o único que a próxima recebe. Currificar deixa um buraco aberto esperando o resto — é assim que `curry2((a, b) => a * b)(2)` vira uma função `dobrar` pronta pra usar em `map`. No Ramda: `R.curry`, que respeita `fn.length` e aceita os argumentos em qualquer quantidade por chamada.

`uncurry` faz o caminho de volta e serve quando você tem uma função curried mas precisa entregá-la a uma API que chama tudo de uma vez (um `reduce`, um listener, um callback de lib antiga). No Ramda: `R.uncurryN`.

## Alternation (alt)

`alt` escolhe entre dois caminhos: aplica o primeiro à entrada e, se o resultado não for verdadeiro, aplica o segundo ao mesmo valor.

```js
const alt = (f, g) => x => f(x) || g(x);
const cache = { u1: 'Ana (cache)' };
const api = { u1: 'Ana (api)', u2: 'Bia (api)' };
const buscar = alt(id => cache[id], id => api[id]);
buscar('u1'); // 'Ana (cache)'
buscar('u2'); // 'Bia (api)'
```

É um `||` elevado ao nível das funções: os dois lados recebem o mesmo `x`, mas a decisão acontece com o **resultado**, não com o argumento. É o `R.either` do Ramda e o `alt` da spec fantasy-land (em `Maybe`/`Either`, `Nothing.alt(x)` devolve `x`). Cuidado: `||` trata `0`, `''` e `false` como ausência; se zero é um resultado válido, use `??` ou teste explicitamente.

## Flip (C)

Inverte a ordem dos dois primeiros argumentos. É o combinador **C** (`C f x y = f y x`).

```js
const flip = fn => a => b => fn(b)(a);
const dividir = a => b => a / b;

dividir(10)(2);       // 5
flip(dividir)(10)(2); // 0.2 — equivale a dividir(2)(10)
```

Serve pra encaixar uma função pronta num pipe onde o dado chega no lugar errado: `flip(concat)('!')` vira "termina com `!`", `flip(subtract)(1)` vira "subtrai de 1". Em vez de uma lambda intermediária, você gira a função. Ramda: `R.flip` (só os dois primeiros argumentos; o resto fica igual).

## Tap

Executa um efeito colateral e devolve o valor original, intacto — deixa você espiar o meio de um pipe sem quebrá-lo.

```js
const tap = fn => x => { fn(x); return x; };

pipe(
  x => x * 2,
  tap(x => console.log('depois de dobrar', x)), // imprime 6
  x => x + 1
)(3); // 7
```

Sem `tap` você teria que quebrar o pipe numa variável só pra dar um `console.log`, e o fluxo deixaria de ser uma expressão. `R.tap` faz o mesmo. Use com moderação: efeito colateral no meio de composição é trapaça — mas instrumentar e depurar é exatamente onde a trapaça compensa.

## ap (aplicativo simplificado)

`ap` combina duas computações que dependem do **mesmo** valor. A forma mais direta é o combinador **S** do SKI:

```js
const ap = f => g => x => f(x)(g(x));
```

`f(x)` devolve uma função, e essa função é aplicada ao resultado de `g(x)`. Daí sai o `lift2`, que junta dois resultados com uma função comum:

```js
const lift2 = fn => f => g => x => fn(f(x), g(x));

const nomeCompleto = lift2((n, s) => `${n} ${s}`)
  (u => u.nome)
  (u => u.sobrenome);

nomeCompleto({ nome: 'Ana', sobrenome: 'Bastos' }); // 'Ana Bastos'
```

O Ramda expõe `R.ap` numa versão "de lista": aplica um array de funções a um array de valores, gerando o produto cartesiano — `R.ap([x => x + 1, x => x * 2], [1, 2, 3])` devolve `[2, 3, 4, 2, 4, 6]`. A ligação entre as duas formas é a de sempre: `ap` não sabe nada dos dados, só de como encaixar funções. É a operação que dá nome aos *applicative functors* — assunto do [capítulo de teoria das categorias](../13-category-theory/13-category-theory.md).

## Por que isso aparece em bibliotecas

Nenhuma dessas funções faz algo que um `for` não faça. Elas existem porque bibliotecas funcionais vendem **composição**, e composição só escala se todas as peças tiverem o mesmo formato: recebem um valor, devolvem um valor e são curried. O Ramda é o exemplo mais explícito: quase toda função já vem curried, os argumentos "de configuração" vêm primeiro e o dado vem por último — justamente pra sobrar um buraco onde o pipe encaixa.

| Combinador | Ramda | Para quê |
|---|---|---|
| I | `identity` | valor neutro / padrão |
| K | `always` | ignorar a entrada e devolver fixo |
| B | `compose` / `pipe` | encadear funções |
| C | `flip` | inverter a ordem dos argumentos |
| S | `ap` / `lift` | combinar dois resultados do mesmo valor |
| alt | `either` | primeiro caminho que der certo |
| tap | `tap` | efeito colateral sem sair do fluxo |

### Como ler um `R.pipe(...)`

Leia de cima pra baixo, e o valor da etapa anterior entra como **último** argumento da próxima.

```js
const totalEmEstoque = R.pipe(
  R.filter(p => p.estoque > 0),  // 1. só os disponíveis
  R.map(R.prop('preco')),        // 2. só os preços
  R.reduce(R.add, 0)             // 3. soma tudo
);

totalEmEstoque([{ estoque: 2, preco: 10 }]); // 10
```

`R.filter(pred)` devolve `lista => listaFiltrada`, uma função esperando a lista — é ela que o `pipe` acumula. `R.prop('preco')` já é uma função de objeto, então entra direto no `map`, sem `p => p.preco`. E `R.add` é curried e binário, então serve de reducer: recebe `(acc, x)` e soma. O dado aparece uma única vez, no final. Se um pipe ficar difícil de ler, o problema quase nunca é o pipe — é alguma etapa que deveria ter nome próprio.

## O aviário: combinadores com nome de pássaro

No livro *To Mock a Mockingbird*, o lógico Raymond Smullyan apresentou os combinadores como pássaros de uma floresta encantada: você "chama" um pássaro com o nome de outro e ele responde com um terceiro. Os nomes pegaram, e hoje aparecem em bibliotecas e palestras. Vale conhecer o aviário básico, porque quase toda função utilitária que você usa no dia a dia é um deles disfarçado.

| Letra | Pássaro | Lambda | JavaScript | No Ramda |
|---|---|---|---|---|
| I | Idiot (identidade) | `λx.x` | `x => x` | `identity` |
| K | Kestrel | `λxy.x` | `x => y => x` | `always` |
| KI | Kite | `λxy.y` | `x => y => y` | — |
| B | Bluebird | `λfgx.f(gx)` | `f => g => x => f(g(x))` | `compose` (com duas funções) |
| C | Cardinal | `λfxy.fyx` | `f => x => y => f(y)(x)` | `flip` |
| T | Thrush | `λxf.fx` | `x => f => f(x)` | `applyTo` |
| W | Warbler | `λfx.fxx` | `f => x => f(x)(x)` | `chain(f, identity)` |
| M | Mockingbird | `λf.ff` | `f => f(f)` | — |
| S | Starling | `λfgx.fx(gx)` | `f => g => x => f(x)(g(x))` | `ap(f, g)` |
| V | Vireo | `λxyf.fxy` | `x => y => f => f(x)(y)` | — |
| B1 | Blackbird | `λfgxy.f(gxy)` | `f => g => x => y => f(g(x)(y))` | `compose(f, g)` com `g` binária |
| Φ | Phoenix | `λfghx.f(gx)(hx)` | `f => g => h => x => f(g(x))(h(x))` | `converge(f, [g, h])` |
| Ψ | Psi | `λfgxy.f(gx)(gy)` | `f => g => x => y => f(g(x))(g(y))` | `useWith(f, [g, g])` |

Alguns já são velhos conhecidos de outros capítulos. **Kestrel** e **Kite** são exatamente o `TRUE` e o `FALSE` do [capítulo de cálculo lambda](../01-λ-calculus/01-λ-calculus.md#fazendo-mais-churches-), e o **Vireo** é o `PAIR` de lá: um par que guarda dois valores e espera uma função pra entregá-los. O **Mockingbird** aplica uma função a ela mesma e é a semente do combinador **Y**, o "Why bird", que dá recursão a funções sem nome. A versão que funciona em JavaScript (o Z) está no mesmo capítulo.

Dois pássaros merecem destaque porque resolvem problemas que aparecem toda hora.

O **Phoenix** (Φ, `converge` no Ramda) calcula duas coisas a partir do mesmo valor e junta os resultados. A média é o exemplo clássico: soma dividida pelo tamanho.

```js
const media = R.converge(R.divide, [R.sum, R.length]);
media([1, 2, 3, 4]); // 2.5
```

O **Psi** (Ψ, `useWith` no Ramda, `on` em Haskell) aplica a mesma transformação nos dois argumentos antes de combiná-los. É o "compare por":

```js
const Psi = f => g => x => y => f(g(x))(g(y));
const mesmaIdade = Psi(a => b => a === b)(pessoa => pessoa.idade);

mesmaIdade({ nome: 'Ana', idade: 30 })({ nome: 'Bia', idade: 30 }); // true
```

E o **Warbler** (W) usa o mesmo argumento duas vezes, o que transforma uma função binária numa unária: `W(a => b => a + b)(5)` dá `10`, e `W(a => b => a * b)` é o quadrado.

> A tabela completa, com uns 45 pássaros, está no gist [combinators.js](https://gist.github.com/anabastos/6671c4221018e1ffcef8953f426d169d).

## Resumo

* Combinador é uma função fechada, sem variáveis livres: só combina os argumentos que recebe.
* **I** devolve o argumento; **K** devolve sempre o mesmo valor, ignorando a entrada.
* **B** é a composição; `compose` e `pipe` são a mesma ideia, mudando só a ordem de leitura.
* **curry** transforma N argumentos em N funções de um argumento e **uncurry** desfaz; **alt** fica com o primeiro resultado verdadeiro; **flip** inverte os dois primeiros argumentos; **tap** espia o fluxo sem alterá-lo.
* **ap** (o **S** do SKI) combina dois resultados do mesmo valor, e `lift2` é a versão que você vai usar de fato.
* Os combinadores têm nomes de pássaro (Kestrel, Bluebird, Cardinal, Starling…). **Phoenix** (`converge`) junta dois cálculos sobre o mesmo valor e **Psi** (`useWith`) compara dois valores pela mesma chave.
* Bibliotecas como Ramda são, em boa parte, esses combinadores com nomes bonitos. Ler `R.pipe(...)` é seguir o valor de cima pra baixo, sabendo que cada etapa recebe o anterior como último argumento.

## Pra ir além

- [Common combinators in JavaScript](https://gist.github.com/Avaq/1f0636ec5c8d6aed2e45) — tabela com nome, "pássaro" e implementação de cada combinador
- [combinators-js](https://github.com/benji6/combinators-js) — os combinadores como biblioteca
- [SKI combinator calculus](https://en.wikipedia.org/wiki/SKI_combinator_calculus) e [sistema B, C, K, W](https://en.wikipedia.org/wiki/B,_C,_K,_W_system) na Wikipédia
- *To Mock a Mockingbird*, de Raymond Smullyan — o livro de quebra-cabeças lógicos que deu nome de pássaro aos combinadores
