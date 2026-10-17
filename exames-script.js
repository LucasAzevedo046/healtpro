/* =========================================================
   exames-script.js - comportamento de INTERFACE da tela
   "Administrador → Exames".

   Lê e escreve em ADMIN_MOCK.exames (o mesmo array que o
   relatório individual de exame usa) e salva cada alteração
   com DataStore.save(), para que cadastros, edições e mudanças
   de status sobrevivam a um recarregamento e apareçam também
   no relatório do exame.
   ========================================================= */

const $ = (seletor) => document.querySelector(seletor);

let timerToast;
function mostrarAviso(mensagem, tipo = "sucesso") {
  const toast = $("#toast");
  toast.textContent = mensagem;
  toast.classList.toggle("toast--error", tipo === "erro");
  toast.hidden = false;
  clearTimeout(timerToast);
  timerToast = setTimeout(() => { toast.hidden = true; }, 3500);
}

function criarCelula(rotulo, texto) {
  const td = document.createElement("td");
  td.dataset.label = rotulo;
  td.textContent = texto;
  return td;
}

function criarBadgeStatus(status) {
  const span = document.createElement("span");
  span.className = `badge ${status === "ATIVO" ? "badge--ativo" : "badge--inativo"}`;
  span.textContent = status === "ATIVO" ? "Ativo" : "Inativo";
  return span;
}

function hojeISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

function agoraDataHora() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// ---------- Estado ----------
const state = {
  exames: ADMIN_MOCK.exames,
  busca: "",
  filtro: "TODOS",
  proximoId: Math.max(0, ...ADMIN_MOCK.exames.map((e) => e.id)) + 1,
  exameParaAlterar: null,
  exameEditando: null
};

function examesFiltrados() {
  const busca = state.busca.trim().toLowerCase();
  return state.exames.filter((e) => {
    const bateStatus = state.filtro === "TODOS" || e.status === state.filtro;
    if (!bateStatus) return false;
    if (!busca) return true;
    return e.nome.toLowerCase().includes(busca) || (e.codigo || "").toLowerCase().includes(busca);
  });
}

function renderExames() {
  const corpo = $("#exames-body");
  corpo.replaceChildren();

  const lista = examesFiltrados();
  lista.forEach((e) => {
    const tr = document.createElement("tr");
    tr.dataset.status = e.status;
    tr.append(criarCelula("Código", e.codigo || "—"), criarCelula("Nome", e.nome), criarCelula("Categoria", e.categoria));

    const tdStatus = document.createElement("td");
    tdStatus.dataset.label = "Status";
    tdStatus.append(criarBadgeStatus(e.status));
    tr.append(tdStatus);

    const tdAcoes = document.createElement("td");
    tdAcoes.dataset.label = "Ações";
    const grupo = document.createElement("div");
    grupo.className = "cell-actions";

    const linkRelatorio = document.createElement("a");
    linkRelatorio.className = "btn btn--outline btn--sm";
    linkRelatorio.href = `relatorio-exame.html?id=${e.id}`;
    linkRelatorio.textContent = "Relatório";
    grupo.append(linkRelatorio);

    const btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.className = "btn btn--outline btn--sm";
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", () => abrirEdicaoExame(e));
    grupo.append(btnEditar);

    const btnStatus = document.createElement("button");
    btnStatus.type = "button";
    btnStatus.className = e.status === "ATIVO" ? "btn btn--outline-danger btn--sm" : "btn btn--primary btn--sm";
    btnStatus.textContent = e.status === "ATIVO" ? "Desativar" : "Ativar";
    btnStatus.addEventListener("click", () => pedirConfirmacaoStatus(e));
    grupo.append(btnStatus);

    tdAcoes.append(grupo);
    tr.append(tdAcoes);
    corpo.append(tr);
  });

  $("#exames-vazio").hidden = lista.length > 0;
}

