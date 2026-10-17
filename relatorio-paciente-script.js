/* =========================================================
   relatorio-paciente-script.js - comportamento de INTERFACE
   do relatório individual de paciente (painel do administrador).

   Usa o mesmo ADMIN_MOCK.examesRealizacoes que o relatório de
   exame usa (filtrando por pacienteId em vez de exameId), para
   não duplicar os mesmos atendimentos em dois lugares.
   ========================================================= */

const $ = (seletor) => document.querySelector(seletor);

// ---------- Utilitários ----------
function formatarDataISO(iso) {
  if (!iso) return "—";
  return iso.split("-").reverse().join("/");
}

function parseDataBR(texto) {
  if (!texto) return null;
  const [dataParte, horaParte] = texto.split(" ");
  const [d, m, a] = dataParte.split("/").map(Number);
  const [h, min] = (horaParte || "00:00").split(":").map(Number);
  return new Date(a, m - 1, d, h || 0, min || 0);
}

function calcularIdade(nascimentoISO) {
  if (!nascimentoISO) return null;
  const nascimento = new Date(nascimentoISO);
  const hoje = new Date();
  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const aindaNaoFezAniversario =
    hoje.getMonth() < nascimento.getMonth() ||
    (hoje.getMonth() === nascimento.getMonth() && hoje.getDate() < nascimento.getDate());
  if (aindaNaoFezAniversario) idade -= 1;
  return idade;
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

function criarBadgeStatusPaciente(status) {
  return criarBadge(status === "ATIVO" ? "Ativo" : "Inativo", status === "ATIVO" ? "badge--ativo" : "badge--inativo");
}

const STATUS_REALIZACAO = {
  AGENDADO:             { rotulo: "Agendado",            classe: "badge--neutro" },
  REALIZADO:            { rotulo: "Realizado",            classe: "badge--aviso" },
  AGUARDANDO_RESULTADO: { rotulo: "Aguardando resultado", classe: "badge--aviso" },
  RESULTADO_DISPONIVEL: { rotulo: "Resultado disponível", classe: "badge--ativo" },
  CANCELADO:            { rotulo: "Cancelado",            classe: "badge--perigo" }
};
function criarBadgeRealizacao(status) {
  const info = STATUS_REALIZACAO[status] || { rotulo: status, classe: "badge--neutro" };
  return criarBadge(info.rotulo, info.classe);
}

function nomeExame(id) { return ADMIN_MOCK.exames.find((e) => e.id === id)?.nome || "—"; }
function codigoExame(id) { return ADMIN_MOCK.exames.find((e) => e.id === id)?.codigo || "—"; }
function nomeFuncionario(id) { return ADMIN_MOCK.funcionarios.find((f) => f.id === id)?.nome || "—"; }

// ---------- Dados do paciente pedido na URL ----------
const idParam = new URLSearchParams(window.location.search).get("id");
const paciente = ADMIN_MOCK.pacientes.find((p) => String(p.id) === idParam);
const todasRealizacoes = paciente ? ADMIN_MOCK.examesRealizacoes.filter((r) => r.pacienteId === paciente.id) : [];

let filtroAgendamentos = "TODOS";

// ---------- Tela: paciente não encontrado ----------
function renderNaoEncontrado() {
  const area = $("#conteudo-relatorio");
  area.innerHTML = "";
  const card = document.createElement("div");
  card.className = "card state-empty";
  const h1 = document.createElement("h1");
  h1.textContent = "Paciente não encontrado";
  const p = document.createElement("p");
  p.className = "muted";
  p.textContent = "O link pode estar incorreto ou o paciente não existe nos dados de exemplo.";
  const link = document.createElement("a");
  link.href = "pacientes.html";
  link.className = "btn btn--primary";
  link.style.cssText = "margin-top:1.25rem; display:inline-block;";
  link.textContent = "Voltar para pacientes";
  card.append(h1, p, link);
  area.append(card);
}

// ---------- Cabeçalho ----------
function renderCabecalho() {
  const bloco = document.createElement("section");
  bloco.className = "card section";

  const top = document.createElement("div");
  top.className = "report-header__top";

  const titulo = document.createElement("div");
  titulo.className = "report-header__titulo";
  const h1 = document.createElement("h1");
  h1.textContent = paciente.nome;
  const idSpan = document.createElement("span");
  idSpan.className = "report-header__codigo";
  idSpan.textContent = `Paciente #${paciente.id}`;
  titulo.append(h1, idSpan, criarBadgeStatusPaciente(paciente.status));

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
  sub.textContent = `Cadastrado em ${formatarDataISO(paciente.dataCadastro)} · Última atualização em ${formatarDataISO(paciente.ultimaAtualizacao)}`;

  bloco.append(top, sub);
  return bloco;
}

// ---------- Resumo (KPIs calculados) ----------
function renderResumo() {
  const secao = document.createElement("section");
  secao.className = "kpis section";
  secao.setAttribute("aria-label", "Resumo do paciente");

  const total = todasRealizacoes.length;
  const realizados = todasRealizacoes.filter((r) => ["REALIZADO", "RESULTADO_DISPONIVEL"].includes(r.status)).length;
  const publicados = todasRealizacoes.filter((r) => r.status === "RESULTADO_DISPONIVEL").length;
  const futuros = todasRealizacoes.filter((r) => r.status === "AGENDADO").length;
  const pendentes = todasRealizacoes.filter((r) => r.status === "AGUARDANDO_RESULTADO").length;

  [
    ["Total de agendamentos", total], ["Exames realizados", realizados], ["Resultados disponíveis", publicados],
    ["Agendamentos futuros", futuros], ["Exames pendentes", pendentes]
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

// ---------- Dados pessoais + Endereço ----------
function renderDadosEEndereco() {
  const bloco = document.createElement("section");
  bloco.className = "card section";

  const tituloDados = document.createElement("h2");
  tituloDados.className = "section-title";
  tituloDados.textContent = "Dados pessoais";

  const idade = calcularIdade(paciente.dataNascimento);
  const grid = document.createElement("dl");
  grid.className = "readonly-grid";
  [
    ["Nome completo", paciente.nome, true], ["CPF", paciente.cpf], ["Data de nascimento", formatarDataISO(paciente.dataNascimento)],
    ["Idade", idade !== null ? `${idade} anos` : "—"], ["Sexo", paciente.sexo || "—"],
    ["E-mail", paciente.email || "—"], ["Telefone", paciente.telefone],
    ["Status", paciente.status === "ATIVO" ? "Ativo" : "Inativo"], ["Data de cadastro", formatarDataISO(paciente.dataCadastro)]
  ].forEach(([rotulo, valor, full]) => {
    const div = document.createElement("div");
    if (full) div.className = "field--full";
    const dt = document.createElement("dt"); dt.textContent = rotulo;
    const dd = document.createElement("dd"); dd.textContent = valor || "—";
    div.append(dt, dd);
    grid.append(div);
  });

  const tituloEndereco = document.createElement("h2");
  tituloEndereco.className = "section-title";
  tituloEndereco.style.marginTop = "1.5rem";
  tituloEndereco.textContent = "Endereço";

  const end = paciente.endereco || {};
  const gridEndereco = document.createElement("dl");
  gridEndereco.className = "readonly-grid";
  [
    ["Logradouro", end.logradouro], ["Número", end.numero], ["Complemento", end.complemento || "—"],
    ["Bairro", end.bairro], ["Cidade", end.cidade], ["Estado", end.estado], ["CEP", end.cep]
  ].forEach(([rotulo, valor]) => {
    const div = document.createElement("div");
    const dt = document.createElement("dt"); dt.textContent = rotulo;
    const dd = document.createElement("dd"); dd.textContent = valor || "—";
    div.append(dt, dd);
    gridEndereco.append(div);
  });

  bloco.append(tituloDados, grid, tituloEndereco, gridEndereco);
  return bloco;
}

// ---------- Agendamentos (com filtro) ----------
function agendamentosFiltrados() {
  if (filtroAgendamentos === "TODOS") return todasRealizacoes;
  if (filtroAgendamentos === "PROXIMOS") return todasRealizacoes.filter((r) => r.status === "AGENDADO");
  if (filtroAgendamentos === "REALIZADOS") return todasRealizacoes.filter((r) => ["REALIZADO", "RESULTADO_DISPONIVEL"].includes(r.status));
  if (filtroAgendamentos === "CANCELADOS") return todasRealizacoes.filter((r) => r.status === "CANCELADO");
  return todasRealizacoes;
}

function renderLinhasAgendamentos() {
  const corpo = $("#agendamentos-body");
  corpo.replaceChildren();
  const lista = agendamentosFiltrados();

  lista.forEach((r) => {
    const tr = document.createElement("tr");
    tr.append(
      criarCelula("Data", r.data), criarCelula("Horário", r.hora || "—"),
      criarCelula("Exame", nomeExame(r.exameId)), criarCelula("Funcionário", nomeFuncionario(r.funcionarioId))
    );
    const tdStatus = document.createElement("td");
    tdStatus.dataset.label = "Status";
    tdStatus.append(criarBadgeRealizacao(r.status));
    tr.append(tdStatus);
    corpo.append(tr);
  });

  $("#agendamentos-vazio").hidden = lista.length > 0;
}

function renderAgendamentos() {
  const secao = document.createElement("section");
  secao.className = "section";
  const h2 = document.createElement("h2");
  h2.className = "section-title";
  h2.textContent = "Agendamentos";

  const tabs = document.createElement("div");
  tabs.className = "tabs tabs--wrap no-print";
  tabs.id = "filtro-agendamentos";
  tabs.setAttribute("role", "tablist");
  [["TODOS", "Todos"], ["PROXIMOS", "Próximos"], ["REALIZADOS", "Realizados"], ["CANCELADOS", "Cancelados"]].forEach(([valor, rotulo]) => {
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
    filtroAgendamentos = botao.dataset.filtro;
    tabs.querySelectorAll(".tab").forEach((t) => t.setAttribute("aria-pressed", String(t === botao)));
    renderLinhasAgendamentos();
  });

  const cardTabela = document.createElement("div");
  cardTabela.className = "card card--flush";
  const wrap = document.createElement("div");
  wrap.className = "table-wrap";
  const tabela = document.createElement("table");
  tabela.className = "table";
  tabela.innerHTML = "<thead><tr><th>Data</th><th>Horário</th><th>Exame</th><th>Funcionário</th><th>Status</th></tr></thead>";
  const tbody = document.createElement("tbody");
  tbody.id = "agendamentos-body";
  tabela.append(tbody);
  wrap.append(tabela);
  cardTabela.append(wrap);

  const vazio = document.createElement("p");
  vazio.className = "empty";
  vazio.id = "agendamentos-vazio";
  vazio.textContent = "Nenhum agendamento encontrado para este filtro.";
  cardTabela.append(vazio);

  secao.append(h2, tabs, cardTabela);
  return secao;
}

// ---------- Exames ----------
function renderExames() {
  const secao = document.createElement("section");
  secao.className = "section";
  const h2 = document.createElement("h2");
  h2.className = "section-title";
  h2.textContent = "Exames";

  const cardTabela = document.createElement("div");
  cardTabela.className = "card card--flush";
  const wrap = document.createElement("div");
  wrap.className = "table-wrap";
  const tabela = document.createElement("table");
  tabela.className = "table";
  tabela.innerHTML = "<thead><tr><th>Exame</th><th>Código</th><th>Data</th><th>Funcionário</th><th>Status</th></tr></thead>";
  const tbody = document.createElement("tbody");

  todasRealizacoes.forEach((r) => {
    const tr = document.createElement("tr");
    tr.append(
      criarCelula("Exame", nomeExame(r.exameId)), criarCelula("Código", codigoExame(r.exameId)),
      criarCelula("Data", r.data), criarCelula("Funcionário", nomeFuncionario(r.funcionarioId))
    );
    const tdStatus = document.createElement("td");
    tdStatus.dataset.label = "Status";
    tdStatus.append(criarBadgeRealizacao(r.status));
    tr.append(tdStatus);
    tbody.append(tr);
  });

  tabela.append(tbody);
  wrap.append(tabela);
  cardTabela.append(wrap);

  if (todasRealizacoes.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "empty";
    vazio.textContent = "Nenhum exame relacionado a este paciente ainda.";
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
  h2.textContent = "Resultados de exames";

  const cardTabela = document.createElement("div");
  cardTabela.className = "card card--flush";
  const wrap = document.createElement("div");
  wrap.className = "table-wrap";
  const tabela = document.createElement("table");
  tabela.className = "table";
  tabela.innerHTML = "<thead><tr><th>Exame</th><th>Data do exame</th><th>Situação</th><th>Resultado</th><th>Publicação</th><th>Funcionário</th></tr></thead>";
  const tbody = document.createElement("tbody");

  const comColeta = todasRealizacoes.filter((r) => ["REALIZADO", "AGUARDANDO_RESULTADO", "RESULTADO_DISPONIVEL"].includes(r.status));
  comColeta.forEach((r) => {
    const tr = document.createElement("tr");
    tr.append(criarCelula("Exame", nomeExame(r.exameId)), criarCelula("Data do exame", r.data));
    const tdSituacao = document.createElement("td");
    tdSituacao.dataset.label = "Situação";
    tdSituacao.append(r.resultado ? criarBadge("Publicado", "badge--ativo") : criarBadge("Pendente", "badge--aviso"));
    tr.append(tdSituacao);
    tr.append(
      criarCelula("Resultado", r.resultado || "—"), criarCelula("Publicação", r.dataPublicacao || "—"),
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
    vazio.textContent = "Nenhum resultado registrado para este paciente ainda.";
    cardTabela.append(vazio);
  }

  secao.append(h2, cardTabela);
  return secao;
}

// ---------- Histórico de atendimentos (linha do tempo derivada das realizações) ----------
const EVENTO_POR_STATUS = {
  AGENDADO:             "Agendamento criado",
  REALIZADO:            "Exame realizado",
  AGUARDANDO_RESULTADO: "Exame realizado (aguardando resultado)",
  RESULTADO_DISPONIVEL: "Resultado publicado",
  CANCELADO:            "Agendamento cancelado"
};

function renderHistoricoAtendimentos() {
  const secao = document.createElement("section");
  secao.className = "section";
  const h2 = document.createElement("h2");
  h2.className = "section-title";
  h2.textContent = "Histórico de atendimentos";

  const cardTabela = document.createElement("div");
  cardTabela.className = "card card--flush";
  const wrap = document.createElement("div");
  wrap.className = "table-wrap";
  const tabela = document.createElement("table");
  tabela.className = "table";
  tabela.innerHTML = "<thead><tr><th>Data</th><th>Tipo de evento</th><th>Exame</th><th>Funcionário</th><th>Status</th></tr></thead>";
  const tbody = document.createElement("tbody");

  const eventos = [...todasRealizacoes].sort((a, b) => parseDataBR(b.data) - parseDataBR(a.data));
  eventos.forEach((r) => {
    const tr = document.createElement("tr");
    tr.append(
      criarCelula("Data", r.data), criarCelula("Tipo de evento", EVENTO_POR_STATUS[r.status] || r.status),
      criarCelula("Exame", nomeExame(r.exameId)), criarCelula("Funcionário", nomeFuncionario(r.funcionarioId))
    );
    const tdStatus = document.createElement("td");
    tdStatus.dataset.label = "Status";
    tdStatus.append(criarBadgeRealizacao(r.status));
    tr.append(tdStatus);
    tbody.append(tr);
  });

  tabela.append(tbody);
  wrap.append(tabela);
  cardTabela.append(wrap);

  if (eventos.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "empty";
    vazio.textContent = "Nenhum atendimento registrado para este paciente ainda.";
    cardTabela.append(vazio);
  }

  secao.append(h2, cardTabela);
  return secao;
}

// ---------- Profissionais/Responsáveis ----------
function renderResponsaveis() {
  const secao = document.createElement("section");
  secao.className = "section";
  const h2 = document.createElement("h2");
  h2.className = "section-title";
  h2.textContent = "Profissionais/Responsáveis";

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
  tabela.innerHTML = "<thead><tr><th>Funcionário</th><th>Cargo</th><th>Setor</th><th>Atendimentos</th><th>Último atendimento</th></tr></thead>";
  const tbody = document.createElement("tbody");

  porFuncionario.forEach((lista, funcionarioId) => {
    const func = ADMIN_MOCK.funcionarios.find((f) => f.id === funcionarioId);
    if (!func) return;
    const maisRecente = lista.reduce((a, b) => (parseDataBR(a.data) > parseDataBR(b.data) ? a : b));
    const tr = document.createElement("tr");
    tr.append(
      criarCelula("Funcionário", func.nome), criarCelula("Cargo", func.cargo), criarCelula("Setor", func.setor || "—"),
      criarCelula("Atendimentos", String(lista.length)), criarCelula("Último atendimento", maisRecente.data)
    );
    tbody.append(tr);
  });

  tabela.append(tbody);
  wrap.append(tabela);
  cardTabela.append(wrap);

  if (porFuncionario.size === 0) {
    const vazio = document.createElement("p");
    vazio.className = "empty";
    vazio.textContent = "Nenhum profissional atendeu este paciente ainda.";
    cardTabela.append(vazio);
  }

  secao.append(h2, cardTabela);
  return secao;
}

// ---------- Histórico de atividades (log administrativo) ----------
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

  (paciente.historico || []).forEach((h) => {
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
  btnEditar.textContent = "Editar dados";
  btnEditar.addEventListener("click", () => mostrarAviso("Edição de dados cadastrais (em breve)."));

  const btnStatus = document.createElement("button");
  btnStatus.type = "button";
  btnStatus.id = "btn-abrir-confirmacao-status";
  btnStatus.className = paciente.status === "ATIVO" ? "btn btn--outline-danger" : "btn btn--primary";
  btnStatus.textContent = paciente.status === "ATIVO" ? "Desativar paciente" : "Ativar paciente";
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

function abrirConfirmacaoStatus() {
  const vaiDesativar = paciente.status === "ATIVO";
  $("#dialog-confirmar-title").textContent = vaiDesativar ? "Desativar paciente" : "Ativar paciente";
  $("#dialog-confirmar-texto").textContent = vaiDesativar
    ? `Tem certeza que deseja desativar ${paciente.nome}? Os dados e o histórico são mantidos.`
    : `Tem certeza que deseja reativar ${paciente.nome}?`;
  const btn = $("#btn-confirmar-status");
  btn.className = vaiDesativar ? "btn btn--outline-danger" : "btn btn--primary";
  btn.textContent = vaiDesativar ? "Desativar paciente" : "Ativar paciente";
  $("#dialog-confirmar").showModal();
}

function prepararConfirmacaoStatus() {
  $("#btn-confirmar-status").addEventListener("click", () => {
    const vaiDesativar = paciente.status === "ATIVO";
    paciente.status = vaiDesativar ? "INATIVO" : "ATIVO";
    paciente.ultimaAtualizacao = hojeISO();
    paciente.historico = paciente.historico || [];
    paciente.historico.push({
      data: agoraDataHora(), usuario: "Administrador",
      acao: vaiDesativar ? "DESATIVAÇÃO" : "ATIVAÇÃO",
      descricao: vaiDesativar ? "Paciente desativado pelo administrador." : "Paciente reativado pelo administrador."
    });
    DataStore.save();

    $("#dialog-confirmar").close();
    mostrarAviso(vaiDesativar ? "Paciente desativado com sucesso." : "Paciente ativado com sucesso.");

    atualizarHistoricoAtividades();
    const badge = document.querySelector(".report-header__titulo .badge");
    badge.className = `badge ${paciente.status === "ATIVO" ? "badge--ativo" : "badge--inativo"}`;
    badge.textContent = paciente.status === "ATIVO" ? "Ativo" : "Inativo";
    const btnStatus = $("#btn-abrir-confirmacao-status");
    btnStatus.className = paciente.status === "ATIVO" ? "btn btn--outline-danger" : "btn btn--primary";
    btnStatus.textContent = paciente.status === "ATIVO" ? "Desativar paciente" : "Ativar paciente";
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
    renderCabecalho(),
    renderResumo(),
    renderDadosEEndereco(),
    renderAgendamentos(),
    renderExames(),
    renderResultados(),
    renderHistoricoAtendimentos(),
    renderResponsaveis(),
    renderHistoricoAtividades(),
    renderAcoesAdministrativas()
  );
  renderLinhasAgendamentos();
  prepararConfirmacaoStatus();
}

if (paciente) {
  renderRelatorio();
} else {
  renderNaoEncontrado();
}
