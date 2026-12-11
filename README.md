# Functional Programming in Javascript

Um livro aberto sobre programação funcional em JavaScript — do porquê ao código que roda em produção.

**Ler no navegador:** https://anabastos.github.io/Functional-Programming-In-Javascript/

[![GitBook](https://img.shields.io/badge/site-gitbook-6c5ce7.svg)](https://anabastos.github.io/Functional-Programming-In-Javascript/)
![em português](https://img.shields.io/badge/idioma-pt--BR-009739.svg)

## Sumário

**Parte 1 — os fundamentos**
- [Introdução](00-introduction/00-introduction.html)
- [Lambda calculus](01-λ-calculus/01-λ-calculus.html) — opcional, mas explica de onde veio tudo
- [Funções puras](02-pure-functions/02-pure-functions.html)
- [Currying & aplicação parcial](03-currying-vs-partial-application/03-currying-vs-partial-application.html)
- [Imutabilidade](04-immutability/04-immutability.html)
- [Programação declarativa](05-declarative/05-declarative.html)

**Parte 2 — funções como cidadãs de primeira classe**
- [Funções de ordem superior](06-higher-order-functions/06-higher-order-functions.html)
- [Recursão](07-recursion/07-recursion.html)
- [Composição e pipelines](08-composition-and-pipelines/08-composition-and-pipelines.html)
- [Programação tácita (point-free)](11-tacit/11-tacit.html)
- [Combinators](12-combinators/12-combinators.html)

**Parte 3 — no mundo real**
- [Módulos, async, contratos e tratamento de erro](09-modules-and-async/09-modules-and-async.html)
- [Não usando classes](10-classes/10-classes.html)
- [Arquitetura funcional](14-architecture/14-architecture.html)
- [Linguagens que compilam para JS](15-langs/15-langs.html)

**Referência**
- [Teoria das categorias (o mínimo)](13-category-theory/13-category-theory.html)
- [Glossário de termos funcionais](16-glossario/glossario.html) — termo em inglês, tradução recomendada e o que evitar

## Pra quem é

Quem já escreve JavaScript e quer entender por que o código funcional é mais fácil de testar e de
mudar — sem virar matemático. Todo capítulo tem exemplo executável e fecha com resumo e próximo passo.

## Pra continuar estudando

Este livro nasceu junto do [λ study group](https://github.com/lambda-study-group), um grupo de estudos de
programação funcional em português. Tudo isso complementa a leitura:

- **Comunidade:** [grupo no Telegram](https://t.me/lambdastudygroup), onde dá pra tirar dúvidas e trocar ideia
- **Leitura:** [Functional-Light JavaScript em português](https://github.com/lambda-study-group/Functional-Light-JS),
  tradução feita pelo grupo, e a lista [awesome-functional-studies](https://github.com/lambda-study-group/awesome-functional-studies)
- **Prática:** [desafios](https://github.com/lambda-study-group/desafios), [trilha funcional do HackerRank](https://github.com/lambda-study-group/hacker-rank),
  [Exercism](https://github.com/lambda-study-group/exercism) e [SICP](https://github.com/lambda-study-group/sicp), com soluções em várias linguagens
- **Talks:** [Lambda Meetup](https://github.com/lambda-study-group/lambda-meetup), o histórico dos encontros e lives do grupo
- **Tradução de termos:** [dicionário de termos funcionais](https://github.com/lambda-study-group/dicionario-termos-funcionais), base do [glossário](16-glossario/glossario.md)

Cada capítulo também fecha com uma seção **Pra ir além**, com leituras e vídeos sobre o assunto.

## Contribuindo

O livro é escrito em Markdown ([GitBook](https://www.gitbook.com/)) e o site é o build publicado na
raiz do repositório.

```bash
# opção 1 — GitBook CLI (legado, precisa de node antigo)
npm install -g gitbook-cli && gitbook serve

# opção 2 — HonKit, o fork mantido
npx honkit serve

# build publicado na raiz (gh-pages)
npx honkit build && cp -R _book/* . && git clean -fx _book
```

Faltou algum termo no [glossário](16-glossario/glossario.md)? Achou um capítulo raso? Abre uma issue
ou manda PR — a ideia é o livro crescer com quem está aprendendo.

## Autores

- [AnaBastos](https://github.com/anabastos)
- [Lukkaslt](https://github.com/lukkaslt)
- [Wdiasvargas](https://github.com/wdiasvargas)
- [Samverneck](https://github.com/samverneck)

Template: [BjoernSchotte/gitbook-template](https://github.com/BjoernSchotte/gitbook-template)
