# Programação Tácita (Point-Free)

## O que é

Até agora escrevemos quase todas as nossas funções assim: `const dobro = x => x * 2`. Repare no `x`. Ele aparece duas vezes e, nas duas, só serve para ser repassado adiante: entra, é multiplicado por dois, sai. Não dizemos nada *sobre* o dado — descrevemos uma operação e, no caminho, damos um nome provisório para o que passa por ela.

Programação tácita é o estilo em que definimos funções **sem nomear esses argumentos**. Em vez de descrever o dado, descrevemos a transformação:

```js
const dobro = mult(2)
```

O nome vem daí: em linguagens funcionais, o argumento costuma ser chamado de *ponto*. `x => x * 2` tem um ponto; `mult(2)` não tem nenhum — daí **point-free**, "sem pontos". E **tácito** vem do latim *tacitus*, o que está subentendido: em `dobro = mult(2)` o argumento existe, mas não precisa ser dito.

A ideia não é nova: aparece na lógica combinatória de Curry, nas "tacit definitions" de Iverson em APL/J e na linguagem FP de Backus, que chamava seu estilo de *function-level programming* por dispensar variáveis. Os combinadores que fazem isso funcionar são o assunto do [próximo capítulo](../12-combinators/12-combinators.md).

## O exemplo mínimo

Para `mult(2)` devolver uma função, `mult` precisa ser curried:

```js
const mult = a => b => a * b
const comPontos = xs => xs.map(x => x * 2)
const semPontoNoElemento = xs => xs.map(mult(2))

comPontos([1, 2, 3])          // [2, 4, 6]
semPontoNoElemento([1, 2, 3]) // [2, 4, 6]
```

A diferença é o que cada uma *diz*. `map(x => x * 2)` diz "para cada `x`, faça `x * 2`" — fala do dado. `map(mult(2))` diz "mapeie a multiplicação por dois" — fala da operação. A segunda é a mesma frase que usaríamos em português, e é isso que o estilo persegue: nomear operações em vez de valores intermediários.

Note que as duas ainda têm um ponto (`xs`). Point-free é uma questão de **grau**, não de tudo ou nada: o que interessa é eliminar os pontos que só existem para carregar um valor de uma função para outra. `xs => xs.map(mult(2))` ainda precisa de `xs` porque `Array.prototype.map` não é curried no JavaScript.

## A regra que faz tudo funcionar: eta

O passo que elimina o ponto tem nome e vem do cálculo lambda. A **conversão eta** diz que `λx. f x ≡ f`: uma função que recebe `x` só para aplicar `f` em `x` é a própria `f`. Em JavaScript, `const dobro = x => mult(2)(x)` vira `const dobro = mult(2)`.

Sempre que você vir `x => algumaCoisa(x)` — o argumento passado direto, sozinho, como último argumento — pode apagar o `x` e a seta. É uma transformação mecânica, e é ela que vamos usar no resto do capítulo. A teoria está no [capítulo de lambda calculus](../01-λ-calculus/01-λ-calculus.md).

## O que torna isso possível: currying e ordem dos argumentos

Point-free só funciona quando **as funções são curried** — `mult(2)` devolve uma função em vez de `NaN`, como vimos em [Currying vs Partial Application](../03-currying-vs-partial-application/03-currying-vs-partial-application.md) — e quando **o dado é o último argumento** (*data-last*), para que `mult(2)` fique esperando o número e não o contrário.

Com essas peças, cada função vira um bloco que recebe dados e devolve dados, e a composição liga um bloco no outro sem declarar nada no meio. Por isso o estilo tácito aparece naturalmente junto de [`pipe` e `compose`](../08-composition-and-pipelines/08-composition-and-pipelines.md): composição **é** point-free por natureza. Em Ramda, `R.map(R.prop('nome'))` já é uma função de listas para listas — nenhum `x` no caminho.

## Um pipeline de verdade

Queremos o total dos pedidos pagos. Primeiro com pontos:

```js
const pedidos = [
  { id: 1, cliente: 'ana',  total: 120, status: 'pago'     },
  { id: 2, cliente: 'bia',  total: 40,  status: 'pendente' },
  { id: 3, cliente: 'caio', total: 260, status: 'pago'     }
]

const totalDosPagos = lista =>
  lista
    .filter(p => p.status === 'pago')
    .map(p => p.total)
    .reduce((a, b) => a + b, 0)   // 380
```

```js
const R = require('ramda')
// tácito
const totalDosPagos = R.pipe(
  R.filter(R.whereEq({ status: 'pago' })),
  R.map(R.prop('total')),
  R.sum
)                                 // 380
```

A versão tácita não tem nenhum `p`. Ela lê como uma receita: filtre os pagos, pegue o total de cada um, some. Cada etapa é uma função pronta, e o pipeline é a própria documentação.

## Quando ajuda

- **Pipelines.** Quando todas as etapas são `lista -> lista`, não há nada para nomear no meio; um `x => x` só atrapalha a leitura.
- **Composição.** `pipe(f, g, h)` já é uma função sem pontos. Escrever `x => h(g(f(x)))` é reescrever à mão o que a composição faz — e ainda inverte a ordem visual.
- **Reuso.** `R.map(R.prop('total'))` é um valor: dá para guardar numa constante, passar como argumento, testar isolado. `R.map(R.prop('cliente'))` é outra etapa reutilizável, e nenhuma das duas precisa saber que existe uma lista.
- **Refatoração.** Menos nomes significa menos nomes errados, menos `item`, `i`, `arr`, `data` espalhados. Se a função muda, não sobra parâmetro fantasma para limpar.

