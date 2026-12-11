# Imutabilidade

Falamos até aqui de funções puras, composição, currying. Tem um alicerce sustentando quase tudo isso e que costuma passar batido: **não sair por aí mudando as coisas**.

Imutabilidade não quer dizer que nada muda na aplicação: quer dizer que **um valor, depois de criado, não é alterado** — se precisa de uma versão diferente, cria uma nova, e o antigo continua lá, do jeitinho que estava. Parece burocracia, mas é o que permite raciocinar sobre o código sem carregar o estado inteiro do programa na cabeça.

## O problema da mutação

```js
const aplicarDesconto = (pedido) => {
  pedido.total = pedido.total * 0.9;
  return pedido;
};

const pedido = { id: 1, total: 200 };
const comDesconto = aplicarDesconto(pedido);

console.log(pedido.total);           // 180 — e agora?
console.log(pedido === comDesconto); // true, é o mesmo objeto
```

Você achou que tinha um pedido e um pedido com desconto. Tem **um** pedido, alterado no meio do caminho. Quem estava segurando aquele objeto para calcular o frete, o relatório, o e-mail — todos passam a ver 180. O bug não aparece onde a mutação aconteceu: aparece três telas depois, num arquivo que nem importa esse. Mutação cria **acoplamento escondido no tempo**.

Com arrays a armadilha é a mesma, e os nomes enganam:

```js
const tarefas = ['estudar', 'treinar', 'ler'];
const ordenadas = tarefas.sort();

console.log(ordenadas === tarefas); // true — sort() devolve o MESMO array
```

`push`, `splice`, `sort` e `reverse` mutam. `map`, `filter`, `concat`, `slice` e spread não. Vale decorar essa lista; é a diferença entre um reducer que funciona e um que corrompe o estado.

## const não é imutabilidade

O tropeço número um de quem chega do Java achando que `const` resolve tudo: ele prende **a variável** a uma referência, não congela o valor.

```js
const usuario = { nome: 'Ana' };

usuario.nome = 'Bia'; // funciona perfeitamente
usuario = {};         // TypeError: Assignment to constant variable
```

Usar `const` em tudo é bom hábito — deixa claro que a referência não troca —, mas sozinho não te dá imutabilidade nenhuma. Você precisa parar de chamar os métodos que mutam e, se quiser garantia em runtime, congelar o objeto.

## Copiando em vez de mutar

```js
const usuario = { nome: 'Ana', idade: 30 };

const maisVelha = { ...usuario, idade: 31 };          // spread
const outra     = Object.assign({}, usuario, { idade: 31 }); // mesma coisa

console.log(usuario.idade); // 30 — intacto
```

A receita é sempre a mesma: em vez de alterar, criar uma cópia com a mudança. `Object.assign` muta o primeiro argumento — daí o `{}` na frente. Prefiro o spread: mais curto e sem risco de esquecer esse detalhe. Para arrays vale o mesmo: `[...lista, item]` no lugar de `push`, `lista.filter(...)` no lugar de `splice`. Guarde isso; os exemplos concretos vêm lá embaixo.

## Cópia rasa x cópia profunda

Aqui mora a pegadinha. Spread e `Object.assign` fazem **cópia rasa**: o primeiro nível é novo, os objetos de dentro são os mesmos.

```js
const usuario = { nome: 'Ana', endereco: { cidade: 'São Paulo' } };

const copia = { ...usuario, nome: 'Bia' };
copia.endereco.cidade = 'Recife';

console.log(usuario.endereco.cidade); // 'Recife' — vazou
```

A correção é copiar cada nível do caminho que você está mexendo: `{ ...usuario, endereco: { ...usuario.endereco, cidade } }`. Isso é **atualização estrutural**: reconstrói só o caminho até o valor alterado e compartilha o resto. Para clonar tudo de verdade, `structuredClone(usuario)` resolve (objetos, arrays, `Date`, `Map`, `Set`). O velho `JSON.parse(JSON.stringify(...))` perde funções e `undefined` e transforma `Date` em string — não use como regra geral.

