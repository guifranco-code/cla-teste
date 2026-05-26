import { Obra, Medicao, Transacao, Categoria, CentroCusto, Funcionario, ObraDocumento, SistemaAlerta } from './types';

export const INITIAL_CATEGORIES: Categoria[] = [
  { id: 'cat-1', nome: 'Material de Construção', ativa: true },
  { id: 'cat-2', nome: 'Mão de Obra / Empreiteiras', ativa: true },
  { id: 'cat-3', nome: 'Administrativo', ativa: true },
  { id: 'cat-4', nome: 'Combustível / Frota', ativa: true },
  { id: 'cat-5', nome: 'Locação de Equipamentos', ativa: true },
  { id: 'cat-6', nome: 'EPI / Segurança', ativa: true },
  { id: 'cat-7', nome: 'Alimentação / Refeitório', ativa: true },
  { id: 'cat-8', nome: 'Concreto Usinado', ativa: true },
  { id: 'cat-9', nome: 'Asfalto / CBUQ', ativa: true },
  { id: 'cat-10', nome: 'Projetos e Engenharia', ativa: true },
];

export const INITIAL_COST_CENTERS: CentroCusto[] = [
  { id: 'cc-admin', nome: 'Escritório Central (Administrativo)', ativo: true },
  { id: 'cc-1', nome: 'Obra - Creche Jd. Primavera', ativo: true },
  { id: 'cc-2', nome: 'Obra - UBS Centro', ativo: true },
  { id: 'cc-3', nome: 'Obra - Pavimentação Bairro Morada do Sol', ativo: true },
  { id: 'cc-4', nome: 'Obra - Saneamento Zona Sul', ativo: true },
  { id: 'cc-5', nome: 'Obra - Reforma EMEF D. Pedro II', ativo: true },
  { id: 'cc-6', nome: 'Obra - Praça da Matriz', ativo: true },
];

export const INITIAL_OBRAS: Obra[] = [
  {
    id: 'obra-1',
    nome: 'Construção da Creche Municipal Jd. Primavera',
    cidade: 'Campinas - SP',
    prefeitura_cliente: 'Prefeitura Municipal de Campinas',
    valor_contratado: 3450000,
    prazo_inicio: '2025-10-15',
    prazo_fim: '2026-11-15',
    percentual_executado: 45,
    status: 'Em Andamento',
    valor_medido: 1552500,
    valor_recebido: 1242000,
    responsavel: 'Eng. Carlos Eduardo Ramos',
    observacoes: 'Obra com cronograma em dia. Medição número 4 em análise pela equipe de medições da prefeitura.',
  },
  {
    id: 'obra-2',
    nome: 'Construção da Unidade Básica de Saúde (UBS) Centro',
    cidade: 'Sorocaba - SP',
    prefeitura_cliente: 'Prefeitura Municipal de Sorocaba',
    valor_contratado: 2100000,
    prazo_inicio: '2025-08-01',
    prazo_fim: '2026-07-30',
    percentual_executado: 75,
    status: 'Em Andamento',
    valor_medido: 1575000,
    valor_recebido: 1575000,
    responsavel: 'Enga. Patrícia Silveira',
    observacoes: 'Fase de acabamentos e instalações elétricas/hidráulicas. Próxima medição agendada para semana que vem.',
  },
  {
    id: 'obra-3',
    nome: 'Pavimentação Asfáltica - Bairro Morada do Sol',
    cidade: 'Indaiatuba - SP',
    prefeitura_cliente: 'Prefeitura Municipal de Indaiatuba',
    valor_contratado: 4800000,
    prazo_inicio: '2026-01-10',
    prazo_fim: '2026-10-10',
    percentual_executado: 20,
    status: 'Em Andamento',
    valor_medido: 960000,
    valor_recebido: 480000,
    responsavel: 'Eng. Ricardo Gomes Barbosa',
    observacoes: 'Medição número 2 enviada, porém atrasada no protocolo de pagamento da prefeitura.',
  },
  {
    id: 'obra-4',
    nome: 'Ampliação da Rede de Saneamento - Zona Sul/Leste',
    cidade: 'Paulínia - SP',
    prefeitura_cliente: 'Secretaria de Saneamento de Paulínia / SABESP',
    valor_contratado: 6200000,
    prazo_inicio: '2026-03-01',
    prazo_fim: '2027-04-01',
    percentual_executado: 5,
    status: 'Em Andamento',
    valor_medido: 310000,
    valor_recebido: 0,
    responsavel: 'Eng. Marcos Alexandre Santos',
    observacoes: 'Fase inicial de escavações. Primeira medição sendo elaborada.',
  },
  {
    id: 'obra-5',
    nome: 'Reforma da EMEF Dom Pedro II',
    cidade: 'Valinhos - SP',
    prefeitura_cliente: 'Prefeitura Municipal de Valinhos',
    valor_contratado: 1250000,
    prazo_inicio: '2025-05-15',
    prazo_fim: '2025-12-20',
    percentual_executado: 100,
    status: 'Concluída',
    valor_medido: 1250000,
    valor_recebido: 1250000,
    responsavel: 'Enga. Fernanda Brandão',
    observacoes: 'Obra concluída e entregue oficialmente à Secretaria de Educação. Termo de recebimento definitivo assinado.',
  },
  {
    id: 'obra-6',
    nome: 'Revitalização e Reurbanização da Praça da Matriz',
    cidade: 'Itatiba - SP',
    prefeitura_cliente: 'Prefeitura Municipal de Itatiba',
    valor_contratado: 950000,
    prazo_inicio: '2026-06-15',
    prazo_fim: '2026-12-15',
    percentual_executado: 0,
    status: 'Planejada',
    valor_medido: 0,
    valor_recebido: 0,
    responsavel: 'Enga. Patrícia Silveira',
    observacoes: 'Aguardando Ordem de Serviço (OS) que deve ser assinada até o início de Junho de 2026.',
  }
];

