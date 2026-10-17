/* =========================================================
   admin-script.js - comportamento de INTERFACE do administrador

   Mesma ideia do script.js do funcionário: só mexe na tela.
   Nada aqui salva em banco, nada chama API ainda.
   ========================================================= */

const $ = (seletor) => document.querySelector(seletor);

// Mostra uma mensagem por 3,5 segundos. tipo: "sucesso" ou "erro"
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

// ---------- Estado da tela ----------
// IMPORTANTE: funcionarios/pacientes/exames apontam para os MESMOS arrays de
// ADMIN_MOCK (sem copiar com [...]), para que um cadastro feito aqui no
// Dashboard seja salvo de verdade (DataStore.save()) e apareça também em
// pacientes.html/funcionarios.html/exames.html e nos relatórios individuais.
const state = {
  funcionarios: ADMIN_MOCK.funcionarios,
  pacientes: ADMIN_MOCK.pacientes,
  exames: ADMIN_MOCK.exames,
  atividades: [...ADMIN_MOCK.atividades],   // feed de "atividades recentes" é só desta sessão
  filtroFuncionarios: "TODOS",
  funcionarioParaDesativar: null,
  proximoIdFuncionario: ADMIN_MOCK.funcionarios.length + 1,
  proximoIdExame: ADMIN_MOCK.exames.length + 1
};

function registrarAtividade(texto) {
  state.atividades.unshift({ texto, quando: "Agora" });
  state.atividades = state.atividades.slice(0, 6);
  renderAtividades();
}

// ---------- Indicadores (KPIs) ----------
function renderIndicadores() {
  $("#kpi-pacientes").textContent = state.pacientes.length;
  $("#kpi-funcionarios").textContent = state.funcionarios.filter((f) => f.status === "ATIVO").length;
  $("#kpi-exames").textContent = ADMIN_MOCK.indicadores.exames;
  $("#kpi-agendamentos").textContent = ADMIN_MOCK.indicadores.agendamentos;
}

// ---------- Funcionários ----------
function funcionariosFiltrados() {
  if (state.filtroFuncionarios === "TODOS") return state.funcionarios;
  return state.funcionarios.filter((f) => f.status === state.filtroFuncionarios);
}

function renderFuncionarios() {
  const corpo = $("#funcionarios-body");
  corpo.replaceChildren();

  const lista = funcionariosFiltrados();

  lista.forEach((f) => {
    const tr = document.createElement("tr");
    tr.dataset.status = f.status;
    tr.append(criarCelula("Nome", f.nome), criarCelula("Cargo", f.cargo));

    const tdStatus = document.createElement("td");
    tdStatus.dataset.label = "Status";
    tdStatus.append(criarBadgeStatus(f.status));
    tr.append(tdStatus);

    const tdAcao = document.createElement("td");
    tdAcao.dataset.label = "Ações";

    const grupo = document.createElement("div");
    grupo.className = "cell-actions";

    // "Gerenciar" leva ao perfil/relatório individual (ativo ou inativo: histórico sempre consultável)
    const linkGerenciar = document.createElement("a");
    linkGerenciar.className = "btn btn--outline btn--sm";
    linkGerenciar.href = `funcionario-detalhes.html?id=${f.id}`;
    linkGerenciar.textContent = "Gerenciar";
    grupo.append(linkGerenciar);

    if (f.status === "ATIVO") {
      const botao = document.createElement("button");
      botao.type = "button";
      botao.className = "btn btn--outline-danger btn--sm";
      botao.textContent = "Desativar funcionário";
      botao.addEventListener("click", () => pedirConfirmacaoDesativacao(f));
      grupo.append(botao);
    }

    tdAcao.append(grupo);
    tr.append(tdAcao);

    corpo.append(tr);
  });

  $("#funcionarios-vazio").hidden = lista.length > 0;
}

function prepararFiltroFuncionarios() {
  $("#filtro-funcionarios").addEventListener("click", (evento) => {
    const botao = evento.target.closest(".tab");
    if (!botao) return;

    state.filtroFuncionarios = botao.dataset.filtro;

    document.querySelectorAll("#filtro-funcionarios .tab").forEach((t) => {
      t.setAttribute("aria-pressed", String(t === botao));
    });

    renderFuncionarios();
  });
}

// Abre a janela de novo funcionário
function prepararNovoFuncionario() {
  const dialog = $("#dialog-funcionario");
  $("#btn-novo-funcionario").addEventListener("click", () => dialog.showModal());

  $("#form-funcionario").addEventListener("submit", (evento) => {
    evento.preventDefault();

    const novo = {
      id: state.proximoIdFuncionario++,
      nome: $("#f-nome").value.trim(),
      cargo: $("#f-cargo").value.trim(),
      status: "ATIVO"
    };
    state.funcionarios.push(novo);
    DataStore.save();

    renderFuncionarios();
    renderIndicadores();
    registrarAtividade(`${novo.nome} foi cadastrado como funcionário.`);
    mostrarAviso("Funcionário cadastrado com sucesso.");

    evento.target.reset();
    dialog.close();
  });
}

// Desativação: nunca remove o funcionário, só muda o status (ATIVO -> INATIVO)
function pedirConfirmacaoDesativacao(funcionario) {
  state.funcionarioParaDesativar = funcionario;
  $("#dialog-confirmar-texto").textContent =
    `Tem certeza que deseja desativar ${funcionario.nome}? O histórico dele será mantido.`;
  $("#dialog-confirmar").showModal();
}

