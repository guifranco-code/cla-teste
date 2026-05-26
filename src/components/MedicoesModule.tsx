import { useState, FormEvent } from 'react';
import { Obra, Medicao, MedicaoStatus, Anexo, UserRole } from '../types';
import { 
  Plus, Edit, Eye, Check, Clock, AlertTriangle, Play,
  DollarSign, ChevronLeft, Calendar, FileText, ArrowRight,
  ShieldAlert, Paperclip, CheckCircle2, RefreshCw
} from 'lucide-react';

interface MedicoesModuleProps {
  medicoes: Medicao[];
  obras: Obra[];
  onAddMedicao: (medicao: Medicao) => void;
  onEditMedicao: (medicao: Medicao) => void;
  onTransitionStatus: (id: string, newStatus: MedicaoStatus, extraData?: Partial<Medicao>) => void;
  userRole: UserRole;
}

export default function MedicoesModule({ 
  medicoes, obras, onAddMedicao, onEditMedicao, onTransitionStatus, userRole 
}: MedicoesModuleProps) {
  const [viewState, setViewState] = useState<'list' | 'detail' | 'form'>('list');
  const [selectedMedicaoId, setSelectedMedicaoId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [selectedObraFilter, setSelectedObraFilter] = useState<string>('all');

  // Form States
  const [formNumero, setFormNumero] = useState('');
  const [formObraId, setFormObraId] = useState('');
  const [formValorBruto, setFormValorBruto] = useState(0);
  const [formRetenacaoInss, setFormRetenacaoInss] = useState(11); // default 11%
  const [formRetenacaoIss, setFormRetenacaoIss] = useState(5); // default 5%
  const [formStatus, setFormStatus] = useState<MedicaoStatus>('Em elaboração');
  const [formDataEnvio, setFormDataEnvio] = useState('');

  // Status transitions extra forms
  const [transitionDate, setTransitionDate] = useState('');

  const canModify = userRole === 'Administrador' || userRole === 'Financeiro' || userRole === 'Engenharia';

  const formatBRL = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  const calculateNet = (bruto: number, inssPercent: number, issPercent: number) => {
    const inss = bruto * (inssPercent / 100);
    const iss = bruto * (issPercent / 100);
    return {
      inss,
      iss,
      liquido: bruto - inss - iss
    };
  };

  const handleOpenAddForm = () => {
    if (!canModify) return;
    setIsEditing(false);
    setFormNumero(`MED-0${medicoes.length + 1}/${new Date().getFullYear()}`);
    setFormObraId(obras[0]?.id || '');
    setFormValorBruto(0);
    setFormRetenacaoInss(11);
    setFormRetenacaoIss(5);
    setFormStatus('Em elaboração');
    setFormDataEnvio(new Date().toISOString().split('T')[0]);
    setViewState('form');
  };

  const handleSaveMedicao = (e: FormEvent) => {
    e.preventDefault();
    if (!canModify) return;

    const { inss, iss, liquido } = calculateNet(formValorBruto, formRetenacaoInss, formRetenacaoIss);

    const medData: Medicao = {
      id: isEditing && selectedMedicaoId ? selectedMedicaoId : `med-${Date.now()}`,
      numero: formNumero,
      obra_id: formObraId,
      valor_bruto: Number(formValorBruto),
      retencao_inss: inss,
      retencao_iss: iss,
      valor_liquido: liquido,
      data_envio: formDataEnvio,
      data_aprovacao: isEditing && selectedMedicaoId ? (medicoes.find(m => m.id === selectedMedicaoId)?.data_aprovacao || null) : null,
      data_emissao_nf: isEditing && selectedMedicaoId ? (medicoes.find(m => m.id === selectedMedicaoId)?.data_emissao_nf || null) : null,
      previsao_pagamento: isEditing && selectedMedicaoId ? (medicoes.find(m => m.id === selectedMedicaoId)?.previsao_pagamento || null) : null,
      pagamento_realizado: isEditing && selectedMedicaoId ? (medicoes.find(m => m.id === selectedMedicaoId)?.pagamento_realizado || false) : false,
      data_pagamento: isEditing && selectedMedicaoId ? (medicoes.find(m => m.id === selectedMedicaoId)?.data_pagamento || null) : null,
      status: formStatus,
      anexos: isEditing && selectedMedicaoId ? (medicoes.find(m => m.id === selectedMedicaoId)?.anexos || []) : []
    };

    if (isEditing) {
      onEditMedicao(medData);
    } else {
      onAddMedicao(medData);
    }
    setViewState('list');
  };

  const handleTransition = (newStatus: MedicaoStatus) => {
    if (!selectedMedicaoId || !canModify) return;
    
    const extra: Partial<Medicao> = {};
    const dateStr = new Date().toISOString().split('T')[0];

    if (newStatus === 'Aprovada') {
      extra.data_aprovacao = dateStr;
    } else if (newStatus === 'Nota emitida') {
      extra.data_emissao_nf = dateStr;
      // Previsão de pagamento em 30 dias por padrão para órgãos públicos
      const thirtyDaysLater = new Date();
      thirtyDaysLater.setDate(thirtyDaysLater.getDate() + 30);
      extra.previsao_pagamento = thirtyDaysLater.toISOString().split('T')[0];
    } else if (newStatus === 'Paga') {
      extra.pagamento_realizado = true;
      extra.data_pagamento = dateStr;
    }

    onTransitionStatus(selectedMedicaoId, newStatus, extra);
    setViewState('list');
    alert(`Medição foi refinada para status: "${newStatus}"!`);
  };

  const filteredMedicoes = selectedObraFilter === 'all'
    ? medicoes
    : medicoes.filter(m => m.obra_id === selectedObraFilter);

  const selectedMedicao = medicoes.find(m => m.id === selectedMedicaoId);
  const selectedObra = selectedMedicao ? obras.find(o => o.id === selectedMedicao.obra_id) : null;

  // Measurement status step helpers
  const statusesList: MedicaoStatus[] = [
    'Em elaboração', 'Enviada', 'Em análise', 'Aprovada', 'Nota emitida', 'Aguardando pagamento', 'Paga'
  ];

  const currentStepIndex = selectedMedicao ? statusesList.indexOf(selectedMedicao.status) : 0;

  return (
    <div className="space-y-6">

      {/* 1. KEY LISTING */}
      {viewState === 'list' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm font-sans">
            <div>
              <h1 className="text-xl font-bold text-slate-800">Controle de Medições</h1>
              <p className="text-xs text-slate-500 mt-0.5">Gestão completa das solicitações e liberação de medição para órgãos públicos.</p>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <span className="text-xs font-semibold text-slate-500 font-mono whitespace-nowrap">Selecione Obra:</span>
              <select
                value={selectedObraFilter}
                onChange={(e) => setSelectedObraFilter(e.target.value)}
                className="text-xs bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 py-2 px-3 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="all">Todas as Medições</option>
                {obras.map(o => (
                  <option key={o.id} value={o.id}>{o.nome}</option>
                ))}
              </select>

              {canModify && (
                <button
                  onClick={handleOpenAddForm}
                  className="flex items-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-xl transition-all shadow-sm cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" /> Nova Medição
                </button>
              )}
            </div>
          </div>

          {/* Measurements Table/Cards */}
          <div className="bg-white rounded-2xl border border-slate-150 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-150 uppercase tracking-wider font-mono">
                    <th className="py-4 px-5">Medição / Obra</th>
                    <th className="py-4 px-5 text-right">Valor Bruto</th>
                    <th className="py-4 px-5 text-right">Retenções (INSS+ISS)</th>
                    <th className="py-4 px-5 text-right">Valor Líquido</th>
                    <th className="py-4 px-5">Envio / NF</th>
                    <th className="py-4 px-5">Status</th>
                    <th className="py-4 px-5 text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredMedicoes.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-10 text-slate-400">
                        Nenhuma medição encontrada para os filtros selecionados.
                      </td>
                    </tr>
                  ) : (
                    filteredMedicoes.map((m) => {
                      const associatedObra = obras.find(o => o.id === m.obra_id);
                      const retencoesTotais = m.retencao_inss + m.retencao_iss;

                      // Status custom styling
                      const statusColorMap = {
                        'Em elaboração': 'bg-slate-100 text-slate-700',
                        'Enviada': 'bg-sky-50 text-sky-700 border-sky-100',
                        'Em análise': 'bg-amber-50 text-amber-700 border-amber-100',
                        'Aprovada': 'bg-emerald-50 text-emerald-700 border-emerald-100',
                        'Nota emitida': 'bg-indigo-50 text-indigo-700 border-indigo-100',
                        'Aguardando pagamento': 'bg-purple-50 text-purple-700 border-purple-100',
                        'Paga': 'bg-emerald-50 text-emerald-800 border-emerald-200',
                        'Atrasada': 'bg-red-50 text-red-700 border-red-100'
                      }[m.status];

                      return (
                        <tr key={m.id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-5">
                            <strong className="text-slate-800 block text-sm">Nº {m.numero}</strong>
                            <span className="text-[10px] text-slate-500 truncate block max-w-xs">{associatedObra?.nome || 'Sem obra vinculada'}</span>
                          </td>
                          <td className="py-4 px-5 text-right font-medium text-slate-800">
                            {formatBRL(m.valor_bruto)}
                          </td>
                          <td className="py-4 px-5 text-right text-red-500 font-mono">
                            -{formatBRL(retencoesTotais)}
                          </td>
                          <td className="py-4 px-5 text-right font-bold text-indigo-600 font-mono">
                            {formatBRL(m.valor_liquido)}
                          </td>
                          <td className="py-4 px-5">
                            <span className="text-[10px] text-slate-500 font-mono block">Enviado: {m.data_envio}</span>
                            <span className="text-[11px] text-slate-700 block font-semibold">
                              {m.data_emissao_nf ? `NF Emitida` : 'NF Não Emitida'}
                            </span>
                          </td>
                          <td className="py-4 px-5">
                            <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${statusColorMap}`}>
                              {m.status}
                            </span>
                          </td>
                          <td className="py-4 px-5 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => {
                                  setSelectedMedicaoId(m.id);
                                  setViewState('detail');
                                }}
                                className="p-1.5 hover:bg-slate-100 rounded text-slate-600 hover:text-indigo-600 transition-all cursor-pointer"
                                title="Visualizar Fluxo de Status"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. FORM - CREATING NEW MEASUREMENT */}
      {viewState === 'form' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm max-w-2xl mx-auto space-y-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setViewState('list')}
              className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-slate-800">Nova Medição de Obra</h2>
          </div>

          <form onSubmit={handleSaveMedicao} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Faturamento / Número Medição</label>
                <input
                  type="text"
                  required
                  value={formNumero}
                  onChange={(e) => setFormNumero(e.target.value)}
                  placeholder="Ex: MED-01/2026"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 animate-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono font-bold">Vincular à Obra ativa</label>
                <select
                  required
                  value={formObraId}
                  onChange={(e) => setFormObraId(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="" disabled>Selecione uma obra pública...</option>
                  {obras.map(o => (
                    <option key={o.id} value={o.id}>{o.nome}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Valor Bruto Solicitado (R$)</label>
                <input
                  type="number"
                  required
                  value={formValorBruto}
                  onChange={(e) => setFormValorBruto(Number(e.target.value))}
                  placeholder="0.00"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Retenção INSS Estimada (%)</label>
                <input
                  type="number"
                  value={formRetenacaoInss}
                  onChange={(e) => setFormRetenacaoInss(Number(e.target.value))}
                  placeholder="Ex: 11"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Retenção ISS Estimada (%)</label>
                <input
                  type="number"
                  value={formRetenacaoIss}
                  onChange={(e) => setFormRetenacaoIss(Number(e.target.value))}
                  placeholder="Ex: 5"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Data de Envio do Protocolo</label>
                <input
                  type="date"
                  required
                  value={formDataEnvio}
                  onChange={(e) => setFormDataEnvio(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* Quick Math Preview */}
            <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl text-xs space-y-2">
              <h4 className="font-bold text-indigo-800 flex items-center gap-1">
                <Check className="w-4 h-4" /> Detalhamento de Retenções Automáticas
              </h4>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <span className="text-[10px] text-slate-500 block">DESCONTÃO INSS:</span>
                  <strong>{formatBRL(formValorBruto * (formRetenacaoInss / 100))}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block">DESCONTÃO ISS:</span>
                  <strong>{formatBRL(formValorBruto * (formRetenacaoIss / 100))}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-slate-500 block font-bold text-indigo-600">VALOR LÍQUIDO PREVISTO:</span>
                  <strong className="text-indigo-700">{formatBRL(formValorBruto - (formValorBruto * (formRetenacaoInss / 100)) - (formValorBruto * (formRetenacaoIss / 100)))}</strong>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={() => setViewState('list')}
                className="text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 py-2.5 px-5 rounded-xl transition-all cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 py-2.5 px-5 rounded-xl transition-all shadow-sm cursor-pointer"
              >
                Gerar Protocolo Medição
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. MEASUREMENT DETAILS & STATUS TRANSITIONS WORKFLOW */}
      {viewState === 'detail' && selectedMedicao && selectedObra && (
        <div className="space-y-6 max-w-4xl mx-auto">
          <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setViewState('list')}
                className="p-1 px-2 text-xs bg-slate-100 text-slate-600 hover:bg-slate-200 font-semibold rounded-lg transition-all"
              >
                Voltar
              </button>
              <div>
                <span className="text-[10px] font-mono text-indigo-600 uppercase tracking-widest font-bold">PAINEL DE TRANSIÇÃO DE STATUS</span>
                <h2 className="text-xl font-bold text-slate-800 select-all">Medição {selectedMedicao.numero}</h2>
                <p className="text-xs text-slate-500 mt-0.5">{selectedObra.nome}</p>
              </div>
            </div>

            <span className="text-xs font-bold text-indigo-600 bg-indigo-50 border border-indigo-150 px-3 py-1 rounded-full uppercase font-mono">
              Status Atual: {selectedMedicao.status}
            </span>
          </div>

          {/* Visual Status Step Pipeline (PDF PAGE 3 REQUIREMENTS) */}
          <div className="bg-white p-6 rounded-2xl border border-slate-150 shadow-sm relative overflow-hidden">
            <h3 className="font-bold text-xs text-slate-400 uppercase tracking-widest font-mono mb-6">Pipeline de Faturamento da Medição</h3>
            
            <div className="flex flex-col md:flex-row justify-between items-center gap-4 relative">
              {/* Horizontal line for progress */}
              <div className="hidden md:block absolute left-8 right-8 top-5 border-t-2 border-dashed border-slate-200 z-0"></div>

              {statusesList.map((step, idx) => {
                const isActive = idx <= currentStepIndex;
                const isCurrent = idx === currentStepIndex;

                return (
                  <div key={step} className="flex md:flex-col items-center gap-2 z-10 w-full md:w-auto relative">
                    <div className={`p-2.5 rounded-full border-2 shadow-sm transition-all flex items-center justify-center ${
                      isCurrent ? 'bg-indigo-600 text-white border-indigo-600 scale-110 ring-4 ring-indigo-100' :
                      isActive ? 'bg-emerald-500 text-white border-emerald-500' : 'bg-slate-50 text-slate-400 border-slate-200'
                    }`}>
                      <Check className="w-5.5 h-5.5" />
                    </div>
                    <div className="text-left md:text-center">
                      <p className={`text-[11px] font-bold ${isActive ? 'text-slate-800' : 'text-slate-400'}`}>
                        {step}
                      </p>
                      <span className="text-[9px] text-slate-400 font-mono block">
                        {step === 'Em elaboração' && selectedMedicao.data_envio}
                        {step === 'Aprovada' && selectedMedicao.data_aprovacao}
                        {step === 'Nota emitida' && selectedMedicao.data_emissao_nf}
                        {step === 'Paga' && selectedMedicao.data_pagamento}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Action Transition Controls */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5"><RefreshCw className="w-4.5 h-4.5 text-indigo-500" /> Alterar Status Operacional</h3>
              
              {canModify ? (
                <div className="space-y-3">
                  <p className="text-xs text-slate-500">
                    Siga o fluxo natural das vistorias públicas. Cada modificação reajusta as datas no banco de dados e recalcula o caixa projetado.
                  </p>
                  
                  <div className="flex flex-wrap gap-2 pt-2">
                    {selectedMedicao.status === 'Em elaboração' && (
                      <button
                        onClick={() => handleTransition('Enviada')}
                        className="text-xs font-semibold bg-sky-600 hover:bg-sky-700 text-white py-2 px-4 rounded-xl transition-all cursor-pointer"
                      >
                        Enviar Protocolo →
                      </button>
                    )}

                    {selectedMedicao.status === 'Enviada' && (
                      <button
                        onClick={() => handleTransition('Em análise')}
                        className="text-xs font-semibold bg-amber-500 hover:bg-amber-600 text-white py-2 px-4 rounded-xl transition-all cursor-pointer"
                      >
                        Colocar Em Análise Fiscal →
                      </button>
                    )}

                    {selectedMedicao.status === 'Em análise' && (
                      <button
                        onClick={() => handleTransition('Aprovada')}
                        className="text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded-xl transition-all cursor-pointer"
                      >
                        Aprovar Medição (Registrar Assinatura) →
                      </button>
                    )}

                    {selectedMedicao.status === 'Aprovada' && (
                      <button
                        onClick={() => handleTransition('Nota emitida')}
                        className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-4 rounded-xl transition-all cursor-pointer"
                      >
                        Registrar Emissão de Nota Fiscal (NF) →
                      </button>
                    )}

                    {selectedMedicao.status === 'Nota emitida' && (
                      <button
                        onClick={() => handleTransition('Aguardando pagamento')}
                        className="text-xs font-semibold bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-xl transition-all cursor-pointer"
                      >
                        Marcar Aguardando Pagamento Público →
                      </button>
                    )}

                    {selectedMedicao.status === 'Aguardando pagamento' && (
                      <button
                        onClick={() => handleTransition('Paga')}
                        className="text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-4 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-4.5 h-4.5" /> Registrar Recebimento Financeiro (Quitação)
                      </button>
                    )}
                  </div>

                  <p className="text-[10px] text-slate-400 mt-2">
                    *Registrar como "Paga" gerará automaticamente o lançamento de receita vinculado no Módulo Financeiro!
                  </p>
                </div>
              ) : (
                <div className="p-4 bg-slate-50 border rounded-xl flex items-center gap-2 text-xs text-slate-500">
                  <ShieldAlert className="w-5 h-5 text-slate-400" />
                  <span>Sua permissão ({userRole}) não autoriza avançar o status das medições contratuais.</span>
                </div>
              )}
            </div>

            {/* Calculations Breakdown Detail */}
            <div className="bg-slate-900 text-slate-100 p-5 rounded-2xl border border-slate-800 shadow-sm space-y-4">
              <h3 className="font-bold text-sm border-b border-slate-800 pb-2 flex items-center gap-1.5 text-white">
                <FileText className="w-4 h-4 text-emerald-400" /> Resumo Físico-Financeiro Medição
              </h3>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Obra Vinculada:</span>
                  <span className="font-semibold text-slate-200">{selectedObra.nome}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Total Bruto da Medição:</span>
                  <span className="font-bold text-slate-100">{formatBRL(selectedMedicao.valor_bruto)}</span>
                </div>
                <div className="flex justify-between text-yellow-400 font-mono">
                  <span>(-) ISS Retido Fonte (5%):</span>
                  <span>-{formatBRL(selectedMedicao.retencao_iss)}</span>
                </div>
                <div className="flex justify-between text-rose-400 font-mono">
                  <span>(-) INSS Retido Fonte:</span>
                  <span>-{formatBRL(selectedMedicao.retencao_inss)}</span>
                </div>
                
                <div className="border-t border-slate-800 pt-2 flex justify-between text-base font-extrabold text-emerald-400">
                  <span>Líq. creditado em conta:</span>
                  <span>{formatBRL(selectedMedicao.valor_liquido)}</span>
                </div>

                <div className="bg-slate-800/40 p-3 rounded-xl space-y-1.5 text-[11px] text-slate-350 border border-slate-800">
                  <span className="font-bold text-[10px] text-slate-400 block font-mono">RETENÇÕES DE ORGÃO PÚBLICOS</span>
                  <p className="leading-relaxed">
                    Sendo obra pública, os impostos são retidos na fonte pela prefeitura. O valor que entrará em seu caixa real é o montante líquido de faturamento.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
