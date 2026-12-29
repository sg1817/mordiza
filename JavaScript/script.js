// ============================================================
// 1. DADOS
// ============================================================

// Número da dona do delivery: 55 + DDD + número, só dígitos.
const WHATSAPP = "5583991276971";

// ----- Taxa de entrega por bairro (valores em reais) -----
// Para mudar um valor ou adicionar um bairro, edite só esta lista.
const taxasDeEntrega = {
  "Pindobal (sem taxa de entrega)": 0,
  "Tabuleiro": 4,
  "Rio do Banco": 4,
  "Arda": 4,
  "Boa Vista": 4,
};
// Valor mínimo dos itens, sem contar a entrega (0 = sem pedido mínimo)
const PEDIDO_MINIMO = 0;

// ----- Horário de funcionamento (formato "HH:MM", todos os dias) -----
const HORARIO = { abre: "18:30", fechaPedidos: "22:00", entregasAte: "21:00" };

// ----- Chave Pix (telefone) -----
// TROCAR pela chave real. Costuma ser +55 + DDD + número.
const CHAVE_PIX = "+5583991276971";

// Nome com o qual o carrinho fica guardado no navegador.
// (v3 porque o formato mudou; carrinhos salvos em versões antigas são ignorados)
const CHAVE_CARRINHO = "mordizza_carrinho_v3";

// ----- Extras que o cliente escolhe ao adicionar um item -----
// Cada GRUPO tem uma lista de opções com preço. "gratis" = quantas opções
// (as mais baratas) não custam nada. Hoje há três grupos:
//   molhos    -> nos lanches: 1 molho grátis, os outros custam R$ 2 cada
//   completos -> nas batatas: nada é grátis, cada um tem o seu preço
//   cachorro  -> no cachorro quente: 5 complementos e 3 molhos grátis,
//                o que passar disso custa R$ 1 cada ("gratisPorSecao")
const MOLHOS_GRATIS = 1;
const PRECO_MOLHO = 2;

const GRUPOS = {
  molhos: {
    titulo: "Molhos", // como aparece no carrinho e na mensagem do WhatsApp
    singular: "molho",
    plural: "molhos",
    unidade: "por lanche",
    semExtras: "Sem molho adicional",
    gratis: MOLHOS_GRATIS,
    regra:
      `Além do molho que já vem no lanche, você pode escolher ` +
      `<strong>${MOLHOS_GRATIS === 1 ? "1 molho grátis" : MOLHOS_GRATIS + " molhos grátis"}</strong>. ` +
      `Cada molho a mais custa <strong>${formatar(PRECO_MOLHO)}</strong>.`,
    opcoes: [
      { id: "cheddar", nome: "Cheddar cremoso", preco: PRECO_MOLHO },
      { id: "alho", nome: "Maionese de alho", preco: PRECO_MOLHO },
      { id: "verde", nome: "Maionese verde", preco: PRECO_MOLHO },
      { id: "barbecue", nome: "Barbecue", preco: PRECO_MOLHO },
      { id: "picante", nome: "Molho picante", preco: PRECO_MOLHO },
    ],
  },
  completos: {
    titulo: "Completos",
    singular: "completo",
    plural: "completos",
    unidade: "por porção",
    semExtras: "Sem completos",
    gratis: 0,
    regra: "Quer completar sua batata? Escolha os que quiser: cada um tem o seu preço.",
    opcoes: [
      { id: "cheddar", nome: "Molho cheddar cremoso", preco: 1 },
      { id: "casa", nome: "Molho da casa", preco: 1 },
      { id: "calabresa", nome: "Calabresa", preco: 3 },
      { id: "bacon", nome: "Bacon", preco: 3 },
    ],
  },
  cachorro: {
    titulo: "Complementos e molhos",
    singular: "adicional",
    plural: "adicionais",
    unidade: "por cachorro-quente",
    semExtras: "Sem complementos e sem molhos",
    gratis: 0, // fica 0 porque os grátis são contados por seção (linha abaixo)
    gratisPorSecao: { Complementos: 5, Molhos: 3 },
    regra:
      "Monte do seu jeito! Escolha <strong>5 complementos grátis</strong> e " +
      "<strong>3 molhos grátis</strong>. Cada um a mais custa <strong>R$ 1,00</strong>.",
    // "secao" cria o título (Complementos / Molhos) na janela.
    opcoes: [
      { id: "c-batata-palha", secao: "Complementos", nome: "Batata palha", preco: 1 },
      { id: "c-mussarela", secao: "Complementos", nome: "Queijo mussarela", preco: 1 },
      { id: "c-presunto", secao: "Complementos", nome: "Presunto", preco: 1 },
      { id: "c-bacon", secao: "Complementos", nome: "Bacon picado", preco: 1 },
      { id: "c-calabresa", secao: "Complementos", nome: "Calabresa", preco: 1 },
      { id: "c-pure", secao: "Complementos", nome: "Purê de batata", preco: 1 },
      { id: "c-ovo-codorna", secao: "Complementos", nome: "Ovo de codorna", preco: 1 },
      { id: "c-queijo-ralado", secao: "Complementos", nome: "Queijo ralado", preco: 1 },
      { id: "m-maionese", secao: "Molhos", nome: "Maionese", preco: 1 },
      { id: "m-ketchup", secao: "Molhos", nome: "Ketchup", preco: 1 },
      { id: "m-mostarda", secao: "Molhos", nome: "Mostarda", preco: 1 },
      { id: "m-requeijao", secao: "Molhos", nome: "Requeijão cremoso", preco: 1 },
      { id: "m-maionese-temperada", secao: "Molhos", nome: "Maionese temperada", preco: 1 },
      { id: "m-alho", secao: "Molhos", nome: "Molho de alho", preco: 1 },
      { id: "m-cheddar", secao: "Molhos", nome: "Cheddar cremoso", preco: 1 },
    ],
  },
};

