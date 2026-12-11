# Funções de ordem superior
![Funções de ordem superior](http://i.imgur.com/jRvXtcO.jpg)

Na computação, _funções de ordem superior_ — também chamadas de _funções de primeira classe_ — são funções que aceitam outras funções como argumento e/ou as devolvem como resultado. Em outras palavras: são funções que operam sobre funções, recebendo-as, devolvendo-as, ou as duas coisas ao mesmo tempo.

A ideia de tratar funções como entidades de primeira classe é justamente essa: funções também são valores, e valores podem ser usados como dados. Assim, podemos combinar funções entre si para criar funções novas, com comportamentos novos, sem escrever um único laço.

Uma função de primeira classe pode:

* ser referenciada por constantes e variáveis;
* ser passada como parâmetro para outra função;
* ser devolvida como resultado de outra função.

Repare que todas as funções de um mesmo grupo costumam ter a mesma lógica; o que muda é a função operadora que passamos para dentro. Se funções são valores, basta escrever uma função que recebe o operador e o aplica no momento certo. Vamos construir isso:

É possível atribuir funções a variáveis `var`, a variáveis `let` ou ainda a constantes `const`:

```javascript
var soma = (x, y) => x + y;
let subtracao = (x, y) => x - y;
const calcular = (fn, x, y) => fn(x, y);
calcular(soma, 1, 2); // 3
calcular(subtracao, 1, 2); // -1
```

`calcular` não sabe somar nem subtrair: ela apenas recebe uma função e a executa. Quem define o comportamento é o argumento. Isso é a essência da programação funcional — a lógica viaja como dado.

O que torna o JavaScript uma linguagem que suporta programação funcional é exatamente a capacidade de ter funções de ordem superior. De certa forma, até uma self-invoking function é uma função de ordem superior, afinal ela é uma função que lida com funções.

Não é comum encontrar funções de ordem superior nas linguagens tradicionais. O programador imperativo certamente vai escrever um laço `for` para percorrer um array; o programador funcional adota uma abordagem completamente diferente: entrega ao array uma função de ordem superior, que a aplica a cada item e devolve um novo array.

Essa é a ideia central do paradigma. Uma função de ordem superior nos permite passar lógica de um lugar para outro — assim como passamos objetos.

Em JavaScript, funções são "cidadãs de primeira classe". Esse comportamento também existe em Haskell, Scheme e nas linguagens funcionais clássicas. O termo pode soar estranho, mas quer dizer apenas que funções são tratadas como os tipos primitivos: números e objetos. Se números e objetos têm passe livre, funções também têm.

Para ver isso em ação, vamos usar uma função de ordem superior com a nossa `ValueAccumulator()` da seção anterior:

```javascript
// usando forEach() para percorrer o array e chamar uma
// função de callback, accumulator, para cada item
var accumulator2 = ValueAccumulator();
var objects = [ obj1, obj2, obj3 ]; // poderia ser um array gigante de objetos
objects.forEach( accumulator2 );
console.log( accumulator2() );
```

[Fonte](https://gist.github.com/lukkaslt/1c2514d4e241498bf81d24ac2da97986)

https://github.com/LeandroTk/learning-functional-programming/tree/master/javascript

### Métodos funcionais com arrays

O `Array.prototype` já vem com um kit de funções de ordem superior pronto para uso. Elas cobrem a maior parte do que faríamos com laços: transformar, selecionar, reduzir e combinar listas.

### Array.prototype.map()

A função `map()` é a capitã do time. Ela simplesmente aplica o callback a cada elemento do array e devolve um novo array com os resultados, na mesma ordem e com o mesmo tamanho do original.

> Sintaxe: `arr.map( callback [, thisArg] );`

Parâmetros:

* `callback()`: esta função produz um elemento para o novo array, recebendo os argumentos:
  * `currentValue`: o elemento em processamento.
  * `index`: a posição do elemento em processamento.
  * `array`: o array em processamento.
* `thisArg()`: opcional. O valor usado como `this` ao executar o callback.

Exemplos:

```js
let
  integers = [ 1, -0, 9, -8, 3 ],
  numbers = [ 1, 2, 3, 4 ],
  str = "Santo Tomás de Aquino";

// converte os inteiros para seus valores absolutos
console.log( integers.map( Math.abs ) );

// multiplica cada número pela sua posição no array
console.log( numbers.map( ( x, i ) => x * i ) );

// deixa em maiúscula uma palavra sim, outra não
str
  .split(' ')
  .map( ( s, i ) => !( i % 2 ) && s.toUpperCase() || s );
```

Embora o método `Array.prototype.map` pertença ao objeto `Array`, ele pode ser facilmente estendido e personalizado ao nosso gosto:

```js
MyObject.prototype.map = function( f ) {
  return new MyObject( f( this.value ) );
}
```

### Array.prototype.filter()

A função `filter()` é usada para selecionar elementos de um array. O callback deve retornar `true` (para incluir o elemento no novo array) ou `false` (para ignorá-lo). Dá para obter um comportamento parecido com `map()` retornando `null` para os elementos que queremos descartar, mas `filter()` é mais honesto: o elemento simplesmente não entra no novo array, em vez de virar um `null` no meio dos dados.

> Sintaxe: `arr.filter(callback [, thisArg]);`

Parâmetros:

* `callback()`: esta função testa cada elemento do array. Retorna `true` para manter o elemento e `false` caso contrário. Seus parâmetros são:
  * `currentValue`: o elemento em processamento.
  * `index`: a posição do elemento em processamento.
  * `array`: o array em processamento.
* `thisArg()`: opcional. O valor usado como `this` ao executar o callback.

Exemplos:

```js
let
  myArray = [ 1, 3, 6, 10, 15 ],
  words = "4 é o segundo número quadrado. 2² = 2 x 2 = 2 + 2.".split(' '),
  re = /[^x][a-zA-Z]|[éóáúí]/;

// remove todos os números negativos
console.log( [ -1, 4, -10, 19 ].filter( x => x > 0 ) );

// remove os valores nulos depois de uma operação de map
console.log( words.filter( s => s.match( re ) ) );

// remove objetos aleatórios do array
console.log( myArray.filter( () => 0 | Math.random() * 20 ) );
```

### Array.prototype.reduce()

Às vezes chamada de `fold`, a função `reduce()` reduz os elementos de um array a um único valor. O callback é a lógica que combina dois elementos em um. Com números, costumamos usá-la para obter a soma ou o produto de todos eles; com strings, para concatená-las em uma só.

> Sintaxe: `arr.reduce(callback [, initialValue]);`

* `callback()`: esta função combina dois elementos em um só. Seus parâmetros são:
  * `previousValue`: o valor retornado pela execução anterior do callback, ou o `initialValue`, se fornecido;
  * `currentValue`: o elemento em processamento;
  * `index`: a posição do elemento em processamento;
  * `array`: o array em processamento.
* `initialValue`: opcional. É o valor usado pelo callback na primeira execução.

Exemplos:

```js
let numbers = [ 1, 2, 3, 4 ];

// soma todos os valores do array
console.log( numbers.reduce( ( x, y ) => x + y, 0 ) );

// multiplica todos os valores do array
console.log( numbers.reduce( ( x, y ) => x * y, 1 ) );

// encontra o maior número
console.log( numbers.reduce( ( a, b ) => Math.max( a, b ) ) );
```

### Menções honrosas

A caixa de ferramentas não se resume a `map()`, `filter()` e `reduce()`. Há várias outras funções de ordem superior que valem lugar nos nossos aplicativos.

#### Array.prototype.forEach

Essencialmente a versão não pura do `map()`: `forEach()` também percorre o array e aplica um `callback()` a cada elemento, mas não devolve nada. É uma alternativa mais limpa ao laço `for`, útil quando o objetivo é causar um efeito — imprimir, gravar, mexer no DOM — e não produzir um novo array.

> Sintaxe: `arr.forEach(callback [, thisArg]);`

Parâmetros:

* `callback()`: esta função é executada sobre cada elemento do array. Seus parâmetros são:
  * `currentValue`: o elemento em processamento.
  * `index`: a posição do elemento em processamento.
  * `array`: o array em processamento.
* `thisArg()`: opcional. O valor usado como `this` ao executar o callback.

Exemplos:

```js
let arr = [ 1, 4, 10, 20 ];

let nodes = arr.map( function( x ) {
  let elem = document.createElement( "div" );
  elem.textContent = x;
  return elem;
});

// imprime o valor de cada item
arr.forEach( function( x ) { console.log( x ) } );

// insere os nodes no DOM
nodes.forEach( function( x ) { document.body.appendChild( x ) } );
```

Repare na diferença: `map()` constrói coisas, `forEach()` só as usa. Se o resultado do callback não interessa, use `forEach()`.

#### Array.prototype.concat

Ao trabalhar com vários arrays sem recorrer a laços `for` e `while`, uma hora vamos precisar uni-los. Aí entra a função nativa `concat()`. O interessante é que ela devolve um array novo e mantém os originais intactos — ou seja, é pura. E mais: aceita uma quantidade indefinida de arrays de uma vez.

```js
// concatena dois arrays
console.log( [ 2, 4, 6 ].concat( [ 'a', 'b', 'c' ] ) ); // out: [ 2, 4, 6, 'a', 'b', 'c' ]
```

Como ninguém é modificado, podemos encadear chamadas sem medo:

```js
let
  arr1 = [ 2, 6, 12, 20 ],
  arr2 = [ 1, 4, 9, 16 ],
  arr3 = [ 1, 5, 13, 25 ];

let x = arr1.concat( arr2, arr3 );
let y = arr1.concat( arr2 ).concat( arr3 );
let z = arr1.concat( arr1.concat( arr3 ) );
console.log( x, y, z )
```

As variáveis `x`, `y` e `z` contêm todas `[ 2, 6, 12, 20, 1, 4, 9, 16, 1, 5, 13, 25 ]`.

#### Array.prototype.reverse

`reverse()` inverte a ordem dos elementos — mas atenção: ela **muta** o array original. Em código funcional, prefira copiar antes, por exemplo com `slice()` ou spread.

```js
let original = [ 1, 2, 3 ];
console.log( original.slice().reverse() ); // [ 3, 2, 1 ]
console.log( original ); // [ 1, 2, 3 ] — o original segue intacto
```

#### Array.prototype.sort

`sort()` ordena os elementos no lugar, também mutando o array. Por padrão a comparação é lexicográfica, o que produz surpresas com números: `10` vem antes de `2`. Por isso passamos sempre uma função de comparação.

```js
let nums = [ 10, 1, 5, 25 ];

// ordena em ordem crescente usando uma função de comparação
console.log( nums.slice().sort( ( a, b ) => a - b ) );
```

#### Array.prototype.every e Array.prototype.some

Duas funções que respondem perguntas sobre um array inteiro, em vez de transformá-lo. `every()` retorna `true` somente se o callback for verdadeiro para todos os elementos; `some()` retorna `true` se for verdadeiro para pelo menos um. Ambas param na primeira resposta conclusiva — é o curto-circuito.

```js
let idades = [ 12, 18, 30, 45 ];

// todos são maiores de idade?
console.log( idades.every( x => x >= 18 ) ); // false

// alguém é maior de idade?
console.log( idades.some( x => x >= 18 ) ); // true
```

[Fonte](https://gist.github.com/lukkaslt/1c2514d4e241498bf81d24ac2da97986)

## Pra ir além

- [Functional Programming in JavaScript — Fun Fun Function](https://www.youtube.com/playlist?list=PL0zVEGEvSaeEd9hlmCXrk5yUyqUag-n84) — a série do MPJ começa justamente por higher-order functions, `map`, `filter` e `reduce`
- [Functional-Light JS, cap. 9 — Operações em lista](https://github.com/lambda-study-group/Functional-Light-JS/blob/master/manuscript/ch9.md)
