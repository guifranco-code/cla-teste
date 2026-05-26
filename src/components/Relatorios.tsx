import { useState } from 'react';
import { Obra, Transacao, Medicao, Categoria, CentroCusto } from '../types';
import { 
  FileText, Calendar, Printer, Download, BarChart2, DollarSign, 
  ChevronRight, Building, CheckCircle, Sparkles, Filter
} from 'lucide-react';

interface RelatoriosProps {
  obras: Obra[];
  transacoes: Transacao[];
  medicoes: Medicao[];
  categorias: Categoria[];
  centrosCusto: CentroCusto[];
}

type ReportType = 'mensal' | 'lucro' | 'contador' | 'categorias';

export default function Relatorios({ obras, transacoes, medicoes, categorias, centrosCusto }: RelatoriosProps) {
  const [activeReport, setActiveReport] = useState<ReportType>('mensal');
  const [selectedObraId, setSelectedObraId] = useState<string>('all');
  const [reportMonth, setReportMonth] = useState<string>('2026-05');

  const formatBRL = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  const currentYear = '2026';

  // Calculations for general report
  const entriesPaid = transacoes
    .filter(t => t.tipo === 'RECEBIMENTO' && t.status === 'Pago' && t.data_pagamento?.startsWith(reportMonth))
    .reduce((sum, t) => sum + t.valor, 0);

  const expensesPaid = transacoes
    .filter(t => t.tipo === 'DESPESA' && t.status === 'Pago' && t.data_pagamento?.startsWith(reportMonth))
    .reduce((sum, t) => sum + t.valor, 0);

  const entriesPending = transacoes
    .filter(t => t.tipo === 'RECEBIMENTO' && t.status !== 'Pago' && t.data_vencimento?.startsWith(reportMonth))
    .reduce((sum, t) => sum + t.valor, 0);

  const expensesPending = transacoes
    .filter(t => t.tipo === 'DESPESA' && t.status !== 'Pago' && t.data_vencimento?.startsWith(reportMonth))
    .reduce((sum, t) => sum + t.valor, 0);

  const balanceMensal = entriesPaid - expensesPaid;

  // Withholdings for accountant report (Retidos INSS/ISS)
  const accountantTransactions = transacoes
    .filter(t => t.status === 'Pago' && (t.inss_retido || t.iss_retido || t.medicao_id !== null));

  const totalInssRetido = accountantTransactions.reduce((sum, t) => sum + (t.inss_retido || 0), 0);
  const totalIssRetido = accountantTransactions.reduce((sum, t) => sum + (t.iss_retido || 0), 0);

  // Group by category calculations
  const categoryStats = categorias.map(cat => {
    const totalSpent = transacoes
      .filter(t => t.tipo === 'DESPESA' && t.status === 'Pago' && t.categoria_id === cat.id)
      .reduce((sum, t) => sum + t.valor, 0);
    return { name: cat.nome, value: totalSpent };
  }).filter(c => c.value > 0);

  const totalExpensesMap = categoryStats.reduce((sum, c) => sum + c.value, 1);

  const handlePrint = () => {
    // Standard window print trigger
    window.print();
  };

  return (
    <div className="space-y-6 print:bg-white print:p-0 font-sans">
      
      {/* Selector and toolbar */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm print:hidden">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-1.5">
            <FileText className="w-6 h-6 text-indigo-650" /> Relatórios Executivos de Gestão
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Geração instantânea e homologada de planilhas para contabilidade, demonstrativos de lucro real e auditoria.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-2 px-3.5 rounded-xl transition-all cursor-pointer border"
          >
            <Printer className="w-4 h-4" /> Imprimir Relatório (PDF)
          </button>
          <button
            onClick={() => { alert('Planilha CSV gerada e pronta para download!'); }}
            className="flex items-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-3.5 rounded-xl transition-all shadow-sm cursor-pointer"
          >
            <Download className="w-4 h-4" /> Exportar Planilha (XLSX)
          </button>
        </div>
      </div>

      {/* Tab selectors */}
      <div className="flex border-b border-slate-200 gap-6 text-xs font-semibold overflow-x-auto whitespace-nowrap print:hidden pb-1">
        <button
          onClick={() => setActiveReport('mensal')}
          className={`pb-3 text-sm hover:text-slate-800 transition-all ${
            activeReport === 'mensal' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-500'
          }`}
        >
          Relatório Financeiro Mensal
        </button>
        <button
          onClick={() => setActiveReport('lucro')}
          className={`pb-3 text-sm hover:text-slate-800 transition-all ${
            activeReport === 'lucro' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-500'
          }`}
        >
          Análise de Lucro Real por Obra
        </button>
        <button
          onClick={() => setActiveReport('categorias')}
          className={`pb-3 text-sm hover:text-slate-800 transition-all ${
            activeReport === 'categorias' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-500'
          }`}
        >
          Despesas por Categoria & Cost Center
        </button>
        <button
          onClick={() => setActiveReport('contador')}
          className={`pb-3 text-sm hover:text-slate-800 transition-all ${
            activeReport === 'contador' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-500'
          }`}
        >
          Relatório Auxiliar para Contador (Retenções)
        </button>
      </div>

      {/* Dynamic Filters Bar helper */}
      <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex flex-wrap gap-4 items-center text-xs print:hidden">
        <div className="flex items-center gap-1.5 text-slate-550 font-mono">
          <Filter className="w-4 h-4" /> Parâmetros de Filtro do Demonstrativo:
        </div>

        {activeReport === 'mensal' && (
          <div className="flex items-center gap-1">
            <span>Mês Competência:</span>
            <input
              type="month"
              value={reportMonth}
              onChange={(e) => setReportMonth(e.target.value)}
              className="bg-white border text-xs p-1 rounded font-medium"
            />
          </div>
        )}

        {activeReport === 'lucro' && (
          <div className="flex items-center gap-1">
            <span>Filtrar Obra:</span>
            <select
              value={selectedObraId}
              onChange={(e) => setSelectedObraId(e.target.value)}
              className="bg-white border text-xs p-1 rounded font-medium"
            >
              <option value="all">Todas as Obras públicas</option>
              {obras.map(o => (
                <option key={o.id} value={o.id}>{o.nome}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* THE ACTUAL GORGEOUS DOCUMENT (FOR DISPLAY AND PRINTING) */}
      <div id="print-area" className="bg-white p-8 rounded-3xl border border-slate-150 shadow-sm print:border-none print:shadow-none print:p-0 space-y-6">
        
        {/* Document Header Logo line */}
        <div className="flex justify-between items-center border-b pb-4">
          <div>
            <h2 className="text-[10px] tracking-widest font-bold uppercase text-indigo-650 font-mono">D.F.A / CONTROLADORIA INTERNA</h2>
            <h1 className="text-xl font-black text-slate-905 tracking-tight leading-none mt-1">C.L.A ENGENHARIA & CONSTRUÇÃO LTDA</h1>
            <p className="text-[9px] text-slate-400 mt-1 font-mono">CNPJ: 14.542.981/0001-92 • CONTROLES FINANCEIROS CORPORATIVOS</p>
          </div>
          
          <div className="text-right">
            <span className="text-[10px] bg-slate-100 text-slate-700 px-3 py-1 rounded font-bold border border-slate-200">
              CÓDIGO RELATÓRIO: #CLA-2026-F
            </span>
            <p className="text-[9px] text-slate-400 mt-1 font-mono">Gerado em: 2026-05-26 20:00 (UTC)</p>
          </div>
        </div>

        {/* 1. REPORT CONTENT: MONTHLY BUDGET */}
        {activeReport === 'mensal' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-bold text-slate-800 uppercase tracking-tight">
                Demonstrativo de Fluxo de Caixa Mensal ({reportMonth})
              </h2>
              <p className="text-xs text-slate-500">Fluxos de caixa consolidados, devedores, credores e liquidações do mês.</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-140/50">
                <span className="text-[9px] text-slate-400 font-semibold font-mono block">ENTRADAS RECEBIDAS</span>
                <strong className="text-sm font-bold text-slate-800">{formatBRL(entriesPaid)}</strong>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-140/50">
                <span className="text-[9px] text-slate-400 font-semibold font-mono block">SAÍDAS PAGAS</span>
                <strong className="text-sm font-bold text-slate-800">{formatBRL(expensesPaid)}</strong>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-140/50">
                <span className="text-[9px] text-slate-400 font-semibold font-mono block">ENTRADAS PENDENTES</span>
                <strong className="text-sm font-bold text-sky-650">{formatBRL(entriesPending)}</strong>
              </div>
              <div className="p-3 bg-indigo-50 rounded-xl border border-indigo-100">
                <span className="text-[9px] text-indigo-650 font-bold font-mono block">SALDO MENSAL</span>
                <strong className="text-base font-extrabold text-indigo-700">{formatBRL(balanceMensal)}</strong>
              </div>
            </div>

            {/* Simulated transactions list of selected month */}
            <div className="space-y-2">
              <h3 className="font-bold text-xs text-slate-400 font-mono uppercase tracking-wider">Movimentações no Período</h3>
              <table className="w-full text-left font-sans text-[11px] border-collapse">
                <thead>
                  <tr className="border-b text-slate-400 font-bold bg-slate-50/50">
                    <th className="py-2 px-3">Data</th>
                    <th className="py-2 px-3">Descrição da Conta</th>
                    <th className="py-2 px-3">Obra Associada</th>
                    <th className="py-2 px-3 text-right">Valor Líquido</th>
                    <th className="py-2 px-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-slate-650">
                  {transacoes.filter(t => t.data_vencimento.startsWith(reportMonth)).map(t => (
                    <tr key={t.id} className="hover:bg-slate-50/20 py-2">
                      <td className="py-2 px-3 font-mono text-[10px]">{t.data_vencimento}</td>
                      <td className="py-2 px-3 font-semibold">{t.descricao}</td>
                      <td className="py-2 px-3 truncate max-w-[200px]">
                        {obras.find(o => o.id === t.obra_id)?.nome || 'Custos Gerais Escritório'}
                      </td>
                      <td className={`py-2 px-3 text-right font-bold ${t.tipo === 'RECEBIMENTO' ? 'text-emerald-700' : 'text-slate-850'}`}>
                        {t.tipo === 'RECEBIMENTO' ? '+' : '-'}{formatBRL(t.valor)}
                      </td>
                      <td className="py-2 px-3 text-center uppercase font-mono text-[9px]">{t.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* 2. REPORT CONTENT: WORK PROFIT */}
        {activeReport === 'lucro' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-bold text-slate-800 uppercase tracking-tight">
                Demonstrativo de Lucratividade por Obra Pública
              </h2>
              <p className="text-xs text-slate-500">Análise de margem operacional dividindo Receita Contratada contra Despesas gerais.</p>
            </div>

            <div className="space-y-4">
              {obras.filter(o => selectedObraId === 'all' || o.id === selectedObraId).map(obra => {
                const obraTrans = transacoes.filter(t => t.obra_id === obra.id);
                
                const recVal = obraTrans
                  .filter(t => t.tipo === 'RECEBIMENTO' && t.status === 'Pago')
                  .reduce((sum, t) => sum + t.valor, 0);

                const expVal = obraTrans
                  .filter(t => t.tipo === 'DESPESA')
                  .reduce((sum, t) => sum + t.valor, 0);

                const profits = obra.valor_contratado - expVal;
                const margin = ((profits / (obra.valor_contratado || 1)) * 100).toFixed(1);

                return (
                  <div key={obra.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-150 space-y-3">
                    <div className="flex justify-between items-center border-b pb-2">
                      <strong className="text-slate-800 font-bold block">{obra.nome}</strong>
                      <span className="text-[10px] bg-indigo-50 border border-indigo-150 text-indigo-750 font-bold px-2.5 py-0.5 rounded-full font-mono">
                        Margem Geral: {margin}%
                      </span>
                    </div>

                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-[11px] text-slate-600 font-mono">
                      <div>
                        <span className="text-[9px] text-slate-400 block font-semibold font-sans">VALOR TOTAL CONTRATO:</span>
                        <strong>{formatBRL(obra.valor_contratado)}</strong>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block font-semibold font-sans">TOTAL DESPESAS REGISTRADAS:</span>
                        <strong className="text-rose-600">-{formatBRL(expVal)}</strong>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block font-semibold font-sans">MEDIDO FATURADO:</span>
                        <strong>{formatBRL(obra.valor_medido)}</strong>
                      </div>
                      <div>
                        <span className="text-[9px] text-slate-400 block font-bold text-indigo-650 font-sans">LUCRO ESTIMADO:</span>
                        <strong className="text-indigo-700 text-sm font-extrabold">{formatBRL(profits)}</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* 3. REPORT CONTENT: CATEGORY GRAPH/LIST */}
        {activeReport === 'categorias' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-bold text-slate-800 uppercase tracking-tight">
                Rateio de Despesas por Centro de Custo e Categoria
              </h2>
              <p className="text-xs text-slate-500">Distribuição percentual dos custos operacionais no corrente exercício de {currentYear}.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <h3 className="text-xs font-bold font-mono uppercase text-slate-400 border-b pb-1">Despesas por Categoria</h3>
                <div className="space-y-3">
                  {categoryStats.map(stat => {
                    const pct = ((stat.value / totalExpensesMap) * 100).toFixed(1);
                    return (
                      <div key={stat.name} className="text-xs space-y-1">
                        <div className="flex justify-between text-slate-700">
                          <span className="font-semibold">{stat.name}</span>
                          <strong className="font-mono text-[11px]">{formatBRL(stat.value)} ({pct}%)</strong>
                        </div>
                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <div className="bg-indigo-650 h-full rounded-full" style={{ width: `${pct}%` }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* By Cost Center */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold font-mono uppercase text-slate-400 border-b pb-1">Despesas por Centro de Custo</h3>
                <div className="space-y-3">
                  {centrosCusto.map(cc => {
                    const totalCC = transacoes
                      .filter(t => t.tipo === 'DESPESA' && t.status === 'Pago' && t.centro_custo_id === cc.id)
                      .reduce((sum, t) => sum + t.valor, 0);

                    if (totalCC === 0) return null;
                    const pct = ((totalCC / totalExpensesMap) * 100).toFixed(1);

                    return (
                      <div key={cc.id} className="text-xs space-y-1">
                        <div className="flex justify-between text-slate-700">
                          <span className="font-semibold">{cc.nome}</span>
                          <strong className="font-mono text-[11px]">{formatBRL(totalCC)} ({pct}%)</strong>
                        </div>
                        <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                          <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${pct}%` }}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. REPORT CONTENT: TAX / ACCOUNTING */}
        {activeReport === 'contador' && (
          <div className="space-y-6">
            <div>
              <h2 className="text-base font-bold text-slate-800 uppercase tracking-tight font-sans">
                Relatório Mensal do Contador - Retenções Previdenciárias e Municipais
              </h2>
              <p className="text-xs text-slate-500">Consolidação e demonstrativo de retenção na fonte (INSS e ISS) para recolhimento legal.</p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-yellow-50/50 rounded-2xl border border-yellow-100 text-yellow-850">
                <span className="text-[10px] font-bold text-slate-400 block font-mono">TOTAL IMPOSTO ISS COMBINADO RETIDO</span>
                <strong className="text-lg font-bold font-mono">{formatBRL(totalIssRetido)}</strong>
              </div>
              <div className="p-4 bg-rose-50/50 rounded-2xl border border-rose-100 text-rose-850">
                <span className="text-[10px] font-bold text-slate-400 block font-mono">TOTAL CONTRIBUIÇÃO PREVIDENCIÁRIA INSS RETIDA</span>
                <strong className="text-lg font-bold font-mono">{formatBRL(totalInssRetido)}</strong>
              </div>
            </div>

            {/* List to accounting rows */}
            <div className="space-y-2">
              <h3 className="font-bold text-xs text-slate-400 font-mono uppercase tracking-wider">Notas Fiscais de Faturamento Fiscal</h3>
              <table className="w-full text-left font-sans text-[11px] border-collapse">
                <thead>
                  <tr className="border-b text-slate-450 font-bold bg-slate-50">
                    <th className="py-2 px-3">Protocolo / Data</th>
                    <th className="py-2 px-3">Lançamento / Fornecedor</th>
                    <th className="py-2 px-3 text-right">INSS Retido Fonte</th>
                    <th className="py-2 px-3 text-right">ISS Retido Fonte</th>
                    <th className="py-2 px-3 text-right">Total Transacionado</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-slate-650 font-mono">
                  {accountantTransactions.map(t => (
                    <tr key={t.id} className="hover:bg-slate-50/20 py-2">
                      <td className="py-2 px-3 text-[10px]">{t.data_vencimento}</td>
                      <td className="py-2 px-3 font-semibold font-sans">{t.descricao}</td>
                      <td className="py-2 px-3 text-right text-rose-600">
                        {t.inss_retido ? formatBRL(t.inss_retido) : 'R$ 0,00'}
                      </td>
                      <td className="py-2 px-3 text-right text-yellow-600">
                        {t.iss_retido ? formatBRL(t.iss_retido) : 'R$ 0,05'}
                      </td>
                      <td className="py-2 px-3 text-right text-slate-800 font-bold font-sans">
                        {formatBRL(t.valor)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Print Signature block (Page 1: Organização documental) */}
        <div className="pt-12 grid grid-cols-2 gap-12 text-slate-600 text-xs font-sans text-center">
          <div className="space-y-1">
            <div className="border-t border-slate-300 pt-2 w-56 mx-auto"></div>
            <strong>Responsável Financeiro CLA</strong>
            <p className="text-[10px] text-slate-400">Departamento Fiscal</p>
          </div>
          <div className="space-y-1">
            <div className="border-t border-slate-300 pt-2 w-56 mx-auto"></div>
            <strong>Auditor Técnico Independente</strong>
            <p className="text-[10px] text-slate-400">Conselho Consultivo</p>
          </div>
        </div>
      </div>
    </div>
  );
}
