# Módulos, Async, Contratos e Erros

Até aqui falamos de funções puras, composição e dados imutáveis como se o programa inteiro fosse um arquivo só. Não é. Programa real tem arquivo, rede, banco, usuário clicando em botão. Este capítulo é sobre a parte chata — e é justamente ela que decide se o resto do livro vira código de produção ou exercício de faculdade.

A ideia central: **empurre o impuro para as bordas e mantenha o meio puro**. Módulos, promises, validação e tratamento de erro são formas de desenhar essa fronteira.

## Módulos: a API pública é um contrato

Um módulo ES é um escopo fechado com uma lista explícita do que sai dele. Só isso já é uma ferramenta funcional: se nada além do `export` é visível, ninguém de fora depende de detalhe interno, e você reescreve o miolo à vontade.

```js
const TAXA = 0.1;
export const comTaxa = (valor) => valor * (1 + TAXA);
```

Named exports são a forma padrão, prefira sempre eles. `export default` parece conveniente e é armadilha: o nome do import não é verificado por ninguém, o autocomplete vira chute e o módulo passa a ter "uma coisa só", o que empurra você a criar arquivos gordos com um objeto gigante dentro. Use `default` apenas quando o módulo é genuinamente uma coisa só — um componente React — e nunca quando exporta mais de uma função.

### Efeitos colaterais em módulo

Todo módulo tem uma parte que roda na importação: as declarações de topo. Se essa parte faz I/O, ela é um efeito colateral escondido — o pior tipo, porque acontece sem ninguém pedir.

```js
// ruim: importar isso abre uma conexão
const db = await conectar(process.env.DATABASE_URL);
export const buscarUsuario = (id) => db.query('...', [id]);
```

Quem importa `buscarUsuario` para testar uma regra de preço agora precisa de banco; o teste vira integração sem querer. A correção é injetar a dependência:

```js
// bom: nada acontece na importação
export const criarRepo = (db) => ({
  buscarUsuario: (id) => db.query('...', [id]),
});
```

O mesmo vale para `import './polyfills.js'` e `import './styles.css'`: são legítimos, mas são efeitos. Deixe-os no arquivo de entrada da aplicação, não no meio da árvore de módulos.

Uma consequência de ESM: os bindings são **vivos**, não cópias. Se o módulo exporta `let total` e incrementa, quem importou vê o valor novo — estado compartilhado de graça, e exatamente por isso algo a evitar. Estado global mutável com nome bonito continua sendo estado global mutável.

## Async é uma mônada, e você já usa uma

Uma `Promise` não é "um valor que vai chegar". É um container: dentro dele mora um valor ou um erro. `then` aplica uma função ao valor de dentro e devolve outro container — `Promise.resolve(21).then((x) => x * 2)` dá `Promise<42>`. Isso é `map`.

E quando a função passada ao `then` já devolve uma promise, o `then` não aninha containers: ele achata. Isso é `flatMap`, ou `chain`, em termos de mônada.

```js
const buscarPedido = (id) => fetch(`/api/pedidos/${id}`).then((r) => r.json());

// Promise<Pedido>, e não Promise<Promise<Pedido>>
buscarPedido(1).then((pedido) => buscarCliente(pedido.clienteId));
```

`async/await` não acrescenta nada semanticamente: é sintaxe para o mesmo `then`. A diferença é de leitura — dentro de uma função `async`, `await` parece atribuição e o `try/catch` volta a parecer controle de fluxo imperativo.

```js
async function carregar(id) {
  const pedido = await buscarPedido(id);
  return buscarCliente(pedido.clienteId);
}
```

A versão equivalente com `then` é `buscarPedido(id).then((p) => buscarCliente(p.clienteId))`. Use `await` quando a leitura sequencial importa: é mais fácil de depurar e o stack trace é melhor. Use `then` quando está compondo um pipeline de funções pequenas num ponto só. Não misture os dois no mesmo bloco sem motivo.

### Sequencial x paralelo

`await` em série é o erro de performance mais comum em código async. Chamadas independentes não devem esperar uma à outra.

```js
// 2x o tempo do mais lento
const usuario = await buscarUsuario(id);
const pedidos = await buscarPedidos(id);

// o tempo do mais lento, só
const [usuario, pedidos] = await Promise.all([buscarUsuario(id), buscarPedidos(id)]);
```

`Promise.all` é o `traverse` das promises: transforma `Array<Promise<A>>` em `Promise<Array<A>>`. Ele rejeita no primeiro erro, o que quase sempre é o que você quer. Quando um item quebrado não deve derrubar o relatório, use `Promise.allSettled` e filtre por `status === 'rejected'`. E cuidado com o clássico `forEach` + `async`: ele não espera nada e devolve `undefined`. Paralelo é `map` + `Promise.all`; série é `for...of` com `await`.

## Erros: `Promise` já é o seu `Either`

Uma promise rejeitada é, na prática, um `Left`: carrega um valor ou um erro, nunca os dois, e o `catch` só roda no caminho de erro. O problema é que `try/catch` em volta de tudo não compõe — você perde o tipo do erro, o fluxo feliz fica indentado, e o `catch` genérico engole o `TypeError` de um bug seu junto com o `404` esperado.

A alternativa funcional é um `Result` explícito. Em TypeScript ou JSDoc fica melhor, mas dá para fazer em JS puro:

```js
export const ok = (valor) => ({ ok: true, valor });
export const err = (erro) => ({ ok: false, erro });
export const map = (r, f) => (r.ok ? ok(f(r.valor)) : r);
export const chain = (r, f) => (r.ok ? f(r.valor) : r);
export const match = (r, { sucesso, falha }) => (r.ok ? sucesso(r.valor) : falha(r.erro));
```

Repare que é a mesma estrutura da promise, só que síncrona e sem açúcar. Com ela, uma sequência de passos que podem falhar vira composição:

```js
const validar = (input) =>
  input.email?.includes('@') ? ok(input) : err({ tipo: 'email_invalido' });

const salvar = (dados) =>
  dados.email === 'spam@x.com' ? err({ tipo: 'bloqueado' }) : ok({ id: 1, ...dados });

const criarUsuario = (input) => chain(validar(input), salvar);

match(criarUsuario({ email: 'a@b.com' }), {
  sucesso: (u) => console.log('criado', u.id),
  falha: (e) => console.warn('falhou', e.tipo),
});
```

Nenhum `try` no meio, nenhum `throw` para controle de fluxo, e o chamador é obrigado a decidir o que fazer com a falha — porque `Result` não tem atalho que ignore o `err`.

### O `try/catch` não desaparece, ele muda de lugar

I/O de verdade lança exceção. `JSON.parse` lança. `fetch` rejeita. Então a regra não é "nunca use try/catch", é: **try/catch só na borda, convertendo exceção em valor**.

```js
const lerJson = async (caminho) => {
  try {
    return ok(JSON.parse(await fs.readFile(caminho, 'utf8')));
  } catch (e) {
    return err({ tipo: 'leitura_falhou', causa: e });
  }
};
```

Daí para dentro tudo trabalha com `Result` e é testável sem mock de filesystem. A borda é o único lugar que conhece `throw`. E a regra que não tem exceção: **nunca engula erro**.

```js
try { await salvar(dados); } catch (e) {} // nunca
salvar(dados).catch(() => {});             // nunca também
```

Um `catch` vazio transforma um bug em dado corrompido silencioso. Se não sabe o que fazer com o erro, deixe subir — ou registre e propague com contexto: `err({ tipo: 'salvar_pedido', causa: e })`. Um erro que ninguém vê custa horas de debug; um erro barulhento custa cinco minutos.

## Contratos: validar na borda, confiar no meio

O interior do programa deveria poder assumir que os dados são válidos. Se toda função precisa checar `if (!user) return`, metade do código é defensiva e a outra metade é o problema de verdade.

O padrão é **parse, don't validate**: a borda recebe `unknown` e devolve um tipo concreto — ou um erro. Depois disso ninguém recheca.

```js
import { z } from 'zod';

const PedidoSchema = z.object({
  clienteId: z.string().uuid(),
  itens: z.array(z.object({ sku: z.string(), qtd: z.number().int().positive() })).min(1),
});

const parsePedido = (bruto) => {
  const r = PedidoSchema.safeParse(bruto);
  return r.success ? ok(r.data) : err({ tipo: 'payload_invalido', detalhes: r.error.issues });
};
```

`safeParse` em vez de `parse` é deliberado: queremos um valor de erro, não uma exceção. Isso mantém a borda coerente com o `Result` do resto do código.

Para o núcleo puro, contrato pode ser só asserção — pré-condição, pós-condição e invariante, na tradição de Design by Contract:

```js
const dividir = (a, b) => {
  if (b === 0) throw new RangeError('divisor não pode ser zero'); // pré-condição
  return a / b;
};
```

Aqui `throw` é aceitável porque é violação de contrato, não erro esperado. Erro esperado é `Result`; erro de programação é exceção — e deve derrubar o teste, não virar `err` silencioso.

## Cancelamento e timeout

Toda operação async precisa de um limite. Sem isso, um servidor lento pendura a promise para sempre e o usuário fica olhando um spinner.

```js
const buscarComTimeout = async (url, ms = 5000) => {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return ok(await (await fetch(url, { signal: ctrl.signal })).json());
  } catch (e) {
    return err({ tipo: e.name === 'AbortError' ? 'timeout' : 'rede', causa: e });
  } finally {
    clearTimeout(t);
  }
};
```

O `finally` importa: sem ele o timer continua vivo e mantém o processo acordado no Node. E note que o cancelamento vira um `err` tipado — o chamador decide se mostra "tente de novo" ou segue com um valor padrão.

`Promise.race` com um timer é a versão antiga do mesmo truque, mas não cancela nada de verdade: a promise perdedora continua rodando e consumindo rede. Prefira `AbortSignal.timeout(ms)`, que faz as duas coisas — `fetch(url, { signal: AbortSignal.timeout(5000) })`.

## Fechando

As quatro ideias do capítulo são a mesma ideia em lugares diferentes:

- **Módulo** é a fronteira do que é público. Exporte funções pequenas, esconda o resto, nada de efeito na importação.
- **Promise** é um container; `then` é `map`, `await` é conveniência. Não bloqueie o que é independente.
- **Result** troca `throw` por valor, e valor compõe. `try/catch` fica na borda, convertendo exceção em dado.
- **Contrato** é o que permite o meio do programa ser puro: valide uma vez, na entrada, e confie.

Se seguir só uma regra deste capítulo, seja esta: o código impuro deve ser pequeno, explícito e morar nas pontas. O resto — a parte que você testa rápido e reusa em qualquer projeto — fica puro, e é lá que a programação funcional paga a conta.
