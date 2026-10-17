/* =========================================================
   login-script.js - comportamento de INTERFACE do login

   Fica em arquivo próprio porque é responsabilidade diferente
   de script.js (funcionário) e admin-script.js (administrador).

   NADA aqui é segurança real: é só uma lista fixa de usuários
   para simular o fluxo antes do back-end existir. Quando a API
   estiver pronta, esta lista some e entra uma chamada a ela.
   ========================================================= */

const $ = (seletor) => document.querySelector(seletor);

// ---------- Usuários mockados (SOMENTE para demonstração) ----------
const USUARIOS_MOCK = [
  { email: "paciente@healtpro.com",    senha: "123456", tipo: "PACIENTE",      destino: "index.html" },
  { email: "funcionario@healtpro.com", senha: "123456", tipo: "FUNCIONARIO",   destino: "funcionario.html" },
  { email: "admin@healtpro.com",       senha: "123456", tipo: "ADMINISTRADOR", destino: "administrador.html" }
];

function mostrarErro(mensagem) {
  const erro = $("#erro-login");
  erro.textContent = mensagem;
  erro.hidden = false;
}

function esconderErro() {
  $("#erro-login").hidden = true;
}

// ---------- Mostrar/ocultar senha ----------
function prepararMostrarSenha() {
  const botao = $("#btn-mostrar-senha");
  const campo = $("#login-senha");

  botao.addEventListener("click", () => {
    const vaiMostrar = campo.type === "password";
    campo.type = vaiMostrar ? "text" : "password";
    botao.setAttribute("aria-pressed", String(vaiMostrar));
    botao.setAttribute("aria-label", vaiMostrar ? "Ocultar senha" : "Mostrar senha");
    botao.textContent = vaiMostrar ? "🙈" : "👁";
  });
}

// ---------- Envio do formulário ----------
function prepararFormulario() {
  $("#form-login").addEventListener("submit", (evento) => {
    evento.preventDefault();
    esconderErro();

    const usuario = $("#login-usuario").value.trim();
    const senha = $("#login-senha").value;

    // Validação simples: nenhum campo pode ficar vazio
    if (!usuario || !senha) {
      mostrarErro("Preencha e-mail/CPF e senha para continuar.");
      return;
    }

    const encontrado = USUARIOS_MOCK.find(
      (u) => u.email.toLowerCase() === usuario.toLowerCase() && u.senha === senha
    );

    if (!encontrado) {
      mostrarErro("Usuário ou senha inválidos.");
      return;
    }

    // Credenciais corretas: redireciona conforme o tipo de usuário.
    // Isso é só navegação de protótipo - a verificação real de
    // permissão será feita depois no back-end.
    window.location.href = encontrado.destino;
  });
}

// ---------- Esqueci minha senha ----------
function prepararEsqueciSenha() {
  const dialog = $("#dialog-esqueci");

  $("#link-esqueci").addEventListener("click", (evento) => {
    evento.preventDefault();
    dialog.showModal();
  });

  document.querySelectorAll("[data-fechar-dialog]").forEach((botao) => {
    botao.addEventListener("click", () => botao.closest("dialog").close());
  });
}

// ---------- Início ----------
if ($("#form-login")) {
  prepararMostrarSenha();
  prepararFormulario();
  prepararEsqueciSenha();
}
