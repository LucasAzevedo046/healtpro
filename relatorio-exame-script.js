/* =========================================================
   relatorio-exame-script.js - comportamento de INTERFACE do
   relatório individual de exame (painel do administrador).

   Lê os mesmos dados do admin-mock-data.js (ADMIN_MOCK) e
   relaciona exame + paciente + funcionário pelos IDs, do jeito
   que a futura API (GET /api/exames/{id}) vai entregar os dados
   já relacionados. Nada aqui salva em banco.
   ========================================================= */

const $ = (seletor) => document.querySelector(seletor);

// ---------- Utilitários ----------
function formatarDataISO(iso) {
  if (!iso) return "—";
  return iso.split("-").reverse().join("/");
}

// "27/09/2026" -> Date (para ordenar/comparar). Aceita "dd/mm/aaaa" ou "dd/mm/aaaa hh:mm"
function parseDataBR(texto) {
  if (!texto) return null;
  const [dataParte, horaParte] = texto.split(" ");
  const [d, m, a] = dataParte.split("/").map(Number);
  const [h, min] = (horaParte || "00:00").split(":").map(Number);
  return new Date(a, m - 1, d, h || 0, min || 0);
}

// "111.222.333-44" -> "***.***.***-44"
function mascararCPF(cpf) {
  if (!cpf) return "—";
  const final = cpf.slice(-2);
  return `***.***.***-${final}`;
}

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

function criarBadge(texto, classe) {
  const span = document.createElement("span");
  span.className = `badge ${classe}`;
  span.textContent = texto;
  return span;
}

function criarBadgeStatusExame(status) {
  return criarBadge(status === "ATIVO" ? "Ativo" : "Inativo", status === "ATIVO" ? "badge--ativo" : "badge--inativo");
}

// ---------- Status das realizações: rótulo + aparência em um só lugar ----------
const STATUS_REALIZACAO = {
  AGENDADO:             { rotulo: "Agendado",             classe: "badge--neutro" },
  REALIZADO:            { rotulo: "Realizado",             classe: "badge--aviso" },
  AGUARDANDO_RESULTADO: { rotulo: "Aguardando resultado",  classe: "badge--aviso" },
  RESULTADO_DISPONIVEL: { rotulo: "Resultado disponível",  classe: "badge--ativo" },
  CANCELADO:            { rotulo: "Cancelado",             classe: "badge--perigo" }
};

function criarBadgeRealizacao(status) {
  const info = STATUS_REALIZACAO[status] || { rotulo: status, classe: "badge--neutro" };
  return criarBadge(info.rotulo, info.classe);
}

// ---------- Dados do exame pedido na URL ----------
const idParam = new URLSearchParams(window.location.search).get("id");
const exame = ADMIN_MOCK.exames.find((e) => String(e.id) === idParam);
const todasRealizacoes = exame ? ADMIN_MOCK.examesRealizacoes.filter((r) => r.exameId === exame.id) : [];

let filtroRealizacoes = "TODOS";

// ---------- Tela: exame não encontrado ----------
function renderNaoEncontrado() {
  const area = $("#conteudo-relatorio");
  area.innerHTML = "";

  const card = document.createElement("div");
  card.className = "card state-empty";
  const h1 = document.createElement("h1");
  h1.textContent = "Exame não encontrado";
  const p = document.createElement("p");
  p.className = "muted";
  p.textContent = "O link pode estar incorreto ou o exame não existe nos dados de exemplo.";
  const link = document.createElement("a");
  link.href = "exames.html";
  link.className = "btn btn--primary";
  link.style.cssText = "margin-top:1.25rem; display:inline-block;";
  link.textContent = "Voltar para exames";

  card.append(h1, p, link);
  area.append(card);
}