export const INITIAL_MEDICOES: Medicao[] = [
  {
    id: 'med-1',
    numero: '01/2025',
    obra_id: 'obra-1',
    valor_bruto: 387500,
    retencao_inss: 42625, // 11%
    retencao_iss: 19375, // 5%
    valor_liquido: 325500,
    data_envio: '2025-11-30',
    data_aprovacao: '2025-12-05',
    data_emissao_nf: '2025-12-06',
    previsao_pagamento: '2026-01-05',
    pagamento_realizado: true,
    data_pagamento: '2026-01-05',
    status: 'Paga',
    anexos: [
      { id: 'an-1', nome: 'Pl_Med_01_Jd_Primavera.pdf', tipo: 'pdf', url: '#', data_upload: '2025-11-30' },
      { id: 'an-2', nome: 'NF_982_EMEF_Jd_Primavera.pdf', tipo: 'pdf', url: '#', data_upload: '2025-12-06' }
    ]
  },
  {
    id: 'med-2',
    numero: '02/2025',
    obra_id: 'obra-1',
    valor_bruto: 420000,
    retencao_inss: 46200,
    retencao_iss: 21000,
    valor_liquido: 352800,
    data_envio: '2026-01-15',
    data_aprovacao: '2026-01-22',
    data_emissao_nf: '2026-01-24',
    previsao_pagamento: '2026-02-24',
    pagamento_realizado: true,
    data_pagamento: '2026-02-23',
    status: 'Paga',
    anexos: [
      { id: 'an-3', nome: 'Pl_Med_02_Jd_Primavera.pdf', tipo: 'pdf', url: '#', data_upload: '2026-01-15' }
    ]
  },
  {
    id: 'med-3',
    numero: '03/2026',
    obra_id: 'obra-1',
    valor_bruto: 435000,
    retencao_inss: 47850,
    retencao_iss: 21750,
    valor_liquido: 365400,
    data_envio: '2026-03-10',
    data_aprovacao: '2026-03-18',
    data_emissao_nf: '2026-03-20',
    previsao_pagamento: '2026-04-20',
    pagamento_realizado: true,
    data_pagamento: '2026-04-18',
    status: 'Paga',
    anexos: [
      { id: 'an-4', nome: 'Pl_Med_03_Jd_Primavera.pdf', tipo: 'pdf', url: '#', data_upload: '2026-03-10' }
    ]
  },
  {
    id: 'med-4',
    numero: '04/2026',
    obra_id: 'obra-1',
    valor_bruto: 310000,
    retencao_inss: 34100,
    retencao_iss: 15500,
    valor_liquido: 260400,
    data_envio: '2026-05-10',
    data_aprovacao: '2026-05-18',
    data_emissao_nf: '2026-05-19',
    previsao_pagamento: '2026-06-19',
    pagamento_realizado: false,
    data_pagamento: null,
    status: 'Nota emitida',
    anexos: [
      { id: 'an-5', nome: 'Pl_Med_04_Jd_Primavera.pdf', tipo: 'pdf', url: '#', data_upload: '2026-05-10' },
      { id: 'an-6', nome: 'NF_1024_Creche_Primavera.pdf', tipo: 'pdf', url: '#', data_upload: '2026-05-19' }
    ]
  },
  {
    id: 'med-5',
    numero: '01/2026',
    obra_id: 'obra-3',
    valor_bruto: 480000,
    retencao_inss: 52800,
    retencao_iss: 24000,
    valor_liquido: 403200,
    data_envio: '2026-03-01',
    data_aprovacao: '2026-03-12',
    data_emissao_nf: '2026-03-15',
    previsao_pagamento: '2026-04-15',
    pagamento_realizado: true,
    data_pagamento: '2026-04-15',
    status: 'Paga',
    anexos: []
  },
  {
    id: 'med-6',
    numero: '02/2026',
    obra_id: 'obra-3',
    valor_bruto: 480000,
    retencao_inss: 52800,
    retencao_iss: 24000,
    valor_liquido: 403200,
    data_envio: '2026-04-18',
    data_aprovacao: '2026-04-26',
    data_emissao_nf: '2026-04-28',
    previsao_pagamento: '2026-05-28', // Currently nearing/at deadline 2026-05-26
    pagamento_realizado: false,
    data_pagamento: null,
    status: 'Aguardando pagamento',
    anexos: []
  },
  {
    id: 'med-7',
    numero: '05/2026',
    obra_id: 'obra-2',
    valor_bruto: 320000,
    retencao_inss: 35200,
    retencao_iss: 16000,
    valor_liquido: 268800,
    data_envio: '2026-05-12',
    data_aprovacao: null,
    data_emissao_nf: null,
    previsao_pagamento: null,
    pagamento_realizado: false,
    data_pagamento: null,
    status: 'Em análise',
    anexos: []
  }
];