// Qual grupo cada categoria usa (categoria que não está aqui = adiciona direto, sem janela).
// Para tirar os molhos do Menu Smash, por exemplo, é só apagar a linha dele.
const GRUPO_DA_CATEGORIA = {
  "Menu Clássico": "molhos",
  "Menu Artesanal": "molhos",
  "Menu Smash": "molhos",
  "Batatas": "completos",
  "Cachorro Quente": "cachorro",
};

// ----- Imagens dos itens -----
// Pasta das fotos (o index.html fica em html/, então sobe um nível para chegar em img/)
const PASTA_IMAGENS = "img/";
// Foto padrão de cada categoria. Para um item ter foto própria, coloque
// imagem: "arquivo.jpg" nele. Se o arquivo ainda não existir, aparece o emoji.
const imagensPorCategoria = {
  "Menu Clássico": "hamburguer.jpg",
  "Menu Artesanal": "hamburguer.jpg",
  "Menu Smash": "hamburguer.jpg",
  "Menu Combos": "combos.jpg",
  "Batatas": "batata.jpg",
  "Açaí": "acai.jpg",
  "Vitaminas": "vitamina.jpg",
  "Pastéis": "pastel.jpg",
  "Bebidas": "bebidas.jpg",
};

// O cardápio é uma lista de objetos. Para mudar preço, adicionar item
// ou colocar foto, basta editar aqui:
//   - destaque: true  -> mostra o selo "Popular"
//   - disponivel: false -> item indisponível (card cinza, sem botão de adicionar)
//   - imagem: "arquivo.jpg" -> foto própria do item (senão usa a da categoria)
// A ordem desta lista é a ordem que aparece no site.
const cardapio = [
  // ----- Menu Clássico -----
  { id: 1, categoria: "Menu Clássico", emoji: "🍔", nome: "Hambúrguer tradicional", descricao: "Pão, disco de carne, molho especial", preco: 6.00, imagem: "tradicioinal.jpeg" },
  { id: 2, categoria: "Menu Clássico", emoji: "🍔", nome: "X-Burguer", descricao: "Pão, disco de carne, mussarela, molho especial", preco: 8.00, imagem: "x-burger.jpeg" },
  { id: 3, categoria: "Menu Clássico", emoji: "🍔", nome: "X-Salada", descricao: "Pão, disco de carne, mussarela, tomate, alface, cebola, molho especial", preco: 9.00, imagem: "x-salada.jpeg" },
  { id: 4, categoria: "Menu Clássico", emoji: "🍔", nome: "X-Bacon", descricao: "Pão, disco de carne, mussarela, bacon, molho especial", preco: 11.00, destaque: true, imagem: "x-bacon.jpeg" },
  { id: 5, categoria: "Menu Clássico", emoji: "🍔", nome: "X-Egg", descricao: "Pão, disco de carne, ovo, molho especial", preco: 10.00, imagem: "x-egg.jpeg" },
  { id: 6, categoria: "Menu Clássico", emoji: "🍔", nome: "X-Cheddar", descricao: "Pão, disco de carne, cheddar, mussarela, molho especial", preco: 9.00, imagem: "x-cheddar.jpeg" },
  { id: 7, categoria: "Menu Clássico", emoji: "🍔", nome: "X-Calabresa", descricao: "Pão, disco de carne, mussarela, calabresa, molho especial", preco: 10.00, imagem: "mordiza.jpeg" },
  { id: 8, categoria: "Menu Clássico", emoji: "🍔", nome: "X-Tudo", descricao: "Pão, disco de carne, mussarela, bacon, calabresa, salada, ovo, molho especial", preco: 14.00, imagem: "x-tudo.jpeg" },

  // ----- Menu Artesanal -----
  { id: 22, categoria: "Menu Artesanal", emoji: "🍔", nome: "Artesanal Clássico", descricao: "Pão Brioche, carne artesanal 120g, cheddar, alface, tomate, cebola, molho especial", preco: 16.00, imagem: "artesnal_classico.jpeg" },
  { id: 23, categoria: "Menu Artesanal", emoji: "🍔", nome: "Artesanal Bacon", descricao: "Pão Brioche, carne artesanal 120g, cheddar, bacon, molho especial", preco: 19.50, imagem: "artesnal_bacon.jpeg" },
  { id: 24, categoria: "Menu Artesanal", emoji: "🍔", nome: "Artesanal Onion", descricao: "Pão Brioche, carne artesanal 120g, cheddar, cebola caramelizada, molho cheddar", preco: 21.00, imagem: "artesnal_onion.jpeg" },
  { id: 25, categoria: "Menu Artesanal", emoji: "🍔", nome: "Artesanal Egg", descricao: "Pão Brioche, carne artesanal 120g g, cheddar, ovo, alface, tomate, cebola, molho especial", preco: 22.00, imagem: "artesanal_egg.jpeg" },
  { id: 26, categoria: "Menu Artesanal", emoji: "🍔", nome: "Artesanal Calabresa Acebolada", descricao: "Pão Brioche, carne artesanal 120g, cheddar, calabresa acebolada, alface, tomate, cebola caramelizada, molho especial", preco: 20.00, imagem: "mordiza.jpeg" },
  { id: 52, categoria: "Menu Artesanal", emoji: "🍔", nome: "Artesanal Romeu e Julieta", descricao: "Pão Brioche, carne artesanal 120g, queijo coalho, goiabada", preco: 20.00, disponivel: false,imagem: "mordiza.jpeg" },
  { id: 29, categoria: "Menu Artesanal", emoji: "🍔", nome: "Mordix", descricao: "Pão Brioche, carne artesanal 120g, cheddar, ovo, bacon, calabresa, alface, tomate, cebola caramelizada, molho especial", preco: 25.00, imagem: "mordiza.jpeg" },

  // ----- Menu Smash -----
  { id: 30, categoria: "Menu Smash", emoji: "🍔", nome: "Smash Cheddar", descricao: "Pão, 2 carnes smash 80g, cheddar cremoso, molho especial da casa", preco: 20.00, imagem: "smash_cheddar.jpeg" },
  { id: 31, categoria: "Menu Smash", emoji: "🍔", nome: "Smash Bacon", descricao: "Pão, 2 carnes smash 80g, queijo cheddar, bacon crocante, molho especial da casa", preco: 22.00, imagem: "smash_bacon.jpeg" },
  { id: 32, categoria: "Menu Smash", emoji: "🍔", nome: "Smash Onion", descricao: "Pão, 2 carnes smash 80g, queijo cheddar, cebola caramelizada, molho especial da casa", preco: 21.00, imagem: "smash_onion.jpeg" },

  // ----- Menu Combos -----
  { id: 33, categoria: "Menu Combos", emoji: "🍟", nome: "Refri lata + batata pequena", descricao: "Coca-Cola em lata e batata pequena", preco: 10.0, imagem: "mordiza.jpeg" },
  { id: 36, categoria: "Menu Combos", emoji: "🍟", nome: "Refri lata + batata grande", descricao: "Duas Coca-Cola em lata e batata grande", preco: 22.0, imagem: "mordiza.jpeg" },


  // ----- Batatas -----
  { id: 34, categoria: "Batatas", emoji: "🍟", nome: "Batata grande", descricao: "Porção grande", preco: 15.0, imagem: "batata.jpeg" },
  { id: 35, categoria: "Batatas", emoji: "🍟", nome: "Batata pequena", descricao: "Porção pequena", preco: 8.0, imagem: "batata.jpeg" },

  // ----- Pastel Médio -----
  { id: 46, categoria: "Pastel Médio", emoji: "🥟", nome: "Pastel Médio misto", descricao: "Queijo e presunto", preco: 5.0, disponivel: false, imagem: "misto.jpg" },
  { id: 47, categoria: "Pastel Médio", emoji: "🥟", nome: "Pastel Médio de queijo", descricao: "Queijo mussarela derretido", preco: 5.0, disponivel: false, imagem: "queijo.jpg" },
  { id: 48, categoria: "Pastel Médio", emoji: "🥟", nome: "Pastel Médio de pizza", descricao: "pizza", preco: 5.0, disponivel: false, imagem: "pizza.jpeg" },
  { id: 50, categoria: "Pastel Médio", emoji: "🥟", nome: "Pastel Médio de frango com catupiry", descricao: "Frango desfiado com catupiry", preco: 5.0, disponivel: false, imagem: "catupiry.jpg" },
  { id: 51, categoria: "Pastel Médio", emoji: "🥟", nome: "Pastel Médio de Romeu e Julieta", descricao: "Queijo coalho com goiabada", preco: 6.0, disponivel: false, imagem: "rj.jpeg" },

  // ----- Pastlão -----
  { id: 17, categoria: "Pastelão", emoji: "🥟", nome: "Pastelão misto", descricao: "Queijo e presunto", preco: 8.0, disponivel: false, imagem: "misto.jpg" },
  { id: 18, categoria: "Pastelão", emoji: "🥟", nome: "Pastelão de queijo", descricao: "Queijo mussarela derretido", preco: 8.0, disponivel: false, imagem: "queijo.jpg" },
  { id: 19, categoria: "Pastelão", emoji: "🥟", nome: "Pastelão de presunto", descricao: "Presunto", preco: 8.0, disponivel: false, imagem: "calabresa.jpeg" },
  { id: 42, categoria: "Pastelão", emoji: "🥟", nome: "Pastelão de calabresa", descricao: "Calabresa", preco: 8.0, disponivel: false, imagem: "calabresa.jpeg" },
  { id: 43, categoria: "Pastelão", emoji: "🥟", nome: "Pastelão de frango com catupiry", descricao: "Frango desfiado", preco: 8.0, disponivel: false, imagem: "catupiry.jpg" },
  { id: 53, categoria: "Pastelão", emoji: "🥟", nome: "Pastelão de Romeu e Julieta", descricao: "Queijo coalho com goiabada", preco: 9.0, disponivel: false, imagem: "rj.jpeg" },

  // ----- Açaí -----
  { id: 9, categoria: "Açaí", emoji: "🍇", nome: "Açaí 180 ml", descricao: "Açaí no copo", preco: 4.0, imagem: "acai.jpeg", posicao: "center 55%" },
  { id: 10, categoria: "Açaí", emoji: "🍇", nome: "Açaí 250 ml", descricao: "Açaí no copo", preco: 5.0, imagem: "acai.jpeg", posicao: "center 55%" },
  { id: 11, categoria: "Açaí", emoji: "🍇", nome: "Açaí 300 ml", descricao: "Açaí no copo", preco: 7.0, destaque: true, imagem: "acai.jpeg", posicao: "center 55%" },
  { id: 12, categoria: "Açaí", emoji: "🍇", nome: "Açaí energético 300 ml", descricao: "Açaí energético", preco: 8.0, imagem: "acai_energetico.jpeg" },
  { id: 13, categoria: "Açaí", emoji: "🍇", nome: "Açaí energético 500 ml", descricao: "Açaí energético", preco: 12.0, imagem: "acai_energetico.jpeg" },
  { id: 14, categoria: "Açaí", emoji: "🥡", nome: "Marmita de açaí", descricao: "Açaí na marmita", preco: 20.0, imagem: "marmita.jpeg" },

  // ----- Açai na Garrafa -----
  { id: 37, categoria: "Açaí na Garrafa", emoji: "🥤", nome: "Açaí na Garrafa 300 ml", descricao: "Açaí na garrafa", preco: 7.0, imagem: "garrafa.jpg" },
  { id: 38, categoria: "Açaí na Garrafa", emoji: "🥤", nome: "Açaí na Garrafa 500 ml", descricao: "Açaí na garrafa", preco: 13.0, imagem: "garrafa.jpg" },


  // ----- Vitaminas -----
  { id: 15, categoria: "Vitaminas", emoji: "🥤", nome: "Vitamina de guaraná 300 ml", descricao: "Guaraná da Amazônia", preco: 7.0, imagem: "vitamina.jpeg" },
  { id: 16, categoria: "Vitaminas", emoji: "🥤", nome: "Vitamina de guaraná 500 ml", descricao: "Guaraná da Amazônia", preco: 10.0, imagem: "vitamina.jpeg" },


  // ----- Bebidas -----
  { id: 20, categoria: "Bebidas", emoji: "🥤", nome: "Coca-Cola lata", descricao: "Lata", preco: 6.0, imagem: "coca.jpeg" },
  { id: 45, categoria: "Bebidas", emoji: "🥤", nome: "Sprite", descricao: "Refrigerante", preco: 5.0, imagem: "sprite.jpeg" },
  { id: 41, categoria: "Bebidas", emoji: "🥤", nome: "Guaraná Lata", descricao: "Refrigerante", preco: 5.0, imagem: "guarana.jpg" },
  { id: 44, categoria: "Bebidas", emoji: "🥤", nome: "Guaraná garrafa", descricao: "Garrafa", preco: 2.5, disponivel: false, imagem: "guarana.jpeg" },

];

