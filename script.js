/* =========================================================
   script.js - comportamento de INTERFACE

   Aqui não há regra de banco de dados nem chamada de API.
   Tudo o que muda a tela passa por "state" (o estado atual).
   Depois, em vez de ler MOCK, o state será preenchido pela API.
   ========================================================= */

// ---------- Utilitários ----------
const $ = (seletor) => document.querySelector(seletor);

// "2026-09-25" -> "25/09/2026"
function formatarData(iso) {
  return iso.split("-").reverse().join("/");
}

// Data de hoje no fuso local, no formato "AAAA-MM-DD"
function hojeISO() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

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

// Cria <option> sem montar HTML em texto (textContent evita injetar código)
function criarOpcao(valor, texto) {
  const opt = document.createElement("option");
  opt.value = valor;
  opt.textContent = texto;
  return opt;
}

// ---------- Estado da tela ----------
const state = {
  agendamentos: MOCK.resumo.agendamentos,
  pacientes: MOCK.resumo.pacientes,
  pendentes: [...MOCK.resultadosPendentes],
  atividades: [...MOCK.atividades],
  pendenteAberto: null   // resultado que está aberto na janela
};

// ---------- Desenhar na tela ----------
function renderResumo() {
  $("#count-agendamentos").textContent = state.agendamentos;
  $("#count-pacientes").textContent = state.pacientes;
  $("#count-pendentes").textContent = state.pendentes.length;
}

function criarCelula(rotulo, texto) {
  const td = document.createElement("td");
  td.dataset.label = rotulo;   // usado pelo CSS no celular
  td.textContent = texto;
  return td;
}

function renderPendentes() {
  const corpo = $("#pendentes-body");
  corpo.replaceChildren();

  state.pendentes.forEach((item) => {
    const tr = document.createElement("tr");
    tr.append(
      criarCelula("Paciente", item.paciente),
      criarCelula("Exame", item.exame),
      criarCelula("Data", item.data)
    );

    const tdAcao = document.createElement("td");
    tdAcao.dataset.label = "Ação";
    const botao = document.createElement("button");
    botao.type = "button";
    botao.className = "btn btn--outline btn--sm";
    botao.textContent = "Inserir resultado";
    botao.addEventListener("click", () => abrirJanelaResultado(item));
    tdAcao.append(botao);

    tr.append(tdAcao);
    corpo.append(tr);
  });

  // Mensagem quando não sobra nada
  $("#pendentes-vazio").hidden = state.pendentes.length > 0;
}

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

function registrarAtividade(texto) {
  state.atividades.unshift({ texto, quando: "Agora" });
  state.atividades = state.atividades.slice(0, 5);   // guarda só as 5 últimas
  renderAtividades();
}

// ---------- Formulário: novo agendamento ----------
function prepararFormularioAgendamento() {
  const form = $("#form-agendamento");

  MOCK.pacientes.forEach((p) => $("#ag-paciente").append(criarOpcao(p.id, p.nome)));
  MOCK.exames.forEach((e) => $("#ag-exame").append(criarOpcao(e, e)));
  MOCK.horarios.forEach((h) => $("#ag-horario").append(criarOpcao(h, h)));

  $("#ag-data").min = hojeISO();   // não permite datas passadas

  form.addEventListener("submit", (evento) => {
    // O navegador já bloqueou o envio se faltou campo obrigatório
    evento.preventDefault();

    const dados = new FormData(form);
    const paciente = MOCK.pacientes.find((p) => String(p.id) === dados.get("paciente"));

    state.agendamentos += 1;
    renderResumo();
    registrarAtividade(`Agendamento criado: ${paciente.nome}, ${dados.get("exame")}`);
    mostrarAviso(
      `Agendamento realizado com sucesso para ${formatarData(dados.get("data"))} às ${dados.get("horario")}.`
    );
    form.reset();
  });
}

// ---------- Janela: inserir resultado ----------
function abrirJanelaResultado(item) {
  state.pendenteAberto = item;
  $("#res-paciente").value = item.paciente;
  $("#res-exame").value = item.exame;
  $("#res-data").value = item.data;
  $("#res-texto").value = "";
  $("#dialog-resultado").showModal();
}

function prepararJanelaResultado() {
  const janela = $("#dialog-resultado");

  $("#btn-fechar-resultado").addEventListener("click", () => janela.close());

  $("#form-resultado").addEventListener("submit", (evento) => {
    evento.preventDefault();
    const item = state.pendenteAberto;

    // Sai da lista de pendentes (por enquanto só na tela, nada é salvo)
    state.pendentes = state.pendentes.filter((p) => p.id !== item.id);
    renderPendentes();
    renderResumo();
    registrarAtividade(`Resultado registrado: ${item.paciente}, ${item.exame}`);

    janela.close();
    mostrarAviso("Resultado publicado com sucesso.");
  });
}

// ---------- Início ----------
function iniciarPainelFuncionario() {
  $("#nome-funcionario").textContent = `Olá, ${MOCK.funcionario.nome}!`;
  renderResumo();
  renderPendentes();
  renderAtividades();
  prepararFormularioAgendamento();
  prepararJanelaResultado();
}

// Só roda se estivermos na página do funcionário
if ($("#painel-funcionario")) {
  iniciarPainelFuncionario();
}
