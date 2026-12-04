# Glossário de termos funcionais

> Termos em inglês → tradução recomendada em português, o que **evitar**, e onde o assunto aparece
> neste livro. A base é o [dicionário de termos funcionais](https://github.com/lambda-study-group/dicionario-termos-funcionais)
> do Lambda Study Group; aqui os termos foram aproximados do vocabulário de JavaScript.

## Como ler esta página

| marca | quer dizer |
|---|---|
| ✅ | tradução recomendada |
| ⚠️ | tradução popular (não necessariamente certa) |
| ❌ | erro comum — evite |

---

## Ambiguidade de tipos (Type ambiguity) {#ambiguidade-de-tipos}

✅ ambiguidade de tipos — quando o mesmo termo pode significar coisas diferentes dependendo do contexto
(por exemplo, `map` como método de array e `map` como função genérica).

## Aplicação parcial (Partial application) {#aplicacao-parcial}

✅ aplicação parcial · ❌ "aplicação partida"
Fixar **alguns** argumentos de uma função e deixar os outros para depois, recebendo uma função menor.
Currying é o caso especial de um argumento por vez. → capítulo 03.

## Aridade (Arity) {#aridade}

✅ aridade · ❌ "arity" no meio do texto
Número de argumentos que uma função aceita. `const soma = (a, b) => a + b` tem aridade 2. Uma função
com aridade 1 é **unária**. → capítulos 02 e 03.

## Atribuição (Assignment) {#atribuicao}

✅ atribuição
Ligar um valor a um nome (`const x = 1`). Em FP a gente prefere **declarar** valores a **reatribuir**
variáveis — reatribuição é o que quebra a transparência referencial. → capítulo 04.

## Avaliação (Evaluation / Evaluate) {#avaliacao}

✅ avaliação / avaliar · ⚠️ "evaluação" · ❌ "evaluar"
O ato de reduzir uma expressão ao seu valor.

## Avaliação ociosa (Lazy evaluation) {#avaliacao-ociosa}

✅ avaliação ociosa · ⚠️ avaliação preguiçosa · ❌ "lazy evaluation" sem explicação
Só calcular o valor de uma expressão quando ele é realmente necessário. Em JS isso aparece em
*thunks*, geradores e no `lazy` de bibliotecas. → capítulo 05.

## Cauda (Tail) {#cauda}

✅ cauda · ❌ "rabo"
A última chamada de uma função. Quando essa chamada é a própria função, é **recursão de cauda**, e a
linguagem pode otimizar (TCO). → capítulo 07.

## Cabeça (Head) {#cabeca}

✅ cabeça
O primeiro elemento de uma lista. O resto é a **cauda** (`tail`).

## Casamento de padrões (Pattern matching) {#casamento-de-padroes}

✅ casamento de padrões · ⚠️ "pattern matching" · ❌ "combinação de padrões"
Descrever o formato do dado (destructuring) e escolher o ramo que casa — em JS, `const { a, b } = obj`
e `switch (true)` fazem as vezes. → capítulos 02 e 12.

## Clausura / closure (Closure) {#closure}

✅ clausura · ⚠️ closure (termo técnico consagrado) · ❌ "clojure" · ❌ "fechamento"
Função que carrega consigo o ambiente onde nasceu — as variáveis livres continuam vivas mesmo quando
a função externa já retornou. → capítulos 02, 07 e 10.

## Coletor de lixo (Garbage collector) {#coletor-de-lixo}

✅ coletor de lixo · ❌ "lixeiro"
O que libera memória de estruturas que o programa não alcança mais. Relevante quando você cria funções
a cada render: elas seguram escopo até o coletor passar.

## Componível (Composable) {#componivel}

✅ componível
Diz-se de funções que se encaixam bem na composição — recebem um valor e devolvem outro do tipo que a
próxima espera. → capítulo 08.

## Composição (Composition) {#composicao}

✅ composição
Juntar funções simples para produzir uma função maior: `compose(f, g)(x) === f(g(x))`. → capítulo 08.

## Currying (Currying) {#currying}

✅ currying (mantido; verbo **currificar**, particípio **currificada**) · ❌ "curryficação" · ❌ "currying" traduzido como "curry"
Transformar `f(a, b, c)` em `f(a)(b)(c)`. → capítulo 03.

## Declaração (Statement) {#declaracao}

✅ declaração · ❌ "statement" no meio do texto
Instrução que **faz** algo (controle de fluxo, laço) em oposição a uma **expressão**, que **vale**
algo. Em FP, a meta é escrever expressões.

## Efeito colateral (Side effect) {#efeito-colateral}

✅ efeito colateral
Qualquer coisa que a função faz fora de devolver valor: escrever em disco, logar, mexer em variável
global, alterar o argumento. → capítulos 05 e 06.

## Espécie (Kind) {#especie}

✅ espécie (no sistema de tipos) · ❌ "tipo" — "tipo dos tipos" é *kind*, e *type* já é "tipo".
Termo de teoria de tipos; aparece quando se fala de functor e mônada de verdade.

## Estado (State) {#estado}

✅ estado
O que muda com o tempo. Em FP a gente empurra o estado para as bordas do programa e mantém o meio
puro. → capítulos 04, 05 e 09.

## Estilo de passagem de continuação (CPS) {#cps}

✅ estilo de passagem de continuação
Em vez de devolver, a função recebe um `callback` com o resultado (`(x, k) => k(x)`). Base conceitual
de promises e async/await.

## Expressão (Expression) {#expressao}

✅ expressão
Trecho que **produz um valor**. `a + b` é expressão; `if (a) { ... }` é declaração.

## Functor (Functor) {#functor}

✅ functor · ⚠️ funtor
“Caixa” que sabe aplicar uma função no valor de dentro sem tirá-lo: no JS, `Array.prototype.map`
faz do array um functor. → apêndice sobre teoria das categorias e capítulo 09.

## Função de primeira classe (First-class function) {#funcao-primeira-classe}

✅ função de primeira classe
Função que pode ser passada, devolvida e guardada como qualquer valor. → capítulo 06.

## Função de ordem superior (Higher-order function) {#funcao-ordem-superior}

✅ função de ordem superior
Função que recebe e/ou devolve outra função (`map`, `filter`, `reduce`). → capítulo 06.

## Gênero (Sort) {#genero}

✅ gênero (no sistema de tipos) · ❌ "tipo"
O "tipo das espécies"; usado em Haskell. Se você não está falando de teoria de tipos, ignore.

## Guarda (Guard) {#guarda}

✅ guarda
Condição que decide qual ramo executa; em JS, o `if` de retorno cedo ou o `?:`.

## Imutabilidade (Immutability) {#imutabilidade}

✅ imutabilidade · ❌ "imutabilidade de valores" quando você quer dizer "não reatribuir"
Não mudar o dado: criar uma cópia nova em vez de alterar. → capítulo 04.

## Invocação (Invocation) {#invocacao}

✅ invocação
Chamar a função (`f()`). "Invocar" ≠ "instanciar".

## Mônada (Monad) {#monada}

✅ mônada
Functor com `flatMap` (no JS, `Promise.prototype.then` faz as vezes). Se você entender mônada e
explicar, ganhou o jogo. → apêndice.

## Monoide (Monoid) {#monoide}

✅ monoide
Conjunto + operação associativa + elemento neutro. `0` e `+`, `[]` e `concat`, `true` e `&&`.

## Point-free (Point-free / Tacit) {#point-free}

✅ point-free · ⚠️ programação tácita · ❌ "sem pontos" sem explicação
Escrever a função sem citar o argumento: `const dobro = map(x => x * 2)` vira `const dobro = map(mult(2))`.
→ capítulo 11.

## Predicado (Predicate) {#predicado}

✅ predicado
Função que devolve booleano (`x => x > 10`). É o que `filter` recebe.

## Redução (Reduction / fold) {#reducao}

✅ redução (ou fold) · ⚠️ "reduce" como substantivo
Percorrer a lista acumulando um valor único. → capítulo 09.

## Redutor (Reducer) {#redutor}

✅ redutor
A função `(acumulador, item) => acumulador` que a redução aplica.

## Transparência referencial (Referential transparency) {#transparencia-referencial}

✅ transparência referencial
Poder trocar a chamada pelo resultado sem mudar o programa. É a consequência prática de função pura.

## Transdutor (Transducer) {#transdutor}

✅ transdutor
Composição de reduções, sem criar arrays intermediários. → apêndice sobre transdução.

## Ambiente (Environment) {#ambiente}

✅ ambiente
Estrutura que liga nomes a valores em tempo de execução; o "onde" das variáveis livres de uma closure.

## Ambiente de execução (Runtime environment) {#ambiente-de-execucao}

✅ ambiente de execução · ❌ "ambiente de tempo de execução"
O que sustenta o programa rodando: para o Node, o motor V8 + a biblioteca padrão + o event loop.

---

### Termos que ficam em inglês de propósito

`currying`, `closure`, `point-free`, `functor`, `monad`/`mônada` (a forma aportuguesada é comum),
`fold`, `map`, `filter`, `reduce` (quando são nomes de função) e nomes de API (`Promise`, `then`).
Traduzir isso no meio do texto só confunde quem vai procurar no Google.

### Faltando (contribua!)

`curse of dimensionality`, `catamorphism`, `anamorphism`, `hylomorphism`, `optics`/`lens`,
`algebraic data types`. Abre uma issue ou manda PR — o dicionário original também aceita.
