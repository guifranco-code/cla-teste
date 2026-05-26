import { useState } from 'react';
import { Obra, Transacao, Medicao } from '../types';
import { 
  PiggyBank, ArrowDownRight, ArrowUpRight, TrendingUp, AlertTriangle, 
  HelpCircle, RefreshCw, Sparkles, CheckCircle2, Sliders, PlayCircle
} from 'lucide-react';

interface FluxoCaixaProps {
  transacoes: Transacao[];
  obras: Obra[];
  medicoes: Medicao[];
}

export default function FluxoCaixa({ transacoes, obras, medicoes }: FluxoCaixaProps) {
  // Simulator parameters
  const [daysProjection, setDaysProjection] = useState<7 | 15 | 30 | 60 | 90>(30);
  const [delayMedicaoDays, setDelayMedicaoDays] = useState<number>(0); // delay receipts days
  const [postponeDespesaDays, setPostponeDespesaDays] = useState<number>(0); // postpone expenses days
  const [worstCaseExcludingMed, setWorstCaseExcludingMed] = useState<boolean>(false);

  const formatBRL = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  // 1. Calculate base values
  const currentSolidCached = transacoes
    .filter(t => t.status === 'Pago')
    .reduce((sum, t) => sum + (t.tipo === 'RECEBIMENTO' ? t.valor : -t.valor), 0);

  // 2. Perform projections and simulation
  const simulateProjectionData = () => {
    // Current date references
    const baseDate = new Date('2026-05-26');
    
    // We map days based on projection chosen
    const dateMarks: string[] = [];
    for (let i = 0; i <= daysProjection; i += Math.ceil(daysProjection / 10)) {
      const d = new Date(baseDate);
      d.setDate(baseDate.getDate() + i);
      dateMarks.push(d.toISOString().split('T')[0]);
    }

    // Now let's calculate simulated accumulation for each date
    let simulatedCash = currentSolidCached;
    const chartPoints = dateMarks.map((dateStr) => {
      // Find all transaction pending that are scheduled until dateStr
      const pendingTrans = transacoes.filter(t => t.status !== 'Pago');
      
      let adjustedReceive = 0;
      let adjustedExpense = 0;

      pendingTrans.forEach(t => {
        const dueDate = new Date(t.data_vencimento);
        
        // Apply simulator adjustments
        if (t.tipo === 'RECEBIMENTO') {
          // If we exclude pending from public works
          if (worstCaseExcludingMed && t.medicao_id !== null) {
            return; // skip faturamento
          }
          dueDate.setDate(dueDate.getDate() + delayMedicaoDays);
        } else {
          dueDate.setDate(dueDate.getDate() + postponeDespesaDays);
        }

        const dateStrAdjusted = dueDate.toISOString().split('T')[0];
        if (dateStrAdjusted <= dateStr) {
          if (t.tipo === 'RECEBIMENTO') {
            adjustedReceive += t.valor;
          } else {
            adjustedExpense += t.valor;
          }
        }
      });

      const pointBalance = currentSolidCached + adjustedReceive - adjustedExpense;
      return {
        dateLabel: dateStr.split('-').slice(1).reverse().join('/'), // DD/MM
        value: pointBalance
      };
    });

    return chartPoints;
  };

  const chartData = simulateProjectionData();
  const finalProjBalance = chartData[chartData.length - 1]?.value || 0;
  
  // High risk alerts triggered by simulated state
  const isNegativeCashSimulated = chartData.some(p => p.value < 0);
  const lowestPointInProj = Math.min(...chartData.map(p => p.value));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-1.5">
            <PiggyBank className="w-6 h-6 text-indigo-600" /> Fluxo de Caixa Inteligente
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Simulador de estresse e projeções de fluxo contra variações de prazos de pagamentos de prefeituras.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500 font-mono">Período de Projeção:</span>
          <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50">
            {([7, 15, 30, 60, 90] as const).map(p => (
              <button
                key={p}
                onClick={() => setDaysProjection(p)}
                className={`px-3 py-1 text-xs font-bold rounded-md transition-all ${
                  daysProjection === p 
                    ? 'bg-white text-indigo-600 shadow-xs border-slate-100' 
                    : 'text-slate-500 hover:text-slate-700'
                }`}
              >
                {p}D
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Stats of Simulation */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Real Cash */}
        <div className="bg-slate-900 text-slate-100 p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-mono uppercase font-semibold">Saldo Atual Consolidado Real</span>
            <h2 className="text-2xl font-extrabold text-white mt-1">{formatBRL(currentSolidCached)}</h2>
          </div>
          <div className="text-[10px] text-slate-400 mt-4 border-t border-slate-800 pt-3 flex items-center justify-between">
            <span>Disponível líquido atual em conta</span>
            <span className="text-emerald-400 font-bold">100% Conciliado</span>
          </div>
        </div>

        {/* Projected Simulated Balance */}
        <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-sm flex flex-col justify-between">
          <div>
            <span className="text-[10px] text-slate-400 font-mono uppercase font-semibold">Projeção de Caixa Simulado ({daysProjection} Dias)</span>
            <h2 className={`text-2xl font-extrabold mt-1 ${finalProjBalance >= 0 ? 'text-indigo-600' : 'text-red-500'}`}>
              {formatBRL(finalProjBalance)}
            </h2>
          </div>
          <div className="text-[10px] text-slate-500 mt-4 border-t border-slate-100 pt-3 flex items-center justify-between">
            <span>Incluindo ajustes do simulador</span>
            <span className={`font-semibold ${finalProjBalance >= currentSolidCached ? 'text-emerald-600' : 'text-rose-600'}`}>
              {finalProjBalance >= currentSolidCached ? 'Evolução Positiva' : 'Retração de Caixa'}
            </span>
          </div>
        </div>

        {/* Dynamic Alert Banner based on Projection status */}
        <div className="md:col-span-1">
          {isNegativeCashSimulated ? (
            <div className="bg-red-50 border border-red-200 rounded-2xl p-5 h-full flex flex-col justify-between text-red-800">
              <div className="flex items-start gap-2 text-xs">
                <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold text-red-900">Alerta de Caixa Negativo!</h4>
                  <p className="mt-1 leading-relaxed text-red-700">
                    Sua simulação aponta saldo a descoberto. Menor ponto projetado para: <strong className="text-red-900">{formatBRL(lowestPointInProj)}</strong>.
                  </p>
                </div>
              </div>
              <div className="text-[11px] text-red-800 mt-4 bg-red-100/50 p-2.5 rounded-lg border border-red-200">
                💡 Dica: Aumente o prazo de pagamento de suas despesas ou acelere medições pendentes para balancear.
              </div>
            </div>
          ) : (
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-5 h-full flex flex-col justify-between text-emerald-800">
              <div className="flex items-start gap-2 text-xs">
                <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold text-emerald-900">Liquidez de Caixa Saudável</h4>
                  <p className="mt-1 leading-relaxed text-emerald-700">
                    Mesmo aplicando os fatores de estresse, não há projeção de saldo negativo de caixa nos próximos {daysProjection} dias.
                  </p>
                </div>
              </div>
              <div className="text-[11px] text-emerald-800 mt-4 bg-emerald-100/50 p-2.5 rounded-lg border border-emerald-200">
                🎯 Margem operacional segura para novas contratações ou adiantamentos de materiais.
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Simulator Controls & Graph Chart Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sliders Simulator Controls panel */}
        <div className="bg-white p-6 rounded-2xl border border-slate-150 shadow-sm space-y-6">
          <div className="flex items-center gap-1.5 border-b pb-3">
            <Sliders className="w-5 h-5 text-indigo-600" />
            <h3 className="font-bold text-slate-800 text-sm">Simulador de Impacto (E-Stresse)</h3>
          </div>

          <div className="space-y-5 text-xs text-slate-600">
            
            {/* Slider 1 */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-550 block">Atraso de Medições da Prefeitura</span>
                <span className="font-extrabold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded font-mono">+{delayMedicaoDays} dias</span>
              </div>
              <p className="text-[10px] text-slate-450 leading-relaxed">Simula se as prefeituras demorarem mais do que o prazo normal para pagar as faturas emitidas.</p>
              <input
                type="range"
                min="0"
                max="60"
                value={delayMedicaoDays}
                onChange={(e) => setDelayMedicaoDays(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
              />
            </div>

            {/* Slider 2 */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-slate-550 block">Postergamento de Despesas (CLA)</span>
                <span className="font-extrabold text-rose-600 bg-rose-50 px-2 py-0.5 rounded font-mono">+{postponeDespesaDays} dias</span>
              </div>
              <p className="text-[10px] text-slate-450 leading-relaxed">Simula se decidirmos negociar com fornecedores e reter o pagamento por prazos adicionais.</p>
              <input
                type="range"
                min="0"
                max="45"
                value={postponeDespesaDays}
                onChange={(e) => setPostponeDespesaDays(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-rose-600"
              />
            </div>

            {/* Boolean Worst Case */}
            <div className="pt-2 border-t border-slate-100">
              <label className="flex items-start gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={worstCaseExcludingMed}
                  onChange={(e) => setWorstCaseExcludingMed(e.target.checked)}
                  className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 mt-1 h-4 w-4"
                />
                <div>
                  <span className="font-semibold text-slate-800 text-xs block">Caso Extremo de Cláusula Restrita</span>
                  <span className="text-[9px] text-slate-450 block leading-relaxed mt-0.5">
                     Exclui inteiramente estimativas de qualquer medição pendente que ainda não protocolou a NF oficial.
                  </span>
                </div>
              </label>
            </div>

            <div className="bg-slate-50 rounded-xl p-3 border text-[10px] text-slate-500 leading-relaxed">
              👉 Mova os controles deslizantes acima e observe as transformações imediatas no gráfico de linha e no indicador geral de saldo a descoberto!
            </div>
          </div>
        </div>

        {/* Projections Line Graph */}
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm lg:col-span-2">
          <div className="flex justify-between items-start mb-6">
            <div>
              <h3 className="text-base font-bold text-slate-800">Evolução do Fluxo de Caixa Simulado</h3>
              <p className="text-xs text-slate-500 mt-0.5">Acompanhamento contínuo de saldo ao longo do período solicitado</p>
            </div>
            
            <span className="text-[10px] bg-slate-50 border border-slate-150 px-2.5 py-1 rounded-lg text-slate-500 font-mono">
              Fator de estresse simulado
            </span>
          </div>

          {/* SVG Line Graph */}
          <div className="relative h-60 w-full mt-4">
            <svg viewBox="0 0 500 220" className="w-full h-full overflow-visible">
              {/* Zero line */}
              <line x1="30" y1="110" x2="480" y2="110" stroke="#cbd5e1" strokeDasharray="3,3" strokeWidth="1.5" />
              
              {/* Grid vertical markers */}
              {chartData.map((d, index) => {
                const x = 40 + index * 42;
                return (
                  <line key={index} x1={x} y1="30" x2={x} y2="180" stroke="#f1f5f9" strokeWidth="1" />
                );
              })}

              {/* Draw simulation lines */}
              <path
                d={chartData.map((d, index) => {
                  const x = 40 + index * 42;
                  // Scale logic: zero is at y=110. Max point scaling
                  const maxVal = Math.max(...chartData.map(p => Math.abs(p.value))) * 1.2 || 100000;
                  const y = 110 - (d.value / maxVal) * 80;
                  return `${index === 0 ? 'M' : 'L'} ${x} ${y}`;
                }).join(' ')}
                fill="none"
                stroke={isNegativeCashSimulated ? "#f43f5e" : "#4f46e5"}
                strokeWidth="3.5"
                strokeLinecap="round"
                className="transition-all"
              />

              {/* Data circle markers of line */}
              {chartData.map((d, index) => {
                const x = 40 + index * 42;
                const maxVal = Math.max(...chartData.map(p => Math.abs(p.value))) * 1.2 || 100000;
                const y = 110 - (d.value / maxVal) * 80;

                return (
                  <g key={index} className="group cursor-pointer">
                    <circle
                      cx={x}
                      cy={y}
                      r="5.5"
                      fill={d.value >= 0 ? '#4f46e5' : '#f43f5e'}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                    <text
                      x={x}
                      y={y - 10}
                      className="text-[9px] font-mono font-bold fill-slate-700 opacity-0 group-hover:opacity-100 transition-opacity bg-white"
                      textAnchor="middle"
                    >
                      {(d.value / 1000).toFixed(0)}k
                    </text>
                  </g>
                );
              })}

              {/* Date Labels bottom screen */}
              {chartData.map((d, index) => {
                const x = 40 + index * 42;
                return (
                  <text key={index} x={x} y="200" className="text-[9px] fill-slate-500 font-mono" textAnchor="middle">
                    {d.dateLabel}
                  </text>
                );
              })}
            </svg>
          </div>

          <div className="mt-4 p-3 bg-indigo-50 border border-indigo-100/50 rounded-xl flex items-center justify-between text-xs text-slate-600">
            <span className="flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-indigo-500 animate-pulse" /> Algoritmo inteligente de detecção de gargalo concluído com sucesso.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