// O carrinho é uma lista de "linhas": { chave, id, qtd, extras }.
// Mesmo item + mesmos extras = mesma linha (a quantidade sobe).
// Mesmo item com extras diferentes = linhas separadas.
// Ex.: [{ chave: "4|alho", id: 4, qtd: 2, extras: ["alho"] }]
let carrinho = [];
let filtroAtual = "Todos";

// ============================================================
// 2. FUNÇÕES AUXILIARES
// ============================================================

// 38 -> "R$ 38,00"
function formatar(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function buscarItem(id) {
  return cardapio.find((item) => item.id === id);
}

// ----- extras (molhos / completos / complementos) -----
// Grupo de extras do item (null = o item não tem extras)
function grupoDoItem(item) {
  return GRUPOS[GRUPO_DA_CATEGORIA[item.categoria]] || null;
}

function nomeDoExtra(grupo, id) {
  return grupo.opcoes.find((o) => o.id === id).nome;
}

// Quanto custam os extras escolhidos: os "gratis" mais baratos não entram na conta
function custoDosExtras(grupo, ids) {
  if (!grupo) return 0;
  const escolhidas = grupo.opcoes.filter((o) => ids.includes(o.id));

  // grupos com grátis separados por seção (cachorro quente)
  if (grupo.gratisPorSecao) {
    return Object.entries(grupo.gratisPorSecao).reduce((soma, [secao, gratis]) => {
      const precos = escolhidas
        .filter((o) => o.secao === secao)
        .map((o) => o.preco)
        .sort((a, b) => a - b);
      return soma + precos.slice(gratis).reduce((s, p) => s + p, 0);
    }, 0);
  }

  // grupos normais: os "gratis" mais baratos não entram na conta
  const precos = escolhidas.map((o) => o.preco).sort((a, b) => a - b);
  return precos.slice(grupo.gratis).reduce((soma, preco) => soma + preco, 0);
}

// Garante uma lista válida, sem repetidos e sempre na ordem do grupo
function normalizarExtras(grupo, lista) {
  if (!grupo || !Array.isArray(lista)) return [];
  return grupo.opcoes.filter((o) => lista.includes(o.id)).map((o) => o.id);
}

// ----- carrinho -----
function chaveDaLinha(id, extras) {
  return [id, ...extras].join("|");
}

// Preço de UMA unidade da linha: preço do item + extras
function precoUnitario(linha) {
  const item = buscarItem(linha.id);
  return item.preco + custoDosExtras(grupoDoItem(item), linha.extras);
}

function totalDeItens() {
  return carrinho.reduce((soma, linha) => soma + linha.qtd, 0);
}

// Soma só os itens (sem a entrega)
function subtotalDosItens() {
  return carrinho.reduce((soma, linha) => soma + precoUnitario(linha) * linha.qtd, 0);
}

// Bairro escolhido no formulário ("" se o cliente ainda não escolheu)
function bairroEscolhido() {
  return document.getElementById("select-bairro").value;
}

// Taxa do bairro escolhido (0 enquanto não escolher)
function taxaDeEntrega() {
  return taxasDeEntrega[bairroEscolhido()] || 0;
}

// Total final: itens + entrega
function totalEmReais() {
  return subtotalDosItens() + taxaDeEntrega();
}

// "18:30" -> 1110 (minutos desde meia-noite). Facilita comparar horários.
function emMinutos(hhmm) {
  const [horas, minutos] = hhmm.split(":").map(Number);
  return horas * 60 + minutos;
}

// A loja aceita pedidos de "abre" (inclusive) até "fechaPedidos" (exclusive)
function lojaAberta() {
  const agora = new Date();
  const minutos = agora.getHours() * 60 + agora.getMinutes();
  return minutos >= emMinutos(HORARIO.abre) && minutos < emMinutos(HORARIO.fechaPedidos);
}

// Coloca no carrinho (sem redesenhar a tela): soma na linha igual, ou cria uma linha nova
function adicionarLinha(id, extras, qtd) {
  const extrasOk = normalizarExtras(grupoDoItem(buscarItem(id)), extras);
  const chave = chaveDaLinha(id, extrasOk);
  const existente = carrinho.find((linha) => linha.chave === chave);
  if (existente) existente.qtd += qtd;
  else carrinho.push({ chave, id, qtd, extras: extrasOk });
}

// Adiciona UMA unidade (com os extras escolhidos) e avisa o cliente
function adicionarAoCarrinho(id, extras) {
  const item = buscarItem(id);
  if (item.disponivel === false) return; // item indisponível
  adicionarLinha(id, extras, 1);
  atualizarTela();
  mostrarAviso(`${item.nome} adicionado!`);
}

// Soma (+1) ou subtrai (-1) de uma linha do carrinho
function alterarQuantidade(chave, delta) {
  const linha = carrinho.find((l) => l.chave === chave);
  if (!linha) return;
  if (delta > 0 && buscarItem(linha.id).disponivel === false) return;
  linha.qtd += delta;
  if (linha.qtd <= 0) carrinho = carrinho.filter((l) => l !== linha);
  atualizarTela();
}

// Guarda o carrinho no navegador para não perder ao atualizar a página
function salvarCarrinho() {
  try {
    localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
  } catch {
    // navegador bloqueou o armazenamento (aba anônima, por exemplo): segue sem salvar
  }
}

// Recupera o carrinho guardado, ignorando itens que não existem mais ou estão indisponíveis
function carregarCarrinho() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_CARRINHO));
    if (!Array.isArray(salvo)) return; // formato inesperado
    salvo.forEach((linha) => {
      const item = linha && buscarItem(linha.id);
      const qtdOk = linha && Number.isInteger(linha.qtd) && linha.qtd > 0 && linha.qtd <= 99;
      if (!item || item.disponivel === false || !qtdOk) return;
      adicionarLinha(item.id, linha.extras, linha.qtd);
    });
  } catch {
    // dado guardado estava corrompido: começa com o carrinho vazio
  }
}

