/* =========================================================
   pacientes-script.js - comportamento de INTERFACE da tela
   "Administrador → Pacientes".

   Lê e escreve em ADMIN_MOCK.pacientes (o mesmo array usado
   pelo relatório individual) e salva cada alteração com
   DataStore.save(), para que cadastros, edições e mudanças de
   status sobrevivam a um recarregamento e apareçam também no
   relatório do paciente e no Dashboard.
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

function formatarDataISO(iso) {
  if (!iso) return "—";
  return iso.split("-").reverse().join("/");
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

// Só dígitos, usado para comparar CPF digitado sem pontuação
function apenasDigitos(texto) { return (texto || "").replace(/\D/g, ""); }

// "11122233344" -> "111.222.333-44" (só reformata; não valida dígito verificador)
function formatarCPF(digitos) {
  if (digitos.length !== 11) return digitos;
  return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
}

function emailValido(email) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email); }
function cpfValido(cpf) { return apenasDigitos(cpf).length === 11; }

// ---------- Estado ----------
const state = {
  pacientes: ADMIN_MOCK.pacientes,   // mesma referência: alterações aqui valem para o relatório e o Dashboard
  busca: "",
  filtro: "TODOS",
  proximoId: Math.max(0, ...ADMIN_MOCK.pacientes.map((p) => p.id)) + 1,
  pacienteParaAlterar: null,
  pacienteEditando: null   // null = cadastrando um novo; caso contrário, é o paciente sendo editado
};

function pacientesFiltrados() {
  const buscaTexto = state.busca.trim().toLowerCase();
  const buscaDigitos = apenasDigitos(state.busca);

  return state.pacientes.filter((p) => {
    const bateStatus = state.filtro === "TODOS" || p.status === state.filtro;
    if (!bateStatus) return false;

    if (!buscaTexto) return true;
    const bateNome = p.nome.toLowerCase().includes(buscaTexto);
    const bateCpf = buscaDigitos.length > 0 && apenasDigitos(p.cpf).includes(buscaDigitos);
    return bateNome || bateCpf;
  });
}

function renderPacientes() {
  const corpo = $("#pacientes-body");
  corpo.replaceChildren();

  const lista = pacientesFiltrados();
  lista.forEach((p) => {
    const tr = document.createElement("tr");
    tr.dataset.status = p.status;
    tr.append(
      criarCelula("Nome", p.nome),
      criarCelula("CPF", p.cpf),
      criarCelula("Email", p.email || "—"),
      criarCelula("Telefone", p.telefone)
    );

    const tdStatus = document.createElement("td");
    tdStatus.dataset.label = "Status";
    tdStatus.append(criarBadgeStatus(p.status));
    tr.append(tdStatus);

    tr.append(criarCelula("Data de cadastro", formatarDataISO(p.dataCadastro)));

    const tdAcoes = document.createElement("td");
    tdAcoes.dataset.label = "Ações";
    const grupo = document.createElement("div");
    grupo.className = "cell-actions";

    const btnVisualizar = document.createElement("button");
    btnVisualizar.type = "button";
    btnVisualizar.className = "btn btn--outline btn--sm";
    btnVisualizar.textContent = "Visualizar";
    btnVisualizar.addEventListener("click", () => mostrarAviso(`${p.nome}: CPF ${p.cpf}, telefone ${p.telefone}.`));
    grupo.append(btnVisualizar);

    const linkGerenciar = document.createElement("a");
    linkGerenciar.className = "btn btn--outline btn--sm";
    linkGerenciar.href = `relatorio-paciente.html?id=${p.id}`;
    linkGerenciar.textContent = "Gerenciar";
    grupo.append(linkGerenciar);

    const btnEditar = document.createElement("button");
    btnEditar.type = "button";
    btnEditar.className = "btn btn--outline btn--sm";
    btnEditar.textContent = "Editar";
    btnEditar.addEventListener("click", () => abrirEdicaoPaciente(p));
    grupo.append(btnEditar);

    const btnStatus = document.createElement("button");
    btnStatus.type = "button";
    btnStatus.className = p.status === "ATIVO" ? "btn btn--outline-danger btn--sm" : "btn btn--primary btn--sm";
    btnStatus.textContent = p.status === "ATIVO" ? "Desativar" : "Ativar";
    btnStatus.addEventListener("click", () => pedirConfirmacaoStatus(p));
    grupo.append(btnStatus);

    tdAcoes.append(grupo);
    tr.append(tdAcoes);
    corpo.append(tr);
  });

  $("#pacientes-vazio").hidden = lista.length > 0;
}

// ---------- Busca e filtro ----------
function prepararBuscaEFiltro() {
  $("#busca-paciente").addEventListener("input", (evento) => {
    state.busca = evento.target.value;
    renderPacientes();
  });

  $("#filtro-pacientes").addEventListener("click", (evento) => {
    const botao = evento.target.closest(".tab");
    if (!botao) return;
    state.filtro = botao.dataset.filtro;
    document.querySelectorAll("#filtro-pacientes .tab").forEach((t) => t.setAttribute("aria-pressed", String(t === botao)));
    renderPacientes();
  });

  $("#btn-limpar-filtros").addEventListener("click", () => {
    state.busca = "";
    state.filtro = "TODOS";
    $("#busca-paciente").value = "";
    document.querySelectorAll("#filtro-pacientes .tab").forEach((t) => t.setAttribute("aria-pressed", String(t.dataset.filtro === "TODOS")));
    renderPacientes();
    mostrarAviso("Filtros limpos.");
  });
}

// ---------- Cadastro e edição (mesmo formulário, dois modos) ----------
function limparErroFormulario() {
  const erro = $("#erro-paciente");
  erro.hidden = true;
  erro.innerHTML = "";
}

function mostrarErroFormulario(mensagens) {
  const erro = $("#erro-paciente");
  if (mensagens.length === 1) {
    erro.textContent = mensagens[0];
  } else {
    erro.innerHTML = "Corrija os itens abaixo:<ul>" + mensagens.map((m) => `<li>${m}</li>`).join("") + "</ul>";
  }
  erro.hidden = false;
}

function preencherFormularioPaciente(p) {
  $("#p-nome").value = p.nome;
  $("#p-cpf").value = p.cpf;
  $("#p-nascimento").value = p.dataNascimento || "";
  $("#p-sexo").value = p.sexo || "";
  $("#p-telefone").value = p.telefone || "";
  $("#p-email").value = p.email || "";
  const end = p.endereco || {};
  $("#p-logradouro").value = end.logradouro || "";
  $("#p-numero").value = end.numero || "";
  $("#p-complemento").value = end.complemento || "";
  $("#p-bairro").value = end.bairro || "";
  $("#p-cidade").value = end.cidade || "";
  $("#p-estado").value = end.estado || "";
  $("#p-cep").value = end.cep || "";
}

function abrirCadastroPaciente() {
  state.pacienteEditando = null;
  limparErroFormulario();
  $("#form-paciente").reset();
  $("#dialog-paciente-title").textContent = "Novo paciente";
  $("#btn-salvar-paciente").textContent = "Cadastrar paciente";
  $("#dialog-paciente").showModal();
}

function abrirEdicaoPaciente(paciente) {
  state.pacienteEditando = paciente;
  limparErroFormulario();
  preencherFormularioPaciente(paciente);
  $("#dialog-paciente-title").textContent = `Editar paciente: ${paciente.nome}`;
  $("#btn-salvar-paciente").textContent = "Salvar alterações";
  $("#dialog-paciente").showModal();
}

// Valida os campos do formulário; retorna a lista de mensagens de erro (vazia = tudo certo)
function validarFormularioPaciente(idParaIgnorar) {
  const erros = [];
  const nome = $("#p-nome").value.trim();
  const cpf = $("#p-cpf").value.trim();
  const nascimento = $("#p-nascimento").value;
  const sexo = $("#p-sexo").value;
  const telefone = $("#p-telefone").value.trim();
  const email = $("#p-email").value.trim();

  if (!nome) erros.push("Informe o nome completo.");
  if (!cpf) erros.push("Informe o CPF.");
  else if (!cpfValido(cpf)) erros.push("O CPF deve ter 11 dígitos (formato 000.000.000-00).");
  if (!nascimento) erros.push("Informe a data de nascimento.");
  if (!sexo) erros.push("Selecione o sexo.");
  if (!telefone) erros.push("Informe o telefone.");
  if (!email) erros.push("Informe o e-mail.");
  else if (!emailValido(email)) erros.push("Informe um e-mail em um formato válido.");

  if (cpf && cpfValido(cpf)) {
    const cpfDigitos = apenasDigitos(cpf);
    const duplicado = state.pacientes.some((p) => p.id !== idParaIgnorar && apenasDigitos(p.cpf) === cpfDigitos);
    if (duplicado) erros.push("Já existe um paciente cadastrado com este CPF.");
  }

  return erros;
}

function prepararFormularioPaciente() {
  $("#btn-novo-paciente").addEventListener("click", abrirCadastroPaciente);

  $("#form-paciente").addEventListener("submit", (evento) => {
    evento.preventDefault();

    const editando = state.pacienteEditando;
    const erros = validarFormularioPaciente(editando ? editando.id : null);
    if (erros.length > 0) {
      mostrarErroFormulario(erros);
      return;
    }
    limparErroFormulario();

    const cpfFormatado = formatarCPF(apenasDigitos($("#p-cpf").value.trim())) || $("#p-cpf").value.trim();
    const endereco = {
      logradouro: $("#p-logradouro").value.trim(), numero: $("#p-numero").value.trim(),
      complemento: $("#p-complemento").value.trim(), bairro: $("#p-bairro").value.trim(),
      cidade: $("#p-cidade").value.trim(), estado: $("#p-estado").value.trim().toUpperCase(),
      cep: $("#p-cep").value.trim()
    };

    if (editando) {
      editando.nome = $("#p-nome").value.trim();
      editando.cpf = cpfFormatado;
      editando.dataNascimento = $("#p-nascimento").value;
      editando.sexo = $("#p-sexo").value;
      editando.telefone = $("#p-telefone").value.trim();
      editando.email = $("#p-email").value.trim();
      editando.endereco = endereco;
      editando.ultimaAtualizacao = hojeISO();
      editando.historico = editando.historico || [];
      editando.historico.push({ data: agoraDataHora(), usuario: "Administrador", acao: "ATUALIZAÇÃO", descricao: "Dados cadastrais atualizados." });

      DataStore.save();
      renderPacientes();
      mostrarAviso("Paciente atualizado com sucesso.");
    } else {
      const novo = {
        id: state.proximoId++,
        nome: $("#p-nome").value.trim(),
        cpf: cpfFormatado,
        dataNascimento: $("#p-nascimento").value,
        sexo: $("#p-sexo").value,
        telefone: $("#p-telefone").value.trim(),
        email: $("#p-email").value.trim(),
        status: "ATIVO",
        dataCadastro: hojeISO(),
        ultimaAtualizacao: hojeISO(),
        endereco,
        historico: [{ data: agoraDataHora(), usuario: "Administrador", acao: "CADASTRO", descricao: "Paciente cadastrado no sistema." }]
      };
      state.pacientes.push(novo);

      DataStore.save();
      renderPacientes();
      mostrarAviso("Paciente cadastrado com sucesso.");
    }

    state.pacienteEditando = null;
    evento.target.reset();
    $("#dialog-paciente").close();
  });

  // Cancelar fecha sem salvar nada (o form só reflete no estado no "submit")
  $("#dialog-paciente").addEventListener("close", () => {
    limparErroFormulario();
    state.pacienteEditando = null;
  });
}

// ---------- Ativar/desativar ----------
function pedirConfirmacaoStatus(paciente) {
  state.pacienteParaAlterar = paciente;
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
    const paciente = state.pacienteParaAlterar;
    if (!paciente) return;

    const vaiDesativar = paciente.status === "ATIVO";
    paciente.status = vaiDesativar ? "INATIVO" : "ATIVO";
    paciente.ultimaAtualizacao = hojeISO();
    paciente.historico = paciente.historico || [];
    paciente.historico.push({
      data: agoraDataHora(), usuario: "Administrador",
      acao: vaiDesativar ? "DESATIVAÇÃO" : "ATIVAÇÃO",
      descricao: vaiDesativar ? `Paciente desativado pelo administrador.` : `Paciente reativado pelo administrador.`
    });
    DataStore.save();

    renderPacientes();
    mostrarAviso(vaiDesativar ? "Paciente desativado com sucesso." : "Paciente ativado com sucesso.");
    $("#dialog-confirmar").close();
    state.pacienteParaAlterar = null;
  });

  document.querySelectorAll("[data-fechar-dialog]").forEach((botao) => {
    botao.addEventListener("click", () => botao.closest("dialog").close());
  });
}

// ---------- Início ----------
if ($("#pagina-pacientes")) {
  renderPacientes();
  prepararBuscaEFiltro();
  prepararFormularioPaciente();
  prepararConfirmacaoStatus();
}
