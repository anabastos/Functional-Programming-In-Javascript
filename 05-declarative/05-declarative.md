# Programação Declarativa

Há duas maneiras de pedir um café. Você pode instruir o barista passo a passo — "pegue um copo de 300 ml, duas doses de espresso, 100 ml de leite vaporizado, despeje formando espuma" — ou dizer apenas "um latte, por favor". O resultado é o mesmo; a diferença é quanto do *como* você carrega junto com o *quê*.

Programar é essa escolha, repetida dezenas de vezes por dia. O estilo **imperativo** descreve o caminho, com estado, contadores e laços. O estilo **declarativo** descreve o resultado e deixa que funções já existentes cuidem do caminho. Programação funcional é, em boa medida, a prática de empurrar o código para o lado declarativo da balança.

## Imperativo vs. declarativo

Some os números pares de um array. No imperativo:

```js
const numeros = [1, 2, 3, 4, 5, 6, 7, 8];
let soma = 0;
for (let i = 0; i < numeros.length; i++) {
  if (numeros[i] % 2 === 0) {
    soma = soma + numeros[i];
  }
}
console.log(soma); // 20
```

Para entender o que esse código faz, você precisa simular a execução: acompanhar o contador e ver `soma` mudando a cada volta. Iteração, filtro e soma estão misturados nas mesmas linhas, e nenhum deles tem nome. No declarativo:

```js
const numeros = [1, 2, 3, 4, 5, 6, 7, 8];
const somaDosPares = numeros
  .filter((n) => n % 2 === 0)
  .reduce((total, n) => total + n, 0);
console.log(somaDosPares); // 20
```

Não há contador, índice nem estado intermediário. Cada etapa tem nome: pegue os pares, some. Se pedirem "agora só os ímpares", troca-se uma linha e o resto não é tocado.

Nenhum dos dois é gratuito: por baixo do `filter` e do `reduce` existe um laço. A diferença é que esse laço foi escrito uma vez, testado uma vez e ganhou um nome. E declarativo não é sinônimo de curto: um `reduce` aninhado e ilegível não é mais declarativo que um `for` claro — é só mais difícil de depurar.

## Nomear variáveis de forma declarativa

O primeiro passo para um código declarativo não é usar `map`: é dar nomes que já expliquem o que está ali. O nome é a menor documentação que existe e a única que ninguém esquece de atualizar — porque o código quebra quando ela mente.

```js
// não: nome genérico e variável que muda de significado
let d = 30;
let pedidos = buscarPedidos();
pedidos = pedidos.filter((p) => p.estaPago);

// sim: nome com significado e um nome por transformação
const diasDeAtraso = 30;
const pedidosPagos = buscarPedidos().filter((p) => p.estaPago);
```

Quem lê `if (diasDeAtraso > 30)` entende a regra sem abrir outro arquivo, e `pedidosPagos` contém pedidos pagos do começo ao fim do arquivo — o nome é uma promessa que se cumpre. Algumas regras resolvem a maioria dos casos:

- **Substantivo para dados, verbo para funções.** `pedidos`, `total`; `calculaTotal`, `enviaEmail`.
- **Coleções no plural, elementos no singular.** `pedidos.forEach((pedido) => ...)`.
- **Unidade dentro do nome.** `precoEmCentavos`, `timeoutMs`. Número sem unidade é convite para erro de fator dez.
- **Booleanos como pergunta.** `estaPago`, `temEstoque`. `status`, `check` e `flag` não respondem nada.
- **Sem ruído nem abreviação de teclado.** `listaDePedidos` repete o tipo; `qtd` e `vlr` custam uma consulta mental a cada leitura.

## Nomes de funções declarativas

Se a variável diz *o que é*, a função diz *o que acontece* — e o nome de uma função declarativa descreve o resultado, não o mecanismo. O teste é ler a chamada em voz alta: `processar(dados)` e `handle(pedido)` não dizem nada; `calculaTotalComFrete(itens, cep)` e `confirmaPedido(pedido)` dispensam ler o corpo.

- **Um verbo, um significado.** `get` e `process` não se comprometem com nada; prefira `buscaPedido`, `atualizaEstoque`, `validaCupom`.
- **Booleano começa com pergunta.** `temEstoque(produto)`, `podeCancelar(pedido)`. Nunca `checkEstoque`, que pode validar, lançar erro ou devolver um objeto.
- **O nome denuncia o efeito colateral.** `calculaImposto` deveria ser pura; se grava no banco, chame de `registraImposto`.
- **Evite o sufixo `And`.** `validaESalva` são duas funções vestindo um sobretudo: separe e componha.

E o ganho acumula quando as funções se compõem: cada nome vira um passo do domínio, e o código passa a ser a descrição do problema.

```js
const resumoDoMes = pedidos
  .filter(estaNoMesAtual)
  .map(valorLiquido)
  .reduce(soma, 0);
```

## Evitar imperatividade no código

O vício imperativo não está só no `for`. Ele se esconde em estruturas de decisão que crescem sem parar: o `switch` de vinte casos, a escada de `if/else if`, o `if` que pergunta o tipo do objeto para decidir o que fazer.