## Object.freeze: raso por padrão

Se você quer garantia em runtime, e não só disciplina:

```js
const config = Object.freeze({ tema: 'escuro', fontSize: 14 });
config.tema = 'claro'; // em módulo ES (strict): TypeError
```

Em modo não-estrito a atribuição é ignorada em silêncio; como módulos ES são sempre strict, no dia a dia você vê o `TypeError` — o que é bom, o erro aparece na hora e no lugar certo. Mas `freeze` também é **raso**: `Object.freeze({ a: { b: 1 } }).a.b = 2` passa sem reclamar. Para congelar de verdade, é recursão:

```js
const deepFreeze = (obj) => {
  Object.values(obj).forEach((v) => {
    if (v && typeof v === 'object' && !Object.isFrozen(v)) deepFreeze(v);
  });
  return Object.freeze(obj);
};
```

Só que congelar tudo tem preço: objetos congelados perdem otimizações de escrita no V8 e podem ficar mais lentos. Use `freeze` para configuração e constantes, não para todo objeto que passa pela aplicação.

## Imutabilidade estrutural na prática

O padrão que você vai repetir mil vezes é reconstruir só o caminho alterado — para objetos aninhados, um helper de seis linhas dispensa todo o spread manual:

```js
const estado = { usuario: { prefs: { tema: 'escuro' } } };

const setIn = (obj, [chave, ...resto], valor) =>
  resto.length === 0
    ? { ...obj, [chave]: valor }
    : { ...obj, [chave]: setIn(obj[chave], resto, valor) };

setIn(estado, ['usuario', 'prefs', 'tema'], 'claro'); // estado intacto
```

Cada nível do caminho vira objeto novo; os irmãos que não foram tocados continuam sendo as mesmas referências. Isso é **structural sharing** — e é o que faz imutabilidade não ser tão cara quanto parece: você não copia a árvore, copia o galho.

Com arrays de objetos, as três operações do dia a dia cabem em três linhas:

```js
const base = { tarefas: [{ id: 1, titulo: 'estudar', feita: false }] };

const adicionada = { ...base, tarefas: [...base.tarefas, { id: 2, titulo: 'ler', feita: false }] };
const concluida  = { ...base, tarefas: base.tarefas.map((t) => (t.id === 1 ? { ...t, feita: true } : t)) };
const removida   = { ...base, tarefas: base.tarefas.filter((t) => t.id !== 1) };
```

Nenhuma toca em `base`. Você pode guardar as três versões, comparar, desfazer, montar histórico — tudo de graça. Se precisa ordenar, `[...tarefas].sort()` ou, em runtimes ES2023, `tarefas.toSorted()`.

## Single source of truth e o frontend

Se o estado só muda por substituição, cada versão é um retrato válido do mundo naquele instante. Para saber o que a tela mostra, basta olhar o estado atual; não é preciso reconstruir a sequência de mutações que levou até ali.

E tem o bônus técnico que explica por que React e Redux abraçaram a ideia: **comparar referências é barato**. Se você muta, `estadoAnterior === estadoNovo` sempre, e o framework é obrigado a varrer a árvore inteira. Se você substitui, a desigualdade prova que mudou e a igualdade prova que não. É essa garantia que faz `React.memo` e os seletores de Redux funcionarem — e é por isso que o Redux exige reducers puros: o DevTools grava cada estado, e "voltar no tempo" só funciona porque nada foi alterado depois de criado.

## O custo — e quando não vale

Imutabilidade não é de graça. Cada atualização cria objetos novos: `[...lista, item]` copia o array inteiro, O(n). Adicionar 10.000 itens num laço vira O(n²) e a coisa fica lenta de verdade, além da pressão no garbage collector.

Em 95% das aplicações — telas, formulários, listas de algumas centenas de itens — isso é irrelevante: o custo de um bug de estado compartilhado é bem maior que copiar 50 posições. Mas há casos em que não vale:

