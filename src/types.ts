export type ObraStatus = 'Planejada' | 'Em Andamento' | 'Paralisada' | 'Concluída';

export interface Obra {
  id: string;
  nome: string;
  cidade: string;
  prefeitura_cliente: string;
  valor_contratado: number;
  prazo_inicio: string;
  prazo_fim: string;
  percentual_executado: number;
  status: ObraStatus;
  valor_medido: number;
  valor_recebido: number;
  responsavel: string;
  observacoes: string;
}

export type MedicaoStatus = 
  | 'Em elaboração' 
  | 'Enviada' 
  | 'Em análise' 
  | 'Aprovada' 
  | 'Nota emitida' 
  | 'Aguardando pagamento' 
  | 'Paga' 
  | 'Atrasada';

export interface Anexo {
  id: string;
  nome: string;
  tipo: string; // 'pdf' | 'spreadsheet' | 'image' | 'doc'
  url: string;
  data_upload: string;
}

export interface Medicao {
  id: string;
  numero: string;
  obra_id: string;
  valor_bruto: number;
  retencao_inss: number;
  retencao_iss: number;
  valor_liquido: number;
  data_envio: string;
  data_aprovacao: string | null;
  data_emissao_nf: string | null;
  previsao_pagamento: string | null;
  pagamento_realizado: boolean;
  data_pagamento: string | null;
  status: MedicaoStatus;
  anexos: Anexo[];
}

export type FinanceiroTipo = 'RECEBIMENTO' | 'DESPESA';
export type FinanceiroStatus = 'Pendente' | 'Pago' | 'Atrasado';

export interface Transacao {
  id: string;
  tipo: FinanceiroTipo;
  descricao: string;
  valor: number;
  data_vencimento: string;
  data_pagamento: string | null;
  status: FinanceiroStatus;
  obra_id: string | null;
  medicao_id: string | null;
  categoria_id: string;
  centro_custo_id: string;
  inss_retido: number | null;
  iss_retido: number | null;
  comprovante_nome: string | null;
  comprovante_url: string | null;
}

export interface Categoria {
  id: string;
  nome: string;
  ativa: boolean;
}

export interface CentroCusto {
  id: string;
  nome: string;
  ativo: boolean;
}

export interface RateioObra {
  obra_id: string;
  percentual: number;
}

export interface Funcionario {
  id: string;
  nome: string;
  tipo: 'FIXO' | 'EMPREITEIRO' | 'TERCEIRIZADO';
  cargo_funcao: string;
  custo_mensal: number;
  obra_vinculada_id: string | null;
  rateio_obras: RateioObra[];
  contrato_anexo_nome: string | null;
  contrato_anexo_url: string | null;
  status_pagamento: 'Em dia' | 'Pendente';
}

export interface ObraDocumento {
  id: string;
  obra_id: string;
  nome: string;
  tipo: 'Contrato' | 'Aditivo' | 'Planilha' | 'Cronograma' | 'Nota Fiscal' | 'Foto' | 'Medição' | 'Outro';
  data_upload: string;
  tamanho: string;
  url: string;
}

export type UserRole = 'Administrador' | 'Financeiro' | 'Engenharia' | 'Somente Leitura';

export interface SistemaAlerta {
  id: string;
  titulo: string;
  descricao: string;
  tipo: 'danger' | 'warning' | 'info' | 'success';
  categoria: 'financeiro' | 'medicao' | 'obra' | 'documento';
  data: string;
  resolvido: boolean;
}