function prepararConfirmacaoDesativacao() {
  $("#btn-confirmar-desativacao").addEventListener("click", () => {
    const funcionario = state.funcionarioParaDesativar;
    if (!funcionario) return;

    funcionario.status = "INATIVO";   // nunca é removido da lista
    DataStore.save();

    renderFuncionarios();
    renderIndicadores();
    registrarAtividade(`${funcionario.nome} foi desativado.`);
    mostrarAviso("Funcionário desativado com sucesso.");

    $("#dialog-confirmar").close();
    state.funcionarioParaDesativar = null;
  });
}

// ---------- Pacientes ----------
function renderPacientes() {
  const corpo = $("#pacientes-body");
  corpo.replaceChildren();

  state.pacientes.forEach((p) => {
    const tr = document.createElement("tr");
    tr.append(
      criarCelula("Nome", p.nome),
      criarCelula("CPF", p.cpf),
      criarCelula("Telefone", p.telefone)
    );

    const tdStatus = document.createElement("td");
    tdStatus.dataset.label = "Status";
    tdStatus.append(criarBadgeStatus(p.status));
    tr.append(tdStatus);

    const tdAcao = document.createElement("td");
    tdAcao.dataset.label = "Ação";
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "btn btn--outline btn--sm";
    botao.textContent = "Visualizar";
    botao.addEventListener("click", () => mostrarAviso(`Ficha de ${p.nome} (em breve).`));
    tdAcao.append(botao);
    tr.append(tdAcao);

    corpo.append(tr);
  });
}

// ---------- Exames ----------
function renderExames() {
  const corpo = $("#exames-body");
  corpo.replaceChildren();

  state.exames.forEach((e) => {
    const tr = document.createElement("tr");
    tr.dataset.status = e.status;
    tr.append(criarCelula("Nome", e.nome), criarCelula("Categoria", e.categoria));

    const tdStatus = document.createElement("td");
    tdStatus.dataset.label = "Status";
    tdStatus.append(criarBadgeStatus(e.status));
    tr.append(tdStatus);

    const tdAcao = document.createElement("td");
    tdAcao.dataset.label = "Ações";

    const grupo = document.createElement("div");
    grupo.className = "cell-actions";

    // Ação principal: abre o relatório individual do exame (ativo ou inativo)
    const linkRelatorio = document.createElement("a");
    linkRelatorio.className = "btn btn--outline btn--sm";
    linkRelatorio.href = `relatorio-exame.html?id=${e.id}`;
    linkRelatorio.textContent = "Relatório";
    grupo.append(linkRelatorio);

    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "btn btn--outline btn--sm";
    botao.textContent = "Editar";
    botao.addEventListener("click", () => mostrarAviso(`Edição de "${e.nome}" (em breve).`));
    grupo.append(botao);

    tdAcao.append(grupo);
    tr.append(tdAcao);

    corpo.append(tr);
  });
}

function prepararNovoExame() {
  const dialog = $("#dialog-exame");
  $("#btn-novo-exame").addEventListener("click", () => dialog.showModal());

  $("#form-exame").addEventListener("submit", (evento) => {
    evento.preventDefault();

    const novo = {
      id: state.proximoIdExame++,
      nome: $("#e-nome").value.trim(),
      categoria: $("#e-categoria").value.trim(),
      status: "ATIVO"
    };
    state.exames.push(novo);
    DataStore.save();

    renderExames();
    registrarAtividade(`Novo exame "${novo.nome}" foi cadastrado.`);
    mostrarAviso("Exame cadastrado com sucesso.");

    evento.target.reset();
    dialog.close();
  });
}

// ---------- Atividades recentes ----------
function renderAtividades() {
  const lista = $("#lista-atividades");
  lista.replaceChildren();

  state.atividades.forEach((a) => {
    const li = document.createElement("li");
    const texto = document.createElement("span");
    texto.textContent = a.texto;
    const quando = document.createElement("span");
    quando.className = "activity__time";
    quando.textContent = a.quando;
    li.append(texto, quando);
    lista.append(li);
  });
}

// ---------- Atividades do sistema (preparação visual da auditoria) ----------
function renderAuditoria() {
  const corpo = $("#auditoria-body");
  corpo.replaceChildren();

  ADMIN_MOCK.auditoria.forEach((a) => {
    const tr = document.createElement("tr");
    tr.append(
      criarCelula("Data/Hora", a.data),
      criarCelula("Usuário", a.usuario),
      criarCelula("Ação", a.acao),
      criarCelula("Descrição", a.descricao)
    );
    corpo.append(tr);
  });
}

// ---------- Fechar qualquer janela pelo botão "Cancelar" ----------
function prepararFechamentoDialogs() {
  document.querySelectorAll("[data-fechar-dialog]").forEach((botao) => {
    botao.addEventListener("click", () => botao.closest("dialog").close());
  });
}

// ---------- Início ----------
function iniciarPainelAdmin() {
  renderIndicadores();
  renderFuncionarios();
  renderPacientes();
  renderExames();
  renderAtividades();
  renderAuditoria();

  prepararFiltroFuncionarios();
  prepararNovoFuncionario();
  prepararConfirmacaoDesativacao();
  prepararNovoExame();
  prepararFechamentoDialogs();
}

if ($("#painel-admin")) {
  iniciarPainelAdmin();
}