### De `switch` para tabela de consulta

Um `switch` que só mapeia entrada para valor é um objeto disfarçado:

```js
// não: cada novo tamanho exige editar a função
function precoDoTamanho(tamanho, precoBase) {
  switch (tamanho) {
    case 'pequeno': return precoBase + 2;
    case 'medio':   return precoBase + 4;
    case 'grande':  return precoBase + 6;
    default: throw new Error(`tamanho desconhecido: ${tamanho}`);
  }
}

// sim: os dados moram nos dados
const acrescimoPorTamanho = { pequeno: 2, medio: 4, grande: 6 };
const precoDoTamanhoComTabela = (tamanho, precoBase) =>
  precoBase + acrescimoPorTamanho[tamanho];
```

A tabela pode vir de um JSON ou do banco, é testável isoladamente e cresce sem tocar em lógica — só cuide da borda, porque um valor fora da tabela devolve `undefined`. Quando o `switch` executa *ações* diferentes em vez de devolver valores, o mapa de funções resolve do mesmo jeito: cada comando vira uma chave de `{ criar: criaPedido, cancelar: cancelaPedido }` e o despacho é `acoes[comando](pedido)`.

### De escada de `if` para cláusulas de guarda

```js
// não: um if aninhado por condição
function aplicaCupom(pedido, cupom) {
  if (pedido) {
    if (cupom) {
      if (!cupom.expirado) {
        return { ...pedido, total: pedido.total - cupom.valor };
      }
    }
  }
  return pedido;
}

// sim: cada regra é uma linha independente
const aplicaCupomComGuarda = (pedido, cupom) => {
  if (!pedido || !cupom) return pedido;
  if (cupom.expirado) return pedido;
  return { ...pedido, total: pedido.total - cupom.valor };
};
```

Condições de erro no topo, caminho feliz sem indentação: cada regra pode ser lida, testada e removida sem desmontar as outras.

### De condicionais e laços para funções

Perguntar "que tipo é isso?" para escolher o cálculo é reimplementar despacho por método; a escada de `if (tipo === ...)` vira consulta. E quando cada tipo precisa de lógica própria, dê a cada objeto um método e chame o mesmo método em todos — um `forEach` no lugar de um `if` por tipo.

```js
const tabelaDeFrete = { normal: 10, expresso: 25, retirada: 0 };
const frete = (pedido) => tabelaDeFrete[pedido.tipo];
```

Vale o mesmo para os laços: escreveu `let acumulador = ...` antes de um `for`? Provavelmente existe um `reduce` esperando. Um `if` dentro do laço decidindo o que entra? É um `filter`. Só transforma cada item? É um `map`. A demonstração a seguir mostra essa troca em escala real.

## Demonstração: um e-commerce

Talvez a melhor maneira de começar seja comparar as duas abordagens numa única tarefa. Digamos que estamos construindo um comércio eletrônico de uma empresa de café que aceita pedidos por correspondência. Eles vendem cafés de qualidade e quantidade distintas, o que acarreta mudanças de preço.

### Métodos imperativos

Primeiro, o estilo imperativo. Criamos objetos que guardam os dados — poderiam vir de um banco de dados, mas por ora assumimos que são estáticos.

```javascript
// criamos alguns objetos para guardar os dados
var columbian = {
  name: 'columbian',
  basePrice: 5
};
var frenchRoast = {
  name: 'french roast',
  basePrice: 8
};
var decaf = {
  name: 'decaf',
  basePrice: 6
};

// usamos uma função auxiliar para calcular o custo
// de acordo com o tamanho e imprimi-lo numa lista HTML
function printPrice( coffee, size ) {
  if( size == 'small' ) {
    var price = coffee.basePrice + 2;
  }
  else if( size == 'medium' ) {
    var price = coffee.basePrice + 4;
  }
  else {
    var price = coffee.basePrice + 6
  }

  // criamos o novo item da lista
  var node = document.createElement( 'li' );
  var label = coffee.name + ' ' + size;
  var textnode = document.createTextNode( label + ' price: $'+price );
  node.appendChild( textnode );
  document.getElementById( 'products1' ).appendChild( node );
}

// agora só precisamos chamar printPrice
// para cada combinação de tipo de café e tamanho
printPrice( columbian, 'small' );
printPrice( columbian, 'medium' );
printPrice( decaf, 'medium' );
```

Notemos a simplicidade do código. E se houvesse mais sabores além dos três? Quem sabe 20, ou 40? Imaginemos que, além do tamanho, existissem as opções orgânico e não orgânico. Haja código. Usando este método, dizemos à máquina o que imprimir para cada sabor e tamanho. Isso é o que há de pior no código imperativo: repetição.

### O jeito funcional

No imperativo dizemos à máquina *como* agir — passo a passo. No funcional, descrevemos o resultado e deixamos que ela opere sobre essa descrição. O mesmo aplicativo fica assim:

