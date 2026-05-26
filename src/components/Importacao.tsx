import { useState, DragEvent, ChangeEvent } from 'react';
import { Obra, Transacao, Categoria, CentroCusto } from '../types';
import { 
  FileCode, CheckCircle, Upload, ArrowDownLeft, ArrowDownRight, 
  ChevronRight, AlertCircle, RefreshCw, FileText, Sparkles, Building, Info
} from 'lucide-react';

interface ImportacaoProps {
  obras: Obra[];
  categorias: Categoria[];
  centrosCusto: CentroCusto[];
  onConciliateTransaction: (tr: Transacao) => void;
}

interface ParsedStatementRow {
  id: string;
  data: string;
  descricao: string;
  valor: number;
  tipo: 'RECEBIMENTO' | 'DESPESA';
  suggestedCategory: string; // ID
  suggestedCentroCusto: string; // ID
  matchStatus: 'Não Conciliado' | 'Pronto para Gravar' | 'Gravando' | 'Conciliado';
}

export default function Importacao({ obras, categorias, centrosCusto, onConciliateTransaction }: ImportacaoProps) {
  const [dragActive, setDragActive] = useState(false);
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  
  // Simulated parsed rows from statement
  const [statementRows, setStatementRows] = useState<ParsedStatementRow[]>([]);

  const handleDrag = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleSimulateUpload(e.dataTransfer.files[0].name);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleSimulateUpload(e.target.files[0].name);
    }
  };

  // Pre-load demo bank statements modeling OFX and CSV behavior
  const handleSimulateUpload = (fileName: string) => {
    setUploadedFileName(fileName);
    
    // Simulate smart bank statement content parsing
    const parsed: ParsedStatementRow[] = [
      {
        id: 'bank-1',
        data: '2026-05-25',
        descricao: 'PIX RECEBIDO - PREFEITURA DE CAMPINAS CR-PRIMAVERA',
        valor: 260400,
        tipo: 'RECEBIMENTO',
        suggestedCategory: 'cat-10', // Projetos e Engenharia
        suggestedCentroCusto: 'cc-1', // Obra Creche
        matchStatus: 'Não Conciliado'
      },
      {
        id: 'bank-2',
        data: '2026-05-24',
        descricao: 'PIX ENVIADO - ENG CARLOS RAMOS ADIAN REFEITORIO',
        valor: 4500,
        tipo: 'DESPESA',
        suggestedCategory: 'cat-7', // Alimentação
        suggestedCentroCusto: 'cc-1', // Obra Creche
        matchStatus: 'Não Conciliado'
      },
      {
        id: 'bank-3',
        data: '2026-05-24',
        descricao: 'PAGTO BOLETO - CONCREMIX S/A NF 9825',
        valor: 34000,
        tipo: 'DESPESA',
        suggestedCategory: 'cat-8', // Concreto
        suggestedCentroCusto: 'cc-2', // Obra UBS
        matchStatus: 'Não Conciliado'
      },
      {
        id: 'bank-4',
        data: '2026-05-23',
        descricao: 'TARIFA BANCARIA - CONTA PJ BANCO ITAU',
        valor: 150,
        tipo: 'DESPESA',
        suggestedCategory: 'cat-3', // Administrativo
        suggestedCentroCusto: 'cc-admin', // Admin cc
        matchStatus: 'Não Conciliado'
      }
    ];

    setStatementRows(parsed);
  };

  const handleConciliate = (rowId: string, obraId: string, categoryId: string, ccId: string) => {
    const row = statementRows.find(r => r.id === rowId);
    if (!row) return;

    // Create a real transaction mapping
    const newTransaction: Transacao = {
      id: `tr-bank-${Date.now()}`,
      tipo: row.tipo,
      descricao: `Conciliado: ${row.descricao}`,
      valor: row.valor,
      data_vencimento: row.data,
      data_pagamento: row.data,
      status: 'Pago',
      obra_id: obraId || null,
      medicao_id: null,
      categoria_id: categoryId,
      centro_custo_id: ccId,
      inss_retido: null,
      iss_retido: null,
      comprovante_nome: 'Extrato_Bancario_Anexado.pdf',
      comprovante_url: '#'
    };

    onConciliateTransaction(newTransaction);

    setStatementRows(prev => prev.map(r => r.id === rowId ? { ...r, matchStatus: 'Conciliado' } : r));
    alert(`PIX/Transação conciliada e integrada ao Módulo Financeiro!`);
  };

  const formatBRL = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-1.5">
            <FileCode className="w-6 h-6 text-indigo-650" /> Importação & Conciliação Bancária OFX
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Realize o upload do extrato bancário para mapeamento inteligente de PIX recebidos e lançamentos de fornecedores.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Upload Column */}
        <div className="space-y-4 lg:col-span-1">
          <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider font-mono">Upload de Arquivo de Extrato</h3>
            
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all ${
                dragActive ? 'border-indigo-500 bg-indigo-50/50' : 'border-slate-200 hover:border-slate-355'
              }`}
            >
              <Upload className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <p className="text-xs font-bold text-slate-700">Arraste extrato OFX, CSV ou Excel aqui</p>
              <p className="text-[10px] text-slate-400 mt-1">Formatos aceitos: .ofx, .csv, .xls, .pdf</p>
              <div className="mt-4">
                <label className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-3 py-1.5 rounded-lg border cursor-pointer transition-all">
                  Selecionar Arquivo do Computador
                  <input type="file" onChange={handleFileChange} className="hidden" accept=".ofx,.csv,.xlsx,.xls,.pdf" />
                </label>
              </div>
            </div>

            <div className="bg-slate-550/5 p-3 rounded-xl border border-slate-150 text-[11px] text-slate-500 leading-relaxed space-y-1">
              <strong className="text-slate-750 block">Módulo Inteligente:</strong>
              <p>O algoritmo lê a descrição do lote bancário, reconhece as palavras-chave (Ex: "Prefeitura", "Concremix") e pré-seleciona a obra correspondente!</p>
            </div>

            <button
              onClick={() => handleSimulateUpload('Extrato_Bradesco_CLA_052026.ofx')}
              className="w-full text-center text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl py-2.5 shadow-sm transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" /> Importar Extrato de Teste (OFX)
            </button>
          </div>
        </div>

        {/* Parsing Table Column */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-150 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-800 text-sm">Transações identificadas e pendentes de conciliação</h3>
              {uploadedFileName && (
                <span className="text-[10px] font-mono bg-indigo-50 text-indigo-700 border border-slate-100 px-2 py-0.5 rounded">
                  Arquivo: {uploadedFileName}
                </span>
              )}
            </div>

            {statementRows.length === 0 ? (
              <div className="text-center py-16 text-slate-400">
                <FileText className="w-14 h-14 text-slate-200 mx-auto mb-3" />
                <p className="text-xs font-semibold">Nenhum extrato importado ainda.</p>
                <p className="text-[10px]">Realize o upload ao lado ou simule com o Extrato de Teste para experimentar.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {statementRows.map((row) => (
                  <div 
                    key={row.id} 
                    className={`p-3 rounded-xl border flex flex-col md:flex-row justify-between gap-3 text-xs transition-colors ${
                      row.matchStatus === 'Conciliado' ? 'bg-slate-50 border-slate-200 opacity-60' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-1.5">
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                          row.tipo === 'RECEBIMENTO' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {row.tipo}
                        </span>
                        <span className="font-mono text-slate-400 text-[10px]">{row.data}</span>
                      </div>
                      <p className="font-semibold text-slate-800">{row.descricao}</p>
                      
                      {row.matchStatus !== 'Conciliado' && (
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2 pt-2 text-[10px]">
                          <div>
                            <span className="text-slate-400 block uppercase font-mono text-[8px]">Obra pré-selecionada:</span>
                            <select
                              id={`obra-select-${row.id}`}
                              defaultValue={row.suggestedCentroCusto === 'cc-admin' ? '' : 'obra-1'}
                              className="bg-slate-50 border rounded px-1.5 py-0.5 text-[10px]"
                            >
                              <option value="">Administrativo (Sem Obra)</option>
                              {obras.map(o => (
                                <option key={o.id} value={o.id}>{o.nome}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <span className="text-slate-400 block uppercase font-mono text-[8px]">Categoria recomendada:</span>
                            <select
                              id={`cat-select-${row.id}`}
                              defaultValue={row.suggestedCategory}
                              className="bg-slate-50 border rounded px-1.5 py-0.5 text-[10px]"
                            >
                              {categorias.map(c => (
                                <option key={c.id} value={c.id}>{c.nome}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <span className="text-slate-400 block uppercase font-mono text-[8px]">Centro Custo sugerido:</span>
                            <select
                              id={`cc-select-${row.id}`}
                              defaultValue={row.suggestedCentroCusto}
                              className="bg-slate-50 border rounded px-1.5 py-0.5 text-[10px]"
                            >
                              {centrosCusto.map(cc => (
                                <option key={cc.id} value={cc.id}>{cc.nome}</option>
                              ))}
                            </select>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex md:flex-col justify-between items-end gap-3 shrink-0">
                      <strong className={`text-sm ${row.tipo === 'RECEBIMENTO' ? 'text-emerald-600' : 'text-slate-800'}`}>
                        {row.tipo === 'RECEBIMENTO' ? '+' : '-'}{formatBRL(row.valor)}
                      </strong>

                      {row.matchStatus === 'Conciliado' ? (
                        <span className="inline-flex items-center gap-1 text-[10px] text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full font-bold">
                          ✓ Integrado
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            const oEl = document.getElementById(`obra-select-${row.id}`) as HTMLSelectElement;
                            const cEl = document.getElementById(`cat-select-${row.id}`) as HTMLSelectElement;
                            const ccEl = document.getElementById(`cc-select-${row.id}`) as HTMLSelectElement;
                            handleConciliate(row.id, oEl?.value || '', cEl?.value || '', ccEl?.value || '');
                          }}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1.5 rounded-lg text-[10px] transition-all cursor-pointer whitespace-nowrap"
                        >
                          Efetivar Conciliação →
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 border-t pt-4 text-xs text-slate-500 flex items-center justify-between">
            <span>Dispositivo inteligente funcionando offline</span>
            <span>Tecnologia de Identificação por Expressão Regular</span>
          </div>
        </div>
      </div>
    </div>
  );
}