export const INITIAL_TRANSACTIONS: Transacao[] = [
  // Recebimentos matching paid medicoes
  {
    id: 'tr-1',
    tipo: 'RECEBIMENTO',
    descricao: 'Recebimento Medição 01/2025 - Creche Jd Primavera',
    valor: 325500,
    data_vencimento: '2026-01-05',
    data_pagamento: '2026-01-05',
    status: 'Pago',
    obra_id: 'obra-1',
    medicao_id: 'med-1',
    categoria_id: 'cat-10', // Projetos/Engenharia (Medição)
    centro_custo_id: 'cc-1',
    inss_retido: 42625,
    iss_retido: 19375,
    comprovante_nome: 'Comp_Receb_Med01.pdf',
    comprovante_url: '#'
  },
  {
    id: 'tr-2',
    tipo: 'RECEBIMENTO',
    descricao: 'Recebimento Medição 02/2025 - Creche Jd Primavera',
    valor: 352800,
    data_vencimento: '2026-02-24',
    data_pagamento: '2026-02-23',
    status: 'Pago',
    obra_id: 'obra-1',
    medicao_id: 'med-2',
    categoria_id: 'cat-10',
    centro_custo_id: 'cc-1',
    inss_retido: 46200,
    iss_retido: 21000,
    comprovante_nome: null,
    comprovante_url: null
  },
  {
    id: 'tr-3',
    tipo: 'RECEBIMENTO',
    descricao: 'Recebimento Medição 03/2026 - Creche Jd Primavera',
    valor: 365400,
    data_vencimento: '2026-04-20',
    data_pagamento: '2026-04-18',
    status: 'Pago',
    obra_id: 'obra-1',
    medicao_id: 'med-3',
    categoria_id: 'cat-10',
    centro_custo_id: 'cc-1',
    inss_retido: 47850,
    iss_retido: 21750,
    comprovante_nome: null,
    comprovante_url: null
  },
  {
    id: 'tr-4',
    tipo: 'RECEBIMENTO',
    descricao: 'Recebimento Medição 01/2026 - Pavimentação Morada do Sol',
    valor: 403200,
    data_vencimento: '2026-04-15',
    data_pagamento: '2026-04-15',
    status: 'Pago',
    obra_id: 'obra-3',
    medicao_id: 'med-5',
    categoria_id: 'cat-10',
    centro_custo_id: 'cc-3',
    inss_retido: 52800,
    iss_retido: 24000,
    comprovante_nome: 'Comp_Receb_Med01_Pav.pdf',
    comprovante_url: '#'
  },
  // Future Projected Receivements
  {
    id: 'tr-proj-1',
    tipo: 'RECEBIMENTO',
    descricao: 'Projeção Recebimento Medição 02/2026 - Pavimentação Morada do Sol',
    valor: 403200,
    data_vencimento: '2026-05-28',
    data_pagamento: null,
    status: 'Pendente',
    obra_id: 'obra-3',
    medicao_id: 'med-6',
    categoria_id: 'cat-10',
    centro_custo_id: 'cc-3',
    inss_retido: 52800,
    iss_retido: 24000,
    comprovante_nome: null,
    comprovante_url: null
  },
  {
    id: 'tr-proj-2',
    tipo: 'RECEBIMENTO',
    descricao: 'Projeção Recebimento Medição 04/2026 - Creche Jd Primavera',
    valor: 260400,
    data_vencimento: '2026-06-19',
    data_pagamento: null,
    status: 'Pendente',
    obra_id: 'obra-1',
    medicao_id: 'med-4',
    categoria_id: 'cat-10',
    centro_custo_id: 'cc-1',
    inss_retido: 34100,
    iss_retido: 15500,
    comprovante_nome: null,
    comprovante_url: null
  },

  // Despesas (Expenses)
  {
    id: 'tr-exp-1',
    tipo: 'DESPESA',
    descricao: 'Compra de Cimento CP-II Sacos - Creche Primavera',
    valor: 42500,
    data_vencimento: '2026-05-15',
    data_pagamento: '2026-05-15',
    status: 'Pago',
    obra_id: 'obra-1',
    medicao_id: null,
    categoria_id: 'cat-1',
    centro_custo_id: 'cc-1',
    inss_retido: null,
    iss_retido: null,
    comprovante_nome: 'Nota_Fiscal_Cimento_Lafarge.pdf',
    comprovante_url: '#'
  },
  {
    id: 'tr-exp-2',
    tipo: 'DESPESA',
    descricao: 'NF 543 - Empreiteira Vale do Sol - Fundação Creche Primavera',
    valor: 112000,
    data_vencimento: '2026-05-10',
    data_pagamento: '2026-05-10',
    status: 'Pago',
    obra_id: 'obra-1',
    medicao_id: null,
    categoria_id: 'cat-2',
    centro_custo_id: 'cc-1',
    inss_retido: 12320,
    iss_retido: 5600,
    comprovante_nome: 'Recibo_Pagamento_Subcon.pdf',
    comprovante_url: '#'
  },
  {
    id: 'tr-exp-3',
    tipo: 'DESPESA',
    descricao: 'Adiantamento Compra de Estruturas Metálicas - UBS Centro',
    valor: 85000,
    data_vencimento: '2026-05-20',
    data_pagamento: '2026-05-20',
    status: 'Pago',
    obra_id: 'obra-2',
    medicao_id: null,
    categoria_id: 'cat-1',
    centro_custo_id: 'cc-2',
    inss_retido: null,
    iss_retido: null,
    comprovante_nome: null,
    comprovante_url: null
  },
  {
    id: 'tr-exp-4',
    tipo: 'DESPESA',
    descricao: 'Aluguel Escavadeira Hidráulica - Pavimentação Morada do Sol',
    valor: 18500,
    data_vencimento: '2026-05-25',
    data_pagamento: '2026-05-24',
    status: 'Pago',
    obra_id: 'obra-3',
    medicao_id: null,
    categoria_id: 'cat-5',
    centro_custo_id: 'cc-3',
    inss_retido: null,
    iss_retido: null,
    comprovante_nome: 'NF_Sotreq_Aluguel.pdf',
    comprovante_url: '#'
  },
  {
    id: 'tr-exp-5',
    tipo: 'DESPESA',
    descricao: 'Folha de Pagamento Funcionários Administrativos - Maio 2026',
    valor: 45000,
    data_vencimento: '2026-05-30',
    data_pagamento: null,
    status: 'Pendente',
    obra_id: null,
    medicao_id: null,
    categoria_id: 'cat-3',
    centro_custo_id: 'cc-admin',
    inss_retido: null,
    iss_retido: null,
    comprovante_nome: null,
    comprovante_url: null
  },
  {
    id: 'tr-exp-6',
    tipo: 'DESPESA',
    descricao: 'Pagamento Empreiteira Pavimentação CBUQ - Morada do Sol',
    valor: 215000,
    data_vencimento: '2026-05-29',
    data_pagamento: null,
    status: 'Pendente',
    obra_id: 'obra-3',
    medicao_id: null,
    categoria_id: 'cat-2',
    centro_custo_id: 'cc-3',
    inss_retido: 23650,
    iss_retido: 10750,
    comprovante_nome: null,
    comprovante_url: null
  },
  {
    id: 'tr-exp-7',
    tipo: 'DESPESA',
    descricao: 'Fornecimento Concreto Usinado Fck 30 - Creche Jd. Primavera',
    valor: 68000,
    data_vencimento: '2026-05-28',
    data_pagamento: null,
    status: 'Pendente',
    obra_id: 'obra-1',
    medicao_id: null,
    categoria_id: 'cat-8',
    centro_custo_id: 'cc-1',
    inss_retido: null,
    iss_retido: null,
    comprovante_nome: null,
    comprovante_url: null
  },
  {
    id: 'tr-exp-8',
    tipo: 'DESPESA',
    descricao: 'Fornecimento de Brita e Areia Grossa - Saneamento Paulínia',
    valor: 32000,
    data_vencimento: '2026-05-22',
    data_pagamento: null,
    status: 'Atrasado',
    obra_id: 'obra-4',
    medicao_id: null,
    categoria_id: 'cat-1',
    centro_custo_id: 'cc-4',
    inss_retido: null,
    iss_retido: null,
    comprovante_nome: null,
    comprovante_url: null
  },
  {
    id: 'tr-exp-9',
    tipo: 'DESPESA',
    descricao: 'Adiantamento Compra de EPIs - Equipamentos de Segurança Ltda',
    valor: 12400,
    data_vencimento: '2026-05-18',
    data_pagamento: null,
    status: 'Atrasado',
    obra_id: null,
    medicao_id: null,
    categoria_id: 'cat-6',
    centro_custo_id: 'cc-admin',
    inss_retido: null,
    iss_retido: null,
    comprovante_nome: null,
    comprovante_url: null
  },
  {
    id: 'tr-exp-10',
    tipo: 'DESPESA',
    descricao: 'Combustível Frota Pickups Fiscalização de Obras - Maio 2026',
    valor: 15400,
    data_vencimento: '2026-05-30',
    data_pagamento: null,
    status: 'Pendente',
    obra_id: null,
    medicao_id: null,
    categoria_id: 'cat-4',
    centro_custo_id: 'cc-admin',
    inss_retido: null,
    iss_retido: null,
    comprovante_nome: null,
    comprovante_url: null
  }
];

