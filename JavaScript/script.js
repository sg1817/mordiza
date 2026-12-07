// ============================================================
// 1. DADOS
// ============================================================

// Número da dona do delivery: 55 + DDD + número, só dígitos.
const WHATSAPP = "5583991276971";

// ----- TÓPICO 2: taxa de entrega por bairro (valores em reais) -----
// Para mudar um valor ou adicionar um bairro, edite só esta lista.
const taxasDeEntrega = {
  "Pindobal": 2,
  "Tabuleiro": 3,
  "Rio do Banco": 3,
  "Arda": 3,
  "Boa Vista": 5,
};
// Valor mínimo dos itens, sem contar a entrega (0 = sem pedido mínimo)
const PEDIDO_MINIMO = 0;

// ----- TÓPICO 3: horário de funcionamento (formato "HH:MM", todos os dias) -----
const HORARIO = { abre: "18:30", fechaPedidos: "21:30", entregasAte: "22:00" };

// ----- TÓPICO 4: chave Pix (telefone) -----
// TROCAR pela chave real. Costuma ser +55 + DDD + número.
const CHAVE_PIX = "+5583999999999";

// NOVO: nome com o qual o carrinho fica guardado no navegador
const CHAVE_CARRINHO = "mordizza_carrinho";

// O cardápio é uma lista de objetos. Para mudar preço, adicionar item
// ou colocar foto, basta editar aqui:
//   - destaque: true  -> mostra o selo "Popular"
//   - disponivel: false -> item esgotado (card cinza, sem botão de adicionar)
//   - imagem: "assets/clássico.jpg" -> usa foto no lugar do emoji
const cardapio = [
  { id: 1, categoria: "Hambúrgueres", emoji: "🍔", nome: "Clássico", descricao: "Pão, hambúrguer, queijo, alface, tomate e molho da casa", preco: 24.0, destaque: true },
  { id: 2, categoria: "Hambúrgueres", emoji: "🍔", nome: "Cheddar Bacon", descricao: "Hambúrguer, cheddar, bacon crocante e cebola caramelizada", preco: 29.0 },
  { id: 3, categoria: "Hambúrgueres", emoji: "🍔", nome: "Duplo", descricao: "Dois hambúrgueres, duas fatias de queijo, picles e molho especial", preco: 34.0 },
  { id: 4, categoria: "Açaí", emoji: "🍇", nome: "Açaí 300 ml", descricao: "Com granola e banana", preco: 15.0, destaque: true },
  { id: 5, categoria: "Açaí", emoji: "🍇", nome: "Açaí 500 ml", descricao: "Com granola e banana", preco: 20.0 },
  { id: 6, categoria: "Açaí", emoji: "🍇", nome: "Açaí 700 ml", descricao: "Com granola e banana", preco: 26.0 },
  { id: 7, categoria: "Pastéis", emoji: "🥟", nome: "Pastel de carne", descricao: "Carne moída temperada", preco: 9.0 },
  { id: 8, categoria: "Pastéis", emoji: "🥟", nome: "Pastel de queijo", descricao: "Queijo mussarela derretido", preco: 9.0 },
  { id: 9, categoria: "Pastéis", emoji: "🥟", nome: "Pastel de frango", descricao: "Frango desfiado com catupiry", preco: 10.0 },
  { id: 10, categoria: "Bebidas", emoji: "🥤", nome: "Refrigerante lata", descricao: "350 ml", preco: 6.0 },
  { id: 11, categoria: "Bebidas", emoji: "🧃", nome: "Suco de laranja", descricao: "Natural, 500 ml", preco: 8.0 },
  { id: 12, categoria: "Bebidas", emoji: "💧", nome: "Água mineral", descricao: "500 ml", preco: 3.0 },
];

// O carrinho guarda só { idDoItem: quantidade }.
// Ex.: { 1: 2, 10: 1 } = 2 Clássicos e 1 refrigerante.
let carrinho = {};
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

function totalDeItens() {
  return Object.values(carrinho).reduce((soma, qtd) => soma + qtd, 0);
}

