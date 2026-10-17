/* =========================================================
   funcionarios-script.js - comportamento de INTERFACE da tela
   "Administrador → Funcionários".

   Lê e escreve em ADMIN_MOCK.funcionarios (o mesmo array que o
   perfil individual e o Dashboard usam) e salva cada alteração
   com DataStore.save(), para que cadastros, edições e mudanças
   de status sobrevivam a um recarregamento e apareçam em todas
   as telas.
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

function apenasDigitos(texto) { return (texto || "").replace(/\D/g, ""); }
function formatarCPF(digitos) {
  if (digitos.length !== 11) return digitos;
  return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
}
function emailValido(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
function cpfValido(cpf) { return apenasDigitos(cpf).length === 11; }

// ---------- Estado ----------
const state = {
  funcionarios: ADMIN_MOCK.funcionarios,
  busca: "",
  filtro: "TODOS",
  proximoId: Math.max(0, ...ADMIN_MOCK.funcionarios.map((f) => f.id)) + 1,
  funcionarioParaAlterar: null,
  funcionarioEditando: null
};

function funcionariosFiltrados() {
  const busca = state.busca.trim().toLowerCase();
  return state.funcionarios.filter((f) => {
    const bateStatus = state.filtro === "TODOS" || f.status === state.filtro;
    if (!bateStatus) return false;
    if (!busca) return true;
    return f.nome.toLowerCase().includes(busca) || f.cargo.toLowerCase().includes(busca);
  });
}

function renderFuncionarios() {
  const corpo = $("#funcionarios-body");
  corpo.replaceChildren();

  const lista = funcionariosFiltrados();
  lista.forEach((f) => {
    const tr = document.createElement("tr");
    tr.dataset.status = f.status;
    tr.append(criarCelula("Nome", f.nome), criarCelula("Cargo", f.cargo), criarCelula("Setor", f.setor || "—"));

    const tdStatus = document.createElement("td");
    tdStatus.dataset.label = "Status";
    tdStatus.append(criarBadgeStatus(f.status));
    tr.append(tdStatus);

    const tdAcoes = document.createElement("td");
    tdAcoes.dataset.label = "Ações";
    const grupo = document.createElement("div");
    grupo.className = "cell-actions";

    const linkGerenciar = document.createElement("a");
    linkGerenciar.className = "btn btn--outline btn--sm";
    linkGerenciar.href = `funcionario-detalhes.html?id=${f.id}`;
    linkGerenciar.textContent = "Gerenciar";
    grupo.append(linkGerenciar);

    const btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.className = "btn btn--outline btn--sm";
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", () => abrirEdicaoFuncionario(f));
    grupo.append(btnEditar);

    const btnStatus = document.createElement("button");
    btnStatus.type = "button";
    btnStatus.className = f.status === "ATIVO" ? "btn btn--outline-danger btn--sm" : "btn btn--primary btn--sm";
    btnStatus.textContent = f.status === "ATIVO" ? "Desativar" : "Ativar";
    btnStatus.addEventListener("click", () => pedirConfirmacaoStatus(f));
    grupo.append(btnStatus);

    tdAcoes.append(grupo);
    tr.append(tdAcoes);
    corpo.append(tr);
  });

  $("#funcionarios-vazio").hidden = lista.length > 0;
}

// ---------- Busca e filtro ----------
function prepararBuscaEFiltro() {
  $("#busca-funcionario").addEventListener("input", (evento) => {
    state.busca = evento.target.value;
    renderFuncionarios();
  });

  $("#filtro-funcionarios").addEventListener("click", (evento) => {
    const botao = evento.target.closest(".tab");
    if (!botao) return;
    state.filtro = botao.dataset.filtro;
    document.querySelectorAll("#filtro-funcionarios .tab").forEach((t) => t.setAttribute("aria-pressed", String(t === botao)));
    renderFuncionarios();
  });

  $("#btn-limpar-filtros").addEventListener("click", () => {
    state.busca = "";
    state.filtro = "TODOS";
    $("#busca-funcionario").value = "";
    document.querySelectorAll("#filtro-funcionarios .tab").forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.filtro === "TODOS")));
    renderFuncionarios();
    mostrarAviso("Filtros limpos.");
  });
}

// ---------- Cadastro e edição (mesmo formulário, dois modos) ----------
function limparErroFormulario() {
  const erro = $("#erro-funcionario");
  erro.hidden = true;
  erro.innerHTML = "";
}

function mostrarErroFormulario(mensagens) {
  const erro = $("#erro-funcionario");
  if (mensagens.length === 1) {
    erro.textContent = mensagens[0];
  } else {
    erro.innerHTML = "Corrija os itens abaixo:<ul>" + mensagens.map((m) => `<li>${m}</li>`).join("") + "</ul>";
  }
  erro.hidden = false;
}

function preencherFormularioFuncionario(f) {
  $("#f-nome").value = f.nome;
  $("#f-cpf").value = f.cpf || "";
  $("#f-email").value = f.email || "";
  $("#f-telefone").value = f.telefone || "";
  $("#f-cargo").value = f.cargo;
  $("#f-setor").value = f.setor || "";
  $("#f-admissao").value = f.dataAdmissao || "";
}

function abrirCadastroFuncionario() {
  state.funcionarioEditando = null;
  limparErroFormulario();
  $("#form-funcionario").reset();
  $("#dialog-func-title").textContent = "Novo funcionário";
  $("#btn-salvar-funcionario").textContent = "Cadastrar funcionário";
  $("#dialog-funcionario").showModal();
}

function abrirEdicaoFuncionario(funcionario) {
  state.funcionarioEditando = funcionario;
  limparErroFormulario();
  preencherFormularioFuncionario(funcionario);
  $("#dialog-func-title").textContent = `Editar funcionário: ${funcionario.nome}`;
  $("#btn-salvar-funcionario").textContent = "Salvar alterações";
  $("#dialog-funcionario").showModal();
}

function validarFormularioFuncionario(idParaIgnorar) {
  const erros = [];
  const nome = $("#f-nome").value.trim();
  const cpf = $("#f-cpf").value.trim();
  const email = $("#f-email").value.trim();
  const telefone = $("#f-telefone").value.trim();
  const cargo = $("#f-cargo").value.trim();
  const admissao = $("#f-admissao").value;

  if (!nome) erros.push("Informe o nome completo.");
  if (!cpf) erros.push("Informe o CPF.");
  else if (!cpfValido(cpf)) erros.push("O CPF deve ter 11 dígitos (formato 000.000.000-00).");
  if (!email) erros.push("Informe o e-mail.");
  else if (!emailValido(email)) erros.push("Informe um e-mail em um formato válido.");
  if (!telefone) erros.push("Informe o telefone.");
  if (!cargo) erros.push("Informe o cargo.");
  if (!admissao) erros.push("Informe a data de admissão.");

  if (cpf && cpfValido(cpf)) {
    const cpfDigitos = apenasDigitos(cpf);
    if (state.funcionarios.some((f) => f.id !== idParaIgnorar && apenasDigitos(f.cpf || "") === cpfDigitos)) {
      erros.push("Já existe um funcionário cadastrado com este CPF.");
    }
  }
  if (email && emailValido(email)) {
    const emailMinusculo = email.toLowerCase();
    if (state.funcionarios.some((f) => f.id !== idParaIgnorar && (f.email || "").toLowerCase() === emailMinusculo)) {
      erros.push("Já existe um funcionário cadastrado com este e-mail.");
    }
  }

  return erros;
}

function prepararFormularioFuncionario() {
  $("#btn-novo-funcionario").addEventListener("click", abrirCadastroFuncionario);

  $("#form-funcionario").addEventListener("submit", (evento) => {
    evento.preventDefault();

    const editando = state.funcionarioEditando;
    const erros = validarFormularioFuncionario(editando ? editando.id : null);
    if (erros.length > 0) {
      mostrarErroFormulario(erros);
      return;
    }
    limparErroFormulario();

    const cpfFormatado = formatarCPF(apenasDigitos($("#f-cpf").value.trim())) || $("#f-cpf").value.trim();

    if (editando) {
      editando.nome = $("#f-nome").value.trim();
      editando.cpf = cpfFormatado;
      editando.email = $("#f-email").value.trim();
      editando.telefone = $("#f-telefone").value.trim();
      editando.cargo = $("#f-cargo").value.trim();
      editando.setor = $("#f-setor").value.trim();
      editando.dataAdmissao = $("#f-admissao").value;
      editando.historico = editando.historico || [];
      editando.historico.push({ data: agoraDataHora(), usuario: "Administrador", acao: "ATUALIZAÇÃO", descricao: "Dados cadastrais atualizados." });

      DataStore.save();
      renderFuncionarios();
      mostrarAviso("Funcionário atualizado com sucesso.");
    } else {
      const novo = {
        id: state.proximoId++,
        nome: $("#f-nome").value.trim(),
        cargo: $("#f-cargo").value.trim(),
        setor: $("#f-setor").value.trim(),
        status: "ATIVO",
        cpf: cpfFormatado,
        email: $("#f-email").value.trim(),
        telefone: $("#f-telefone").value.trim(),
        dataAdmissao: $("#f-admissao").value,
        indicadores: { agendamentos: 0, resultados: 0, pacientes: 0 },
        historico: [{ data: agoraDataHora(), usuario: "Administrador", acao: "CADASTRO", descricao: "Funcionário cadastrado no sistema." }]
      };
      state.funcionarios.push(novo);

      DataStore.save();
      renderFuncionarios();
      mostrarAviso("Funcionário cadastrado com sucesso.");
    }

    state.funcionarioEditando = null;
    evento.target.reset();
    $("#dialog-funcionario").close();
  });

  $("#dialog-funcionario").addEventListener("close", () => {
    limparErroFormulario();
    state.funcionarioEditando = null;
  });
}

// ---------- Ativar/desativar ----------
function pedirConfirmacaoStatus(funcionario) {
  state.funcionarioParaAlterar = funcionario;
  const vaiDesativar = funcionario.status === "ATIVO";
  $("#dialog-confirmar-title").textContent = vaiDesativar ? "Desativar funcionário" : "Ativar funcionário";
  $("#dialog-confirmar-texto").textContent = vaiDesativar
    ? `Tem certeza que deseja desativar ${funcionario.nome}? O histórico dele será mantido.`
    : `Tem certeza que deseja reativar ${funcionario.nome}?`;
  const btn = $("#btn-confirmar-status");
  btn.className = vaiDesativar ? "btn btn--outline-danger" : "btn btn--primary";
  btn.textContent = vaiDesativar ? "Desativar funcionário" : "Ativar funcionário";
  $("#dialog-confirmar").showModal();
}

function prepararConfirmacaoStatus() {
  $("#btn-confirmar-status").addEventListener("click", () => {
    const funcionario = state.funcionarioParaAlterar;
    if (!funcionario) return;

    const vaiDesativar = funcionario.status === "ATIVO";
    funcionario.status = vaiDesativar ? "INATIVO" : "ATIVO";
    if (vaiDesativar) funcionario.dataDesligamento = hojeISO();
    else delete funcionario.dataDesligamento;

    funcionario.historico = funcionario.historico || [];
    funcionario.historico.push({
      data: agoraDataHora(), usuario: "Administrador",
      acao: vaiDesativar ? "DESATIVAÇÃO" : "ATIVAÇÃO",
      descricao: vaiDesativar ? "Funcionário desativado pelo administrador." : "Funcionário reativado pelo administrador."
    });
    DataStore.save();

    renderFuncionarios();
    mostrarAviso(vaiDesativar ? "Funcionário desativado com sucesso." : "Funcionário ativado com sucesso.");
    $("#dialog-confirmar").close();
    state.funcionarioParaAlterar = null;
  });

  document.querySelectorAll("[data-fechar-dialog]").forEach((botao) => {
    botao.addEventListener("click", () => botao.closest("dialog").close());
  });
}

// ---------- Início ----------
if ($("#pagina-funcionarios")) {
  renderFuncionarios();
  prepararBuscaEFiltro();
  prepararFormularioFuncionario();
  prepararConfirmacaoStatus();
}
