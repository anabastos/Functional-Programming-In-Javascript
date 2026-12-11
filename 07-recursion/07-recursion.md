# Recursão

Recursão é quando uma função resolve um problema chamando a si mesma com uma versão menor
desse mesmo problema. Parece circular, mas não é: cada chamada entrega um pedaço menor, até
que o problema fique pequeno o bastante para ser respondido sem recursão.

Em programação funcional isso é o mecanismo normal de repetição. Sem `for`, sem `while` e sem
variáveis mutáveis, a única forma de fazer algo *n* vezes é descrever o caso *n* em termos do
caso *n - 1*. É o irmão da indução matemática: provamos o caso base e, assumindo o caso
`n - 1`, provamos o caso `n`.

## Caso base e passo recursivo

Toda função recursiva que termina tem duas partes:

1. **Caso base** — devolve a resposta direto, sem chamar a função de novo.
2. **Passo recursivo** — chama a si mesma com um problema menor.

```js
const fatorial = n => n <= 1 ? 1 : n * fatorial(n - 1);

fatorial(5); // 120
```

`n <= 1` é o caso base; `n * fatorial(n - 1)` é o passo. O `if` virou uma expressão — o `?:`
basta, não precisamos de `return` espalhado.

O erro clássico é esquecer o caso base, ou escrever um passo que não se aproxima dele:

```js
const contador = n => contador(n + 1);
contador(0); // RangeError: Maximum call stack size exceeded
```

Regra prática: **cada chamada precisa diminuir a distância até o caso base**. Se o argumento
não encolhe, a recursão é um laço infinito que consome pilha em vez de tempo de CPU.

## Recursão em listas: head e tail

Listas funcionais são pensadas como `head` (o primeiro elemento) e `tail` (o resto). Em
JavaScript, um array já nos dá isso: `xs[0]` é a cabeça e `xs.slice(1)` é a cauda. Percorrer
uma lista é desmontá-la até sobrar o array vazio.

```js
const length = xs => xs.length === 0 ? 0 : 1 + length(xs.slice(1));
const soma   = xs => xs.length === 0 ? 0 : xs[0] + soma(xs.slice(1));
const map    = (fn, xs) => xs.length === 0 ? [] : [fn(xs[0]), ...map(fn, xs.slice(1))];

length([1, 2, 3]);       // 3
soma([1, 2, 3, 4]);      // 10
map(x => x * 2, [1, 2]); // [2, 4]
```

É a mesma estrutura de um `reduce`, só escrita à mão. O custo escondido: `slice(1)` copia o
array a cada chamada, então essa versão é O(n²) em tempo e O(n) em memória. Para listas
pequenas, didaticamente perfeito; para 100 mil itens, faz o navegador engasgar.

## Recursão de cauda (tail call)

Compare as duas versões do fatorial:

```js
// depois da chamada ainda há uma multiplicação pendente
const fatorial = n => n <= 1 ? 1 : n * fatorial(n - 1);

// a chamada recursiva é a última coisa que acontece
const fatorialTail = (n, acc = 1) => n <= 1 ? acc : fatorialTail(n - 1, n * acc);
```

Na primeira, cada frame fica vivo esperando o resultado para multiplicar. Na segunda, o
resultado da chamada **é** o resultado da função: nada resta a fazer depois, então o frame
atual poderia ser descartado antes de chamar o próximo. Isso é uma *tail call*, e linguagens
com **TCO** (Tail Call Optimization) transformam essa recursão em um laço de um único frame.

A má notícia: **JavaScript não garante TCO**. A otimização entrou na especificação do ES2015
(Proper Tail Calls), mas só o JavaScriptCore do Safari a implementou; o V8 — Node e Chrome —
não. Na prática:

```js
fatorialTail(100000); // RangeError: Maximum call stack size exceeded
```

Estilo de cauda ajuda na clareza e em linguagens que otimizam, mas não compra pilha infinita
em JS. O limite típico do V8 fica na casa de 10 mil chamadas e depende do tamanho dos frames.

## Stack overflow na prática

Cada chamada pendente ocupa um frame. Uma função como

```js
const somaAte = n => n === 0 ? 0 : n + somaAte(n - 1);

somaAte(5000);   // ok
somaAte(100000); // RangeError: Maximum call stack size exceeded
```

estoura porque, na chamada mais funda, existem 100 mil somas esperando o retorno. O erro não é
de lógica, é de espaço. Não há como aumentar a pilha pelo código; `--stack-size` no Node
existe, mas é paliativo perigoso, não design.

## Recursão mútua

