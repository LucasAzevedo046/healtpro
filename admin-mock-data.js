/* =========================================================
   admin-mock-data.js - DADOS DE EXEMPLO do painel administrativo

   Fica separado do mock-data.js do funcionário de propósito:
   são áreas diferentes do sistema (perfis diferentes), então
   cada uma tem seus próprios dados de exemplo. Isso também
   evita conflito de nomes quando o back-end for ligado.

   IMPORTANTE: isto é só a SEMENTE (os dados da primeira visita).
   Quem monta a variável ADMIN_MOCK de verdade - a que as páginas
   usam - é o data-store.js, carregado logo depois deste arquivo.
   Ele decide se usa esta semente ou os dados já salvos no
   navegador. Carregue admin-mock-data.js, depois data-store.js,
   e só depois o script da página.
   ========================================================= */

const ADMIN_MOCK_SEED = {
  // Números mostrados nos 4 cards do topo
  indicadores: {
    pacientes: 342,
    exames: 87,
    agendamentos: 124
  },

  funcionarios: [
    {
      id: 1, nome: "João Silva", cargo: "Técnico de Laboratório", setor: "Laboratório", status: "ATIVO",
      cpf: "123.456.789-00", email: "joao.silva@healtpro.com", telefone: "(14) 99876-5432",
      dataAdmissao: "2024-03-10",
      indicadores: { agendamentos: 18, resultados: 42, pacientes: 65 },
      historico: [
        { data: "10/03/2024 09:00", acao: "CADASTRO",    descricao: "Funcionário cadastrado no sistema." },
        { data: "18/09/2026 14:15", acao: "AGENDAMENTO", descricao: "Registrou um novo agendamento para Ana Lima." },
        { data: "20/09/2026 09:40", acao: "RESULTADO",   descricao: "Publicou o resultado do exame de Maria Souza." }
      ]
    },
    {
      id: 2, nome: "Maria Souza", cargo: "Recepcionista", setor: "Recepção", status: "ATIVO",
      cpf: "234.567.890-11", email: "maria.souza@healtpro.com", telefone: "(14) 99765-4321",
      dataAdmissao: "2023-07-01",
      indicadores: { agendamentos: 154, resultados: 0, pacientes: 210 },
      historico: [
        { data: "01/07/2023 10:00", acao: "CADASTRO",    descricao: "Funcionária cadastrada no sistema." },
        { data: "21/09/2026 10:50", acao: "AGENDAMENTO", descricao: "Realizou um agendamento para João da Silva." }
      ]
    },
    {
      id: 3, nome: "Carlos Lima", cargo: "Analista", setor: "Laboratório", status: "ATIVO",
      cpf: "345.678.901-22", email: "carlos.lima@healtpro.com", telefone: "(14) 99654-3210",
      dataAdmissao: "2022-01-15",
      indicadores: { agendamentos: 5, resultados: 30, pacientes: 40 },
      historico: [
        { data: "15/01/2022 09:00", acao: "CADASTRO",  descricao: "Funcionário cadastrado no sistema." },
        { data: "19/09/2026 16:30", acao: "RESULTADO", descricao: "Publicou o resultado do exame de Lucas Azevedo." }
      ]
    },
    {
      id: 4, nome: "Paula Mendes", cargo: "Enfermeira", setor: "Clínica", status: "INATIVO",
      cpf: "456.789.012-33", email: "paula.mendes@healtpro.com", telefone: "(14) 99543-2109",
      dataAdmissao: "2021-05-20", dataDesligamento: "2026-08-01",
      indicadores: { agendamentos: 60, resultados: 0, pacientes: 95 },
      historico: [
        { data: "20/05/2021 09:00", acao: "CADASTRO",     descricao: "Funcionária cadastrada no sistema." },
        { data: "01/08/2026 11:00", acao: "DESATIVAÇÃO",  descricao: "Funcionária desativada pelo administrador." }
      ]
    }
  ],

  pacientes: [
    {
      id: 1, nome: "João da Silva", cpf: "111.222.333-44", telefone: "(14) 99111-2233", status: "ATIVO",
      email: "joao.silva@example.com", dataNascimento: "1988-04-12", sexo: "Masculino",
      endereco: { logradouro: "Rua das Palmeiras", numero: "120", complemento: "Apto 32", bairro: "Centro", cidade: "Jaú", estado: "SP", cep: "17201-000" },
      dataCadastro: "2026-01-15", ultimaAtualizacao: "2026-09-20",
      historico: [
        { data: "15/01/2026 10:00", usuario: "Administrador", acao: "CADASTRO",     descricao: "Paciente cadastrado no sistema." },
        { data: "20/09/2026 09:40", usuario: "João Silva",    acao: "RESULTADO",    descricao: "Resultado do Hemograma publicado." }
      ]
    },
    {
      id: 2, nome: "Maria Oliveira", cpf: "222.333.444-55", telefone: "(14) 99222-3344", status: "ATIVO",
      email: "maria.oliveira@example.com", dataNascimento: "1995-11-03", sexo: "Feminino",
      endereco: { logradouro: "Avenida Brasil", numero: "845", complemento: "", bairro: "Jardim São José", cidade: "Jaú", estado: "SP", cep: "17210-310" },
      dataCadastro: "2026-02-02", ultimaAtualizacao: "2026-09-25",
      historico: [
        { data: "02/02/2026 11:30", usuario: "Administrador", acao: "CADASTRO",  descricao: "Paciente cadastrada no sistema." },
        { data: "25/09/2026 09:40", usuario: "Maria Souza",   acao: "RESULTADO", descricao: "Resultado da Glicemia publicado." }
      ]
    },
    {
      id: 3, nome: "Carlos Santos", cpf: "333.444.555-66", telefone: "(14) 99333-4455", status: "ATIVO",
      email: "carlos.santos@example.com", dataNascimento: "1979-07-22", sexo: "Masculino",
      endereco: { logradouro: "Rua Sete de Setembro", numero: "58", complemento: "", bairro: "Vila Ferroviária", cidade: "Jaú", estado: "SP", cep: "17201-480" },
      dataCadastro: "2026-01-28", ultimaAtualizacao: "2026-09-28",
      historico: [
        { data: "28/01/2026 14:00", usuario: "Administrador", acao: "CADASTRO",     descricao: "Paciente cadastrado no sistema." },
        { data: "27/09/2026 10:15", usuario: "Carlos Lima",   acao: "AGENDAMENTO",  descricao: "Agendamento de Hemograma criado." }
      ]
    },
    {
      id: 4, nome: "Ana Pereira", cpf: "444.555.666-77", telefone: "(14) 99444-5566", status: "INATIVO",
      email: "ana.pereira@example.com", dataNascimento: "1990-02-18", sexo: "Feminino",
      endereco: { logradouro: "Rua Minas Gerais", numero: "230", complemento: "Casa 2", bairro: "Jardim Europa", cidade: "Jaú", estado: "SP", cep: "17214-050" },
      dataCadastro: "2025-11-10", ultimaAtualizacao: "2026-06-01",
      historico: [
        { data: "10/11/2025 09:00", usuario: "Administrador", acao: "CADASTRO",     descricao: "Paciente cadastrada no sistema." },
        { data: "01/06/2026 16:40", usuario: "Administrador", acao: "DESATIVAÇÃO",  descricao: "Paciente desativada a pedido (sem atendimentos pendentes)." }
      ]
    }
  ],

  exames: [
    {
      id: 1, codigo: "EX-001", nome: "Hemograma", categoria: "Laboratorial", tipo: "Exame de sangue",
      status: "ATIVO", dataCadastro: "2026-01-10", ultimaAtualizacao: "2026-08-15",
      descricao: "Avalia as células do sangue (hemácias, leucócitos e plaquetas), auxiliando no diagnóstico de anemias, infecções e outras alterações.",
      preparacao: "Jejum de 8 horas recomendado.", tempoEstimado: "10 minutos (coleta)", valor: "R$ 35,00",
      procedimento: {
        tipoColeta: "Punção venosa", materialColetado: "Sangue total (tubo EDTA)",
        localRealizacao: "Laboratório HealtPro - Unidade Central", jejum: "Recomendado (8h)",
        tempoMedioResultado: "24 horas", necessitaEncaminhamento: "Não",
        observacoes: "Evitar atividade física intensa nas 24h anteriores à coleta."
      },
      historico: [
        { data: "10/01/2026 09:00", usuario: "Administrador", acao: "CADASTRO",     descricao: "Exame cadastrado no sistema." },
        { data: "15/08/2026 14:20", usuario: "Administrador", acao: "ATUALIZAÇÃO",  descricao: "Tempo médio de resultado atualizado para 24 horas." },
        { data: "20/09/2026 09:40", usuario: "João Silva",    acao: "RESULTADO",    descricao: "Resultado publicado para João da Silva." }
      ]
    },
    {
      id: 2, codigo: "EX-002", nome: "Glicemia", categoria: "Laboratorial", tipo: "Exame de sangue",
      status: "ATIVO", dataCadastro: "2026-01-10", ultimaAtualizacao: "2026-07-02",
      descricao: "Mede a concentração de glicose no sangue, utilizada no diagnóstico e acompanhamento de diabetes.",
      preparacao: "Jejum de 8 a 12 horas.", tempoEstimado: "5 minutos (coleta)", valor: "R$ 20,00",
      procedimento: {
        tipoColeta: "Punção venosa", materialColetado: "Sangue total (tubo fluoreto)",
        localRealizacao: "Laboratório HealtPro - Unidade Central", jejum: "Obrigatório (8 a 12h)",
        tempoMedioResultado: "12 horas", necessitaEncaminhamento: "Não",
        observacoes: "Não ingerir líquidos além de água durante o jejum."
      },
      historico: [
        { data: "10/01/2026 09:00", usuario: "Administrador", acao: "CADASTRO",    descricao: "Exame cadastrado no sistema." },
        { data: "02/07/2026 11:10", usuario: "Administrador", acao: "ATUALIZAÇÃO", descricao: "Valor do exame atualizado." },
        { data: "25/09/2026 09:40", usuario: "Maria Souza",   acao: "RESULTADO",   descricao: "Resultado publicado para Maria Oliveira." }
      ]
    },
    {
      id: 3, codigo: "EX-003", nome: "Colesterol", categoria: "Laboratorial", tipo: "Exame de sangue",
      status: "ATIVO", dataCadastro: "2026-01-10", ultimaAtualizacao: "2026-06-18",
      descricao: "Mede os níveis de colesterol total e frações no sangue, utilizado na avaliação de risco cardiovascular.",
      preparacao: "Jejum de 12 horas.", tempoEstimado: "5 minutos (coleta)", valor: "R$ 28,00",
      procedimento: {
        tipoColeta: "Punção venosa", materialColetado: "Sangue total (tubo seco)",
        localRealizacao: "Laboratório HealtPro - Unidade Central", jejum: "Obrigatório (12h)",
        tempoMedioResultado: "24 horas", necessitaEncaminhamento: "Não",
        observacoes: "Evitar consumo de álcool nas 72h anteriores à coleta."
      },
      historico: [
        { data: "10/01/2026 09:00", usuario: "Administrador", acao: "CADASTRO",  descricao: "Exame cadastrado no sistema." },
        { data: "24/09/2026 11:00", usuario: "Carlos Lima",   acao: "RESULTADO", descricao: "Resultado publicado para Maria Oliveira." }
      ]
    },
    {
      id: 4, codigo: "EX-004", nome: "Urina", categoria: "Laboratorial", tipo: "Exame de urina",
      status: "ATIVO", dataCadastro: "2026-01-10", ultimaAtualizacao: "2026-05-05",
      descricao: "Exame de urina tipo I (EAS), utilizado para avaliar função renal e identificar infecções urinárias.",
      preparacao: "Não é necessário jejum. Higienizar a região antes da coleta.", tempoEstimado: "Coleta feita pelo paciente", valor: "R$ 18,00",
      procedimento: {
        tipoColeta: "Coleta de urina (jato médio)", materialColetado: "Urina (frasco estéril)",
        localRealizacao: "Coleta no banheiro do laboratório ou em casa", jejum: "Não necessário",
        tempoMedioResultado: "24 horas", necessitaEncaminhamento: "Não",
        observacoes: "Entregar a amostra em até 1 hora após a coleta."
      },
      historico: [
        { data: "10/01/2026 09:00", usuario: "Administrador", acao: "CADASTRO", descricao: "Exame cadastrado no sistema." }
      ]
    },
    {
      id: 5, codigo: "EX-005", nome: "TSH", categoria: "Laboratorial", tipo: "Exame de sangue",
      status: "INATIVO", dataCadastro: "2026-01-10", ultimaAtualizacao: "2026-09-01",
      descricao: "Mede o hormônio estimulante da tireoide (TSH), utilizado na avaliação da função tireoidiana.",
      preparacao: "Jejum de 4 horas recomendado.", tempoEstimado: "5 minutos (coleta)", valor: "R$ 40,00",
      procedimento: {
        tipoColeta: "Punção venosa", materialColetado: "Sangue total (tubo seco)",
        localRealizacao: "Laboratório HealtPro - Unidade Central", jejum: "Recomendado (4h)",
        tempoMedioResultado: "48 horas", necessitaEncaminhamento: "Não",
        observacoes: "Exame temporariamente indisponível para novos agendamentos."
      },
      historico: [
        { data: "10/01/2026 09:00", usuario: "Administrador", acao: "CADASTRO",     descricao: "Exame cadastrado no sistema." },
        { data: "01/09/2026 10:15", usuario: "Administrador", acao: "DESATIVAÇÃO",  descricao: "Exame desativado pelo administrador." }
      ]
    }
  ],

  // Realizações/agendamentos relacionados a cada exame (liga exameId + pacienteId + funcionarioId,
  // do jeito que a futura tabela relacional "agendamentos"/"resultados" vai funcionar)
  // Liga exame + paciente + funcionário em um só lugar. Serve de base tanto para o
  // relatório de exame (filtra por exameId) quanto para o relatório de paciente
  // (filtra por pacienteId) - evita duplicar os mesmos atendimentos em dois arrays.
  examesRealizacoes: [
    { id: 1, exameId: 1, pacienteId: 1, funcionarioId: 1, data: "20/09/2026", hora: "09:00", status: "RESULTADO_DISPONIVEL",
      resultado: "Hemoglobina: 14,5 g/dL · Leucócitos: 7.200/mm³ · Plaquetas: 250.000/mm³", dataPublicacao: "20/09/2026 09:40" },
    { id: 2, exameId: 1, pacienteId: 2, funcionarioId: 1, data: "24/09/2026", hora: "10:30", status: "AGUARDANDO_RESULTADO",
      resultado: null, dataPublicacao: null },
    { id: 3, exameId: 1, pacienteId: 3, funcionarioId: 3, data: "27/09/2026", hora: "14:00", status: "AGENDADO",
      resultado: null, dataPublicacao: null },
    { id: 4, exameId: 1, pacienteId: 1, funcionarioId: 1, data: "15/08/2026", hora: "08:30", status: "CANCELADO",
      resultado: null, dataPublicacao: null },

    { id: 5, exameId: 2, pacienteId: 2, funcionarioId: 2, data: "25/09/2026", hora: "09:00", status: "RESULTADO_DISPONIVEL",
      resultado: "Glicemia de jejum: 92 mg/dL.", dataPublicacao: "25/09/2026 09:40" },
    { id: 6, exameId: 2, pacienteId: 3, funcionarioId: 2, data: "28/09/2026", hora: "11:15", status: "REALIZADO",
      resultado: null, dataPublicacao: null },

    { id: 7, exameId: 3, pacienteId: 2, funcionarioId: 3, data: "24/09/2026", hora: "08:45", status: "RESULTADO_DISPONIVEL",
      resultado: "Colesterol total: 180 mg/dL.", dataPublicacao: "24/09/2026 11:00" },

    { id: 8, exameId: 4, pacienteId: 1, funcionarioId: 1, data: "30/09/2026", hora: "15:30", status: "AGENDADO",
      resultado: null, dataPublicacao: null }

    // Exame id 5 (TSH, inativo) e paciente id 4 (inativa) não possuem realizações
    // cadastradas de propósito, para demonstrar as seções vazias no relatório.
  ],

  atividades: [
    { texto: "Maria Souza realizou um agendamento.", quando: "Hoje, 10:50" },
    { texto: "Resultado do exame de João foi publicado.", quando: "Hoje, 09:40" },
    { texto: "Novo exame \"Hemograma\" foi cadastrado.", quando: "Ontem, 17:10" }
  ],

  // Preparação visual da futura tabela "auditoria" do banco
  auditoria: [
    { data: "21/09/2026 10:30", usuario: "Administrador", acao: "CADASTRO",     descricao: "Funcionário João Silva cadastrado." },
    { data: "21/09/2026 11:15", usuario: "Maria Souza",   acao: "AGENDAMENTO",  descricao: "Novo exame agendado para João da Silva." },
    { data: "21/09/2026 12:20", usuario: "Administrador", acao: "DESATIVAÇÃO",  descricao: "Funcionário Carlos Lima desativado." }
  ]
};