// ---------- Busca e filtro ----------
function prepararBuscaEFiltro() {
  $("#busca-exame").addEventListener("input", (evento) => {
    state.busca = evento.target.value;
    renderExames();
  });

  $("#filtro-exames").addEventListener("click", (evento) => {
    const botao = evento.target.closest(".tab");
    if (!botao) return;
    state.filtro = botao.dataset.filtro;
    document.querySelectorAll("#filtro-exames .tab").forEach((t) => t.setAttribute("aria-pressed", String(t === botao)));
    renderExames();
  });

  $("#btn-limpar-filtros").addEventListener("click", () => {
    state.busca = "";
    state.filtro = "TODOS";
    $("#busca-exame").value = "";
    document.querySelectorAll("#filtro-exames .tab").forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.filtro === "TODOS")));
    renderExames();
    mostrarAviso("Filtros limpos.");
  });
}

// ---------- Cadastro e edição (mesmo formulário, dois modos) ----------
function limparErroFormulario() {
  const erro = $("#erro-exame");
  erro.hidden = true;
  erro.innerHTML = "";
}

function mostrarErroFormulario(mensagens) {
  const erro = $("#erro-exame");
  if (mensagens.length === 1) {
    erro.textContent = mensagens[0];
  } else {
    erro.innerHTML = "Corrija os itens abaixo:<ul>" + mensagens.map((m) => `<li>${m}</li>`).join("") + "</ul>";
  }
  erro.hidden = false;
}

function preencherFormularioExame(e) {
  $("#e-codigo").value = e.codigo || "";
  $("#e-nome").value = e.nome;
  $("#e-categoria").value = e.categoria;
  $("#e-tipo").value = e.tipo || "";
  $("#e-valor").value = e.valor || "";
  $("#e-tempo").value = e.tempoEstimado || "";
  $("#e-preparacao").value = e.preparacao || "";
  $("#e-descricao").value = e.descricao || "";
}

function abrirCadastroExame() {
  state.exameEditando = null;
  limparErroFormulario();
  $("#form-exame").reset();
  $("#e-codigo").value = `EX-${String(state.proximoId).padStart(3, "0")}`;
  $("#dialog-exame-title").textContent = "Novo exame";
  $("#btn-salvar-exame").textContent = "Cadastrar exame";
  $("#dialog-exame").showModal();
}

function abrirEdicaoExame(exame) {
  state.exameEditando = exame;
  limparErroFormulario();
  preencherFormularioExame(exame);
  $("#dialog-exame-title").textContent = `Editar exame: ${exame.nome}`;
  $("#btn-salvar-exame").textContent = "Salvar alterações";
  $("#dialog-exame").showModal();
}

// Aceita "R$ 35,00", "R$35", "35,00" etc. - só confere se parece um valor monetário
function valorValido(valor) { return /\d/.test(valor); }

function validarFormularioExame(idParaIgnorar) {
  const erros = [];
  const codigo = $("#e-codigo").value.trim();
  const nome = $("#e-nome").value.trim();
  const categoria = $("#e-categoria").value.trim();
  const valor = $("#e-valor").value.trim();
  const tempo = $("#e-tempo").value.trim();

  if (!codigo) erros.push("Informe o código do exame.");
  if (!nome) erros.push("Informe o nome do exame.");
  if (!categoria) erros.push("Informe a categoria.");
  if (!valor) erros.push("Informe o valor do exame.");
  else if (!valorValido(valor)) erros.push("Informe um valor válido (ex.: R$ 35,00).");
  if (!tempo) erros.push("Informe o tempo estimado.");

  if (codigo) {
    const codigoMinusculo = codigo.toLowerCase();
    if (state.exames.some((e) => e.id !== idParaIgnorar && (e.codigo || "").toLowerCase() === codigoMinusculo)) {
      erros.push("Já existe um exame cadastrado com este código.");
    }
  }

  return erros;
}

