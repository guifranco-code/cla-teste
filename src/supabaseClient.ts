import { createClient } from '@supabase/supabase-js';

const supabaseUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
const supabaseAnonKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

// Check if credentials are valid and not placeholders
export const isSupabaseConfigured = 
  supabaseUrl && 
  supabaseUrl !== 'MY_SUPABASE_URL' && 
  supabaseAnonKey && 
  supabaseAnonKey !== 'MY_SUPABASE_ANON_KEY';

export const supabase = isSupabaseConfigured 
  ? createClient(supabaseUrl, supabaseAnonKey) 
  : null;

/**
 * SQL SCHEMA FOR SUPABASE CONFIGURATION:
 * 
 * -- Copy and run this in your Supabase SQL Editor:
 * 
 * CREATE TABLE categorias (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   nome TEXT NOT NULL,
 *   ativa BOOLEAN DEFAULT true
 * );
 * 
 * CREATE TABLE centros_custo (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   nome TEXT NOT NULL,
 *   ativo BOOLEAN DEFAULT true
 * );
 * 
 * CREATE TABLE obras (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   nome TEXT NOT NULL,
 *   cidade TEXT NOT NULL,
 *   prefeitura_cliente TEXT NOT NULL,
 *   valor_contratado NUMERIC NOT NULL,
 *   prazo_inicio DATE NOT NULL,
 *   prazo_fim DATE NOT NULL,
 *   percentual_executado NUMERIC DEFAULT 0,
 *   status TEXT CHECK (status IN ('Planejada', 'Em Andamento', 'Paralisada', 'Concluída')),
 *   valor_medido NUMERIC DEFAULT 0,
 *   valor_recebido NUMERIC DEFAULT 0,
 *   responsavel TEXT NOT NULL,
 *   observacoes TEXT
 * );
 * 
 * CREATE TABLE medicoes (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   numero TEXT NOT NULL,
 *   obra_id UUID REFERENCES obras(id) ON DELETE CASCADE,
 *   valor_bruto NUMERIC NOT NULL,
 *   retencao_inss NUMERIC DEFAULT 0,
 *   retencao_iss NUMERIC DEFAULT 0,
 *   valor_liquia NUMERIC NOT NULL,
 *   data_envio DATE NOT NULL,
 *   data_aprovacao DATE,
 *   data_emissao_nf DATE,
 *   previsao_pagamento DATE,
 *   pagamento_realizado BOOLEAN DEFAULT false,
 *   data_pagamento DATE,
 *   status TEXT CHECK (status IN ('Em elaboração', 'Enviada', 'Em análise', 'Aprovada', 'Nota emitida', 'Aguardando pagamento', 'Paga', 'Atrasada')),
 *   anexos JSONB DEFAULT '[]'::jsonb
 * );
 * 
 * CREATE TABLE transacoes (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   tipo TEXT CHECK (tipo IN ('RECEBIMENTO', 'DESPESA')),
 *   descricao TEXT NOT NULL,
 *   valor NUMERIC NOT NULL,
 *   data_vencimento DATE NOT NULL,
 *   data_pagamento DATE,
 *   status TEXT CHECK (status IN ('Pendente', 'Pago', 'Atrasado')),
 *   obra_id UUID REFERENCES Obras(id) ON DELETE SET NULL,
 *   medicao_id UUID REFERENCES medicoes(id) ON DELETE SET NULL,
 *   categoria_id UUID REFERENCES categorias(id),
 *   centro_custo_id UUID REFERENCES centros_custo(id),
 *   inss_retido NUMERIC,
 *   iss_retido NUMERIC,
 *   comprovante_nome TEXT,
 *   comprovante_url TEXT
 * );
 * 
 * CREATE TABLE funcionarios (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   nome TEXT NOT NULL,
 *   tipo TEXT CHECK (tipo IN ('FIXO', 'EMPREITEIRO', 'TERCEIRIZADO')),
 *   cargo_funcao TEXT NOT NULL,
 *   custo_mensal NUMERIC NOT NULL,
 *   obra_vinculada_id UUID REFERENCES obras(id) ON DELETE SET NULL,
 *   rateio_obras JSONB DEFAULT '[]'::jsonb,
 *   contrato_anexo_nome TEXT,
 *   contrato_anexo_url TEXT,
 *   status_pagamento TEXT CHECK (status_pagamento IN ('Em dia', 'Pendente'))
 * );
 * 
 * CREATE TABLE documentos (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   obra_id UUID REFERENCES obras(id) ON DELETE CASCADE,
 *   nome TEXT NOT NULL,
 *   tipo TEXT NOT NULL,
 *   data_upload DATE NOT NULL,
 *   tamanho TEXT,
 *   url TEXT
 * );
 */

export const SQL_SCHEMA = `
-- C.L.A ENGENHARIA & CONSTRUÇÃO - SQL SCHEMA
-- Execute este script no SQL Editor do seu projeto Supabase para criar as tabelas necessárias:

CREATE TABLE IF NOT EXISTS public.categorias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  ativa BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.centros_custo (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.obras (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  cidade TEXT NOT NULL,
  prefeitura_cliente TEXT NOT NULL,
  valor_contratado NUMERIC NOT NULL,
  prazo_inicio DATE NOT NULL,
  prazo_fim DATE NOT NULL,
  percentual_executado NUMERIC DEFAULT 0,
  status TEXT NOT NULL,
  valor_medido NUMERIC DEFAULT 0,
  valor_recebido NUMERIC DEFAULT 0,
  responsavel TEXT NOT NULL,
  observacoes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.medicoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  numero TEXT NOT NULL,
  obra_id UUID REFERENCES public.obras(id) ON DELETE CASCADE,
  valor_bruto NUMERIC NOT NULL,
  retencao_inss NUMERIC DEFAULT 0,
  retencao_iss NUMERIC DEFAULT 0,
  valor_liquido NUMERIC NOT NULL,
  data_envio DATE NOT NULL,
  data_aprovacao DATE,
  data_emissao_nf DATE,
  previsao_pagamento DATE,
  pagamento_realizado BOOLEAN DEFAULT false,
  data_pagamento DATE,
  status TEXT NOT NULL,
  anexos JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.transacoes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo TEXT NOT NULL,
  descricao TEXT NOT NULL,
  valor NUMERIC NOT NULL,
  data_vencimento DATE NOT NULL,
  data_pagamento DATE,
  status TEXT NOT NULL,
  obra_id UUID REFERENCES public.obras(id) ON DELETE SET NULL,
  medicao_id UUID REFERENCES public.medicoes(id) ON DELETE SET NULL,
  categoria_id TEXT NOT NULL,
  centro_custo_id TEXT NOT NULL,
  inss_retido NUMERIC,
  iss_retido NUMERIC,
  comprovante_nome TEXT,
  comprovante_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.funcionarios (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  tipo TEXT NOT NULL,
  cargo_funcao TEXT NOT NULL,
  custo_mensal NUMERIC NOT NULL,
  obra_vinculada_id UUID REFERENCES public.obras(id) ON DELETE SET NULL,
  rateio_obras JSONB DEFAULT '[]'::jsonb,
  contrato_anexo_nome TEXT,
  contrato_anexo_url TEXT,
  status_pagamento TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

CREATE TABLE IF NOT EXISTS public.documentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  obra_id UUID REFERENCES public.obras(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  tipo TEXT NOT NULL,
  data_upload DATE NOT NULL,
  tamanho TEXT,
  url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Ativar segurança RLS (opcional) ou criar algumas políticas simples se desejado.
`;
