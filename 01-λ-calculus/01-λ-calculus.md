# Cálculo Lambda

O cálculo lambda é um sistema formal que representa computação usando uma coisa só: **funções**. Nele:

- todas as funções são anônimas;
- funções são valores: podem ser passadas como argumento e devolvidas como resultado (são *higher-order functions*);
- funções simples se combinam para formar operações mais complexas;
- pode ser tipado ou não. Neste capítulo usamos a versão não tipada.

Parece pouco, e é de propósito. Com só isso dá pra expressar **qualquer** computação, e é por isso que o cálculo lambda virou o modelo matemático por trás de:

- especificação e implementação de linguagens funcionais (Lisp, Scheme, ML, Haskell…);
- representação de funções computáveis e teoria da computabilidade;
- teoria dos tipos;
- teoria das provas.

E, como vamos ver na história, é dele que vem a ideia de que funções são valores, que o JavaScript herdou.

## Um pouco de história

### A pergunta do Hilbert

Em 1928, os matemáticos David Hilbert e Wilhelm Ackermann formularam o *Entscheidungsproblem*, o "problema da decisão": existe um **procedimento mecânico** que, dada qualquer fórmula da lógica de primeira ordem, decida se ela é válida ou não?

Hilbert esperava que sim. Só que, para provar que **não** existe um procedimento desses, alguém precisaria antes dizer com precisão o que é um "procedimento mecânico". Até então, essa ideia era só intuitiva: uma pessoa seguindo regras, com papel e lápis, sem precisar de criatividade. Formalizar essa intuição foi o que levou, quase ao mesmo tempo, ao cálculo lambda e à máquina de Turing.

### Church e o cálculo lambda (1932–1936)

Alonzo Church, professor em Princeton, apresentou o cálculo lambda em 1932–1933. A intenção original era maior: um sistema de lógica inteiro construído a partir de funções, como alternativa à teoria dos conjuntos. Em 1935, dois alunos dele, Stephen Kleene e J. Barkley Rosser, mostraram que esse sistema lógico era inconsistente (o paradoxo de Kleene–Rosser). Church então ficou só com a parte "pura", que tem apenas funções e aplicação de funções, e essa parte é consistente.

Junto com Kleene, Church percebeu que esse sistema mínimo era surpreendentemente poderoso: números, soma, multiplicação e muitas funções da teoria dos números podiam ser escritos só com lambdas (os numerais de Church, que montamos no fim deste capítulo). Isso levou Church a propor que *"efetivamente calculável"* significa exatamente *"definível no cálculo lambda"*.

Em abril de 1936, no artigo *An Unsolvable Problem of Elementary Number Theory*, Church usou essa definição para mostrar que existe um problema que nenhuma expressão lambda resolve: decidir se um termo qualquer tem forma normal, ou seja, se a computação dele termina. É, na prática, o primeiro "problema da parada". Logo depois, em *A Note on the Entscheidungsproblem*, ele concluiu que a resposta para Hilbert era **não**.

### Turing e a máquina (1936)

Ao mesmo tempo, em Cambridge, Alan Turing, então com 23 anos, chegou à mesma resposta por outro caminho. No artigo *On Computable Numbers, with an Application to the Entscheidungsproblem*, ele imaginou uma máquina bem simples: uma fita infinita dividida em células, uma cabeça que lê e escreve um símbolo por vez e uma tabela de regras dizendo o que fazer em cada estado. Turing mostrou que existe uma **máquina universal**, capaz de simular qualquer outra a partir da descrição dela na fita (a ideia de um computador que roda programas), e que nenhuma máquina consegue decidir se outra vai parar.

O artigo de Church saiu primeiro. Quando soube dele, Turing acrescentou um **apêndice** ao próprio artigo provando que as funções que as máquinas dele computam são exatamente as funções definíveis no cálculo lambda.

### A equivalência provada pelo próprio Turing

A história continua com Turing indo para Princeton fazer doutorado **orientado pelo próprio Church**. A tese dele, *Systems of Logic Based on Ordinals*, é de 1938.