## Quando atrapalha

Point-free é ferramenta, não religião. Há casos em que insistir produz código pior.

### Legibilidade

O estilo vira adivinhação quando você precisa de placeholders, combinadores de predicado e reordenação de argumentos no mesmo pipeline:

```js
// tácito demais
const resultado = R.pipe(
  R.filter(R.propSatisfies(R.gt(R.__, 100), 'total')),
  R.groupBy(R.prop('status')),
  R.map(R.map(R.prop('cliente')))
)
```

É mais curto, mas exige que o leitor reconstrua mentalmente o fluxo de dados a cada função. Quem escreveu sabe o que quis dizer; quem chega depois, não. Regra prática: **se você precisa de `R.__` mais de uma vez, já passou do ponto.** A versão com `p => p.total > 100` e um `reduce` explícito é mais longa e infinitamente mais fácil de revisar.

### `this`

Funções que dependem de `this` não podem ser passadas soltas, porque o vínculo se perde no caminho:

```js
['a', 'b'].map(String.prototype.toUpperCase)
// TypeError: called on incompatible receiver
['a', 'b'].map(s => s.toUpperCase()) // ['A', 'B']
```

O `map` chama o callback com `undefined` como `this`, e o método espera uma string ali. Bibliotecas funcionais escapam disso porque suas funções não usam `this` (`R.toUpper` funciona); o seu método de classe não. Nesse caso o lambda não é preguiça — é o que mantém a função ligada ao objeto certo.

### Aridade variável e argumentos extras

`map` passa três argumentos ao callback: valor, índice e array. Se a função passada aceita mais de um parâmetro, o índice entra no lugar do segundo:

```js
['1', '2', '3'].map(parseInt)  // [1, NaN, NaN]  ← parseInt('2', 1), parseInt('3', 2)
['1', '2', '3'].map(Number)    // [1, 2, 3]
```

O mesmo vale para `filter`, `forEach` e `reduce`, cujo callback recebe até quatro argumentos. É a armadilha clássica do point-free em JavaScript: a assinatura da função de destino não bate com a que o método espera. `R.map`, por outro lado, chama `fn(value)` com um argumento só — e por isso é seguro. Funções variádicas (`console.log`, `Object.assign`, `Math.max`) também ficam de fora: não têm aridade fixa para o curry respeitar.

### Ordem dos argumentos

O estilo só flui quando o dado é o último parâmetro. Se a sua função não segue essa convenção, o tácito inverte a conta sem avisar:

```js
const divide = a => b => a / b

R.map(divide(2))([4, 8]) // [0.5, 0.25]  ← 2 / x, não x / 2

const metade = R.flip(divide)(2)
R.map(metade)([4, 8])    // [2, 4]
```

O erro não dá exceção: dá o número errado. Por isso *data-last* não é estética — é o que permite remover pontos com segurança.

### Debug

Sem pontos, não há valores intermediários nomeados para inspecionar: a stack trace aponta para dentro da biblioteca, em frames anônimos, e o `console.log` não tem onde ser pendurado. `R.tap(x => console.log('depois do map:', x))` serve como ponto de observação — executa o efeito e devolve o valor intacto —, mas a saída mais saudável é **dar nome às etapas** enquanto depura e só compor depois que cada uma estiver certa.

## Limites práticos

- **Escreva com pontos primeiro.** A versão explícita é mais fácil de acertar; depois, apagar pontos é uma transformação mecânica (eta) e você revisa o diff.
- **Nomeie as operações, não os valores.** `const totalDoPedido = R.prop('total')` é point-free e legível. `const f = R.prop('total')` é point-free e inútil.
- **Pare quando precisar explicar.** Se você tem que desenhar o fluxo no papel para entender o pipeline, ele já foi longe demais.
- **Mantenha lambdas onde há lógica.** Condições, opcionais, índices, `this`, defaults: nada disso cabe num ponto tácito, e forçar só produz `R.ifElse` ilegível.
- **Lembre que o JS não é Haskell.** `Array.prototype.map` não é curried e os métodos não são data-last; o estilo tácito aqui é uma escolha local apoiada em bibliotecas como Ramda.

## Resumo

- Programação tácita é definir funções **sem nomear os argumentos**; o argumento (o "ponto") fica implícito.
- O mecanismo é a **conversão eta**: `x => f(x)` vira `f`.
- Ela depende de **currying** e da convenção **data-last**; sem isso, a composição não fecha.
- Brilha em **pipelines e composição**, onde as etapas são funções prontas e nomes intermediários só criam ruído.
- Atrapalha com **placeholders demais**, **`this`**, **aridade variável** (`map(parseInt)`), **ordem de argumentos trocada** ou quando o **debug** precisa de valores intermediários.
- O critério não é "quanto point-free cabe", e sim "quanto o leitor precisa reconstruir de cabeça". Na dúvida, nomeie a etapa.

## Pra ir além

- [Thinking in Ramda: Pointfree Style](http://randycoulman.com/blog/2016/06/21/thinking-in-ramda-pointfree-style/)
- [Functional-Light JS, cap. 3 — Lidando com entradas de funções](https://github.com/lambda-study-group/Functional-Light-JS/blob/master/manuscript/ch3.md) — a seção "No Points" discute quando point-free ajuda e quando atrapalha