// ---------- Cabeçalho + dados do exame + procedimento ----------
function renderCabecalhoEDados() {
  const bloco = document.createElement("section");
  bloco.className = "card section";

  const top = document.createElement("div");
  top.className = "report-header__top";

  const titulo = document.createElement("div");
  titulo.className = "report-header__titulo";
  const h1 = document.createElement("h1");
  h1.textContent = exame.nome;
  const codigo = document.createElement("span");
  codigo.className = "report-header__codigo";
  codigo.textContent = exame.codigo;
  titulo.append(h1, codigo, criarBadgeStatusExame(exame.status));

  const acoesTopo = document.createElement("div");
  acoesTopo.className = "report-header__acoes no-print";
  const btnImprimir = document.createElement("button");
  btnImprimir.type = "button";
  btnImprimir.className = "btn btn--outline btn--sm";
  btnImprimir.textContent = "🖨 Imprimir relatório";
  btnImprimir.addEventListener("click", () => window.print());
  acoesTopo.append(btnImprimir);

  top.append(titulo, acoesTopo);

  const sub = document.createElement("p");
  sub.className = "muted";
  sub.textContent =
    `${exame.categoria} · Cadastrado em ${formatarDataISO(exame.dataCadastro)} · ` +
    `Última atualização em ${formatarDataISO(exame.ultimaAtualizacao)}`;

  bloco.append(top, sub);

  // --- Dados do exame ---
  const tituloDados = document.createElement("h2");
  tituloDados.className = "section-title";
  tituloDados.style.marginTop = "1.5rem";
  tituloDados.textContent = "Dados do exame";

  const dadosGrid = document.createElement("dl");
  dadosGrid.className = "readonly-grid";
  [
    ["Código", exame.codigo], ["Categoria", exame.categoria], ["Tipo de exame", exame.tipo],
    ["Tempo estimado", exame.tempoEstimado], ["Valor", exame.valor || "—"], ["Status", exame.status === "ATIVO" ? "Ativo" : "Inativo"],
    ["Preparação necessária", exame.preparacao, true], ["Descrição", exame.descricao, true]
  ].forEach(([rotulo, valor, full]) => {
    const div = document.createElement("div");
    if (full) div.className = "field--full";
    const dt = document.createElement("dt"); dt.textContent = rotulo;
    const dd = document.createElement("dd"); dd.textContent = valor || "—";
    div.append(dt, dd);
    dadosGrid.append(div);
  });

  bloco.append(tituloDados, dadosGrid);

  // --- Informações do procedimento ---
  const tituloProc = document.createElement("h2");
  tituloProc.className = "section-title";
  tituloProc.style.marginTop = "1.5rem";
  tituloProc.textContent = "Informações do procedimento";

  const procGrid = document.createElement("dl");
  procGrid.className = "readonly-grid";
  const proc = exame.procedimento || {};
  [
    ["Tipo de coleta", proc.tipoColeta], ["Material coletado", proc.materialColetado],
    ["Local de realização", proc.localRealizacao], ["Jejum necessário", proc.jejum],
    ["Tempo médio para resultado", proc.tempoMedioResultado], ["Necessita encaminhamento", proc.necessitaEncaminhamento],
    ["Observações", proc.observacoes, true]
  ].forEach(([rotulo, valor, full]) => {
    const div = document.createElement("div");
    if (full) div.className = "field--full";
    const dt = document.createElement("dt"); dt.textContent = rotulo;
    const dd = document.createElement("dd"); dd.textContent = valor || "—";
    div.append(dt, dd);
    procGrid.append(div);
  });

  bloco.append(tituloProc, procGrid);

  return bloco;
}

// ---------- Estatísticas (calculadas a partir de examesRealizacoes) ----------
function renderEstatisticas() {
  const secao = document.createElement("section");
  secao.className = "kpis section";
  secao.setAttribute("aria-label", "Estatísticas do exame");

  const total = todasRealizacoes.length;
  const realizados = todasRealizacoes.filter((r) => ["REALIZADO", "RESULTADO_DISPONIVEL"].includes(r.status)).length;
  const pendentes = todasRealizacoes.filter((r) => r.status === "AGENDADO").length;
  const publicados = todasRealizacoes.filter((r) => r.status === "RESULTADO_DISPONIVEL").length;
  const aguardandoPublicacao = todasRealizacoes.filter((r) => ["REALIZADO", "AGUARDANDO_RESULTADO"].includes(r.status)).length;

  [
    ["Total de agendamentos", total], ["Exames realizados", realizados], ["Exames pendentes", pendentes],
    ["Resultados publicados", publicados], ["Aguardando publicação", aguardandoPublicacao]
  ].forEach(([rotulo, valor]) => {
    const card = document.createElement("div");
    card.className = "card";
    const p1 = document.createElement("p"); p1.className = "kpi__value"; p1.textContent = valor;
    const p2 = document.createElement("p"); p2.className = "kpi__label"; p2.textContent = rotulo;
    card.append(p1, p2);
    secao.append(card);
  });

  return secao;
}

