# Linguagens que compilam para JavaScript

JavaScript é a única linguagem que roda em todo navegador. Isso não significa que precisamos *escrever* JavaScript. Uma família inteira de linguagens usa o JS como alvo de compilação — ou seja, você escreve em outra sintaxe, com outras garantias, e o compilador gera JS que o navegador (ou o Node) executa.

Isso é diferente de transpilar. Transpilar costuma ser reescrever sintaxe nova em sintaxe velha, mantendo a mesma semântica e as mesmas armadilhas. Compilar de uma linguagem funcional de verdade significa que o compilador **conhece** os tipos, o sistema de módulos e a semântica da origem — e pode otimizar, podar código morto e recusar programas inválidos antes de eles existirem.

## O que se ganha e o que se paga

Antes de comparar linguagens, vale separar o que está em jogo.

**Ganha-se:**

- **Tipos estáticos** que checam o programa inteiro antes de rodar, inclusive em refatorações grandes.
- **Imutabilidade por padrão**: a estrutura de dados é persistente, e "alterar" produz uma cópia que compartilha o que não mudou.
- **Pattern matching** com checagem de exaustividade: esquecer um caso é erro de compilação, não bug em produção.
- **Ausência de `null` solto**: tipos como `Maybe`/`Option` forçam você a tratar a ausência.
- **Erros de compilador** que explicam o problema em vez de despejar um stack trace.

**Paga-se:**

- **Ecossistema menor**: menos bibliotecas prontas, menos respostas no Stack Overflow, menos gente para contratar.
- **Interop com o mundo JS**: usar uma lib npm pode exigir uma camada de ligação (FFI, ports, wrappers), e essa camada é onde os bugs se escondem.
- **Bundle**: algumas dessas linguagens carregam um runtime junto; o "hello world" pode sair bem maior que o de JS puro.
- **Depuração**: você depura o JS gerado por source maps. Quando o mapa falha, o stack trace aponta para linhas que ninguém escreveu.
- **Build**: mais um compilador, mais um passo, mais um jeito de o projeto não compilar na máquina do colega.

## Elm

Linguagem puramente funcional da família ML/Haskell, com arquitetura própria (The Elm Architecture) e a melhor mensagem de erro de compilador que você vai encontrar. Nada de `null`, nada de exceções em tempo de execução: se compilou, dificilmente quebra em produção.

```elm
type alias Model = { contador : Int }

atualizar : Msg -> Model -> Model
atualizar Incrementar modelo =
    { modelo | contador = modelo.contador + 1 }
```

- **Ganha:** imutabilidade total, união de tipos com `case` exaustivo, atualizações de record imutáveis, runtime minúsculo e ausência de surpresas em produção.
- **Perde:** interop limitado a *ports* (nada de chamar npm direto), sem type classes, ecossistema pequeno e comunidade concentrada só em front-end.

## PureScript

Prima próxima do Haskell, estrita e com type classes de verdade, row types para records e um sistema de efeitos explícito. Compila para JS limpo, com eliminação de código morto agressiva.

```haskell
soma :: Int -> Int -> Int
soma a b = a + b

dobrar :: Array Int -> Array Int
dobrar = map (_ * 2)
```

- **Ganha:** o sistema de tipos mais expressivo da lista, type classes, imutabilidade e pureza garantidas, e liberdade de FFI para o JS que você quiser.
- **Perde:** curva de aprendizado íngreme, comunidade pequena, tooling menos polido e erros de compilador que assustam quem vem de JS.

## ClojureScript

Dialeto de Clojure que compila para JS via Google Closure Compiler. A ênfase é em dados imutáveis persistentes, macros e desenvolvimento guiado por REPL — você altera o código com a aplicação rodando.

```clojure
(defn total [pedidos]
  (->> pedidos
       (filter :pago?)
       (map :valor)
       (reduce + 0)))
```

- **Ganha:** estruturas imutáveis de primeira classe, macros para estender a linguagem, REPL no navegador e otimizações avançadas do Closure.
- **Perde:** tipagem dinâmica (só com `spec`/`malli` opcionais), stack traces ruins, tooling pesado e um ecossistema que vive à parte do npm — o interop com JS é possível, mas não é o caminho natural.

## ReasonML e ReScript

ReasonML é uma sintaxe alternativa para OCaml, e o ReScript é o sucessor prático: o mesmo sistema de tipos do OCaml compilado para JS, com foco em interoperar bem com o ecossistema JavaScript e React.

```ocaml
type forma = Circulo(float) | Retangulo(float, float)

let area = forma =>
  switch forma {
  | Circulo(r) => 3.14 *. r *. r
  | Retangulo(l, a) => l *. a
  }
```