Em 1937, já em Princeton, Turing publicou no *Journal of Symbolic Logic* o artigo [*Computability and λ-Definability*](https://www.cambridge.org/core/journals/journal-of-symbolic-logic/article/computability-and-definability/FE8B4FC84276D7BACB8433BD578C6BFD), com a prova completa: toda função definível no cálculo lambda pode ser computada por uma máquina de Turing. Somando isso ao resultado de Kleene, de que toda função recursiva geral é definível no cálculo lambda, as três definições de computação que tinham surgido de forma independente se mostraram equivalentes:

| Modelo | Quem | Ideia central |
|---|---|---|
| Cálculo lambda | Church, Kleene (1932–1936) | computar é **reescrever expressões** aplicando funções |
| Funções recursivas gerais | Gödel, Herbrand, Kleene (1934–1936) | computar é definir funções a partir de outras, por recursão |
| Máquina de Turing | Turing (1936) | computar é **mudar estado** passo a passo, lendo e escrevendo numa fita |

Na resenha que escreveu sobre o artigo de Turing, o próprio Church reconheceu que se tratava da equivalência entre essas três noções, e que a máquina tinha a vantagem de deixar a ideia intuitiva mais evidente.

### A tese de Church–Turing

Disso nasceu a **tese de Church–Turing**: tudo que é "efetivamente calculável", isto é, tudo que uma pessoa conseguiria calcular seguindo regras com papel e lápis, pode ser calculado por uma máquina de Turing ou, de forma equivalente, escrito no cálculo lambda.

Repare que isso é uma **tese**, não um teorema. A equivalência entre os três modelos foi provada, mas "efetivamente calculável" é uma noção intuitiva, que não dá pra provar formalmente. O que temos é que, em quase noventa anos, ninguém encontrou um procedimento mecânico que esses modelos não consigam expressar.

Para quem programa, isso tem uma consequência bem concreta: **toda linguagem Turing-completa computa exatamente as mesmas coisas**. JavaScript, Haskell, Assembly e o cálculo lambda puro têm o mesmo poder. O que muda é a forma de pensar:

- a máquina de Turing, com estado mutável e instruções em sequência, é a avó das linguagens **imperativas** e da arquitetura dos computadores que usamos;
- o cálculo lambda, com expressões e substituição, é o avô das linguagens **funcionais**.

Em 1940, Church ainda criou uma versão **tipada** do cálculo lambda (o *simply typed lambda calculus*), que é a base dos sistemas de tipos de linguagens como ML e Haskell e da correspondência entre programas e provas (Curry–Howard).

### Do papel para o computador: LISP (1958)

Por vinte anos o cálculo lambda foi só matemática. Isso mudou em 1958, quando John McCarthy começou a criar o **LISP** no MIT, descrito no artigo [*Recursive Functions of Symbolic Expressions and Their Computation by Machine*](https://www-formal.stanford.edu/jmc/recursive/recursive.html), de 1960. Para escrever funções como valores, McCarthy pegou emprestada a notação de Church, e é por isso que o LISP tem a palavra `lambda`:

```scheme
((lambda (x) (* x x)) 5) ; 25
```

McCarthy não pretendia implementar a teoria inteira. O LISP original tinha escopo dinâmico, então uma função não "lembrava" das variáveis do lugar onde foi criada, e nisso ele se comportava diferente do cálculo lambda. Mesmo assim, foi a primeira vez que funções anônimas viraram algo do dia a dia de quem programa.

Nos anos 1960, Peter Landin foi mais longe: mostrou que construções de linguagens como o ALGOL podiam ser traduzidas para o cálculo lambda e, em *The Next 700 Programming Languages* (1966), descreveu a ISWIM, uma linguagem que nunca foi implementada mas é ancestral direta de ML e Haskell. Uma das ideias dele aparece neste capítulo: declarar uma variável é só açúcar sintático para aplicar uma função.

### Scheme (1975): o lambda levado a sério

Em 1975, Gerald Sussman e Guy Steele criaram no MIT o **Scheme**, um dialeto de LISP descrito no memorando [*Scheme: An Interpreter for Extended Lambda Calculus*](https://research.scheme.org/lambda-papers/). O nome do artigo já diz tudo: a ideia era um LISP fiel ao cálculo lambda.

A grande mudança foi o **escopo léxico**: no Scheme, toda função carrega o ambiente onde foi definida, e não o ambiente onde é chamada. Isso é uma **closure**, e é o que faz a substituição do cálculo lambda funcionar de verdade num programa. O Scheme também exigia *tail call optimization*, para que recursão pudesse substituir loops sem estourar a memória.

Na série de memorandos que ficou conhecida como *Lambda Papers* (1975–1980), com títulos como *Lambda: The Ultimate Imperative* e *Lambda: The Ultimate Declarative*, Steele e Sussman mostraram que loops, `goto`, atribuição e até objetos podiam ser expressos com lambdas. Anos depois, o Scheme virou a linguagem do livro *Structure and Interpretation of Computer Programs* (SICP), usado por décadas no curso introdutório do MIT.

### JavaScript (1995): Scheme com roupa de Java

Em abril de 1995, a Netscape contratou Brendan Eich para criar uma linguagem de script para o navegador. Eich já tinha se encantado com o SICP, e conta que foi recrutado com a promessa de [“doing Scheme” in the browser](https://brendaneich.com/2008/04/popularity/), ou seja, de colocar Scheme no navegador.

Só que, no meio do caminho, a Netscape fechou uma parceria com a Sun, que estava lançando o Java, e a gerência passou a exigir uma linguagem com cara de Java. Em cerca de dez dias, em maio de 1995, Eich escreveu a primeira versão do que se chamou Mocha, depois LiveScript e, em dezembro, **JavaScript**. O resultado ficou conhecido assim:

- a **sintaxe** do Java (chaves, `if`, `for`, `new`);
- os **objetos com protótipos** do Self;
- as **funções de primeira classe** e as **closures** do Scheme.

É por isso que, desde o primeiro dia, JavaScript permite passar funções como argumento, devolver funções, criar funções anônimas e capturar variáveis do escopo onde a função nasceu, coisas que linguagens "irmãs" como o Java só ganharam décadas depois. (Curiosidade: a palavra-chave `function`, segundo o próprio Eich, veio do AWK.)

Em 2015, o ES2015 trouxe as *arrow functions*, e a herança ficou ainda mais visível:

```
λx.x + 1
 x => x + 1
```

Todo o código deste capítulo é, literalmente, cálculo lambda escrito em JavaScript.

| Ano | Marco |
|---|---|
| 1928 | Hilbert e Ackermann formulam o *Entscheidungsproblem* |
| 1932–1933 | Church apresenta o cálculo lambda |
| 1935 | Paradoxo de Kleene–Rosser; Church fica com a parte pura |
| 1936 | Church e Turing respondem Hilbert: não existe tal procedimento |
| 1937 | Turing prova a equivalência entre máquinas e cálculo lambda |
| 1940 | Church cria o cálculo lambda tipado |
| 1958 | McCarthy começa o LISP, com a notação `lambda` |
| 1966 | Landin descreve a ISWIM |
| 1975 | Sussman e Steele criam o Scheme: escopo léxico e closures |
| 1995 | Brendan Eich cria o JavaScript, "Scheme com sintaxe de Java" |
| 2015 | ES2015 traz as arrow functions |

## Definição

Um termo do cálculo lambda (também chamado de *λ-termo* ou *expressão lambda*) é uma de três coisas, e só isso:

```
M ::= x        variável
    | λx.M     abstração (definição de uma função)
    | M N      aplicação (chamada de uma função)
```

Em JavaScript, a correspondência é direta:

| Cálculo lambda | JavaScript | Nome |
|---|---|---|
| `x` | `x` | variável |
| `λx.M` | `x => M` | abstração |
| `M N` | `M(N)` | aplicação |

Não existem números, `+`, `if` nem nomes de função. Tudo isso pode ser **construído** a partir das três regras, como fazemos na seção [Fazendo mais churches](#fazendo-mais-churches-). Nos exemplos a seguir usamos `x + 1` e números por conveniência, o que se chama de cálculo lambda "aplicado". Só não esqueça que, no cálculo puro, eles também seriam funções.

### Sintaxe

- O símbolo `λ` define uma função.
- O `.` separa a **cabeça**, que é o parâmetro, do **corpo**, que é a expressão.
- Letras diferentes designam variáveis diferentes.
- A aplicação associa **à esquerda**: `M N L` é o mesmo que `((M N) L)`. Em JavaScript, `M(N)(L)`.
- O corpo de um λ vai o mais longe possível **à direita**: `λx.M N` é `λx.(M N)`, e não `(λx.M) N`.
- Vários parâmetros são abreviados: `λxy.M` é o mesmo que `λx.λy.M`.

Temos então:

```
  λx   .   x + 1      (a)
(cabeça)  (corpo)   (argumento)
      abstração
```

A cabeça `λx` define a função e o parâmetro formal `x`, e o corpo é a expressão `x + 1`. Esse exemplo pode ser lido como "função que recebe `x` e soma 1 a ele". Escrever `(a)` depois aplica essa função ao argumento `a`.

Uma expressão lambda representa um programa: um algoritmo, um procedimento para produzir um resultado.

## Aplicação de função

Considere a expressão `x + y`. Na notação matemática, podemos transformá-la em funções de um único parâmetro escolhendo qual variável é a entrada:

`f(x) = x + y` ou
`g(y) = x + y`

Em JavaScript:

```javascript
const f = x => x + y
const g = y => x + y
```

Exemplo:

`f(0) = 0 + y`
`f(1) = 1 + y`

Na linguagem lambda:

`f = λx.x + y`
`g = λy.x + y`

`λx.x + y` é a função que recebe `x` e soma `y` a ele. O `y` não é parâmetro: é uma variável livre, que precisa vir de fora (voltamos a isso em [Variáveis livres e ligadas](#variáveis-livres-e-ligadas)).

E sua aplicação:

`(λx.x + y) 0 = 0 + y`
`(λx.x + y) 1 = 1 + y`

Aplicar `λx.x + y` ao número `0` significa substituir `x` por `0` no corpo, o que dá `0 + y`, ou seja, `y`. Essa substituição é a única "operação" do cálculo lambda, e tem nome: **redução β**, que vemos com calma mais adiante.

Funções de múltiplos parâmetros seriam escritas assim:

`h(x, y) = x + y`
`h = λxy.x + y`

Só que, no cálculo lambda, **toda função recebe exatamente um parâmetro**. `λxy.x + y` é só uma abreviação de uma função que recebe `x` e **devolve outra função**, que recebe `y`:

`h = λx.(λy.(x + y))`

Aplicando `a`:

```
h a = (λx.(λy.(x + y))) a
    = λy.(a + y)
```

E aplicando `a` e depois `b`:

```
(h a) b = ((λx.(λy.(x + y))) a) b
        = (λy.(a + y)) b
        = a + b
```

Isso é **currying**, e o nome vem do lógico Haskell Curry, que também homenageia a linguagem Haskell. Em JavaScript dá pra escrever direto com arrow functions, ou usar o `curry` da biblioteca *Ramda* para transformar uma função de vários argumentos. Vemos isso a fundo no [capítulo de currying](../03-currying-vs-partial-application/03-currying-vs-partial-application.md):

```javascript
const h = x => y => x + y
h(1)(2) // 3

const h2 = curry((x, y) => x + y)
h2(1)(2) // 3
```

### Exemplo: verdadeiro e falso

Para mostrar como dá pra construir coisas só com funções, vamos definir duas funções que representam verdadeiro e falso: `T` devolve o primeiro valor que recebe, e `F` devolve o segundo.

`T ≡ λab.a   F ≡ λab.b`

Sem a abreviação:

`T ≡ λa.λb.a`

Em JavaScript:

```javascript
const t = curry((a, b) => a)
const f = curry((a, b) => b)
const display = (booleano) => booleano(true, false)

display(t) // true
display(f) // false
```

Já conseguimos representar verdadeiro e falso usando só cálculo lambda, e ver o resultado com `display(t)` ou `display(f)`. No nosso exemplo, um booleano é uma função. Mas como faríamos uma negação?

`NOT ≡ λx.xFT`

`NOT` é uma função que recebe um booleano e o aplica aos parâmetros `F` e `T`. Se `x` for `T`, ele escolhe o primeiro, `F`; se for `F`, escolhe o segundo, `T`.

```javascript
const not = x => x(f, t)

display(not(t)) // false
```

`AND` e `OR` recebem dois booleanos. O `AND` aplica o primeiro em `b` e `F`; o `OR` aplica o primeiro em `T` e `b`.

`AND ≡ λab.abF`
`OR ≡ λab.aTb`

```javascript
const and = curry((a, b) => a(b, f))
const or = curry((a, b) => a(t, b))

display(and(t)(f)) // false
display(and(t)(t)) // true
display(or(t)(f)) // true
display(not(or(t)(f))) // false
display(not(and(t)(or(t)(f)))) // false
```

E em Scheme, o dialeto de LISP criado por Sussman e Steele, ficamos mais próximos ainda da sintaxe do cálculo lambda:

```scheme
(define T (lambda (a b) a))
(define F (lambda (a b) b))
(define NOT (lambda (x) (x F T)))
(define AND (lambda (b1 b2) (b1 b2 F)))
(define OR (lambda (b1 b2) (b1 T b2)))
```

Exemplo sensacional pego [daqui](http://blog.caelum.com.br/comecando-com-o-calculo-lambda-e-a-programacao-funcional-de-verdade/) e transformado em JS.

## Funções computáveis

No cálculo lambda, diz-se que uma função `F : N → N` é **computável** se e somente se existir uma expressão lambda `f` tal que:

`∀x, y ∈ N, F(x) = y ⇔ f x =β y`

Aqui `x` e `y` são números representados como termos (os numerais de Church), e `=β` é a **igualdade beta**: dois termos são β-iguais quando dá pra chegar de um no outro por uma sequência de reduções β (ou das reduções ao contrário). Em outras palavras, a função é computável se existe um programa que, aplicado à entrada, se reduz até a saída.

Lembrando a [definição](#definição): a linguagem lambda tem só duas operações além das variáveis:

**Abstração**, a definição de uma função:

`f(x) = x + 1` pode ser escrito como `λx.x + 1`

`g(x) = x` pode ser escrito como `λx.x`

**Aplicação**, a chamada de uma função a um argumento:

`f(3)` pode ser escrito como `(λx.x + 1) 3`

`f(g(x))` pode ser escrito como `(λx.x + 1) ((λx.x) x)`

*O símbolo `≡` é usado para denotar a equivalência sintática de λ-termos.* Com as convenções da [sintaxe](#sintaxe), estes pares são o mesmo termo, com e sem todos os parênteses:

- `xyz(yx) ≡ (((xy)z)(yx))`
- `λx.(uxy) ≡ (λx.((ux)y))`
- `λu.u(λx.y) ≡ (λu.(u(λx.y)))`
- `(λu.vuu)zy ≡ (((λu.((vu)u))z)y)`
- `ux(yz)(λv.vy) ≡ (((ux)(yz))(λv.(vy)))`
- `(λxyz.xz(yz))uvw ≡ ((((λx.(λy.(λz.((xz)(yz)))))u)v)w)`

### Exemplos

Dada a função `λx.x*x*x`, dizemos que `(λx.x*x*x) 2` é uma aplicação dessa função, que se reduz a `8`.

```javascript
const cube = x => x * x * x // função
cube(2) // aplicação da função a 2, que se reduz a 8
```

### Comprimento

O comprimento de um λ-termo `M`, escrito `lgh(M)`, é o número total de ocorrências de átomos (variáveis) em `M`:

- `lgh(a) = 1` para todo átomo `a`;
- `lgh(MN) = lgh(M) + lgh(N)`;
- `lgh(λx.M) = 1 + lgh(M)`.

Se `M ≡ x(λy.yux)`, então `lgh(M) = 5`.

## Ocorrência

Sejam `P` e `Q` dois λ-termos. A relação "P ocorre em Q" (ou "P está contido em Q", "Q contém P", "P é subtermo de Q") é definida de forma indutiva:

- `P` ocorre em `P`;
- se `P` ocorre em `M` ou em `N`, então `P` ocorre em `(MN)`;
- se `P` ocorre em `M` ou `P ≡ x`, então `P` ocorre em `(λx.M)`.

### Exemplo

No termo `((xy)(λx.(xy)))` existem duas ocorrências de `(xy)` e três de `x`.

Para uma ocorrência particular de `λx.M` dentro de `P`, o termo `M` é chamado de **escopo** dessa ocorrência de `λx`.

`P ≡ (λy.yx(λx.y(λy.z)x))vw`

- o escopo do `λy` mais à esquerda é `yx(λx.y(λy.z)x)`;
- o escopo do `λx` é `y(λy.z)x`;
- o escopo do `λy` mais à direita é `z`.

## Variáveis livres e ligadas

A ocorrência de uma variável `x` em um termo `P` é dita:

- **ligada**, se ela está no escopo de um `λx` em `P`;
- **ligada e ligadora**, se e somente se ela é o `x` do próprio `λx`;
- **livre**, caso contrário.

E, a partir disso:

- se `x` tem pelo menos uma ocorrência ligadora em `P`, `x` é uma **variável ligada** de `P`;
- se `x` tem pelo menos uma ocorrência livre em `P`, `x` é uma **variável livre** de `P`;
- o conjunto de todas as variáveis livres de `P` se chama `FV(P)`;
- um termo sem variáveis livres é chamado **fechado**, ou **combinador** (assunto do [capítulo 12](../12-combinators/12-combinators.md)).

Em JavaScript é a mesma ideia: em `x => x + y`, o `x` é parâmetro (ligado) e o `y` precisa vir do escopo de fora (livre). É exatamente o `y` que uma closure captura.

### Exemplo

Dada a expressão:

`(λx.x + y) 4`

Para avaliá-la, precisamos saber o valor de `y`. Não precisamos nos preocupar com `x`, porque ele é o parâmetro formal: `x` está ligado ao `λx` e será substituído assim que o argumento `4` for aplicado. Já o `y` não está ligado a nada, então fica livre na expressão.

`λx.(((λy.y + z) 7) + x)`

Nesse exemplo, `x` e `y` ocorrem ligados e `z` é livre.

Agora considere o termo:

`P ≡ (λy.yx(λx.y(λy.z)x))vw`

- todos os quatro `y` são ligados;
- os `y` mais à esquerda e mais à direita são ligadores;
- o `x` mais à esquerda é livre;
- o `x` central é ligado e ligador;
- o `x` mais à direita é ligado, mas não ligador;
- `z`, `v` e `w` são livres.

Logo, `FV(P) = {x, z, v, w}`. Repare que `x`, nesse caso, é ao mesmo tempo uma variável ligada e uma variável livre de `P`, porque aparece das duas formas.

## Substituição

Antes de reduzir qualquer coisa, precisamos dizer o que é **substituir** uma variável por um termo. Escrevemos `[N/x]M` para "substituir as ocorrências livres de `x` em `M` por `N`". As regras são:

| Caso | Resultado |
|---|---|
| `[N/x]x` | `N` |
| `[N/x]y` (com `y ≠ x`) | `y` |
| `[N/x](P Q)` | `([N/x]P)([N/x]Q)` |
| `[N/x](λx.P)` | `λx.P`, porque aqui `x` está ligado e a substituição para |
| `[N/x](λy.P)` (com `y ≠ x` e `y ∉ FV(N)`) | `λy.[N/x]P` |
| `[N/x](λy.P)` (com `y ∈ FV(N)`) | primeiro renomeie `y` para uma variável nova (conversão α) e depois substitua |

O último caso existe para evitar a **captura de variável**. Veja o que acontece se substituirmos sem cuidado:

```
[y/x](λy.x)  =  λy.y    ✗  o y livre foi "capturado" pelo λy e virou a identidade
[y/x](λy.x)  =  λz.y    ✓  renomeamos o λy para λz antes
```

`λy.x` é uma função que ignora o argumento e devolve `x`. Depois de colocar `y` no lugar de `x`, ela deveria ignorar o argumento e devolver `y`, e não virar a função identidade. Em JavaScript isso aparece como *shadowing*: dentro de `y => x`, se alguém renomear `x` para `y`, a variável de fora fica inacessível.

Um exemplo completo, passo a passo:

```
[(λy.xy)/x](λy.x(λx.x))
[(λy.(xy))/x](λy.(x(λx.x)))        reescrita com todos os parênteses
λy.([λy.(xy)/x](x(λx.x)))          aplicação da regra (y não é livre em λy.(xy))
λy.([λy.(xy)/x]x)([λy.(xy)/x](λx.x))  aplicação da regra
λy.(λy.(xy))([λy.(xy)/x](λx.x))    aplicação da regra
λy.((λy.(xy))(λx.x))               o λx.x protege o seu x: nada muda
λy.(λy.xy)(λx.x)                   remoção dos parênteses desnecessários
```

## Conversão α (renomeação)

O nome de um parâmetro não importa. `λx.x + 1` e `λy.y + 1` são a mesma função, do mesmo jeito que `x => x + 1` e `y => y + 1` são a mesma função em JavaScript. A **conversão α** é justamente a operação de trocar o nome de um parâmetro, de forma consistente:

`λx.M  ≡α  λy.[y/x]M`, desde que `y` não seja livre em `M`.

Se um termo `P` pode ser transformado em `Q` por uma série de conversões α, dizemos que `P` e `Q` são **α-equivalentes** e escrevemos `P ≡α Q`.

```
P = λx.x + 1
Q = λy.y + 1

P ≡α Q
```

A condição "`y` não é livre em `M`" é importante. `λx.x + y` **não** é α-equivalente a `λy.y + y`: ao renomear `x` para `y`, o `y` que era livre (vinha de fora) seria capturado e a função passaria a dobrar o argumento.

Um exemplo com dois parâmetros:

```
λxy.x(xy)  ≡   λx.(λy.x(xy))
           ≡α  λx.(λv.x(xv))     renomeia y para v
           ≡α  λu.(λv.u(uv))     renomeia x para u
           ≡   λuv.u(uv)
```

Em JavaScript, `x => y => x(x(y))` e `u => v => u(u(v))` são a mesma função: aplicam o primeiro argumento duas vezes no segundo. (Guarde essa função, ela é o número 2 na seção de numerais de Church.)

A α-equivalência se comporta como uma igualdade. Para todos `P`, `Q` e `R`:

- **reflexividade:** `P ≡α P`;
- **transitividade:** se `P ≡α Q` e `Q ≡α R`, então `P ≡α R`;
- **simetria:** se `P ≡α Q`, então `Q ≡α P`.

## Redução β (aplicação)

A redução β é a computação propriamente dita: a passagem de um estado do programa para o seguinte. Em JavaScript, é o que acontece quando chamamos uma função: o argumento entra no lugar do parâmetro dentro do corpo.

A regra é uma só:

`(λx.M) N  →β  [N/x]M`

Um termo da forma `(λx.M) N`, uma função aplicada a um argumento, é chamado de **redex** (de *reducible expression*). Reduzir é escolher um redex e trocá-lo pelo corpo da função com o argumento substituído. Como funções também podem ser argumentos, o resultado pode criar novos redexes, e o processo continua.

Um exemplo com uma função dentro da outra:

```
(λx.λy.(((λx.x − 3) y) + x)) 5 6
→β  (λy.(((λx.x − 3) y) + 5)) 6     x := 5
→β  ((λx.x − 3) 6) + 5              y := 6
→β  (6 − 3) + 5                     x := 6, na função de dentro
→   8
```

Observe que, no primeiro passo, só o `x` de fora virou `5`. O `x` da função de dentro estava protegido pelo seu próprio `λx`, e só foi substituído no terceiro passo, quando aquela função recebeu o `6`. Em JavaScript:

```javascript
(x => y => ((x => x - 3)(y)) + x)(5)(6) // 8
```

Agora com os booleanos do começo do capítulo. Lembrando que `T ≡ λa.λb.a`, `F ≡ λa.λb.b` e `NOT ≡ λx.x F T`:

```
NOT T
≡   (λx.x F T) T
→β  T F T                  x := T
≡   (λa.λb.a) F T
→β  (λb.F) T               a := F
→β  F                      b := T, que é ignorado
```

E `AND T F`, com `AND ≡ λa.λb.a b F`:

```
(λa.λb.a b F) T F
→β  (λb.T b F) F           a := T
→β  T F F                  b := F
≡   (λa.λb.a) F F
→β  (λb.F) F
→β  F
```

Sem `if`, sem tabela verdade: só substituição.

## Estratégias de avaliação

Um termo pode ter mais de um redex ao mesmo tempo. Qual reduzir primeiro? As duas estratégias clássicas são:

- **ordem aplicativa** (*call-by-value*): reduz primeiro os argumentos e só depois aplica a função;
- **ordem normal** (*call-by-name*): reduz primeiro o redex mais externo e mais à esquerda, ou seja, aplica a função antes de avaliar os argumentos.

Na maior parte das vezes, as duas chegam ao mesmo lugar:

```
Ordem aplicativa                     Ordem normal
(λx.x + x) ((λy.y * 2) 3)            (λx.x + x) ((λy.y * 2) 3)
→β (λx.x + x) 6                      →β ((λy.y * 2) 3) + ((λy.y * 2) 3)
→β 6 + 6                             →β 6 + ((λy.y * 2) 3)
→  12                                →β 6 + 6
                                     →  12
```

A ordem normal fez trabalho repetido, porque copiou o argumento sem avaliar e depois avaliou duas vezes. Mas ela tem uma vantagem importante: **nunca avalia o que não vai usar**. Veja o termo `Ω` ("ômega"), que aplica uma função que se auto-aplica a ela mesma:

`Ω ≡ (λx.x x)(λx.x x)`

Reduzir `Ω` dá… `Ω` de novo, para sempre. Agora considere `(λx.λy.y) Ω`, uma função que ignora o primeiro argumento:

- na **ordem normal**, aplicamos a função primeiro, o `Ω` é descartado, e o resultado é `λy.y`;
- na **ordem aplicativa**, tentamos reduzir o argumento `Ω` primeiro e nunca terminamos.

Existe um teorema que garante: **se um termo tem forma normal, a ordem normal sempre a encontra.** A ordem aplicativa pode se perder no caminho.

JavaScript usa a **ordem aplicativa**: todos os argumentos são avaliados antes de a função ser chamada. Dá pra ver isso acontecendo:

```javascript
const omega = () => {
  const w = x => x(x)
  return w(w)
}
const ignoraOPrimeiro = x => y => y

ignoraOPrimeiro(omega())     // RangeError: Maximum call stack size exceeded
ignoraOPrimeiro(() => omega()) // y => y, porque o ômega nunca é chamado
```

Para simular a ordem normal em JavaScript, embrulhamos o argumento numa função sem parâmetros, um *thunk*, e só chamamos se precisar. É a mesma técnica que usamos na seção de numerais de Church para o combinador Z e para os ramos do "if" recursivo. As únicas construções preguiçosas que o JavaScript tem por padrão são `&&`, `||`, `??` e o ternário `? :`, que só avaliam o lado que vão usar.

Haskell faz o contrário: é **preguiçoso** (*call-by-need*), uma ordem normal que guarda o resultado de cada argumento para não calcular duas vezes.

## Forma normal

A forma normal representa o resultado de uma computação: um valor que não pode mais ser simplificado. Um termo que não tem nenhum redex está em **forma normal β**. Se um termo `P` se reduz a um termo `Q` em forma normal, dizemos que `Q` é a forma normal de `P`, assim como o valor já calculado de uma expressão.

- `λx.x` já está em forma normal.
- `(λx.x) y` não está: tem um redex, e se reduz a `y`, que está.
- `λx.(λy.y) x` não está: o redex fica dentro do corpo, e se reduz a `λx.x`.
- `Ω` **não tem** forma normal: toda redução devolve `Ω` de novo. É o equivalente a um loop infinito, ou, em JavaScript, a um estouro de pilha.

Duas perguntas naturais: a ordem em que reduzimos muda a resposta? E dá pra saber se um termo tem forma normal?

A primeira resposta é o **teorema de Church–Rosser** (1936): se um termo `M` pode ser reduzido a `N₁` e também a `N₂`, sempre existe um termo `P` ao qual `N₁` e `N₂` se reduzem. Consequência: **se a forma normal existe, ela é única** (a menos de renomear variáveis). A ordem de avaliação muda se você chega lá, como vimos com o `Ω`, mas nunca muda onde você chega.

A segunda resposta é **não**, e foi exatamente isso que Church provou em 1936, como contamos na [história](#um-pouco-de-história): não existe um termo lambda capaz de decidir se outro termo tem forma normal. É o mesmo resultado que, com máquinas, ficou conhecido como **problema da parada**.

## Funções anônimas

No cálculo lambda, nenhuma função tem nome. Quando escrevemos `NOT ≡ λx.x F T`, o `NOT` é só um apelido para nós, leitores: daria pra trocar cada `NOT` pelo termo inteiro, como uma macro, e nada mudaria.

Em JavaScript, funções anônimas estão por toda parte:

```javascript
[1, 2, 3].map(x => x * 2)              // callback
setTimeout(() => console.log('oi'), 1000)
fetch(url).then(resposta => resposta.json())

// antes do ES2015, a mesma ideia era escrita assim:
[1, 2, 3].map(function (x) { return x * 2 })
```

Uma função anônima chamada na hora é, literalmente, um redex. Essa forma ficou conhecida como IIFE (*Immediately Invoked Function Expression*):

```javascript
(x => x * 2)(21) // 42, que é (λx.x * 2) 21 →β 42
```

Antes do `let` e dos módulos, a IIFE era o jeito de criar um escopo privado em JavaScript:

```javascript
const contador = (function () {
  let total = 0           // ninguém de fora acessa
  return () => ++total
})()

contador() // 1
contador() // 2
```

Isso também mostra a ideia do Landin que comentamos na história: **declarar uma variável é aplicar uma função**. Estes dois trechos são equivalentes:

```javascript
const x = 5
console.log(x * 2)

;(x => console.log(x * 2))(5)
```

Quando escrevemos `const dobro = x => x * 2`, a função continua anônima. O que tem nome é a variável que guarda a função (o JavaScript até usa esse nome para preencher `dobro.name`, mas isso é conveniência da linguagem).

O problema aparece na **recursão**. Para uma função chamar a si mesma, ela precisa de um nome:

```javascript
const fact = n => n === 0 ? 1 : n * fact(n - 1)
//                                  ^^^^ o corpo usa o nome "fact"
```

No cálculo lambda isso é impossível, porque não existe `fact` dentro do corpo. A solução é deixar que alguém de fora entregue a função para ela mesma, como argumento. É isso que os **combinadores de ponto fixo**, Y e Z, fazem:

```javascript
const Z = f => (x => f(v => x(x)(v)))(x => f(v => x(x)(v)))

const fact = Z(self => n => n === 0 ? 1 : n * self(n - 1))
fact(5) // 120
```

Aqui o nome `fact` existe só para *nós* chamarmos a função no final. O corpo nunca se refere a `fact`: ele recebe a si mesmo no parâmetro `self`. A seção a seguir monta o Z do zero e explica por que o Y "de livro" não funciona em JavaScript (spoiler: é a ordem aplicativa que vimos em [estratégias de avaliação](#estratégias-de-avaliação)).

## Fazendo mais churches :)

Até aqui usamos o `curry` do Ramda para escrever funções de dois argumentos. Daqui pra frente vamos ser mais puristas: **só funções de um argumento**, exatamente como no cálculo lambda, e nomes em maiúsculas, como aparecem na literatura. Esse jeito de representar dados usando apenas funções se chama **Church encoding**, em homenagem a Alonzo Church.

Todo o código desta seção está em [`church.js`](church.js), com testes em [`church.test.js`](church.test.js). Rode `npm test` na raiz do repositório para conferir que tudo funciona.

### Booleanos, de novo

Os mesmos booleanos de antes, agora sem `curry`:

```javascript
const TRUE = a => b => a
const FALSE = a => b => b
const IF = cond => then => otherwise => cond(then)(otherwise)

const NOT = p => p(FALSE)(TRUE)
const AND = p => q => p(q)(p)
const OR = p => q => p(p)(q)

const toBool = p => p(true)(false)

toBool(AND(TRUE)(NOT(FALSE))) // true
IF(OR(FALSE)(TRUE))('sim')('não') // 'sim'
```

Repare que o `IF` nem precisava existir: o booleano **já é** a escolha entre dois caminhos. `IF` só deixa isso mais legível.

### Numerais de Church

Se não temos números, como contamos? A ideia de Church é que o número *n* é **"aplicar uma função *n* vezes"**:

`0 ≡ λf.λx.x`
`1 ≡ λf.λx.f x`
`2 ≡ λf.λx.f (f x)`

```javascript
const ZERO = f => x => x
const SUCC = n => f => x => f(n(f)(x))

const ONE = SUCC(ZERO)
const TWO = SUCC(ONE)
const THREE = SUCC(TWO)
const FOUR = SUCC(THREE)
```

O sucessor `SUCC` recebe um número `n`, aplica `f` as `n` vezes e depois aplica **mais uma**. Para enxergar o resultado, basta escolher um `f` e um `x` de JavaScript: "somar 1", começando do 0.

```javascript
const toInt = n => n(x => x + 1)(0)

toInt(THREE) // 3
```

### Aritmética

Com números sendo "repetições", as operações aparecem quase de graça:

```javascript
const ADD = m => n => f => x => m(f)(n(f)(x)) // aplica f n vezes, depois mais m vezes
const MULT = m => n => f => m(n(f))           // repete "aplicar f n vezes", m vezes
const EXP = m => n => n(m)                    // aplica "multiplicar por m", n vezes

const FIVE = ADD(TWO)(THREE)

toInt(FIVE)             // 5
toInt(MULT(TWO)(FOUR))  // 8
toInt(EXP(TWO)(THREE))  // 8
```

### Pares e o predecessor

Somar é fácil, mas **subtrair** é surpreendentemente difícil: um numeral só sabe aplicar `f` mais vezes, nunca "desaplicar". O próprio Church levou um tempo nesse problema, e quem resolveu foi seu aluno Stephen Kleene, no dentista, segundo a lenda.

O truque é usar um **par** como memória. Primeiro, pares também são funções:

```javascript
const PAIR = a => b => f => f(a)(b)
const FIRST = p => p(TRUE)
const SECOND = p => p(FALSE)
```

Agora, começamos com o par `(0, 0)` e aplicamos *n* vezes um passo que transforma `(a, b)` em `(b, b + 1)`. Depois de *n* passos o par vale `(n - 1, n)`, e o primeiro elemento é o predecessor:

```javascript
const SHIFT = p => PAIR(SECOND(p))(SUCC(SECOND(p)))
const PRED = n => FIRST(n(SHIFT)(PAIR(ZERO)(ZERO)))

const SUB = m => n => n(PRED)(m) // aplica PRED em m, n vezes

toInt(PRED(FIVE))        // 4
toInt(SUB(FIVE)(TWO))    // 3
toInt(SUB(TWO)(FIVE))    // 0: não existem negativos, a subtração para no zero
```

### Comparações

Com subtração "travada no zero", comparar vira perguntar se sobrou alguma coisa:

```javascript
const IS_ZERO = n => n(_ => FALSE)(TRUE) // qualquer aplicação de f vira FALSE
const LEQ = m => n => IS_ZERO(SUB(m)(n)) // m <= n se m - n == 0
const EQ = m => n => AND(LEQ(m)(n))(LEQ(n)(m))

toBool(LEQ(TWO)(FOUR)) // true
toBool(EQ(TWO)(FOUR))  // false
```

### Recursão sem nome: o combinador Y

Falta uma peça: no cálculo lambda as funções não têm nome, então uma função não pode chamar a si mesma. A saída é o **combinador de ponto fixo Y**, que "entrega" a função para ela mesma:

`Y ≡ λf.(λx.f (x x)) (λx.f (x x))`

Só que o Y de livro, traduzido direto, trava o JavaScript: como a linguagem avalia os argumentos **antes** de chamar a função, `x(x)` tenta se expandir para sempre e estoura a pilha. A versão que funciona em linguagens estritas é o **combinador Z**, que adia a auto-aplicação embrulhando-a numa função `v => ...(v)`:

```javascript
const Z = f => (x => f(v => x(x)(v)))(x => f(v => x(x)(v)))
```

Pelo mesmo motivo, os ramos de um "if" recursivo precisam ser preguiçosos. Senão o ramo recursivo é avaliado mesmo quando a resposta já é o caso base. Embrulhamos cada ramo numa função sem argumentos (um *thunk*) e só chamamos a escolhida, com o `()` do final:

```javascript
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

toInt(FACT(FOUR))          // 24
toInt(FIB(MULT(TWO)(FIVE))) // 55
```

Pronto: booleanos, números, aritmética, comparação e recursão, sem usar **nada** além de funções de um argumento. É isso que significa dizer que o cálculo lambda é Turing-completo. O [capítulo de Combinators](../12-combinators/12-combinators.md) volta a essas funções-sem-nome com um olhar mais prático.

> Esta seção nasceu do gist [meus churchezinhos](https://gist.github.com/anabastos/a79a860f39bd4d884e3dd036f1445259).

## A família do λ: linguagens funcionais

Toda linguagem funcional é, de algum jeito, o cálculo lambda com mais coisas por cima: tipos, estruturas de dados, efeitos, sintaxe confortável. A árvore genealógica resumida:

| Linguagem | Ano | O que levou do cálculo lambda |
|---|---|---|
| LISP | 1958 | a notação `lambda` para funções anônimas e a ideia de código como dados |
| ISWIM | 1966 | uma linguagem "no papel" (Landin) que traduz tudo para λ; ancestral de ML e Haskell |
| ML | 1973 | o cálculo lambda **tipado**, com inferência de tipos (Hindley–Milner) |
| Scheme | 1975 | escopo léxico, closures e *tail calls*: o λ levado ao pé da letra |
| Haskell | 1990 | pureza total e avaliação preguiçosa, a ordem normal na prática |
| Erlang / Elixir | 1986 / 2012 | funções puras e imutabilidade para sistemas concorrentes |
| OCaml / F# | 1996 / 2005 | herdeiras do ML, com objetos e interoperabilidade |
| JavaScript | 1995 | funções de primeira classe e closures, herdadas do Scheme |
| Clojure | 2007 | um LISP moderno na JVM; o ClojureScript compila para JavaScript |
| Elm, PureScript, ReScript | 2012 em diante | linguagens funcionais tipadas que compilam para JavaScript |

As linguagens da última linha, e outras que também compilam para JS, aparecem no [capítulo 15](../15-langs/15-langs.md).

Com o tempo, até as linguagens que nasceram imperativas adotaram a ideia, e muitas usam o próprio nome do Church: Python tem `lambda x: x + 1`, Java ganhou *lambda expressions* em 2014, C# em 2007, e C++ em 2011. Noventa anos depois, a notação de um artigo de lógica matemática virou uma palavra-chave que milhões de pessoas digitam todo dia.

## Resumo

- O cálculo lambda é um sistema formal com só três construções: **variável**, **abstração** (`λx.M`, ou `x => M`) e **aplicação** (`M N`, ou `M(N)`).
- Ele nasceu da pergunta do Hilbert sobre o que é um procedimento mecânico. Church (1936) e Turing (1936) responderam que não existe um procedimento que decida tudo, e o próprio Turing provou (1937) que máquinas de Turing e cálculo lambda computam exatamente as mesmas funções.
- A **tese de Church–Turing** diz que tudo que é efetivamente calculável cabe nesses modelos. Toda linguagem Turing-completa tem o mesmo poder; muda a forma de pensar.
- Do papel ao navegador: LISP (1958) trouxe a notação `lambda`, o Scheme (1975) trouxe escopo léxico e closures, e o JavaScript (1995) herdou do Scheme as funções de primeira classe.
- Toda função recebe **um** parâmetro; várias são simuladas com **currying**.
- Variáveis são **livres** ou **ligadas**; a **substituição** precisa evitar a captura de variáveis livres.
- **Conversão α**: renomear parâmetros não muda a função. **Redução β**: `(λx.M) N → [N/x]M`, a única forma de computar.
- **Ordem aplicativa** avalia os argumentos antes (como o JavaScript); **ordem normal** aplica a função antes e sempre encontra a forma normal, se ela existir. *Thunks* simulam a ordem normal em JS.
- **Forma normal** é o resultado final. Pelo teorema de Church–Rosser ela é única, mas nem todo termo tem uma (`Ω`), e não dá para decidir quais têm.
- No cálculo lambda não há nomes. **Recursão** sem nome exige um combinador de ponto fixo: Y na teoria, Z em JavaScript.
- Só com funções dá para construir booleanos, números, aritmética e recursão: é o **Church encoding**.

## Pra ir além

- [A Taste of the λ Calculus](http://www.flyingmachinestudios.com/programming/a-taste-of-the-lambda-calculus/) — introdução leve, com exemplos
- [Alligator Eggs](http://worrydream.com/AlligatorEggs/) — o cálculo lambda como jogo de crocodilos (redução beta vira "comer ovos")
- [Programming With Nothing](http://rubymanor.org/3/videos/programming_with_nothing/) — Tom Stuart constrói FizzBuzz só com lambdas
- [church](https://github.com/benji6/church) — Church encoding em JavaScript, pra brincar com o que este capítulo mostra
- [SICP em várias linguagens](https://github.com/lambda-study-group/sicp) — o grupo resolvendo os exercícios do SICP, com links pro livro e as aulas do MIT
- [Computability and λ-Definability](https://www.cambridge.org/core/journals/journal-of-symbolic-logic/article/computability-and-definability/FE8B4FC84276D7BACB8433BD578C6BFD) — o artigo de 1937 em que o Turing prova a equivalência entre máquinas e cálculo lambda
- [Recursive Functions of Symbolic Expressions](https://www-formal.stanford.edu/jmc/recursive/recursive.html) — o artigo do McCarthy que apresenta o LISP
- [The Lambda Papers](https://research.scheme.org/lambda-papers/) — os memorandos de Steele e Sussman que criaram o Scheme
- [Popularity](https://brendaneich.com/2008/04/popularity/) — o post em que Brendan Eich conta que foi contratado para "fazer Scheme" no navegador
- [Lambda Calculi, na Internet Encyclopedia of Philosophy](https://iep.utm.edu/lambda-calculi/) — história, sintaxe, tese de Church–Turing e tipos, num texto só