// ---------- Histórico de realizações (com filtro) ----------
function realizacoesFiltradas() {
  if (filtroRealizacoes === "TODOS") return todasRealizacoes;
  return todasRealizacoes.filter((r) => r.status === filtroRealizacoes);
}

function nomePaciente(id) { return ADMIN_MOCK.pacientes.find((p) => p.id === id)?.nome || "—"; }
function nomeFuncionario(id) { return ADMIN_MOCK.funcionarios.find((f) => f.id === id)?.nome || "—"; }

function renderLinhasHistoricoRealizacoes() {
  const corpo = $("#realizacoes-body");
  corpo.replaceChildren();

  const lista = realizacoesFiltradas();
  lista.forEach((r) => {
    const tr = document.createElement("tr");
    tr.append(
      criarCelula("Data", r.data),
      criarCelula("Paciente", nomePaciente(r.pacienteId)),
      criarCelula("Funcionário", nomeFuncionario(r.funcionarioId))
    );
    const tdStatus = document.createElement("td");
    tdStatus.dataset.label = "Status";
    tdStatus.append(criarBadgeRealizacao(r.status));
    tr.append(tdStatus);
    tr.append(
      criarCelula("Resultado", r.resultado ? "Disponível" : "—"),
      criarCelula("Publicação", r.dataPublicacao || "—")
    );
    corpo.append(tr);
  });

  $("#realizacoes-vazio").hidden = lista.length > 0;
}

function renderHistoricoRealizacoes() {
  const secao = document.createElement("section");
  secao.className = "section";

  const h2 = document.createElement("h2");
  h2.className = "section-title";
  h2.textContent = "Histórico de realizações";

  const tabs = document.createElement("div");
  tabs.className = "tabs tabs--wrap no-print";
  tabs.id = "filtro-realizacoes";
  tabs.setAttribute("role", "tablist");
  [
    ["TODOS", "Todos"], ["AGENDADO", "Agendados"], ["REALIZADO", "Realizados"],
    ["AGUARDANDO_RESULTADO", "Aguardando resultado"], ["RESULTADO_DISPONIVEL", "Resultado disponível"],
    ["CANCELADO", "Cancelados"]
  ].forEach(([valor, rotulo]) => {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "tab";
    botao.dataset.filtro = valor;
    botao.setAttribute("role", "tab");
    botao.setAttribute("aria-pressed", String(valor === "TODOS"));
    botao.textContent = rotulo;
    tabs.append(botao);
  });

  tabs.addEventListener("click", (evento) => {
    const botao = evento.target.closest(".tab");
    if (!botao) return;
    filtroRealizacoes = botao.dataset.filtro;
    tabs.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-pressed", String(t === botao)));
    renderLinhasHistoricoRealizacoes();
  });

  const cardTabela = document.createElement("div");
  cardTabela.className = "card card--flush";
  const wrap = document.createElement("div");
  wrap.className = "table-wrap";
  const tabela = document.createElement("table");
  tabela.className = "table";
  tabela.innerHTML = "<thead><tr><th>Data</th><th>Paciente</th><th>Funcionário</th><th>Status</th><th>Resultado</th><th>Publicação</th></tr></thead>";
  const tbody = document.createElement("tbody");
  tbody.id = "realizacoes-body";
  tabela.append(tbody);
  wrap.append(tabela);
  cardTabela.append(wrap);

  const vazio = document.createElement("p");
  vazio.className = "empty";
  vazio.id = "realizacoes-vazio";
  vazio.textContent = "Nenhuma realização encontrada para este filtro.";
  cardTabela.append(vazio);

  secao.append(h2, tabs, cardTabela);
  return secao;
}