// Soma só os itens (sem a entrega)
function subtotalDosItens() {
  return Object.entries(carrinho).reduce(
    (soma, [id, qtd]) => soma + buscarItem(Number(id)).preco * qtd,
    0
  );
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

// Soma (+1) ou subtrai (-1) do carrinho e redesenha a tela
function alterarQuantidade(id, delta) {
  if (delta > 0 && buscarItem(id).disponivel === false) return; // NOVO: item esgotado
  const nova = (carrinho[id] || 0) + delta;
  if (nova <= 0) delete carrinho[id];
  else carrinho[id] = nova;
  atualizarTela();
}

// NOVO: guarda o carrinho no navegador para não perder ao atualizar a página
function salvarCarrinho() {
  try {
    localStorage.setItem(CHAVE_CARRINHO, JSON.stringify(carrinho));
  } catch {
    // navegador bloqueou o armazenamento (aba anônima, por exemplo): segue sem salvar
  }
}

// NOVO: recupera o carrinho guardado, ignorando itens que não existem mais ou estão esgotados
function carregarCarrinho() {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_CARRINHO));
    if (!salvo || typeof salvo !== "object" || Array.isArray(salvo)) return; // formato inesperado
    Object.entries(salvo).forEach(([id, qtd]) => {
      const item = buscarItem(Number(id));
      const valido = item && item.disponivel !== false && Number.isInteger(qtd) && qtd > 0 && qtd <= 99;
      if (valido) carrinho[id] = qtd;
    });
  } catch {
    // dado guardado estava corrompido: começa com o carrinho vazio
  }
}

// NOVO: aviso rápido no topo ("Clássico adicionado!")
let timerAviso;
function mostrarAviso(texto) {
  const aviso = document.getElementById("aviso");
  aviso.textContent = texto;
  aviso.classList.add("visivel");
  clearTimeout(timerAviso); // se clicar de novo, reinicia a contagem
  timerAviso = setTimeout(() => aviso.classList.remove("visivel"), 1500);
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
      const esgotado = i.disponivel === false; // NOVO
      return `
      <article class="card ${esgotado ? "esgotado" : ""}">
        <div class="card-img">
          ${esgotado ? '<span class="selo esgotado">Esgotado</span>' : i.destaque ? '<span class="selo">Popular</span>' : ""}
          ${i.imagem ? `<img src="${i.imagem}" alt="${i.nome}" loading="lazy">` : `<span class="emoji">${i.emoji}</span>`}
        </div>
        <h3>${i.nome}</h3>
        <p>${i.descricao}</p>
        <strong class="preco">${formatar(i.preco)}</strong>
        <button class="principal" data-add="${i.id}" ${esgotado ? "disabled" : ""}>${esgotado ? "Esgotado" : "Adicionar"}</button>
      </article>`;
    })
    .join("");
}

function renderCarrinho() {
  const lista = document.getElementById("lista-carrinho");
  const ids = Object.keys(carrinho);

  lista.innerHTML = ids.length
    ? ids
        .map((id) => {
          const item = buscarItem(Number(id));
          return `
          <li>
            <span class="nome">${item.nome}</span>
            <span class="qtd">
              <button data-menos="${id}" aria-label="Remover um ${item.nome}">−</button>
              ${carrinho[id]}
              <button data-mais="${id}" aria-label="Adicionar um ${item.nome}">+</button>
            </span>
            <span class="subtotal">${formatar(item.preco * carrinho[id])}</span>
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
  salvarCarrinho(); // NOVO
}

// ============================================================
// 4. ENVIAR PARA O WHATSAPP
// ============================================================

function montarMensagem(dados) {
  const linhas = Object.entries(carrinho).map(([id, qtd]) => {
    const item = buscarItem(Number(id));
    return `${qtd}x ${item.nome} - ${formatar(item.preco * qtd)}`;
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
// 5. EVENTOS (o que acontece quando o cliente clica)
// ============================================================

const janela = document.getElementById("janela-carrinho");

// Um único "ouvinte" no documento cuida dos botões gerados pelo JS
// (Adicionar, + , − e filtros de categoria)
document.addEventListener("click", (e) => {
  const { add, mais, menos, filtro } = e.target.dataset;
  if (add) {
    alterarQuantidade(Number(add), 1);
    mostrarAviso(`${buscarItem(Number(add)).nome} adicionado!`); // NOVO
  }
  if (mais) alterarQuantidade(Number(mais), 1);
  if (menos) alterarQuantidade(Number(menos), -1);
  if (filtro) {
    filtroAtual = filtro;
    renderFiltros();
    renderCardapio();
  }
});

document.getElementById("btn-carrinho").addEventListener("click", () => janela.showModal());
document.getElementById("btn-carrinho-topo").addEventListener("click", () => janela.showModal());
document.getElementById("btn-fechar").addEventListener("click", () => janela.close());
document.getElementById("form-pedido").addEventListener("submit", enviarPedido);
document.getElementById("link-whats").href = `https://wa.me/${WHATSAPP}`;

// NOVO: botão flutuante do WhatsApp (mensagem já preenchida) e horário no rodapé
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
carregarCarrinho(); // NOVO: recupera o carrinho salvo antes de desenhar a tela
renderStatusLoja();
setInterval(renderStatusLoja, 60 * 1000); // confere o horário a cada minuto
renderFiltros();
renderCardapio();
atualizarTela();