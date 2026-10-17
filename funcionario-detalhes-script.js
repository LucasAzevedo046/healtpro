/* =========================================================
   funcionario-detalhes-script.js - comportamento de INTERFACE
   do perfil/relatório individual do funcionário.

   Usa os mesmos dados do admin-mock-data.js (ADMIN_MOCK) para
   não duplicar informação: a lista e o perfil leem do mesmo
   lugar. Quando a API existir, troca-se a busca em ADMIN_MOCK
   por uma chamada tipo GET /funcionarios/{id}.
   ========================================================= */

const $ = (seletor) => document.querySelector(seletor);

// ---------- Utilitários ----------
function formatarDataISO(iso) {
  if (!iso) return "—";
  return iso.split("-").reverse().join("/");
}

// Diferença entre duas datas em "X anos e Y meses" (aproximado, só para exibição)
function tempoEntre(inicioISO, fimISO) {
  const inicio = new Date(inicioISO);
  const fim = fimISO ? new Date(fimISO) : new Date();

  let meses = (fim.getFullYear() - inicio.getFullYear()) * 12 + (fim.getMonth() - inicio.getMonth());
  if (meses < 0) meses = 0;

  const anos = Math.floor(meses / 12);
  const mesesRestantes = meses % 12;

  const partes = [];
  if (anos > 0) partes.push(`${anos} ano${anos > 1 ? "s" : ""}`);
  if (mesesRestantes > 0 || anos === 0) partes.push(`${mesesRestantes} ${mesesRestantes === 1 ? "mês" : "meses"}`);
  return partes.join(" e ");
}