// ---------- Pacientes relacionados ----------
function renderPacientesRelacionados() {
  const secao = document.createElement("section");
  secao.className = "section";
  const h2 = document.createElement("h2");
  h2.className = "section-title";
  h2.textContent = "Pacientes relacionados";

  const cardTabela = document.createElement("div");
  cardTabela.className = "card card--flush";
  const wrap = document.createElement("div");
  wrap.className = "table-wrap";
  const tabela = document.createElement("table");
  tabela.className = "table";
  tabela.innerHTML = "<thead><tr><th>Paciente</th><th>CPF</th><th>Data</th><th>Status</th><th>Resultado</th></tr></thead>";
  const tbody = document.createElement("tbody");

  // Um paciente pode aparecer mais de uma vez (datas diferentes) - mostramos cada realização
  todasRealizacoes.forEach((r) => {
    const paciente = ADMIN_MOCK.pacientes.find((p) => p.id === r.pacienteId);
    const tr = document.createElement("tr");
    tr.append(
      criarCelula("Paciente", paciente?.nome || "—"),
      criarCelula("CPF", mascararCPF(paciente?.cpf)),
      criarCelula("Data", r.data)
    );
    const tdStatus = document.createElement("td");
    tdStatus.dataset.label = "Status";
    tdStatus.append(criarBadgeRealizacao(r.status));
    tr.append(tdStatus);
    tr.append(criarCelula("Resultado", r.resultado ? "Disponível" : "—"));
    tbody.append(tr);
  });

  tabela.append(tbody);
  wrap.append(tabela);
  cardTabela.append(wrap);

  if (todasRealizacoes.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "empty";
    vazio.textContent = "Nenhum paciente relacionado a este exame ainda.";
    cardTabela.append(vazio);
  }

  secao.append(h2, cardTabela);
  return secao;
}

// ---------- Resultados ----------
function renderResultados() {
  const secao = document.createElement("section");
  secao.className = "section";
  const h2 = document.createElement("h2");
  h2.className = "section-title";
  h2.textContent = "Resultados";

  const cardTabela = document.createElement("div");
  cardTabela.className = "card card--flush";
  const wrap = document.createElement("div");
  wrap.className = "table-wrap";
  const tabela = document.createElement("table");
  tabela.className = "table";
  tabela.innerHTML = "<thead><tr><th>Paciente</th><th>Data do exame</th><th>Situação</th><th>Resultado</th><th>Publicação</th><th>Funcionário</th></tr></thead>";
  const tbody = document.createElement("tbody");

  const comColeta = todasRealizacoes.filter((r) => ["REALIZADO", "AGUARDANDO_RESULTADO", "RESULTADO_DISPONIVEL"].includes(r.status));
  comColeta.forEach((r) => {
    const tr = document.createElement("tr");
    tr.append(
      criarCelula("Paciente", nomePaciente(r.pacienteId)),
      criarCelula("Data do exame", r.data)
    );
    const tdSituacao = document.createElement("td");
    tdSituacao.dataset.label = "Situação";
    tdSituacao.append(r.resultado ? criarBadge("Publicado", "badge--ativo") : criarBadge("Pendente", "badge--aviso"));
    tr.append(tdSituacao);
    tr.append(
      criarCelula("Resultado", r.resultado || "—"),
      criarCelula("Publicação", r.dataPublicacao || "—"),
      criarCelula("Funcionário", nomeFuncionario(r.funcionarioId))
    );
    tbody.append(tr);
  });

  tabela.append(tbody);
  wrap.append(tabela);
  cardTabela.append(wrap);

  if (comColeta.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "empty";
    vazio.textContent = "Nenhum resultado registrado para este exame ainda.";
    cardTabela.append(vazio);
  }

  secao.append(h2, cardTabela);
  return secao;
}