// Aviso rápido no topo ("X-Bacon adicionado!")
let timerAviso;
function mostrarAviso(texto) {
  const aviso = document.getElementById("aviso");
  aviso.textContent = texto;
  aviso.classList.add("visivel");
  clearTimeout(timerAviso); // se clicar de novo, reinicia a contagem
  timerAviso = setTimeout(() => aviso.classList.remove("visivel"), 1500);
}

// Foto do item: a própria, ou a da categoria (null = sem foto, usa o emoji)
function imagemDoItem(item) {
  const arquivo = item.imagem || imagensPorCategoria[item.categoria];
  return arquivo ? PASTA_IMAGENS + arquivo : null;
}

// ============================================================
// 3. DESENHAR NA TELA
// ============================================================

function renderFiltros() {
  const categorias = ["Todos", ...new Set(cardapio.map((i) => i.categoria))];
  document.getElementById("filtros").innerHTML = categorias
    .map(
      (c) =>
        `<button class="filtro ${c === filtroAtual ? "ativo" : ""}" data-filtro="${c}">${c}</button>`
    )
    .join("");
}

function renderCardapio() {
  const itens = cardapio.filter((i) => filtroAtual === "Todos" || i.categoria === filtroAtual);

  document.getElementById("cardapio-lista").innerHTML = itens
    .map((i) => {
      const indisponivel = i.disponivel === false;
      const foto = imagemDoItem(i);
      return `
      <article class="card ${indisponivel ? "indisponivel" : ""}">
        <div class="card-img">
          ${indisponivel ? '<span class="selo indisponivel">Indisponível</span>' : i.destaque ? '<span class="selo">Popular</span>' : ""}
          ${foto ? `<img src="${foto}" alt="${i.nome}" data-emoji="${i.emoji}" ${i.posicao ? `style="object-position:${i.posicao}"` : ""} loading="lazy">` : `<span class="emoji">${i.emoji}</span>`}
        </div>
        <h3>${i.nome}</h3>
        <p>${i.descricao}</p>
        <strong class="preco">${formatar(i.preco)}</strong>
        <button class="principal" data-add="${i.id}" ${indisponivel ? "disabled" : ""}>${indisponivel ? "Indisponível" : "Adicionar"}</button>
      </article>`;
    })
    .join("");
}

