# Recursão

Recursão é quando uma função resolve um problema chamando a si mesma com uma versão menor
desse mesmo problema. Parece circular, mas não é: cada chamada entrega um pedaço menor, até
que o problema fique pequeno o bastante para ser respondido sem recursão.

Em programação funcional isso é o mecanismo normal de repetição. Sem `for`, sem `while` e sem
variáveis mutáveis, a única forma de fazer algo *n* vezes é descrever o caso *n* em termos do
caso *n - 1*. É o irmão da indução matemática: provamos o caso base e, assumindo o caso
`n - 1`, provamos o caso `n`.

> Parte deste capítulo (tipos de recursão, pilha, TCO e recursão assíncrona) vem do artigo
> [Manual da Recursão JavaScript & Tail Call Optimization](https://blog.anabastos.me/manual-da-recursao-javascript-and-tail-call-optimization).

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

## Tipos de recursão

- **Direta:** a função chama a si mesma, como o `fatorial` acima.
- **Indireta (ou mútua):** a função chama outra, que eventualmente chama a primeira de volta.
  Pode ser um par, como `isEven` e `isOdd` (veja [Recursão mútua](#recursão-mútua)), ou um
  ciclo maior:

  ```js
  const A = n => n <= 0 ? 'fim' : B(n - 1);
  const B = n => C(n);
  const C = n => A(n);

  A(3); // 'fim', depois de passar por A → B → C → A → … três vezes
  ```

- **De cauda (tail recursion):** a chamada recursiva é a **última** coisa que a função faz, sem
  nenhuma operação pendente depois dela. Vale para recursão direta ou indireta, e é o que
  decide se a pilha cresce ou não (veja [Recursão de cauda](#recursão-de-cauda-tail-call)).

## Como a pilha funciona

Toda vez que uma função é chamada, o motor de JavaScript empilha um **frame** na *call stack*.
O frame guarda o que aquela chamada precisa para continuar depois: os parâmetros, as variáveis
locais e o **endereço de retorno**, ou seja, o ponto onde a execução volta quando a função
terminar. Quando a função retorna, o frame é desempilhado.

Numa recursão, os frames se acumulam até o caso base. Para `fatorial(3)`:

```
fatorial(1)  → devolve 1                      ← topo: caso base
fatorial(2)  → espera fatorial(1) para fazer 2 * _
fatorial(3)  → espera fatorial(2) para fazer 3 * _
(programa)   → espera fatorial(3)
```

Só quando o caso base responde é que a pilha começa a desmontar: `2 * 1`, depois `3 * 2`, até
o resultado `6` chegar em quem chamou. A profundidade máxima da pilha é o número de chamadas
pendentes ao mesmo tempo, e ela tem um limite. Ultrapassá-lo é o `RangeError: Maximum call
stack size exceeded`.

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

Outra forma comum de escrever é esconder o acumulador numa função interna, para quem chama
não precisar saber dele:

```js
const fatorial2 = n => {
  const fact = (n, acc) => n <= 1 ? acc : fact(n - 1, n * acc);
  return fact(n, 1);
};

fatorial2(5); // 120
```

A má notícia: **JavaScript não garante TCO**. O ES2015 especificou as *Proper Tail Calls*
(PTC): em **modo estrito**, uma chamada em posição de cauda não pode criar um frame novo. Mas,
dos grandes motores, só o JavaScriptCore do Safari implementou. No V8 (Node e Chrome) e no
SpiderMonkey (Firefox):

```js
fatorialTail(100000); // RangeError: Maximum call stack size exceeded
```

Estilo de cauda ajuda na clareza e em linguagens que otimizam, mas não compra pilha infinita
em JS. O limite típico do V8 fica na casa de 10 mil chamadas e depende do tamanho dos frames.

### Por que os motores ignoraram a especificação?

A história é curiosa. O V8 chegou a implementar PTC por completo em 2016, mas desligou a
funcionalidade e depois removeu o código. Os motivos mais citados:

- **Depuração.** Se o frame é reaproveitado, ele some da pilha. O DevTools e o `error.stack`
  passam a mostrar uma pilha com buracos, e ferramentas de monitoramento que dependem do
  `stack` de um erro perdem informação.
- **Otimização invisível.** Com PTC automático, você só descobre que uma chamada *não* estava
  em posição de cauda quando a pilha estoura em produção. Nada no código avisa.
- **Complexidade e prioridade.** Mexer na convenção de chamadas de um motor com vários níveis
  de JIT é caro, e a demanda era baixa: quem escreve JavaScript usa laços.
- **Compatibilidade.** Código que funciona no Safari pode estourar no Chrome. Uma otimização
  que só vale num navegador não dá pra usar de verdade.

Para resolver o primeiro problema, o time do V8 propôs as *Syntactic Tail Calls*, em que você
pede a otimização de forma explícita com `return continue f(x)`. A proposta não avançou no
TC39 e está parada. O Safari continua com PTC em modo estrito, onde `fatorialTail(100000)`
funciona.

## Trampoline

Já que não dá pra contar com TCO, existe um truque para ter recursão de cauda com pilha
constante em qualquer motor: o **trampoline**. Em vez de chamar a si mesma, a função devolve
*uma função que faria a próxima chamada* (um *thunk*), e um laço do lado de fora vai
executando esses thunks até receber um valor que não é função:

```js
const trampoline = fn => (...args) => {
  let resultado = fn(...args);
  while (typeof resultado === 'function') resultado = resultado();
  return resultado;
};

const somaAte = trampoline(function soma(n, acc = 0) {
  return n === 0 ? acc : () => soma(n - 1, acc + n);
});

somaAte(100000);  // 5000050000
somaAte(1000000); // 500000500000
```

Cada thunk retorna antes da próxima chamada acontecer, então a pilha nunca passa de dois ou
três frames. É exatamente o que um compilador com TCO faria por baixo dos panos, só que escrito
à mão. Funciona também para recursão mútua:

```js
const par   = n => n === 0 ? true  : () => impar(n - 1);
const impar = n => n === 0 ? false : () => par(n - 1);

trampoline(impar)(100001); // true, sem estourar a pilha
```

O preço: uma alocação de função por passo, e a função passa a devolver "um valor ou um thunk",
o que complica o tipo de retorno. Uma limitação: se o resultado final for uma função, o laço não
sabe distinguir dos thunks.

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
Sofre do mesmo problema de pilha: a profundidade é a soma das chamadas das duas funções. Se ela
puder ficar grande, o [trampoline](#trampoline) resolve.

## Recursão assíncrona

Existe um caso em que recursão profunda em JavaScript **não** estoura a pilha: quando cada
passo espera algo assíncrono.

```js
const processaItens = async (itens, i = 0) => {
  if (i >= itens.length) return 'pronto';
  await processa(itens[i]);
  return processaItens(itens, i + 1);
};

processaItens(Array.from({ length: 100000 }, (_, i) => i)); // Promise → 'pronto'
```

O segredo está no `await`. Quando a função chega nele, ela é suspensa e a pilha é esvaziada. A
continuação, ou seja, o resto da função, entra na fila de microtarefas e roda depois, começando
de uma pilha limpa. As chamadas nunca ficam empilhadas umas em cima das outras: cada passo
começa do zero.

Isso é ótimo para o caso de uso real, que é processar uma lista de itens com I/O no meio
(requisições, leitura de arquivos, banco de dados), um de cada vez. Mas não é um truque para
deixar recursão síncrona segura: cada passo vira uma microtarefa e uma Promise, o que é bem
mais lento que um laço, e a memória ainda cresce com a cadeia de Promises pendentes.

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

Em JavaScript, um laço também costuma ser mais rápido que a recursão equivalente, porque não
paga o custo de criar e destruir um frame a cada passo. O *Eloquent JavaScript* resume bem:
a versão recursiva costuma ser mais elegante, a versão com laço costuma ser mais barata, e na
maioria dos programas a diferença só importa no trecho que roda milhões de vezes. Resumindo as
opções práticas:

- lista plana ou profundidade grande → `for`, `while` ou `reduce`;
- estrutura recursiva com profundidade controlada → recursão, de preferência de cauda;
- recursão profunda que você quer manter → [trampoline](#trampoline);
- um passo assíncrono por item → [recursão assíncrona](#recursão-assíncrona).

## Por que linguagens funcionais usam tanta recursão?

Se em JavaScript o conselho é "na dúvida, use um laço", por que Haskell, Elixir, Clojure e
Scheme fazem quase tudo com recursão?

Porque, para elas, laço não é uma alternativa. Um `for` depende de uma variável que muda a cada
volta (`i++`), e em linguagens sem mutação isso simplesmente não existe. A repetição tem que
ser descrita como "o caso *n* em termos do caso *n - 1*". O laço não substitui a recursão; ele
é um caso particular dela, que só funciona quando você aceita mutar estado.

E, nessas linguagens, a recursão de cauda é **garantida** pelo compilador ou pela máquina
virtual, sem ser só uma otimização opcional. O padrão do Scheme exige *proper tail recursion*
desde a primeira versão, a BEAM (a máquina virtual de Erlang e Elixir) transforma chamadas em
posição de cauda em saltos, e o compilador do Haskell faz o mesmo com laços escritos como
recursão. Uma função de cauda vira, no código de máquina, exatamente o laço que você escreveria
à mão. Você ganha a clareza da recursão sem pagar em pilha. (O Scheme, aliás, é o avô do
JavaScript; a história está no [capítulo de cálculo lambda](../01-λ-calculus/01-λ-calculus.md).)

Em JavaScript não temos essa garantia, e por isso o capítulo inteiro tem esse tom de "cuidado".
A forma de pensar recursiva continua valendo: é ela que você usa para entender árvores, `reduce`
e boa parte do resto deste livro.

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

### Memoization

`memoize` guarda resultados por argumento e evita recomputar subproblemas. No `fib` recursivo,
que recalcula os mesmos valores o tempo todo, isso derruba o custo exponencial para linear:

```js
const memoize = fn => {
  const cache = new Map();
  return n => {
    if (!cache.has(n)) cache.set(n, fn(n));
    return cache.get(n);
  };
};

const fib = memoize(n => n < 2 ? n : fib(n - 1) + fib(n - 2));
fib(90); // 2880067194370816000, instantâneo
```

O Ramda tem algo parecido em `R.memoizeWith`. Repare que a memoização resolve o problema de
**tempo**, não o de pilha: o primeiro `fib(100000)` ainda estoura.

## Resumo

- Caso base primeiro, sempre; o passo precisa se aproximar dele.
- Recursão pode ser **direta**, **indireta/mútua** e **de cauda**.
- Cada chamada empilha um **frame** com parâmetros, variáveis locais e endereço de retorno; a
  pilha é finita, por volta de 10 mil frames no V8, e o erro é `RangeError`.
- Em listas, pense em `head` + `tail`; em JS, `xs[0]` e `xs.slice(1)`.
- Recursão de cauda é mais clara, mas **JS não garante TCO**: o ES2015 especificou, só o Safari
  implementou, e o V8 desistiu por causa de depuração e stack traces.
- **Trampoline** dá pilha constante em qualquer motor; **recursão assíncrona** com `await`
  recomeça de uma pilha limpa a cada passo.
- Estrutura recursiva (árvore, JSON, AST) → recursão. Lista plana ou profundidade variável →
  `reduce` ou laço.
- Linguagens funcionais usam recursão porque não têm mutação, e garantem tail calls; em JS,
  na dúvida, laço.

## Pra ir além

- [Manual da Recursão JavaScript & Tail Call Optimization](https://blog.anabastos.me/manual-da-recursao-javascript-and-tail-call-optimization) — o artigo que deu origem às seções de pilha, TCO e recursão assíncrona
- [ECMAScript 6 Proper Tail Calls in WebKit](https://webkit.org/blog/6240/ecmascript-6-proper-tail-calls-in-webkit/) — como o Safari implementou PTC e lida com a depuração
- [ES2015, ES2016, and beyond](https://v8.dev/blog/modern-javascript) — o post do V8 explicando por que desligou as proper tail calls
- [Syntactic Tail Calls](https://github.com/tc39/proposal-ptc-syntax) — a proposta de `return continue` no TC39
- [Eloquent JavaScript, cap. 3 — Funções](https://eloquentjavascript.net/03_functions.html) — recursão × laços e o custo de cada um
- [Functional-Light JS, cap. 8 — Recursão](https://github.com/lambda-study-group/Functional-Light-JS/blob/master/manuscript/ch8.md) — inclui trampolines e CPS
- [Desafios do λ study group](https://github.com/lambda-study-group/desafios) — reverse number e teste de primalidade são ótimos pra treinar recursão, e dá pra comparar soluções em JS, Clojure, Elixir e Haskell
- [Trilha funcional do HackerRank](https://github.com/lambda-study-group/hacker-rank) — resoluções do grupo em várias linguagens
