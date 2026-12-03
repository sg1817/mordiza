// ============================================================
// 1. DADOS
// ============================================================

// Número da dona do delivery: 55 + DDD + número, só dígitos.
const WHATSAPP = "5583991276971"; // TROCAR pelo número real

// O cardápio é uma lista de objetos. Para mudar preço, adicionar item
// ou colocar foto, basta editar aqui:
//   - destaque: true  -> mostra o selo "Popular"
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

function totalEmReais() {
  return Object.entries(carrinho).reduce(
    (soma, [id, qtd]) => soma + buscarItem(Number(id)).preco * qtd,
    0
  );
}

// Soma (+1) ou subtrai (-1) do carrinho e redesenha a tela
function alterarQuantidade(id, delta) {
  const nova = (carrinho[id] || 0) + delta;
  if (nova <= 0) delete carrinho[id];
  else carrinho[id] = nova;
  atualizarTela();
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
    .map(
      (i) => `
      <article class="card">
        <div class="card-img">
          ${i.destaque ? '<span class="selo">Popular</span>' : ""}
          ${i.imagem ? `<img src="${i.imagem}" alt="${i.nome}">` : `<span class="emoji">${i.emoji}</span>`}
        </div>
        <h3>${i.nome}</h3>
        <p>${i.descricao}</p>
        <strong class="preco">${formatar(i.preco)}</strong>
        <button class="principal" data-add="${i.id}">Adicionar</button>
      </article>`
    )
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

  document.getElementById("total-carrinho").textContent = formatar(totalEmReais());
}

function atualizarTela() {
  const qtd = totalDeItens();
  document.getElementById("btn-carrinho").hidden = qtd === 0;
  document.getElementById("badge").textContent = qtd;
  document.getElementById("barra-qtd").textContent = qtd + (qtd === 1 ? " item" : " itens");
  document.getElementById("barra-total").textContent = formatar(totalEmReais());
  renderCarrinho();
}

// ============================================================
// 4. ENVIAR PARA O WHATSAPP
// ============================================================

function montarMensagem(dados) {
  const linhas = Object.entries(carrinho).map(([id, qtd]) => {
    const item = buscarItem(Number(id));
    return `${qtd}x ${item.nome} - ${formatar(item.preco * qtd)}`;
  });

  let msg = "*Novo pedido - Mordiza Burger*\n\n";
  msg += linhas.join("\n");
  msg += `\n\n*Total:* ${formatar(totalEmReais())}`;
  msg += `\n*Nome:* ${dados.nome}`;
  msg += `\n*Endereço:* ${dados.endereco}`;
  msg += `\n*Pagamento:* ${dados.pagamento}`;
  if (dados.pagamento === "Dinheiro" && dados.troco) {
    msg += `\n*Troco para:* ${formatar(Number(dados.troco))}`;
  } else {
    msg += `\n*Troco para:* Não precisa de troco`;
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

  const dados = Object.fromEntries(new FormData(evento.target));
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
  const selectPagamento = document.querySelector('select[name="pagamento"]');
const campoTroco = document.getElementById("campo-troco");

selectPagamento.addEventListener("change", () => {
  campoTroco.hidden = selectPagamento.value !== "Dinheiro";
});
  if (add) alterarQuantidade(Number(add), 1);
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

// Início
renderFiltros();
renderCardapio();
atualizarTela();