```javascript
// separamos os dados e a lógica da interface
var printPrice = function( price, label ) {
  var node = document.createElement( 'li' );
  var textnode = document.createTextNode( label + ' price: $' + price );
  node.appendChild( textnode );
  document.getElementById( 'products2' ).appendChild( node );
};

// criamos objetos-função para cada tipo de café
var columbian = function() {
  this.name = 'columbian';
  this.basePrice = 5;
};
var frenchRoast = function() {
  this.name = 'french roast';
  this.basePrice = 8;
};
var decaf = function() {
  this.name = 'decaf';
  this.basePrice = 6;
};

// criamos objetos literais para os diferentes tamanhos
var small = {
  getPrice : function() { return this.basePrice + 2 },
  getLabel : function() { return this.name + ' small' }
};
var medium = {
  getPrice : function() { return this.basePrice + 4 },
  getLabel : function() { return this.name + ' medium' }
};
var large = {
  getPrice : function() { return this.basePrice + 6 },
  getLabel : function() { return this.name + ' large' }
};

// colocamos todos os tipos e tamanhos em arrays
var coffeeFlavors = [ columbian, frenchRoast, decaf ];
var coffeeSizes = [ small, medium, large ];

// construímos novos objetos que são combinações dos anteriores
// e os colocamos num novo array
var coffees = coffeeFlavors.reduce( function( previous, current ) {
  var newCoffee = coffeeSizes.map( function( mixin ) {
    // função `plusMixin` para mixins funcionais, veja o Cap. 7
    var newCoffeeObj = plusMixin( current, mixin );
    return new newCoffeeObj();
  });
  return previous.concat( newCoffee );
}, [] )

// agora que definimos como obter preço e rótulo para cada
// combinação de sabor e tamanho, basta imprimi-las
coffees.forEach( function( coffee ) {
  printPrice( coffee.getPrice(), coffee.getLabel() );
})
```

É evidente que este código é enormemente maior em modularidade. Adicionar novos tamanhos e sabores passa a ser tarefa simples:

```javascript
var arabica = function() {
  this.name = 'arabica',
  this.basePrice = 11;
};
var extraLarge = {
  getPrice : function() { return this.basePrice + 10 },
  getLabel : function() { return this.name + ' extra large' }
};
coffeeFlavors.push( arabica );
coffeeSizes.push( extraLarge );
```

Os arrays de objetos coffee são "misturados" com os de objetos size com o auxílio da função `plusMixin` (veja o Cap. 7, Programação funcional e orientada a objetos em JavaScript). As classes de tipo coffee armazenam o nome do sabor e o preço padrão; as de tipo size contêm métodos para operar com nomes e preços. A "mistura" acontece dentro de um `map()`, que aplica uma função pura a cada elemento do array, e o resultado é concatenado dentro de um `reduce()` — outra higher-order function, similar ao `map()`, exceto por "reduzir" todos os elementos de um array a um só. Por fim, o array com todas as combinações é iterado com `forEach()`, que aplica um callback a cada objeto; no exemplo, esse callback instancia os objetos e chama `printPrice()` com os métodos `getPrice()` e `getLabel()`.

### Encadeando tudo

Poderíamos deixar o exemplo ainda mais funcional removendo a variável `coffees` e encadeando as funções — um poder secreto da programação funcional:

```javascript
coffeeFlavors.reduce( function( previous, current ) {
  var newCoffee = coffeeSizes.map( function( mixin ) {
    // função `plusMixin` para mixins funcionais, veja o Cap. 7
    var newCoffeeObj = plusMixin( current, mixin );
    return new newCoffeeObj();
  });
  return previous.concat( newCoffee );
}, []).forEach(function( coffee ) {
  printPrice( coffee.getPrice(), coffee.getLabel() );
})
```

Além disso, o fluxo de controle não é uma "sentada de cima para baixo" como no código imperativo. Na programação funcional, as higher-order functions tomam o lugar dos laços `for` e `while` e, em consequência, quase nenhuma importância é dada à ordem de execução. Iniciantes tendem a tremer ao bater o olho em código assim — no começo dá até medo, confesso —, mas basta um pouco de prática para pegar o jeito. Não é doloroso, e logo você verá o quanto o código funcional é bom.

## Resumo

- **Declarativo é dizer o quê; imperativo é dizer como.** Os dois resolvem o mesmo problema, mas o declarativo esconde o mecanismo atrás de nomes e de funções já testadas.
- **Nomes carregam metade da clareza.** Variáveis nomeadas pelo significado, no plural quando são coleções, com unidade quando são medidas, e que continuem verdadeiras até o fim do arquivo.
- **Funções se nomeiam pelo resultado.** Verbo específico, booleanos em forma de pergunta, e um nome que denuncie o efeito colateral quando ele existir.
- **Estruturas imperativas têm equivalentes declarativos.** `switch` de mapeamento vira tabela; escada de `if` vira cláusula de guarda; `if` sobre tipo vira tabela ou polimorfismo; laço com acumulador vira `reduce`.
- **O ganho é composição.** Com peças nomeadas e puras, você encadeia `filter`, `map` e `reduce` e o código passa a ler como a descrição do problema — o que o exemplo do e-commerce mostrou.