// ---------- Responsáveis (calculado a partir das realizações) ----------
function renderResponsaveis() {
  const secao = document.createElement("section");
  secao.className = "section";
  const h2 = document.createElement("h2");
  h2.className = "section-title";
  h2.textContent = "Responsáveis";

  // Agrupa as realizações por funcionário para calcular atendimentos e a última realização
  const porFuncionario = new Map();
  todasRealizacoes.forEach((r) => {
    if (!porFuncionario.has(r.funcionarioId)) porFuncionario.set(r.funcionarioId, []);
    porFuncionario.get(r.funcionarioId).push(r);
  });

  const cardTabela = document.createElement("div");
  cardTabela.className = "card card--flush";
  const wrap = document.createElement("div");
  wrap.className = "table-wrap";
  const tabela = document.createElement("table");
  tabela.className = "table";
  tabela.innerHTML = "<thead><tr><th>Funcionário</th><th>Cargo</th><th>Setor</th><th>Atendimentos</th><th>Última realização</th></tr></thead>";
  const tbody = document.createElement("tbody");

  porFuncionario.forEach((lista, funcionarioId) => {
    const func = ADMIN_MOCK.funcionarios.find((f) => f.id === funcionarioId);
    if (!func) return;
    const maisRecente = lista.reduce((a, b) => (parseDataBR(a.data) > parseDataBR(b.data) ? a : b));

    const tr = document.createElement("tr");
    tr.append(
      criarCelula("Funcionário", func.nome),
      criarCelula("Cargo", func.cargo),
      criarCelula("Setor", func.setor || "—"),
      criarCelula("Atendimentos", String(lista.length)),
      criarCelula("Última realização", maisRecente.data)
    );
    tbody.append(tr);
  });

  tabela.append(tbody);
  wrap.append(tabela);
  cardTabela.append(wrap);

  if (porFuncionario.size === 0) {
    const vazio = document.createElement("p");
    vazio.className = "empty";
    vazio.textContent = "Nenhum funcionário realizou este exame ainda.";
    cardTabela.append(vazio);
  }

  secao.append(h2, cardTabela);
  return secao;
}

// ---------- Histórico de atividades do exame ----------
function renderHistoricoAtividades() {
  const secao = document.createElement("section");
  secao.className = "section";
  const h2 = document.createElement("h2");
  h2.className = "section-title";
  h2.textContent = "Histórico de atividades";

  const cardTabela = document.createElement("div");
  cardTabela.className = "card card--flush";
  cardTabela.id = "historico-atividades-card";
  const wrap = document.createElement("div");
  wrap.className = "table-wrap";
  const tabela = document.createElement("table");
  tabela.className = "table";
  tabela.innerHTML = "<thead><tr><th>Data/Hora</th><th>Usuário</th><th>Ação</th><th>Descrição</th></tr></thead>";
  const tbody = document.createElement("tbody");

  (exame.historico || []).forEach((h) => {
    const tr = document.createElement("tr");
    tr.append(criarCelula("Data/Hora", h.data), criarCelula("Usuário", h.usuario), criarCelula("Ação", h.acao), criarCelula("Descrição", h.descricao));
    tbody.append(tr);
  });

  tabela.append(tbody);
  wrap.append(tabela);
  cardTabela.append(wrap);

  secao.append(h2, cardTabela);
  return secao;
}

// Reconstrói só a tabela de histórico de atividades (usada depois de ativar/desativar)
function atualizarHistoricoAtividades() {
  const antigo = $("#historico-atividades-card");
  const novo = renderHistoricoAtividades().querySelector("#historico-atividades-card");
  antigo.replaceWith(novo);
}

// ---------- Ações administrativas ----------
function renderAcoesAdministrativas() {
  const secao = document.createElement("section");
  secao.className = "section no-print";
  const h2 = document.createElement("h2");
  h2.className = "section-title";
  h2.textContent = "Ações administrativas";

  const card = document.createElement("div");
  card.className = "card actions";

  const btnEditar = document.createElement("button");
  btnEditar.type = "button";
  btnEditar.className = "btn btn--outline";
  btnEditar.textContent = "Editar exame";
  btnEditar.addEventListener("click", () => mostrarAviso(`Edição de "${exame.nome}" (em breve).`));

  const btnStatus = document.createElement("button");
  btnStatus.type = "button";
  btnStatus.id = "btn-abrir-confirmacao-status";
  btnStatus.className = exame.status === "ATIVO" ? "btn btn--outline-danger" : "btn btn--primary";
  btnStatus.textContent = exame.status === "ATIVO" ? "Desativar exame" : "Ativar exame";
  btnStatus.addEventListener("click", abrirConfirmacaoStatus);

  const btnImprimir = document.createElement("button");
  btnImprimir.type = "button";
  btnImprimir.className = "btn btn--outline";
  btnImprimir.textContent = "🖨 Imprimir relatório";
  btnImprimir.addEventListener("click", () => window.print());

  card.append(btnEditar, btnStatus, btnImprimir);
  secao.append(h2, card);
  return secao;
}