- **Laços quentes com arrays grandes.** Mutar um array local que ninguém mais enxerga é perfeitamente aceitável, desde que ele não escape da função:

  ```js
  const dobrar = (nums) => {
    const saida = []; for (const n of nums) saida.push(n * 2);
    return saida;
  };
  ```

  Ali dentro, `saida` é detalhe de implementação; a função continua pura para quem chama.
- **Dados pesados**: imagens, áudio, `Float32Array`, geometria 3D, simulações. Buffer mutável é a ferramenta certa.
- **Estruturas enormes e muito mutadas**, onde copiar o caminho ainda é caro — aí entram as bibliotecas com estruturas persistentes, que dão O(log n).

A regra prática: **imutável na fronteira, mutável lá dentro**. O que atravessa módulos, vira estado de aplicação ou outra pessoa vai ler — imutável. O que é variável local de uma função de três linhas — faça como for mais claro.

## Bibliotecas

### Immer

O Immer deixa você **escrever como se estivesse mutando**, e transforma isso em atualização imutável. Você recebe um `draft` (um proxy), mexe com `push` e atribuição, e ele produz o novo estado:

```js
import { produce } from 'immer';

const estado = { tarefas: [{ id: 1, titulo: 'estudar', feita: false }] };

const proximo = produce(estado, (rascunho) => {
  rascunho.tarefas[0].feita = true;
  rascunho.tarefas.push({ id: 3, titulo: 'ler', feita: false });
});

console.log(estado.tarefas.length, proximo.tarefas.length); // 1 2 — original intacto
```

O que não foi tocado no draft é reaproveitado por referência. É a melhor porta de entrada para quem acha spread aninhado ilegível, e hoje é padrão de fato em projetos React com Redux Toolkit ou Zustand.

### Immutable.js

Segue o caminho oposto: em vez de objetos comuns, estruturas próprias — `Map`, `List`, `Set` — com API própria e estruturas persistentes de verdade (tries), eficientes mesmo em coleções enormes.

```js
import { Map, List } from 'immutable';

const estado = Map({ tarefas: List([Map({ id: 1, titulo: 'estudar', feita: false })]) });
const novo = estado.setIn(['tarefas', 0, 'feita'], true);

console.log(estado.getIn(['tarefas', 0, 'feita'])); // false
console.log(novo.getIn(['tarefas', 0, 'feita']));   // true
```

É rápido e rigoroso, mas cobra na interoperabilidade: `Map` não é `Object`, `List` não é `Array`. Toda conversão na fronteira (`toJS`, `fromJS`) custa, e bibliotecas de terceiros não entendem esses tipos — por isso perdeu espaço para o Immer em projetos novos. Vale citar ainda o Ramda, que não é biblioteca de imutabilidade, mas entrega o kit de atualização funcional: `R.assoc`, `R.assocPath`, `R.evolve`, `R.update` e lenses, todos devolvendo cópias.

## Resumo

- **Imutabilidade é não alterar valores já criados**; e **`const` não congela nada** — ele prende a variável, não o objeto.
- **`push`, `splice`, `sort`, `reverse` mutam**; `map`, `filter`, `concat`, `slice`, spread não.
- **Spread e `Object.assign` copiam raso** (objetos aninhados seguem compartilhados), e **`Object.freeze` também é raso**; congelar profundo exige recursão e custa performance.
- **Atualização estrutural**: reconstrua só o galho alterado e reaproveite o resto por referência.
- **Estado imutável dá single source of truth**, histórico de graça e comparação por referência — a base de React e Redux.
- **Tem custo** (cópia O(n), GC): em laços quentes e dados pesados, mute localmente, desde que nada escape da função.
- **Immer** deixa você "mutar" um draft; **Immutable.js** traz estruturas persistentes rápidas, ao custo de não serem objetos comuns.

## Pra ir além

- [Anjana Vakil — Immutable data structures for functional JS](https://www.youtube.com/watch?v=Wo0qiGPSV-s) (JSConf EU 2017) — como funcionam as estruturas persistentes por trás do Immutable.js
- [Functional-Light JS, cap. 6 — Imutabilidade de valores](https://github.com/lambda-study-group/Functional-Light-JS/blob/master/manuscript/ch6.md)