function renderCarrinho() {
  const lista = document.getElementById("lista-carrinho");

  lista.innerHTML = carrinho.length
    ? carrinho
        .map((linha) => {
          const item = buscarItem(linha.id);
          const grupo = grupoDoItem(item);
          const extras = linha.extras.length
            ? `<small class="extras-linha">${grupo.titulo}: ${linha.extras.map((id) => nomeDoExtra(grupo, id)).join(", ")}</small>`
            : "";
          return `
          <li>
            <span class="nome">${item.nome}${extras}</span>
            <span class="qtd">
              <button data-menos="${linha.chave}" aria-label="Remover um ${item.nome}">−</button>
              ${linha.qtd}
              <button data-mais="${linha.chave}" aria-label="Adicionar um ${item.nome}">+</button>
            </span>
            <span class="subtotal">${formatar(precoUnitario(linha) * linha.qtd)}</span>
          </li>`;
        })
        .join("")
    : "<li>Seu carrinho está vazio.</li>";

  document.getElementById("subtotal-carrinho").textContent = formatar(subtotalDosItens());
  document.getElementById("taxa-carrinho").textContent = bairroEscolhido()
    ? formatar(taxaDeEntrega())
    : "escolha o bairro";
  document.getElementById("total-carrinho").textContent = formatar(totalEmReais());
  document.getElementById("pix-valor").textContent = formatar(totalEmReais());
}