// ---------- Ativar/desativar com confirmação ----------
function abrirConfirmacaoStatus() {
  const vaiDesativar = exame.status === "ATIVO";
  $("#dialog-confirmar-title").textContent = vaiDesativar ? "Desativar exame" : "Ativar exame";
  $("#dialog-confirmar-texto").textContent = vaiDesativar
    ? `Tem certeza que deseja desativar "${exame.nome}"? O exame deixa de poder ser agendado, mas os dados e o histórico são mantidos.`
    : `Tem certeza que deseja reativar "${exame.nome}"?`;

  const btn = $("#btn-confirmar-status");
  btn.className = vaiDesativar ? "btn btn--outline-danger" : "btn btn--primary";
  btn.textContent = vaiDesativar ? "Desativar exame" : "Ativar exame";

  $("#dialog-confirmar").showModal();
}

function prepararConfirmacaoStatus() {
  $("#btn-confirmar-status").addEventListener("click", () => {
    const vaiDesativar = exame.status === "ATIVO";
    exame.status = vaiDesativar ? "INATIVO" : "ATIVO";   // nunca remove o exame dos dados

    const agora = new Date();
    const dataHora = `${String(agora.getDate()).padStart(2, "0")}/${String(agora.getMonth() + 1).padStart(2, "0")}/${agora.getFullYear()} ${String(agora.getHours()).padStart(2, "0")}:${String(agora.getMinutes()).padStart(2, "0")}`;
    exame.historico = exame.historico || [];
    exame.historico.push({
      data: dataHora,
      usuario: "Administrador",
      acao: vaiDesativar ? "DESATIVAÇÃO" : "ATIVAÇÃO",
      descricao: vaiDesativar ? `Exame "${exame.nome}" desativado pelo administrador.` : `Exame "${exame.nome}" reativado pelo administrador.`
    });
    DataStore.save();

    $("#dialog-confirmar").close();
    mostrarAviso(vaiDesativar ? "Exame desativado com sucesso." : "Exame ativado com sucesso.");

    // Atualiza só os pedaços que mudaram, sem redesenhar a página inteira
    atualizarHistoricoAtividades();
    const badge = document.querySelector(".report-header__titulo .badge");
    badge.className = `badge ${exame.status === "ATIVO" ? "badge--ativo" : "badge--inativo"}`;
    badge.textContent = exame.status === "ATIVO" ? "Ativo" : "Inativo";
    const btnStatus = $("#btn-abrir-confirmacao-status");
    btnStatus.className = exame.status === "ATIVO" ? "btn btn--outline-danger" : "btn btn--primary";
    btnStatus.textContent = exame.status === "ATIVO" ? "Desativar exame" : "Ativar exame";
  });

  document.querySelectorAll("[data-fechar-dialog]").forEach((botao) => {
    botao.addEventListener("click", () => botao.closest("dialog").close());
  });
}

// ---------- Início ----------
function renderRelatorio() {
  const area = $("#conteudo-relatorio");
  area.innerHTML = "";
  area.append(
    renderCabecalhoEDados(),
    renderEstatisticas(),
    renderHistoricoRealizacoes(),
    renderPacientesRelacionados(),
    renderResultados(),
    renderResponsaveis(),
    renderHistoricoAtividades(),
    renderAcoesAdministrativas()
  );
  renderLinhasHistoricoRealizacoes();
  prepararConfirmacaoStatus();
}

if (exame) {
  renderRelatorio();
} else {
  renderNaoEncontrado();
}
