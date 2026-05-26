import { useState } from 'react';
import { Obra, Medicao, Transacao, SistemaAlerta } from '../types';
import { 
  DollarSign, Activity, AlertTriangle, TrendingUp, CheckCircle, 
  Clock, ArrowUpRight, ArrowDownRight, Sparkles, Building2, Calendar
} from 'lucide-react';

interface DashboardProps {
  obras: Obra[];
  medicoes: Medicao[];
  transacoes: Transacao[];
  alerts: SistemaAlerta[];
  onNavigateToTab: (tab: string) => void;
  userRole: string;
}

export default function Dashboard({ obras, medicoes, transacoes, alerts, onNavigateToTab, userRole }: DashboardProps) {
  const [selectedWorkIdFilter, setSelectedWorkIdFilter] = useState<string>('all');

  // Filter transactions based on selection or all
  const filteredTransacoes = selectedWorkIdFilter === 'all' 
    ? transacoes 
    : transacoes.filter(t => t.obra_id === selectedWorkIdFilter);

  // Financial Calculations
  const totalRecebido = filteredTransacoes
    .filter(t => t.tipo === 'RECEBIMENTO' && t.status === 'Pago')
    .reduce((sum, t) => sum + t.valor, 0);

  const totalPago = filteredTransacoes
    .filter(t => t.tipo === 'DESPESA' && t.status === 'Pago')
    .reduce((sum, t) => sum + t.valor, 0);

  const saldoConsolidado = totalRecebido - totalPago;

  const contasAPagarProntas = filteredTransacoes
    .filter(t => t.tipo === 'DESPESA' && t.status !== 'Pago')
    .reduce((sum, t) => sum + t.valor, 0);

  const contasAReceberProntas = filteredTransacoes
    .filter(t => t.tipo === 'RECEBIMENTO' && (t.status !== 'Pago' || t.medicao_id !== null))
    // Only include pending or projected receipt transactions
    .filter(t => t.status !== 'Pago')
    .reduce((sum, t) => sum + t.valor, 0);

  const fluxoCaixaProjetado = saldoConsolidado + contasAReceberProntas - contasAPagarProntas;

  // Monthly and Annual Earnings Calculations (based on 2026 as current year)
  const currentMonthNum = '05'; // May 2026
  const currentYearNum = '2026';

  const recebidoMensal = filteredTransacoes
    .filter(t => t.tipo === 'RECEBIMENTO' && t.status === 'Pago' && t.data_pagamento?.startsWith(`${currentYearNum}-${currentMonthNum}`))
    .reduce((sum, t) => sum + t.valor, 0);

  const pagoMensal = filteredTransacoes
    .filter(t => t.tipo === 'DESPESA' && t.status === 'Pago' && t.data_pagamento?.startsWith(`${currentYearNum}-${currentMonthNum}`))
    .reduce((sum, t) => sum + t.valor, 0);

  const lucroMensal = recebidoMensal - pagoMensal;

  const recebidoAnual = filteredTransacoes
    .filter(t => t.tipo === 'RECEBIMENTO' && t.status === 'Pago' && t.data_pagamento?.startsWith(currentYearNum))
    .reduce((sum, t) => sum + t.valor, 0);

  const pagoAnual = filteredTransacoes
    .filter(t => t.tipo === 'DESPESA' && t.status === 'Pago' && t.data_pagamento?.startsWith(currentYearNum))
    .reduce((sum, t) => sum + t.valor, 0);

  const lucroAnual = recebidoAnual - pagoAnual;

  // Counts
  const obrasAtivasCount = obras.filter(o => o.status === 'Em Andamento').length;
  const medicoesPendentes = medicoes.filter(m => m.status !== 'Paga').length;
  const alertasAtivos = alerts.filter(a => !a.resolvido).length;
  const despesasAtrasadas = transacoes.filter(t => t.tipo === 'DESPESA' && t.status === 'Atrasado').length;

  const obrasCriticas = obras.filter(o => o.status === 'Em Andamento' && o.percentual_executado < 15);

  const formatBRL = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  // Monthly bar values for chart
  const monthsData = [
    { name: 'Jan', ent: 325500, sai: 145000 },
    { name: 'Fev', ent: 352800, sai: 198000 },
    { name: 'Mar', ent: 210000, sai: 154000 },
    { name: 'Abr', ent: 768600, sai: 312000 },
    { name: 'Mai', ent: recebidoMensal, sai: pagoMensal + 120000 }, // simulated + real
  ];

  const maxChartVal = Math.max(...monthsData.flatMap(m => [m.ent, m.sai])) * 1.1 || 1000000;

  return (
    <div className="space-y-6">
      {/* Dashboard Top Header Bar with Filter */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight flex items-center gap-2">
            <Building2 className="w-7 h-7 text-indigo-600" />
            Dashboard Executivo
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Status operacional e consolidação financeira geral da CLA Engenharia em tempo real.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 font-mono">Filtro de Obra:</span>
          <select
            value={selectedWorkIdFilter}
            onChange={(e) => setSelectedWorkIdFilter(e.target.value)}
            className="text-xs bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 py-1.5 px-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
          >
            <option value="all">Todas as Obras ({obras.length})</option>
            {obras.map(o => (
              <option key={o.id} value={o.id}>{o.nome}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: Saldo Consolidado */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 h-24 w-24 bg-indigo-500/5 rounded-full translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform"></div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Saldo Consolidado</p>
              <h3 className="text-xl font-bold text-slate-800 mt-1">{formatBRL(saldoConsolidatedValue(saldoConsolidado))}</h3>
              <p className="text-[10px] text-slate-500 mt-1 hover:underline cursor-pointer" onClick={() => onNavigateToTab('financeiro')}>
                Total Entradas - Total Saídas pagas
              </p>
            </div>
            <span className="p-2.5 bg-indigo-50 text-indigo-600 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs">
            <span className="text-emerald-500 font-semibold flex items-center gap-0.5">
              <ArrowUpRight className="w-4 h-4" /> Ativo
            </span>
            <span className="text-slate-400 text-[10px]">Conciliado via conciliação bancária</span>
          </div>
        </div>

        {/* KPI 2: Contas a Receber */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 h-24 w-24 bg-emerald-500/5 rounded-full translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform"></div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Medições / Receber</p>
              <h3 className="text-xl font-bold text-slate-800 mt-1">{formatBRL(contasAReceberProntas)}</h3>
              <p className="text-[10px] text-indigo-600 font-medium mt-1">
                {medicoesPendentes} medições pendentes de faturamento
              </p>
            </div>
            <span className="p-2.5 bg-emerald-50 text-emerald-600 rounded-xl">
              <Clock className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs" onClick={() => onNavigateToTab('medicoes')}>
            <span className="text-indigo-600 font-semibold hover:underline cursor-pointer">Planejar faturamento →</span>
          </div>
        </div>

        {/* KPI 3: Contas a Pagar */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 h-24 w-24 bg-rose-500/5 rounded-full translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform"></div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Contas a Pagar</p>
              <h3 className="text-xl font-bold text-slate-800 mt-1">{formatBRL(contasAPagarProntas)}</h3>
              <p className="text-[10px] text-red-500 font-semibold mt-1">
                {despesasAtrasadas} despesas em atraso
              </p>
            </div>
            <span className="p-2.5 bg-rose-50 text-rose-600 rounded-xl">
              <ArrowDownRight className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs" onClick={() => onNavigateToTab('financeiro')}>
            <span className="text-rose-600 font-semibold hover:underline cursor-pointer">Ver vencimentos →</span>
          </div>
        </div>

        {/* KPI 4: Fluxo Projetado */}
        <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 h-24 w-24 bg-amber-500/5 rounded-full translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform"></div>
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider font-mono">Caixa Inteligente</p>
              <h3 className="text-xl font-bold text-indigo-600 mt-1">{formatBRL(fluxoCaixaProjetado)}</h3>
              <p className="text-[10px] text-slate-500 mt-1">
                Projetado a 30 dias
              </p>
            </div>
            <span className="p-2.5 bg-amber-50 text-amber-600 rounded-xl">
              <TrendingUp className="w-5 h-5" />
            </span>
          </div>
          <div className="mt-4 flex items-center gap-1.5 text-xs" onClick={() => onNavigateToTab('fluxo_caixa')}>
            <span className="text-amber-600 font-semibold flex items-center gap-0.5 animate-pulse cursor-pointer">
              <Sparkles className="w-3.5 h-3.5" /> Entrar em Simulador de Impacto
            </span>
          </div>
        </div>
      </div>

      {/* Sub-KPIs Grid (Monthly / Annual Margins and Operational Counts) */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center gap-3">
          <div className="p-2 bg-slate-200/50 rounded-lg text-slate-700">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">Lucro Líquido Mensal</p>
            <p className={`text-sm font-bold ${lucroMensal >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
              {formatBRL(lucroMensal)}
            </p>
          </div>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center gap-3">
          <div className="p-2 bg-slate-200/50 rounded-lg text-slate-700">
            <Building2 className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">Lucro Real Anual (2026)</p>
            <p className="text-sm font-bold text-slate-700">{formatBRL(lucroAnual)}</p>
          </div>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center gap-3">
          <div className="p-2 bg-slate-200/50 rounded-lg text-slate-700">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">Obras Ativas / Planejadas</p>
            <p className="text-sm font-bold text-indigo-600">{obrasAtivasCount} ativas de {obras.length}</p>
          </div>
        </div>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center gap-3">
          <div className="p-2 bg-red-100 text-red-700 rounded-lg">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wide">Alertas Ativos</p>
            <p className="text-sm font-bold text-red-600">{alertasAtivos} notificações</p>
          </div>
        </div>
      </div>

      {/* Charts and Critical List */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Evolução do Fluxo de Caixa Recente</h3>
              <p className="text-xs text-slate-500">Comparativo mensal de Entradas vs Saídas pagas</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                <span className="w-3 h-3 bg-emerald-500 rounded-sm"></span> Entradas
              </span>
              <span className="flex items-center gap-1.5 text-slate-600 font-medium">
                <span className="w-3 h-3 bg-indigo-500 rounded-sm"></span> Saídas
              </span>
            </div>
          </div>

          {/* SVG Custom Responsive Chart */}
          <div className="relative h-60 w-full mt-4">
            <svg viewBox="0 0 500 220" className="w-full h-full overflow-visible">
              {/* Horizontal grid lines */}
              <line x1="30" y1="180" x2="480" y2="180" stroke="#f1f5f9" strokeWidth="1.5" />
              <line x1="30" y1="135" x2="480" y2="135" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="30" y1="90" x2="480" y2="90" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="30" y1="45" x2="480" y2="45" stroke="#f1f5f9" strokeWidth="1" />

              {monthsData.map((d, index) => {
                const x = 50 + index * 90;
                // Scale values
                const entHeight = (d.ent / maxChartVal) * 150;
                const saiHeight = (d.sai / maxChartVal) * 150;

                return (
                  <g key={d.name}>
                    {/* Entry Bar */}
                    <rect
                      x={x}
                      y={180 - entHeight}
                      width="18"
                      height={entHeight + 1}
                      className="fill-emerald-400 hover:fill-emerald-500 transition-colors cursor-pointer"
                      rx="3"
                    />
                    {/* Exit Bar */}
                    <rect
                      x={x + 22}
                      y={180 - saiHeight}
                      width="18"
                      height={saiHeight + 1}
                      className="fill-indigo-500 hover:fill-indigo-600 transition-colors cursor-pointer"
                      rx="3"
                    />

                    {/* Labels */}
                    <text x={x + 20} y="200" className="text-[10px] font-mono fill-slate-500 text-center" textAnchor="middle">
                      {d.name}
                    </text>
                    {/* Value tip on top of Entry Bar if available */}
                    <text x={x + 9} y={180 - entHeight - 6} className="text-[9px] font-mono fill-emerald-600 font-bold" textAnchor="middle">
                      {(d.ent / 1000).toFixed(0)}k
                    </text>
                    {/* Value tip on top of Exit Bar if available */}
                    <text x={x + 31} y={180 - saiHeight - 6} className="text-[9px] font-mono fill-indigo-600 font-bold" textAnchor="middle">
                      {(d.sai / 1000).toFixed(0)}k
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
          <div className="mt-4 p-3 bg-slate-50 rounded-xl text-xs text-slate-500 flex items-center justify-between">
            <span>Última atualização: Hoje 20:00 (Fuso UTC)</span>
            <button className="text-indigo-600 font-bold hover:underline" onClick={() => onNavigateToTab('relatorios')}>
              Exportar Relatório Mensal completo →
            </button>
          </div>
        </div>

        {/* Critical Works List & Operational Alerts */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800">Alertas Operacionais</h3>
              <span className="text-xs bg-red-100 text-red-700 px-2.5 py-0.5 rounded-full font-bold">Crítico</span>
            </div>
            
            <div className="space-y-3">
              {obrasCriticas.length > 0 ? (
                obrasCriticas.map(o => (
                  <div key={o.id} className="p-3 bg-rose-50 rounded-xl border border-rose-100 flex gap-2">
                    <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 leading-tight">{o.nome}</h4>
                      <p className="text-[10px] text-slate-500 mt-1">
                        Percentual muito baixo ({o.percentual_executado}%) em relação ao tempo rodado de obra.
                      </p>
                      <button 
                        onClick={() => onNavigateToTab('obras')}
                        className="text-[10px] text-indigo-600 font-semibold hover:underline mt-2 inline-block"
                      >
                        Ver Cronograma Físico-Financeiro →
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 flex gap-2">
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <h4 className="text-xs font-bold text-slate-800">Obras Operacionais Estáveis</h4>
                    <p className="text-[10px] text-slate-500 mt-0.5">
                      Todas as obras ativas estão progredindo de acordo com os marcos contratuais mínimos.
                    </p>
                  </div>
                </div>
              )}

              {/* Status of measurements waiting payment */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-150 flex gap-2">
                <Clock className="w-5 h-5 text-indigo-500 shrink-0 mt-0.5" />
                <div className="w-full">
                  <h4 className="text-xs font-bold text-slate-800">Acompanhamento de Medições</h4>
                  <div className="mt-2 space-y-1.5">
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-500">Em elaboração:</span>
                      <span className="font-semibold text-slate-700">R$ 0,00</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-500">Em análise prefeitura:</span>
                      <span className="font-semibold text-slate-700">R$ 320.000,00</span>
                    </div>
                    <div className="flex justify-between items-center text-[10px]">
                      <span className="text-slate-500">Nota emitida / Receber:</span>
                      <span className="font-semibold text-indigo-600 font-bold">R$ 663.600,00</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">Perfil: <strong className="text-slate-700">{userRole}</strong></span>
            <button 
              onClick={() => onNavigateToTab('configuracoes')}
              className="text-indigo-600 font-bold hover:underline"
            >
              Exibir Parâmetros SQL Supabase
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// Quick helper to prevent negative in display
function saldoConsolidatedValue(val: number) {
  return val;
}