function prepararFormularioExame() {
  $("#btn-novo-exame").addEventListener("click", abrirCadastroExame);

  $("#form-exame").addEventListener("submit", (evento) => {
    evento.preventDefault();

    const editando = state.exameEditando;
    const erros = validarFormularioExame(editando ? editando.id : null);
    if (erros.length > 0) {
      mostrarErroFormulario(erros);
      return;
    }
    limparErroFormulario();

    if (editando) {
      editando.codigo = $("#e-codigo").value.trim();
      editando.nome = $("#e-nome").value.trim();
      editando.categoria = $("#e-categoria").value.trim();
      editando.tipo = $("#e-tipo").value.trim() || "—";
      editando.valor = $("#e-valor").value.trim();
      editando.tempoEstimado = $("#e-tempo").value.trim();
      editando.preparacao = $("#e-preparacao").value.trim() || "—";
      editando.descricao = $("#e-descricao").value.trim() || "—";
      editando.ultimaAtualizacao = hojeISO();
      editando.historico = editando.historico || [];
      editando.historico.push({ data: agoraDataHora(), usuario: "Administrador", acao: "ATUALIZAÇÃO", descricao: "Dados do exame atualizados." });

      DataStore.save();
      renderExames();
      mostrarAviso("Exame atualizado com sucesso.");
    } else {
      const id = state.proximoId++;
      const novo = {
        id, codigo: $("#e-codigo").value.trim(),
        nome: $("#e-nome").value.trim(),
        categoria: $("#e-categoria").value.trim(),
        tipo: $("#e-tipo").value.trim() || "—",
        descricao: $("#e-descricao").value.trim() || "—",
        status: "ATIVO",
        dataCadastro: hojeISO(),
        ultimaAtualizacao: hojeISO(),
        preparacao: $("#e-preparacao").value.trim() || "—",
        tempoEstimado: $("#e-tempo").value.trim(),
        valor: $("#e-valor").value.trim(),
        procedimento: { tipoColeta: "—", materialColetado: "—", localRealizacao: "—", jejum: "—", tempoMedioResultado: "—", necessitaEncaminhamento: "—", observacoes: "—" },
        historico: [{ data: agoraDataHora(), usuario: "Administrador", acao: "CADASTRO", descricao: "Exame cadastrado no sistema." }]
      };
      state.exames.push(novo);

      DataStore.save();
      renderExames();
      mostrarAviso("Exame cadastrado com sucesso.");
    }

    state.exameEditando = null;
    evento.target.reset();
    $("#dialog-exame").close();
  });

  $("#dialog-exame").addEventListener("close", () => {
    limparErroFormulario();
    state.exameEditando = null;
  });
}

// ---------- Ativar/desativar ----------
function pedirConfirmacaoStatus(exame) {
  state.exameParaAlterar = exame;
  const vaiDesativar = exame.status === "ATIVO";
  $("#dialog-confirmar-title").textContent = vaiDesativar ? "Desativar exame" : "Ativar exame";
  $("#dialog-confirmar-texto").textContent = vaiDesativar
    ? `Tem certeza que deseja desativar "${exame.nome}"? O exame deixa de poder ser agendado, mas os dados são mantidos.`
    : `Tem certeza que deseja reativar "${exame.nome}"?`;
  const btn = $("#btn-confirmar-status");
  btn.className = vaiDesativar ? "btn btn--outline-danger" : "btn btn--primary";
  btn.textContent = vaiDesativar ? "Desativar exame" : "Ativar exame";
  $("#dialog-confirmar").showModal();
}

function prepararConfirmacaoStatus() {
  $("#btn-confirmar-status").addEventListener("click", () => {
    const exame = state.exameParaAlterar;
    if (!exame) return;

    const vaiDesativar = exame.status === "ATIVO";
    exame.status = vaiDesativar ? "INATIVO" : "ATIVO";
    exame.ultimaAtualizacao = hojeISO();
    exame.historico = exame.historico || [];
    exame.historico.push({
      data: agoraDataHora(), usuario: "Administrador",
      acao: vaiDesativar ? "DESATIVAÇÃO" : "ATIVAÇÃO",
      descricao: vaiDesativar ? `Exame "${exame.nome}" desativado pelo administrador.` : `Exame "${exame.nome}" reativado pelo administrador.`
    });
    DataStore.save();

    renderExames();
    mostrarAviso(vaiDesativar ? "Exame desativado com sucesso." : "Exame ativado com sucesso.");
    $("#dialog-confirmar").close();
    state.exameParaAlterar = null;
  });

  document.querySelectorAll("[data-fechar-dialog]").forEach((botao) => {
    botao.addEventListener("click", () => botao.closest("dialog").close());
  });
}

// ---------- Início ----------
if ($("#pagina-exames")) {
  renderExames();
  prepararBuscaEFiltro();
  prepararFormularioExame();
  prepararConfirmacaoStatus();
}