// Mostra "Aberto/Fechado" e liga/desliga o botão de enviar
function renderStatusLoja() {
  const aberta = lojaAberta();
  const texto = aberta
    ? `Aberto agora · pedidos até ${HORARIO.fechaPedidos} · entregas até ${HORARIO.entregasAte}`
    : `Fechado para pedidos · abrimos às ${HORARIO.abre}`;

  document.querySelectorAll(".status-loja").forEach((el) => {
    el.textContent = texto;
    el.classList.toggle("aberta", aberta);
    el.classList.toggle("fechada", !aberta);
  });
  document.getElementById("btn-enviar").disabled = !aberta;
}

function atualizarTela() {
  const qtd = totalDeItens();
  document.getElementById("btn-carrinho").hidden = qtd === 0;
  document.getElementById("badge").textContent = qtd;
  document.getElementById("barra-qtd").textContent = qtd + (qtd === 1 ? " item" : " itens");
  document.getElementById("barra-total").textContent = formatar(subtotalDosItens());
  renderCarrinho();
  salvarCarrinho();
}

// ============================================================
// 4. JANELA DE EXTRAS (molhos nos lanches, completos nas batatas, complementos no cachorro quente)
// ============================================================

const janelaExtras = document.getElementById("janela-extras");
const formExtras = document.getElementById("form-extras");
let itemEmEscolha = null; // item cujos extras o cliente está escolhendo
let grupoEmEscolha = null; // grupo de extras desse item

// Monta o texto da regra e a lista de opções (checkboxes) do grupo.
// Se as opções tiverem "secao", mostra um título quando a seção muda.
function montarExtras(grupo) {
  document.getElementById("extras-regra").innerHTML = grupo.regra;
  let secaoAtual = null;
  document.getElementById("lista-extras").innerHTML = grupo.opcoes
    .map((o) => {
      let titulo = "";
      if (o.secao && o.secao !== secaoAtual) {
        secaoAtual = o.secao;
        titulo = `<h4 class="extras-secao">${o.secao}</h4>`;
      }
      return `${titulo}
      <label class="extra">
        <input type="checkbox" name="extra" value="${o.id}">
        <span>${o.nome}</span>
        ${grupo.gratis === 0 && !grupo.gratisPorSecao && o.preco > 0 ? `<span class="extra-preco">+${formatar(o.preco)}</span>` : ""}
      </label>`;
    })
    .join("");
}

