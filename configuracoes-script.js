/* =========================================================
   configuracoes-script.js - comportamento de INTERFACE da tela
   "Administrador → Configurações".

   Só existe nesta página (não é lido por nenhuma outra tela),
   por isso guarda seus próprios valores de exemplo aqui, em vez
   de colocá-los em admin-mock-data.js. Nada é salvo de verdade:
   ao recarregar a página, os valores voltam aos padrões abaixo.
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

// Valores de exemplo exibidos ao abrir a página
const CONFIG_PADRAO = {
  nomeClinica: "HealtPro Diagnósticos", cnpj: "12.345.678/0001-90",
  emailClinica: "contato@healtpro.com", telefoneClinica: "(14) 3622-1000",
  enderecoClinica: "Rua das Flores, 500", cidadeClinica: "Jaú", estadoClinica: "SP",
  nomeSistema: "HealtPro", fuso: "America/Sao_Paulo", formatoData: "dd/mm/aaaa", idioma: "pt-BR",
  notifEmail: true, notifResultados: true, notifAgendamentos: false,
  sessao: "30", confirmarAcoes: true, registroAtividades: true
};

function preencherFormulario(valores) {
  $("#c-nome-clinica").value = valores.nomeClinica;
  $("#c-cnpj").value = valores.cnpj;
  $("#c-email-clinica").value = valores.emailClinica;
  $("#c-telefone-clinica").value = valores.telefoneClinica;
  $("#c-endereco-clinica").value = valores.enderecoClinica;
  $("#c-cidade-clinica").value = valores.cidadeClinica;
  $("#c-estado-clinica").value = valores.estadoClinica;

  $("#c-nome-sistema").value = valores.nomeSistema;
  $("#c-fuso").value = valores.fuso;
  $("#c-formato-data").value = valores.formatoData;
  $("#c-idioma").value = valores.idioma;

  $("#c-notif-email").checked = valores.notifEmail;
  $("#c-notif-resultados").checked = valores.notifResultados;
  $("#c-notif-agendamentos").checked = valores.notifAgendamentos;

  $("#c-sessao").value = valores.sessao;
  $("#c-confirmar-acoes").checked = valores.confirmarAcoes;
  $("#c-registro-atividades").checked = valores.registroAtividades;
}

function lerFormulario() {
  return {
    nomeClinica: $("#c-nome-clinica").value.trim(),
    cnpj: $("#c-cnpj").value.trim(),
    emailClinica: $("#c-email-clinica").value.trim(),
    telefoneClinica: $("#c-telefone-clinica").value.trim(),
    enderecoClinica: $("#c-endereco-clinica").value.trim(),
    cidadeClinica: $("#c-cidade-clinica").value.trim(),
    estadoClinica: $("#c-estado-clinica").value.trim().toUpperCase(),
    nomeSistema: $("#c-nome-sistema").value.trim(),
    fuso: $("#c-fuso").value,
    formatoData: $("#c-formato-data").value,
    idioma: $("#c-idioma").value,
    notifEmail: $("#c-notif-email").checked,
    notifResultados: $("#c-notif-resultados").checked,
    notifAgendamentos: $("#c-notif-agendamentos").checked,
    sessao: $("#c-sessao").value,
    confirmarAcoes: $("#c-confirmar-acoes").checked,
    registroAtividades: $("#c-registro-atividades").checked
  };
}

function atualizarPreview(valores) {
  $("#preview-config").textContent =
    `Clínica "${valores.nomeClinica}" · Sistema "${valores.nomeSistema}" · ` +
    `Sessão expira em ${valores.sessao} minutos · Salvo agora.`;
}

function prepararFormulario() {
  $("#form-configuracoes").addEventListener("submit", (evento) => {
    evento.preventDefault();
    const valores = lerFormulario();
    atualizarPreview(valores);
    mostrarAviso("Configurações salvas com sucesso.");
    // Nada é persistido: os valores só continuam na tela enquanto a página estiver aberta.
  });
}

preencherFormulario(CONFIG_PADRAO);
prepararFormulario();