export const INITIAL_STAFF: Funcionario[] = [
  {
    id: 'func-1',
    nome: 'Eng. Carlos Eduardo Ramos',
    tipo: 'FIXO',
    cargo_funcao: 'Engenheiro Civil Sênior',
    custo_mensal: 14500,
    obra_vinculada_id: 'obra-1',
    rateio_obras: [
      { obra_id: 'obra-1', percentual: 70 },
      { obra_id: 'obra-5', percentual: 30 }
    ],
    contrato_anexo_nome: 'Contrato_Trab_CarlosEduardo.pdf',
    contrato_anexo_url: '#',
    status_pagamento: 'Em dia'
  },
  {
    id: 'func-2',
    nome: 'Enga. Patrícia Silveira',
    tipo: 'FIXO',
    cargo_funcao: 'Engenheira de Planejamento',
    custo_mensal: 12000,
    obra_vinculada_id: 'obra-2',
    rateio_obras: [
      { obra_id: 'obra-2', percentual: 50 },
      { obra_id: 'obra-6', percentual: 50 }
    ],
    contrato_anexo_nome: 'Contrato_Pat Silveira.pdf',
    contrato_anexo_url: '#',
    status_pagamento: 'Em dia'
  },
  {
    id: 'func-3',
    nome: 'Marcos Silva (Mestre de Obras)',
    tipo: 'FIXO',
    cargo_funcao: 'Mestre de Obras',
    custo_mensal: 8500,
    obra_vinculada_id: 'obra-1',
    rateio_obras: [
      { obra_id: 'obra-1', percentual: 100 }
    ],
    contrato_anexo_nome: 'Admissao_Mestre_Marcos.pdf',
    contrato_anexo_url: '#',
    status_pagamento: 'Em dia'
  },
  {
    id: 'func-4',
    nome: 'Empreiteira Vale do Sol Ltda',
    tipo: 'EMPREITEIRO',
    cargo_funcao: 'Serviços de Terraplenagem e Fundação',
    custo_mensal: 112000,
    obra_vinculada_id: 'obra-1',
    rateio_obras: [
      { obra_id: 'obra-1', percentual: 100 }
    ],
    contrato_anexo_nome: 'Contrato_Prestacao_Serv_ValeSol_Assinado.pdf',
    contrato_anexo_url: '#',
    status_pagamento: 'Em dia'
  },
  {
    id: 'func-5',
    nome: 'Construtora Pavimentar S/A',
    tipo: 'EMPREITEIRO',
    cargo_funcao: 'Execução de Pavimentação e Concreto',
    custo_mensal: 215000,
    obra_vinculada_id: 'obra-3',
    rateio_obras: [
      { obra_id: 'obra-3', percentual: 100 }
    ],
    contrato_anexo_nome: 'Contrato_Aprovado_Pavimentar.pdf',
    contrato_anexo_url: '#',
    status_pagamento: 'Pendente'
  }
];

