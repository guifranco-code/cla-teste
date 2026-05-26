import { useState, FormEvent } from 'react';
import { Obra, Medicao, Transacao, Categoria, CentroCusto, FinanceiroTipo, FinanceiroStatus, UserRole } from '../types';
import { 
  Plus, Edit, Trash2, ArrowUpRight, ArrowDownRight, Check, X,
  Calendar, Building, Tag, DollarSign, Filter, Search, Paperclip,
  TrendingDown, TrendingUp, AlertCircle, Sparkles, CheckCircle, ChevronLeft
} from 'lucide-react';

interface FinanceiroModuleProps {
  transacoes: Transacao[];
  obras: Obra[];
  medicoes: Medicao[];
  categorias: Categoria[];
  centrosCusto: CentroCusto[];
  onAddTransacao: (tr: Transacao) => void;
  onEditTransacao: (tr: Transacao) => void;
  onDeleteTransacao: (id: string) => void;
  userRole: UserRole;
}

export default function FinanceiroModule({
  transacoes, obras, medicoes, categorias, centrosCusto, onAddTransacao, onEditTransacao, onDeleteTransacao, userRole
}: FinanceiroModuleProps) {
  const [viewState, setViewState] = useState<'list' | 'form'>('list');
  const [isEditing, setIsEditing] = useState(false);
  const [selectedTrId, setSelectedTrId] = useState<string | null>(null);

  // Search/Filters States
  const [filterTipo, setFilterTipo] = useState<'ALL' | 'RECEBIMENTO' | 'DESPESA'>('ALL');
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'Pendente' | 'Pago' | 'Atrasado'>('ALL');
  const [filterObra, setFilterObra] = useState<string>('all');
  const [filterQuery, setFilterQuery] = useState('');

  // Form States
  const [formTipo, setFormTipo] = useState<FinanceiroTipo>('DESPESA');
  const [formDescricao, setFormDescricao] = useState('');
  const [formValor, setFormValor] = useState(0);
  const [formDataVencimento, setFormDataVencimento] = useState('');
  const [formDataPagamento, setFormDataPagamento] = useState('');
  const [formStatus, setFormStatus] = useState<FinanceiroStatus>('Pendente');
  const [formObraId, setFormObraId] = useState('');
  const [formMedicaoId, setFormMedicaoId] = useState('');
  const [formCategoriaId, setFormCategoriaId] = useState('');
  const [formCentroCustoId, setFormCentroCustoId] = useState('');
  const [formInssRetido, setFormInssRetido] = useState(0);
  const [formIssRetido, setFormIssRetido] = useState(0);
  const [formComprovanteNome, setFormComprovanteNome] = useState('');

  const canModify = userRole === 'Administrador' || userRole === 'Financeiro';

  const formatBRL = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  const calculateKpiTotals = () => {
    const entradasPagas = transacoes
      .filter(t => t.tipo === 'RECEBIMENTO' && t.status === 'Pago')
      .reduce((sum, t) => sum + t.valor, 0);

    const entradasPendentes = transacoes
      .filter(t => t.tipo === 'RECEBIMENTO' && t.status !== 'Pago')
      .reduce((sum, t) => sum + t.valor, 0);

    const despesasPagas = transacoes
      .filter(t => t.tipo === 'DESPESA' && t.status === 'Pago')
      .reduce((sum, t) => sum + t.valor, 0);

    const despesasPendentes = transacoes
      .filter(t => t.tipo === 'DESPESA' && t.status !== 'Pago')
      .reduce((sum, t) => sum + t.valor, 0);

    return { entriesPaid: entradasPagas, entriesPending: entradasPendentes, expensesPaid: despesasPagas, expensesPending: despesasPendentes };
  };

  const kpi = calculateKpiTotals();

  const handleOpenAdd = (type: FinanceiroTipo) => {
    if (!canModify) return;
    setIsEditing(false);
    setFormTipo(type);
    setFormDescricao('');
    setFormValor(0);
    setFormDataVencimento(new Date().toISOString().split('T')[0]);
    setFormDataPagamento('');
    setFormStatus('Pendente');
    setFormObraId('');
    setFormMedicaoId('');
    setFormCategoriaId(categorias[0]?.id || '');
    setFormCentroCustoId(centrosCusto[0]?.id || '');
    setFormInssRetido(0);
    setFormIssRetido(0);
    setFormComprovanteNome('');
    setViewState('form');
  };

  const handleOpenEdit = (tr: Transacao) => {
    if (!canModify) return;
    setIsEditing(true);
    setSelectedTrId(tr.id);
    setFormTipo(tr.tipo);
    setFormDescricao(tr.descricao);
    setFormValor(tr.valor);
    setFormDataVencimento(tr.data_vencimento);
    setFormDataPagamento(tr.data_pagamento || '');
    setFormStatus(tr.status);
    setFormObraId(tr.obra_id || '');
    setFormMedicaoId(tr.medicao_id || '');
    setFormCategoriaId(tr.categoria_id);
    setFormCentroCustoId(tr.centro_custo_id);
    setFormInssRetido(tr.inss_retido || 0);
    setFormIssRetido(tr.iss_retido || 0);
    setFormComprovanteNome(tr.comprovante_nome || '');
    setViewState('form');
  };

  const handleSaveTransaction = (e: FormEvent) => {
    e.preventDefault();
    if (!canModify) return;

    const tr: Transacao = {
      id: isEditing && selectedTrId ? selectedTrId : `tr-${Date.now()}`,
      tipo: formTipo,
      descricao: formDescricao,
      valor: Number(formValor),
      data_vencimento: formDataVencimento,
      data_pagamento: formStatus === 'Pago' ? (formDataPagamento || new Date().toISOString().split('T')[0]) : null,
      status: formStatus,
      obra_id: formObraId || null,
      medicao_id: formMedicaoId || null,
      categoria_id: formCategoriaId,
      centro_custo_id: formCentroCustoId,
      inss_retido: formInssRetido > 0 ? formInssRetido : null,
      iss_retido: formIssRetido > 0 ? formIssRetido : null,
      comprovante_nome: formComprovanteNome || null,
      comprovante_url: formComprovanteNome ? '#' : null
    };

    if (isEditing) {
      onEditTransacao(tr);
    } else {
      onAddTransacao(tr);
    }
    setViewState('list');
  };

  const handleSetPaidDirectly = (tr: Transacao) => {
    if (!canModify) return;
    const upd: Transacao = {
      ...tr,
      status: 'Pago',
      data_pagamento: new Date().toISOString().split('T')[0],
      comprovante_nome: 'Comprovante_Autogerado.pdf',
      comprovante_url: '#'
    };
    onEditTransacao(upd);
    alert(`Lançamento "${tr.descricao}" marcado como PAGO!`);
  };

  // Perform Filters
  const filteredList = transacoes.filter(t => {
    const matchTipo = filterTipo === 'ALL' || t.tipo === filterTipo;
    const matchStatus = filterStatus === 'ALL' || t.status === filterStatus;
    const matchObra = filterObra === 'all' || t.obra_id === filterObra;
    const matchQuery = t.descricao.toLowerCase().includes(filterQuery.toLowerCase()) || 
                     (t.comprovante_nome && t.comprovante_nome.toLowerCase().includes(filterQuery.toLowerCase()));
    return matchTipo && matchStatus && matchObra && matchQuery;
  });

  return (
    <div className="space-y-6">

      {/* 1. MAIN LIST VIEW */}
      {viewState === 'list' && (
        <div className="space-y-6">
          {/* Top Quick KPIs summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-2xl flex justify-between items-center shadow-xs">
              <div>
                <span className="text-[10px] font-semibold text-emerald-650 uppercase font-mono block">Recebimentos Efetuados</span>
                <strong className="text-lg font-bold text-emerald-800 font-mono">{formatBRL(kpi.entriesPaid)}</strong>
              </div>
              <ArrowUpRight className="w-8 h-8 text-emerald-500/30 shrink-0" />
            </div>

            <div className="bg-sky-50 border border-sky-100 p-4 rounded-2xl flex justify-between items-center shadow-xs">
              <div>
                <span className="text-[10px] font-semibold text-sky-600 uppercase font-mono block">Previsões de Receber</span>
                <strong className="text-lg font-bold text-sky-800 font-mono">{formatBRL(kpi.entriesPending)}</strong>
              </div>
              <TrendingUp className="w-8 h-8 text-sky-500/30 shrink-0" />
            </div>

            <div className="bg-red-50 border border-red-100 p-4 rounded-2xl flex justify-between items-center shadow-xs">
              <div>
                <span className="text-[10px] font-semibold text-red-600 uppercase font-mono block">Despesas Pagas</span>
                <strong className="text-lg font-bold text-red-800 font-mono">{formatBRL(kpi.expensesPaid)}</strong>
              </div>
              <ArrowDownRight className="w-8 h-8 text-red-500/30 shrink-0" />
            </div>

            <div className="bg-amber-50 border border-amber-100 p-4 rounded-2xl flex justify-between items-center shadow-xs">
              <div>
                <span className="text-[10px] font-semibold text-amber-650 uppercase font-mono block">Contas Pendentes / Pagar</span>
                <strong className="text-lg font-bold text-amber-800 font-mono">{formatBRL(kpi.expensesPending)}</strong>
              </div>
              <TrendingDown className="w-8 h-8 text-amber-500/30 shrink-0" />
            </div>
          </div>

          {/* Table Toolbar & Search Filters */}
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <h1 className="text-lg font-bold text-slate-800">Transações e Caixa</h1>
                <p className="text-xs text-slate-500">Fluxo completo de entradas vinculadas a medições de obras públicas e pagamentos a fornecedores.</p>
              </div>

              {canModify && (
                <div className="flex gap-2">
                  <button
                    onClick={() => handleOpenAdd('RECEBIMENTO')}
                    className="flex items-center gap-1.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2 px-3.5 rounded-xl transition-all shadow-sm cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Registrar Entrada
                  </button>
                  <button
                    onClick={() => handleOpenAdd('DESPESA')}
                    className="flex items-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-3.5 rounded-xl transition-all shadow-sm cursor-pointer"
                  >
                    <Plus className="w-4 h-4" /> Registrar Despesa / Saída
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
              {/* Query search */}
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="text"
                  placeholder="Pesquisar descrição/anexo..."
                  value={filterQuery}
                  onChange={(e) => setFilterQuery(e.target.value)}
                  className="pl-9 text-xs bg-slate-50 border border-slate-200 text-slate-755 py-2 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 w-full"
                />
              </div>

              {/* Filter Type */}
              <select
                value={filterTipo}
                onChange={(e) => setFilterTipo(e.target.value as any)}
                className="text-xs bg-slate-50 border border-slate-200 text-slate-700 py-2 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="ALL">Todas as Transações</option>
                <option value="RECEBIMENTO">Apenas Recebimentos</option>
                <option value="DESPESA">Apenas Despesas</option>
              </select>

              {/* Filter Status */}
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="text-xs bg-slate-50 border border-slate-200 text-slate-700 py-2 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="ALL">Qualquer Status</option>
                <option value="Pendente">Apenas Pendentes</option>
                <option value="Pago">Apenas Pagas / Recebidas</option>
                <option value="Atrasado">Apenas Atrasadas</option>
              </select>

              {/* Filter Obra */}
              <select
                value={filterObra}
                onChange={(e) => setFilterObra(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-200 text-slate-700 py-2 px-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="all">Filtro por Obra (Qualquer)</option>
                {obras.map(o => (
                  <option key={o.id} value={o.id}>{o.nome}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Transactions List */}
          <div className="bg-white rounded-2xl border border-slate-150 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-150 uppercase tracking-wider font-mono">
                    <th className="py-4 px-5">Tipo</th>
                    <th className="py-4 px-5">Descrição</th>
                    <th className="py-4 px-5">Categoria / Centro de Custo</th>
                    <th className="py-4 px-5 text-right">Valor Líquido</th>
                    <th className="py-4 px-5">Datas (Venc./Pagto.)</th>
                    <th className="py-4 px-5">Status</th>
                    <th className="py-4 px-5 text-center">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredList.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-10 text-slate-400">
                        Nenhuma movimentação financeira encontrada com estes filtros.
                      </td>
                    </tr>
                  ) : (
                    filteredList.map((tr) => {
                      const category = categorias.find(c => c.id === tr.categoria_id)?.nome || tr.categoria_id;
                      const costCenter = centrosCusto.find(cc => cc.id === tr.centro_custo_id)?.nome || tr.centro_custo_id;

                      const isReceipt = tr.tipo === 'RECEBIMENTO';

                      const statusColors = {
                        Pago: 'bg-emerald-50 text-emerald-800 border-emerald-100',
                        Pendente: 'bg-amber-50 text-amber-700 border-amber-100',
                        Atrasado: 'bg-red-50 text-red-700 border-red-100'
                      }[tr.status];

                      return (
                        <tr key={tr.id} className="hover:bg-slate-50/30 transition-all font-sans">
                          {/* Type */}
                          <td className="py-4 px-5 whitespace-nowrap">
                            {isReceipt ? (
                              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-100">
                                <ArrowUpRight className="w-3.5 h-3.5" /> ENTRADA
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-rose-700 bg-rose-50 px-2.5 py-1 rounded-full border border-rose-100">
                                <ArrowDownRight className="w-3.5 h-3.5" /> SAÍDA
                              </span>
                            )}
                          </td>

                          {/* Description & Work link */}
                          <td className="py-4 px-5 max-w-xs">
                            <strong className="text-slate-800 font-semibold block">{tr.descricao}</strong>
                            {tr.obra_id && (
                              <span className="text-[9px] text-slate-400 font-medium truncate block">
                                {obras.find(o => o.id === tr.obra_id)?.nome}
                              </span>
                            )}
                          </td>

                          {/* Category and cost center */}
                          <td className="py-4 px-5 whitespace-nowrap">
                            <span className="text-[10px] text-slate-500 font-mono block">Cat: {category}</span>
                            <span className="text-[10px] text-slate-700 block font-semibold truncate max-w-[150px]">{costCenter}</span>
                          </td>

                          {/* Math/Value */}
                          <td className="py-4 px-5 text-right font-bold text-sm">
                            <span className={isReceipt ? 'text-emerald-700 font-mono' : 'text-slate-700 font-mono'}>
                              {isReceipt ? '+' : '-'}{formatBRL(tr.valor)}
                            </span>
                            {(tr.inss_retido || tr.iss_retido) && (
                              <span className="text-[9px] text-slate-400 font-mono block">
                                Retidos: {formatBRL((tr.inss_retido || 0) + (tr.iss_retido || 0))}
                              </span>
                            )}
                          </td>

                          {/* Dates */}
                          <td className="py-4 px-5 whitespace-nowrap font-mono text-[10px]">
                            <span className="text-slate-500 block">Venc: {tr.data_vencimento}</span>
                            <span className="text-slate-400 block">Pag: {tr.data_pagamento || '-'}</span>
                          </td>

                          {/* Status */}
                          <td className="py-4 px-5">
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border border-dashed uppercase ${statusColors}`}>
                              {tr.status}
                            </span>
                          </td>

                          {/* Action tools */}
                          <td className="py-4 px-5 text-center">
                            <div className="flex items-center justify-center gap-1.5">
                              {/* Quitar directly option if outstanding */}
                              {tr.status !== 'Pago' && canModify && (
                                <button
                                  onClick={() => handleSetPaidDirectly(tr)}
                                  className="p-1 hover:bg-emerald-100 text-emerald-700 rounded border border-emerald-250 transition-all cursor-pointer"
                                  title="Marcar como Liquidada/Paga"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              )}
                              
                              {canModify && (
                                <>
                                  <button
                                    onClick={() => handleOpenEdit(tr)}
                                    className="p-1.5 hover:bg-slate-100 rounded text-slate-500 hover:text-indigo-600 transition-all cursor-pointer"
                                    title="Editar lançamento"
                                  >
                                    <Edit className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    onClick={() => {
                                      if(confirm('Deseja excluir este lançamento?')) onDeleteTransacao(tr.id);
                                    }}
                                    className="p-1.5 hover:bg-slate-100 rounded text-slate-500 hover:text-red-500 transition-all cursor-pointer"
                                    title="Deletar"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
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

      {/* 2. FORM - CREATE & MODIFY TRANSACTION */}
      {viewState === 'form' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-150 shadow-sm max-w-2xl mx-auto space-y-6">
          <div className="flex items-center justify-between border-b pb-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setViewState('list')}
                className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-bold text-slate-800">
                {isEditing ? 'Editar Lançamento' : `Registrar ${formTipo === 'RECEBIMENTO' ? 'Entrada / Recebimento' : 'Despesa / Saída'}`}
              </h2>
            </div>
            
            <span className={`text-[10px] font-bold px-3 py-1 rounded-full uppercase ${
              formTipo === 'RECEBIMENTO' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-250'
            }`}>
              {formTipo}
            </span>
          </div>

          <form onSubmit={handleSaveTransaction} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Descrição do Lançamento</label>
                <input
                  type="text"
                  required
                  value={formDescricao}
                  onChange={(e) => setFormDescricao(e.target.value)}
                  placeholder="Ex: Nota Fiscal de Cimento CP-II"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Valor Financeiro Líquido (R$)</label>
                <input
                  type="number"
                  required
                  value={formValor}
                  onChange={(e) => setFormValor(Number(e.target.value))}
                  placeholder="0.00"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Vincular a uma Obra (Opcional)</label>
                <select
                  value={formObraId}
                  onChange={(e) => setFormObraId(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="">Despesa Administrativa (Sem Obra)</option>
                  {obras.map(o => (
                    <option key={o.id} value={o.id}>{o.nome}</option>
                  ))}
                </select>
              </div>

              {formTipo === 'RECEBIMENTO' && (
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Medição Vinculada (Opcional)</label>
                  <select
                    value={formMedicaoId}
                    onChange={(e) => setFormMedicaoId(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">Sem Medição Vinculada</option>
                    {medicoes.map(m => (
                      <option key={m.id} value={m.id}>MED Nº {m.numero} (Bruto: {formatBRL(m.valor_bruto)})</option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Categoria</label>
                <select
                  required
                  value={formCategoriaId}
                  onChange={(e) => setFormCategoriaId(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {categorias.filter(c => c.ativa).map(cat => (
                    <option key={cat.id} value={cat.id}>{cat.nome}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Centro de Custo</label>
                <select
                  required
                  value={formCentroCustoId}
                  onChange={(e) => setFormCentroCustoId(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {centrosCusto.filter(cc => cc.ativo).map(cc => (
                    <option key={cc.id} value={cc.id}>{cc.nome}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono font-bold">Status do Lançamento</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as any)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Pendente">Aguardando / Pendente</option>
                  <option value="Pago">Liquidado / Processado / Pago</option>
                  <option value="Atrasado">Em Atraso Operacional</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Data de Vencimento</label>
                <input
                  type="date"
                  required
                  value={formDataVencimento}
                  onChange={(e) => setFormDataVencimento(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Data de Liquidação / Pagamento (Se Pago)</label>
                <input
                  type="date"
                  value={formDataPagamento}
                  onChange={(e) => setFormDataPagamento(e.target.value)}
                  disabled={formStatus !== 'Pago'}
                  className="w-full text-xs bg-slate-50 border border-slate-200 disabled:bg-slate-100 disabled:cursor-not-allowed rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1 col-span-1 md:col-span-2">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Comprovante Digital (Nome arquivo simulação)</label>
                <div className="flex gap-2">
                  <span className="p-2 bg-slate-100 border border-slate-200 rounded-lg flex items-center justify-center text-slate-500">
                    <Paperclip className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    value={formComprovanteNome}
                    onChange={(e) => setFormComprovanteNome(e.target.value)}
                    placeholder="Ex: Doc_Pagamento_Fisc_Cimento.pdf"
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 flex-1"
                  />
                </div>
              </div>
            </div>

            {/* Impostos Retidos direct manual adjustments if needed */}
            <div className="p-4 bg-slate-50 border rounded-xl space-y-3">
              <h4 className="text-xs font-bold text-slate-800">Impostos incidentes sob o faturamento</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-mono block">Retenção INSS Retido (R$)</label>
                  <input
                    type="number"
                    value={formInssRetido}
                    onChange={(e) => setFormInssRetido(Number(e.target.value))}
                    placeholder="Ex: 11% do montante bruto"
                    className="w-full text-xs bg-white border border-slate-200 rounded-lg py-2 px-3 focus:ring-1 focus:ring-indigo-500"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-mono block">Retenção ISS Retido (R$)</label>
                  <input
                    type="number"
                    value={formIssRetido}
                    onChange={(e) => setFormIssRetido(Number(e.target.value))}
                    placeholder="Ex: 5% municipal"
                    className="w-full text-xs bg-white border border-slate-200 rounded-lg py-2 px-3 focus:ring-1 focus:ring-indigo-500"
                  />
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
                Salvar Lançamento
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