function iniciais(nome) {
  const partes = nome.trim().split(/\s+/);
  const primeira = partes[0]?.[0] || "";
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : "";
  return (primeira + ultima).toUpperCase();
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

function criarBadgeStatus(status) {
  const span = document.createElement("span");
  span.className = `badge ${status === "ATIVO" ? "badge--ativo" : "badge--inativo"}`;
  span.textContent = status === "ATIVO" ? "Ativo" : "Inativo";
  return span;
}

// ---------- Estado ----------
const idParam = new URLSearchParams(window.location.search).get("id");
const funcionario = ADMIN_MOCK.funcionarios.find((f) => String(f.id) === idParam);

// ---------- Tela: funcionário não encontrado ----------
function renderNaoEncontrado() {
  const area = $("#conteudo-detalhes");
  area.innerHTML = "";

  const card = document.createElement("div");
  card.className = "card state-empty";

  const h1 = document.createElement("h1");
  h1.textContent = "Funcionário não encontrado";

  const p = document.createElement("p");
  p.className = "muted";
  p.textContent = "O link pode estar incorreto ou o funcionário não existe nos dados de exemplo.";

  const link = document.createElement("a");
  link.href = "funcionarios.html";
  link.className = "btn btn--primary";
  link.style.marginTop = "1.25rem";
  link.style.display = "inline-block";
  link.textContent = "Voltar para a lista de funcionários";

  card.append(h1, p, link);
  area.append(card);
}

// ---------- Tela: perfil completo ----------
function renderPerfil() {
  const area = $("#conteudo-detalhes");
  area.innerHTML = "";

  // --- Cabeçalho do perfil ---
  const headerCard = document.createElement("section");
  headerCard.className = "card profile-header";

  const avatar = document.createElement("div");
  avatar.className = "avatar";
  avatar.textContent = iniciais(funcionario.nome);

  const info = document.createElement("div");
  info.className = "profile-header__info";

  const linhaTopo = document.createElement("div");
  linhaTopo.className = "profile-header__top";
  const h1 = document.createElement("h1");
  h1.textContent = funcionario.nome;
  linhaTopo.append(h1, criarBadgeStatus(funcionario.status));

  const subtitulo = document.createElement("p");
  subtitulo.className = "muted";
  subtitulo.textContent = `${funcionario.cargo}${funcionario.setor ? " · " + funcionario.setor : ""}`;

  const tempoCasa = document.createElement("p");
  tempoCasa.className = "muted";
  if (funcionario.status === "ATIVO") {
    tempoCasa.textContent = `Na HealtPro há ${tempoEntre(funcionario.dataAdmissao)}.`;
  } else {
    tempoCasa.textContent =
      `Trabalhou na HealtPro de ${formatarDataISO(funcionario.dataAdmissao)} a ${formatarDataISO(funcionario.dataDesligamento)} ` +
      `(${tempoEntre(funcionario.dataAdmissao, funcionario.dataDesligamento)}).`;
  }

  // Dados de contato
  const contato = document.createElement("dl");
  contato.className = "contact-grid";
  const pares = [
    ["CPF", funcionario.cpf],
    ["E-mail", funcionario.email],
    ["Telefone", funcionario.telefone],
    ["Data de admissão", formatarDataISO(funcionario.dataAdmissao)]
  ];
  pares.forEach(([rotulo, valor]) => {
    const div = document.createElement("div");
    const dt = document.createElement("dt"); dt.textContent = rotulo;
    const dd = document.createElement("dd"); dd.textContent = valor || "—";
    div.append(dt, dd);
    contato.append(div);
  });

  // Ações do perfil
  const acoes = document.createElement("div");
  acoes.className = "profile-header__actions";

  const btnEditar = document.createElement("button");
  btnEditar.type = "button";
  btnEditar.className = "btn btn--outline";
  btnEditar.textContent = "Editar dados";
  btnEditar.addEventListener("click", () => mostrarAviso("Edição de dados cadastrais (em breve)."));
  acoes.append(btnEditar);

  const btnStatus = document.createElement("button");
  btnStatus.type = "button";
  btnStatus.className = funcionario.status === "ATIVO" ? "btn btn--outline-danger" : "btn btn--primary";
  btnStatus.textContent = funcionario.status === "ATIVO" ? "Desativar funcionário" : "Reativar funcionário";
  btnStatus.addEventListener("click", abrirConfirmacaoStatus);
  acoes.append(btnStatus);

  info.append(linhaTopo, subtitulo, tempoCasa, contato, acoes);
  headerCard.append(avatar, info);

  // --- Indicadores (KPIs) ---
  const kpis = document.createElement("section");
  kpis.className = "kpis section";
  kpis.setAttribute("aria-label", "Indicadores do funcionário");

  const dadosKpi = [
    ["Agendamentos criados", funcionario.indicadores?.agendamentos ?? 0],
    ["Resultados publicados", funcionario.indicadores?.resultados ?? 0],
    ["Pacientes atendidos", funcionario.indicadores?.pacientes ?? 0]
  ];
  dadosKpi.forEach(([rotulo, valor]) => {
    const card = document.createElement("div");
    card.className = "card";
    const p1 = document.createElement("p"); p1.className = "kpi__value"; p1.textContent = valor;
    const p2 = document.createElement("p"); p2.className = "kpi__label"; p2.textContent = rotulo;
    card.append(p1, p2);
    kpis.append(card);
  });

  // --- Histórico individual ---
  const secaoHistorico = document.createElement("section");
  secaoHistorico.className = "section";
  const tituloHistorico = document.createElement("h2");
  tituloHistorico.className = "section-title";
  tituloHistorico.textContent = "Histórico de atividades";

  const cardTabela = document.createElement("div");
  cardTabela.className = "card card--flush";
  const wrap = document.createElement("div");
  wrap.className = "table-wrap";
  const tabela = document.createElement("table");
  tabela.className = "table";

  const thead = document.createElement("thead");
  thead.innerHTML = "<tr><th>Data/Hora</th><th>Ação</th><th>Descrição</th></tr>";
  const tbody = document.createElement("tbody");

  const historico = funcionario.historico || [];
  historico.forEach((h) => {
    const tr = document.createElement("tr");
    tr.append(criarCelula("Data/Hora", h.data), criarCelula("Ação", h.acao), criarCelula("Descrição", h.descricao));
    tbody.append(tr);
  });

  tabela.append(thead, tbody);
  wrap.append(tabela);
  cardTabela.append(wrap);

  if (historico.length === 0) {
    const vazio = document.createElement("p");
    vazio.className = "empty";
    vazio.textContent = "Nenhuma atividade registrada para este funcionário.";
    cardTabela.append(vazio);
  }

  secaoHistorico.append(tituloHistorico, cardTabela);

  area.append(headerCard, kpis, secaoHistorico);
}

// ---------- Ativar/desativar (com confirmação) ----------
function abrirConfirmacaoStatus() {
  const vaiDesativar = funcionario.status === "ATIVO";
  $("#dialog-confirmar-title").textContent = vaiDesativar ? "Desativar funcionário" : "Reativar funcionário";
  $("#dialog-confirmar-texto").textContent = vaiDesativar
    ? `Tem certeza que deseja desativar ${funcionario.nome}? O histórico dele será mantido.`
    : `Tem certeza que deseja reativar ${funcionario.nome}?`;

  const btnConfirmar = $("#btn-confirmar-status");
  btnConfirmar.className = vaiDesativar ? "btn btn--outline-danger" : "btn btn--primary";
  btnConfirmar.textContent = vaiDesativar ? "Desativar funcionário" : "Reativar funcionário";

  $("#dialog-confirmar").showModal();
}

// Data de hoje no fuso local, no formato "AAAA-MM-DD"
function hojeISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

function prepararConfirmacaoStatus() {
  $("#btn-confirmar-status").addEventListener("click", () => {
    const vaiDesativar = funcionario.status === "ATIVO";
    funcionario.status = vaiDesativar ? "INATIVO" : "ATIVO";   // nunca remove o funcionário dos dados

    // Registra/limpa a data de desligamento junto com o status
    if (vaiDesativar) {
      funcionario.dataDesligamento = hojeISO();
    } else {
      delete funcionario.dataDesligamento;
    }
    DataStore.save();

    $("#dialog-confirmar").close();
    mostrarAviso(vaiDesativar ? "Funcionário desativado com sucesso." : "Funcionário reativado com sucesso.");
    renderPerfil();   // redesenha com o novo status
  });

  document.querySelectorAll("[data-fechar-dialog]").forEach((botao) => {
    botao.addEventListener("click", () => botao.closest("dialog").close());
  });
}

// ---------- Início ----------
if (funcionario) {
  renderPerfil();
  prepararConfirmacaoStatus();
} else {
  renderNaoEncontrado();
}