export const INITIAL_DOCUMENTS: ObraDocumento[] = [
  {
    id: 'doc-1',
    obra_id: 'obra-1',
    nome: 'Contrato_Original_Creche_Jd_Primavera_CLA.pdf',
    tipo: 'Contrato',
    data_upload: '2025-10-16',
    tamanho: '5.2 MB',
    url: '#'
  },
  {
    id: 'doc-2',
    obra_id: 'obra-1',
    nome: 'Termo_Aditivo_01_Prazo_e_Acrescimo.pdf',
    tipo: 'Aditivo',
    data_upload: '2026-02-12',
    tamanho: '1.8 MB',
    url: '#'
  },
  {
    id: 'doc-3',
    obra_id: 'obra-1',
    nome: 'Cronograma_Fisico_Financeiro_Revisado.xlsx',
    tipo: 'Cronograma',
    data_upload: '2026-01-20',
    tamanho: '840 KB',
    url: '#'
  },
  {
    id: 'doc-4',
    obra_id: 'obra-2',
    nome: 'Contrato_ASSINADO_UBS_Centro.pdf',
    tipo: 'Contrato',
    data_upload: '2025-08-05',
    tamanho: '4.6 MB',
    url: '#'
  },
  {
    id: 'doc-5',
    obra_id: 'obra-2',
    nome: 'Projetos_Instalacao_Eletrica_Revisado.zip',
    tipo: 'Planilha',
    data_upload: '2026-03-02',
    tamanho: '15.4 MB',
    url: '#'
  },
  {
    id: 'doc-6',
    obra_id: 'obra-3',
    nome: 'Licenca_Ambiental_Instalacao.pdf',
    tipo: 'Outro',
    data_upload: '2026-01-05',
    tamanho: '2.1 MB',
    url: '#'
  }
];