Duas funções podem se chamar alternadamente:

```js
const isEven = n => n === 0 ? true  : isOdd(n - 1);
const isOdd  = n => n === 0 ? false : isEven(n - 1);

isEven(10); // true
isOdd(7);   // true
```

Funciona porque as duas são definidas antes de qualquer chamada — quando `isEven` executa,
`isOdd` já existe. (Chamar antes da segunda declaração dá `ReferenceError` de TDZ, já que
ambas são `const`.) Recursão mútua aparece de verdade em parsers descendentes: `expressao`
chama `termo`, que chama `fator`, que pode voltar para `expressao` dentro de um parêntese.
Sofre do mesmo problema de pilha: a profundidade é a soma das chamadas das duas funções.

## Quando trocar por `reduce` ou laço

Três sinais de que vale trocar:

- **O dado é uma lista plana.** `map`, `filter` e `reduce` já dizem o que você quer, são mais
  curtos e não arriscam a pilha.
- **A profundidade depende da entrada.** Se o usuário pode mandar 1 milhão de itens, a versão
  recursiva vai estourar; um `reduce` ou um `for` não.
- **O custo escondido incomoda.** `slice(1)` e spread a cada passo transformam O(n) em O(n²).

Recursão ganha quando **a estrutura do dado é recursiva**: árvore, JSON aninhado, AST, DOM,
sistema de arquivos. Nesses casos, o laço equivalente precisa de uma pilha explícita — ou
seja, você reimplementa a recursão com mais código e mais bugs.

## Exemplos reais

### Árvore

```js
const arvore = {
  valor: 1,
  filhos: [
    { valor: 2, filhos: [{ valor: 4, filhos: [] }] },
    { valor: 3, filhos: [] }
  ]
};

const somaArvore = ({ valor, filhos = [] }) =>
  valor + filhos.reduce((acc, filho) => acc + somaArvore(filho), 0);

somaArvore(arvore); // 10
```

Recursão para descer, `reduce` para agregar os filhos. É o padrão mais comum em código
funcional de verdade — os dois não competem.

### Flatten

```js
const flatten = xs =>
  xs.reduce((acc, x) => acc.concat(Array.isArray(x) ? flatten(x) : x), []);

flatten([1, [2, [3, 4]], 5]); // [1, 2, 3, 4, 5]
```

O `concat` aceita tanto array quanto valor solto, então a mesma linha trata os dois casos. O
nativo `xs.flat(Infinity)` faz o mesmo — e é o que você deveria usar em produção.

### Deep clone

```js
const deepClone = x => {
  if (Array.isArray(x)) return x.map(deepClone);
  if (x && typeof x === 'object') {
    return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, deepClone(v)]));
  }
  return x;
};
```

Essa versão ignora `Date`, `Map`, `Set`, funções e referências circulares — e entra em loop
infinito se o objeto tiver um ciclo. Para o caso geral existe `structuredClone(obj)`, nativo e
resolvido em C++. O clone recursivo continua útil para entender o padrão.

### Memoization e trampoline

Duas técnicas que aparecem junto com recursão: `memoize` guarda resultados por argumento e
evita recomputar subproblemas — no `fib` recursivo, derruba o custo exponencial para linear, e
o Ramda já traz `R.memoize`. Já o *trampoline* contorna a falta de TCO: em vez de chamar a si
mesma, a função devolve uma função que um laço externo executa, mantendo a pilha constante.

## Resumo

- Caso base primeiro, sempre; o passo precisa se aproximar dele.
- Em listas, pense em `head` + `tail`; em JS, `xs[0]` e `xs.slice(1)`.
- Recursão de cauda é mais clara, mas **JS não garante TCO**.
- Pilha é finita: por volta de 10 mil frames no V8, e o erro é `RangeError`.
- Estrutura recursiva (árvore, JSON, AST) → recursão. Lista plana ou profundidade variável →
  `reduce` ou laço.
- Precisa de profundidade grande sem perder a elegância? Trampoline ou pilha explícita.

## Pra ir além

- [Functional-Light JS, cap. 8 — Recursão](https://github.com/lambda-study-group/Functional-Light-JS/blob/master/manuscript/ch8.md) — inclui trampolines e CPS
- [Desafios do λ study group](https://github.com/lambda-study-group/desafios) — reverse number e teste de primalidade são ótimos pra treinar recursão, e dá pra comparar soluções em JS, Clojure, Elixir e Haskell
- [Trilha funcional do HackerRank](https://github.com/lambda-study-group/hacker-rank) — resoluções do grupo em várias linguagens