function extrasMarcados() {
  return [...formExtras.querySelectorAll('input[name="extra"]:checked')].map((input) => input.value);
}

// Mostra quantos foram escolhidos, quanto custam e o preço do item
function atualizarResumoExtras() {
  const grupo = grupoEmEscolha;
  const marcados = extrasMarcados();
  const qtd = marcados.length;
  const custo = custoDosExtras(grupo, marcados);

  let texto = `Nenhum ${grupo.singular} escolhido`;
  if (qtd > 0) {
    if (grupo.gratisPorSecao) {
      // uma parte por seção: "Complementos: 2/5 grátis · Molhos: 3/3 grátis + 1 extra"
      texto = Object.entries(grupo.gratisPorSecao)
        .map(([secao, gratis]) => {
          const n = marcados.filter(
            (id) => grupo.opcoes.find((o) => o.id === id).secao === secao
          ).length;
          const extras = n - gratis;
          return `${secao}: ${Math.min(n, gratis)}/${gratis} grátis` +
            (extras > 0 ? ` + ${extras} ${extras === 1 ? "extra" : "extras"}` : "");
        })
        .join(" · ");
      if (custo > 0) texto += ` (${formatar(custo)})`;
    } else {
      texto = `${qtd} ${qtd === 1 ? grupo.singular + " escolhido" : grupo.plural + " escolhidos"}`;
      if (grupo.gratis > 0) {
        const gratis = Math.min(qtd, grupo.gratis);
        const pagos = qtd - gratis;
        texto += `: ${gratis} grátis`;
        if (pagos > 0) texto += ` + ${pagos} ${pagos === 1 ? "extra" : "extras"} (${formatar(custo)})`;
      } else if (custo > 0) {
        texto += `: ${formatar(custo)}`;
      }
    }
  }
  document.getElementById("extras-resumo").textContent = texto;
  document.getElementById("extras-total").textContent = formatar(itemEmEscolha.preco + custo);
}

function abrirExtras(item, grupo) {
  itemEmEscolha = item;
  grupoEmEscolha = grupo;
  document.getElementById("extras-titulo").textContent = item.nome;
  montarExtras(grupo); // recria a lista, então começa sem nada marcado
  atualizarResumoExtras();
  janelaExtras.showModal();
}

// Clicou em "Adicionar": item com extras abre a janela, o resto vai direto ao carrinho
function iniciarAdicao(id) {
  const item = buscarItem(id);
  const grupo = grupoDoItem(item);
  if (grupo) abrirExtras(item, grupo);
  else adicionarAoCarrinho(id, []);
}

// ============================================================
// 5. ENVIAR PARA O WHATSAPP
// ============================================================

function montarMensagem(dados) {
  const linhas = carrinho.map((linha) => {
    const item = buscarItem(linha.id);
    const grupo = grupoDoItem(item);
    let texto = `${linha.qtd}x ${item.nome} - ${formatar(precoUnitario(linha) * linha.qtd)}`;

    // itens com extras: sempre diz o que foi escolhido (ou que não foi nada)
    if (grupo) {
      const custo = custoDosExtras(grupo, linha.extras);
      texto += linha.extras.length
        ? `\n_${grupo.titulo}: ${linha.extras.map((id) => nomeDoExtra(grupo, id)).join(", ")}${custo ? ` (+${formatar(custo)} ${grupo.unidade})` : ""}_`
        : `\n_${grupo.semExtras}_`;
    }
    return texto;
  });

  let msg = "*Novo pedido - Mordizza Burger*\n\n";
  msg += linhas.join("\n");
  msg += `\n\n*Subtotal:* ${formatar(subtotalDosItens())}`;
  msg += `\n*Entrega (${dados.bairro}):* ${formatar(taxaDeEntrega())}`;
  msg += `\n*Total:* ${formatar(totalEmReais())}`;
  msg += `\n*Nome:* ${dados.nome}`;
  msg += `\n*Endereço:* ${dados.endereco}`;
  msg += `\n*Pagamento:* ${dados.pagamento}`;
  if (dados.pagamento === "Dinheiro") {
    msg += dados.troco
      ? `\n*Troco para:* ${formatar(parseFloat(dados.troco))}`
      : "\n*Troco:* não precisa";
  }
  if (dados.obs) msg += `\n*Obs:* ${dados.obs}`;
  return msg;
}

