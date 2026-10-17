/* =========================================================
   data-store.js - camada compartilhada de dados do protótipo

   Carregar DEPOIS de admin-mock-data.js (que define os dados
   iniciais em ADMIN_MOCK_SEED) e ANTES de qualquer script de
   página (pacientes-script.js, funcionarios-script.js, etc.).

   O que este arquivo faz:
   - Na primeira vez que o sistema é aberto neste navegador, usa
     os dados de exemplo de admin-mock-data.js e os salva no
     localStorage.
   - Nas vezes seguintes, lê o que já está salvo em vez de
     recomeçar do zero - assim um cadastro feito em pacientes.html
     continua lá depois de recarregar a página ou abrir
     relatorio-paciente.html.
   - Expõe a variável global ADMIN_MOCK (igual antes), agora
     carregada a partir do localStorage quando disponível, e a
     função DataStore.save() para gravar alterações.

   Nada disso é um banco de dados de verdade: é só uma forma do
   protótipo "lembrar" o que foi feito nesta sessão do navegador,
   até existir uma API de verdade.
   ========================================================= */

const HEALTPRO_STORAGE_KEY = "healtpro:admin-data";
const HEALTPRO_STORAGE_VERSAO = 1;

// Copia profunda simples (os dados aqui são só texto/número/array/objeto)
function healtproClonar(valor) {
  return valor ? JSON.parse(JSON.stringify(valor)) : valor;
}

function healtproCarregarDados() {
  const semente = (typeof ADMIN_MOCK_SEED !== "undefined") ? ADMIN_MOCK_SEED : null;

  let bruto;
  try {
    bruto = window.localStorage.getItem(HEALTPRO_STORAGE_KEY);
  } catch (erro) {
    // localStorage indisponível (modo privado, navegador bloqueando, etc.):
    // segue com os dados de exemplo só nesta sessão, sem travar a página.
    console.warn("HealtPro: localStorage indisponível; usando os dados de exemplo apenas nesta sessão.", erro);
    return healtproClonar(semente) || {};
  }

  if (!bruto) {
    // Primeira vez neste navegador: grava os dados de exemplo para as próximas visitas.
    if (semente) healtproSalvarDados(semente, false);
    return healtproClonar(semente) || {};
  }

  try {
    const salvo = JSON.parse(bruto);
    if (!salvo || typeof salvo !== "object" || salvo.versao !== HEALTPRO_STORAGE_VERSAO || !salvo.dados) {
      throw new Error("formato de dados salvo não é compatível com esta versão do HealtPro");
    }
    return salvo.dados;
  } catch (erro) {
    // Dado salvo corrompido ou de um formato antigo incompatível: preserva o que havia
    // (para não apagar nada silenciosamente) e recomeça dos dados de exemplo.
    console.warn("HealtPro: não foi possível ler os dados salvos; mantendo uma cópia e usando os dados de exemplo.", erro);
    try { window.localStorage.setItem(HEALTPRO_STORAGE_KEY + ":backup-incompativel", bruto); } catch (e) { /* melhor esforço */ }
    if (semente) healtproSalvarDados(semente, false);
    return healtproClonar(semente) || {};
  }
}

function healtproSalvarDados(dados, avisarFalha) {
  try {
    window.localStorage.setItem(HEALTPRO_STORAGE_KEY, JSON.stringify({ versao: HEALTPRO_STORAGE_VERSAO, dados }));
    return true;
  } catch (erro) {
    console.warn("HealtPro: não foi possível salvar os dados neste navegador (armazenamento indisponível ou cheio).", erro);
    if (avisarFalha !== false) {
      // A própria página decide como mostrar isso (ver o listener de toast logo abaixo).
      window.dispatchEvent(new CustomEvent("healtpro:erro-armazenamento", { detail: erro }));
    }
    return false;
  }
}

// Dados que todas as páginas administrativas usam - carregados uma vez, aqui.
const ADMIN_MOCK = healtproCarregarDados();

const DataStore = {
  // Chame depois de qualquer alteração em ADMIN_MOCK (novo cadastro, edição,
  // ativar/desativar) para que a mudança sobreviva a um recarregamento de
  // página e apareça em outras telas administrativas.
  save() {
    return healtproSalvarDados(ADMIN_MOCK);
  },
  // Apaga os dados salvos neste navegador; a próxima página aberta volta a
  // usar os dados de exemplo originais. Não é usado automaticamente - é só
  // uma ferramenta disponível caso seja necessário "reiniciar" o protótipo.
  reset() {
    try {
      window.localStorage.removeItem(HEALTPRO_STORAGE_KEY);
      return true;
    } catch (erro) {
      console.warn("HealtPro: não foi possível limpar os dados salvos.", erro);
      return false;
    }
  }
};

// Mensagem discreta (sem travar nada) quando salvar falha - aparece no toast
// da página, se ela tiver um elemento #toast (todas as páginas administrativas têm).
window.addEventListener("healtpro:erro-armazenamento", () => {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = "Não foi possível salvar os dados neste navegador. As alterações desta sessão podem se perder ao recarregar a página.";
  toast.classList.add("toast--error");
  toast.hidden = false;
  setTimeout(() => { toast.hidden = true; }, 5000);
});
