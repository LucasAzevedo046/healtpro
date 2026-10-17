/* =========================================================
   mock-data.js - DADOS DE EXEMPLO (só para o protótipo)

   Este arquivo existe para ser APAGADO depois.
   Quando o back-end existir, estes dados virão da API
   (ASP.NET Core -> MySQL) e o script.js só trocará
   "MOCK.algo" por uma chamada à API.
   ========================================================= */

const MOCK = {
  funcionario: { nome: "Carlos" },

  // Totais mostrados nos cards (o de pendentes é calculado pela lista abaixo)
  resumo: { agendamentos: 12, pacientes: 24 },

  pacientes: [
    { id: 1, nome: "João da Silva" },
    { id: 2, nome: "Maria Souza" },
    { id: 3, nome: "Ana Lima" },
    { id: 4, nome: "Lucas Azevedo" }
  ],

  exames: ["Hemograma", "Glicemia", "Colesterol", "Exame cardiológico"],

  horarios: [
    "08:00", "08:30", "09:00", "09:30", "10:00",
    "14:00", "14:30", "15:00", "15:30", "16:00"
  ],

  resultadosPendentes: [
    { id: 101, paciente: "João da Silva",  exame: "Hemograma",          data: "25/09/2026" },
    { id: 102, paciente: "Maria Souza",    exame: "Glicemia",           data: "25/09/2026" },
    { id: 103, paciente: "Ana Lima",       exame: "Colesterol",         data: "24/09/2026" },
    { id: 104, paciente: "Lucas Azevedo",  exame: "Exame cardiológico", data: "24/09/2026" },
    { id: 105, paciente: "Pedro Nunes",    exame: "Hemograma",          data: "23/09/2026" }
  ],

  atividades: [
    { texto: "Resultado registrado: Maria Souza, Glicemia", quando: "Hoje, 09:40" },
    { texto: "Paciente consultado: João da Silva",           quando: "Hoje, 09:15" },
    { texto: "Agendamento criado: Ana Lima, Colesterol",     quando: "Ontem, 16:50" }
  ]
};