function enviarPedido(evento) {
  evento.preventDefault(); // impede o formulário de recarregar a página

  if (totalDeItens() === 0) {
    alert("Adicione ao menos um item ao pedido.");
    return;
  }

  if (!lojaAberta()) {
    alert(`Estamos fechados para pedidos agora. Atendemos das ${HORARIO.abre} às ${HORARIO.fechaPedidos}.`);
    return;
  }

  if (subtotalDosItens() < PEDIDO_MINIMO) {
    alert(`O pedido mínimo é ${formatar(PEDIDO_MINIMO)} (sem contar a entrega).`);
    return;
  }

  const dados = Object.fromEntries(new FormData(evento.target));

  // Troco: se for em dinheiro e o cliente preencheu, precisa cobrir o total
  if (dados.pagamento === "Dinheiro" && dados.troco && parseFloat(dados.troco) < totalEmReais()) {
    alert(`O valor para troco precisa ser maior ou igual ao total (${formatar(totalEmReais())}).`);
    return;
  }

  const texto = montarMensagem(dados);

  // encodeURIComponent troca espaços e quebras de linha por códigos
  // que podem ir dentro de um link.
  const link = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`;
  // No celular alguns navegadores bloqueiam abas novas; se isso acontecer,
  // abrimos o WhatsApp na própria página.
  const aba = window.open(link, "_blank");
  if (!aba) window.location.href = link;
}

// ============================================================
// 6. EVENTOS (o que acontece quando o cliente clica)
// ============================================================

const janela = document.getElementById("janela-carrinho");

// Um único "ouvinte" no documento cuida dos botões gerados pelo JS
// (Adicionar, + , − e filtros de categoria)
document.addEventListener("click", (e) => {
  const { add, mais, menos, filtro } = e.target.dataset;
  if (add) iniciarAdicao(Number(add));
  if (mais) alterarQuantidade(mais, 1);
  if (menos) alterarQuantidade(menos, -1);
  if (filtro) {
    filtroAtual = filtro;
    renderFiltros();
    renderCardapio();
  }
});

// Se a foto de um item ainda não existe, troca pelo emoji
// (o evento "error" não "borbulha", por isso o "true" no final)
document.addEventListener(
  "error",
  (e) => {
    const img = e.target;
    if (img.tagName !== "IMG" || !img.closest(".card-img")) return;
    const emoji = document.createElement("span");
    emoji.className = "emoji";
    emoji.textContent = img.dataset.emoji || "🍽️";
    img.replaceWith(emoji);
  },
  true
);

document.getElementById("btn-carrinho").addEventListener("click", () => janela.showModal());
document.getElementById("btn-carrinho-topo").addEventListener("click", () => janela.showModal());
document.getElementById("btn-fechar").addEventListener("click", () => janela.close());
document.getElementById("form-pedido").addEventListener("submit", enviarPedido);
document.getElementById("link-whats").href = `https://wa.me/${WHATSAPP}`;

// ----- Extras: atualiza o resumo a cada clique e adiciona ao confirmar -----
formExtras.addEventListener("change", atualizarResumoExtras);
formExtras.addEventListener("submit", (e) => {
  e.preventDefault();
  adicionarAoCarrinho(itemEmEscolha.id, extrasMarcados());
  janelaExtras.close();
});
document.getElementById("btn-cancelar-extras").addEventListener("click", () => janelaExtras.close());

// Botão flutuante do WhatsApp (mensagem já preenchida) e horário no rodapé
const mensagemDuvida = "Olá! Vim pelo site da Mordizza e tenho uma dúvida.";
document.getElementById("whats-flutuante").href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensagemDuvida)}`;
document.getElementById("info-horario").textContent =
  `Todos os dias · pedidos das ${HORARIO.abre} às ${HORARIO.fechaPedidos} · entregas até ${HORARIO.entregasAte}`;

// ----- Bairro: cria as opções e recalcula o carrinho quando mudar -----
const selectBairro = document.getElementById("select-bairro");
Object.entries(taxasDeEntrega).forEach(([bairro, taxa]) => {
  selectBairro.add(new Option(`${bairro} (${formatar(taxa)})`, bairro));
});
selectBairro.addEventListener("change", renderCarrinho);

// ----- Pagamento: mostra o campo certo (troco ou Pix) -----
const campoTroco = document.getElementById("campo-troco");
const campoPix = document.getElementById("campo-pix");
document.querySelector('select[name="pagamento"]').addEventListener("change", (e) => {
  campoTroco.hidden = e.target.value !== "Dinheiro";
  campoPix.hidden = e.target.value !== "Pix";
});

// ----- Pix: mostra a chave e o botão Copiar -----
document.getElementById("pix-chave").textContent = CHAVE_PIX;
document.getElementById("btn-copiar-pix").addEventListener("click", async (e) => {
  const botao = e.target;
  try {
    await navigator.clipboard.writeText(CHAVE_PIX);
    botao.textContent = "Copiado!";
  } catch {
    // Se o navegador não deixar copiar sozinho, seleciona a chave para copiar na mão
    window.getSelection().selectAllChildren(document.getElementById("pix-chave"));
    botao.textContent = "Copie a chave";
  }
  setTimeout(() => (botao.textContent = "Copiar"), 2000);
});

// Início
carregarCarrinho(); // recupera o carrinho salvo antes de desenhar a tela
renderStatusLoja();
setInterval(renderStatusLoja, 60 * 1000); // confere o horário a cada minuto
renderFiltros();
renderCardapio();
atualizarTela();