- **Ganha:** tipagem sólida e inferida, variantes com pattern matching exaustivo, compilador rápido, imutabilidade por padrão e boa interop com React.
- **Perde:** o nome "ReasonML" e o "ReScript" convivem e confundem; a documentação é dividida, o ecossistema é pequeno e a migração entre as duas fases do projeto custou caro a muita gente.

## Scala.js

Scala inteiro compilado para JS: o mesmo sistema de tipos da JVM, com `case class`, `sealed trait`, pattern matching, coleções imutáveis e implicits/givens. Faz sentido quando você já tem código Scala e quer reaproveitar lógica no navegador.

```scala
sealed trait Forma
case class Circulo(r: Double) extends Forma
case class Retangulo(l: Double, a: Double) extends Forma

def area(f: Forma): Double = f match
  case Circulo(r)      => math.Pi * r * r
  case Retangulo(l, a) => l * a
```

- **Ganha:** tipagem de nível JVM, imutabilidade e pattern matching maduros, e compartilhamento real de código entre back-end e front-end.
- **Perde:** os maiores bundles da lista, compilação lenta, toolchain pesada (sbt) e um modelo mental que não combina com o jeito JS de fazer as coisas.

## TypeScript

Não é uma linguagem funcional pura — é JavaScript com tipos. Mas é a porta de entrada mais barata para o paradigma: tipos estruturais, uniões discriminadas, `readonly` e bibliotecas como `fp-ts` e `Effect` permitem escrever código funcional com segurança sem sair do ecossistema.

```ts
type Forma =
  | { tipo: 'circulo'; raio: number }
  | { tipo: 'retangulo'; largura: number; altura: number }

const area = (f: Forma): number =>
  f.tipo === 'circulo'
    ? Math.PI * f.raio ** 2
    : f.largura * f.altura
```

- **Ganha:** o maior ecossistema do mundo JS, adoção incremental arquivo a arquivo, uniões discriminadas que imitam pattern matching e zero runtime extra.
- **Perde:** os tipos somem em tempo de execução (uma união não impede um `else` faltando em runtime), a semântica continua mutável e o `tsconfig` tem vida própria.

## Como escolher

Não existe "melhor linguagem". Existe restrição de projeto:

- **Produto existente em JS, equipe grande, prazo curto** → TypeScript. Adoção incremental, contratação fácil, ecossistema inteiro disponível. É a escolha padrão e raramente é errada.
- **Front-end novo em que confiabilidade vale mais que velocidade inicial** → Elm. O compilador vira revisor de código, e o runtime é pequeno.
- **Time com vontade de aprender FP de verdade e liberdade para isso** → PureScript ou ClojureScript. PureScript se o time gosta de tipos; ClojureScript se gosta de REPL e dados.
- **React + tipos fortes + interop com npm** → ReScript. É o meio-termo mais pragmático entre OCaml e o mundo JS.
- **Código Scala já existente que precisa rodar no browser** → Scala.js. Fora desse caso, o custo raramente se paga.

Duas perguntas decidem quase tudo: *quanto do ecossistema npm eu preciso?* e *quanto tempo meu time tem para aprender?* Se a resposta for "muito" e "pouco", fique com TypeScript. Se for "quase nada" e "bastante", explore as outras.

## Resumo

- Compilar para JS dá tipos, imutabilidade e pattern matching sem abrir mão do navegador.
- O preço é sempre parecido: ecossistema menor, bundle maior, depuração por source map e mais um passo de build.
- **Elm** é o mais seguro e o mais fechado; **PureScript**, o mais expressivo; **ClojureScript**, o mais dinâmico; **ReScript**, o mais equilibrado para React; **Scala.js**, o mais poderoso e o mais pesado.
- **TypeScript** não é FP puro, mas é o caminho realista para a maioria dos projetos — e nada impede escrever estilo funcional nele.
- Comece pelo custo de integração, não pelo brilho da linguagem. A linguagem que o time consegue manter vence a que tem o sistema de tipos mais bonito.

## Pra ir além

- [Lambda Meetup](https://github.com/lambda-study-group/lambda-meetup) — talks e workshops do grupo: Reagent (React + ClojureScript), Web Haskell com Yesod, ClojureScript fullstack
- [A Trindade ReasonML, React e GraphQL](https://github.com/fakenickels/reweb-graphql-fullstack) — material do workshop do fakenickels no Lambda Meetup
- [Exercism do λ study group](https://github.com/lambda-study-group/exercism) — exercícios resolvidos em Elm, Clojure, Haskell, OCaml, Scala e outras