export const INITIAL_ALERTS: SistemaAlerta[] = [
  {
    id: 'alt-1',
    titulo: 'Vencimento Atrasado: Fornecedor Brita',
    descricao: 'Fornecimento de Brita e Areia Grossa p/ Obra Saneamento Paulínia está vencido desde 2026-05-22.',
    tipo: 'danger',
    categoria: 'financeiro',
    data: '2026-05-22',
    resolvido: false
  },
  {
    id: 'alt-2',
    titulo: 'Medição Pendente de Recebimento',
    descricao: 'Medição 02/2026 da Obra Pavimentação Morada do Sol (R$ 403.200,00) vence em 28/05/2026 e está como Aguardando Pagamento.',
    tipo: 'warning',
    categoria: 'medicao',
    data: '2026-05-18',
    resolvido: false
  },
  {
    id: 'alt-3',
    titulo: 'Caixa Projetado Negativo',
    descricao: 'Fluxo de caixa projeta saldo negativo de R$ -12.300,00 para os próximos 7 dias se despesas planejadas forem pagas sem recebimentos pendentes.',
    tipo: 'danger',
    categoria: 'financeiro',
    data: '2026-05-25',
    resolvido: false
  },
  {
    id: 'alt-4',
    titulo: 'Documento Próximo do Vencimento',
    descricao: 'Certidão Negativa de Débitos Federais vence em 10 dias. Favor providenciar nova via.',
    tipo: 'info',
    categoria: 'documento',
    data: '2026-05-26',
    resolvido: false
  },
  {
    id: 'alt-5',
    titulo: 'Obra Saneamento Paulínia em Atraso',
    descricao: 'Percentual executado real (5%) está abaixo do planejado (12%) para este período.',
    tipo: 'warning',
    categoria: 'obra',
    data: '2026-05-24',
    resolvido: false
  }
];

// Helper to load/save state from LocalStorage or Supabase
export class StateManager {
  private static getKey(table: string): string {
    return `cla_eng_${table}`;
  }

  static get<T>(table: string, defaults: T[]): T[] {
    const key = this.getKey(table);
    const data = localStorage.getItem(key);
    if (!data) {
      localStorage.setItem(key, JSON.stringify(defaults));
      return defaults;
    }
    try {
      return JSON.parse(data) as T[];
    } catch {
      return defaults;
    }
  }

  static save<T>(table: string, data: T[]): void {
    const key = this.getKey(table);
    localStorage.setItem(key, JSON.stringify(data));
  }
}
