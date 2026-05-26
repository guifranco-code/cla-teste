import { useState, FormEvent } from 'react';
import { Obra, Medicao, Transacao, ObraDocumento, UserRole } from '../types';
import { 
  Plus, Edit, Eye, Trash2, Calendar, MapPin, Building, DollarSign, 
  Clock, CheckCircle, FileText, ChevronLeft, AlertTriangle,
  ExternalLink, User, Info, Paperclip, BarChart3, TrendingUp
} from 'lucide-react';

interface ObrasModuleProps {
  obras: Obra[];
  medicoes: Medicao[];
  transacoes: Transacao[];
  documentos: ObraDocumento[];
  onAddObra: (obra: Obra) => void;
  onEditObra: (obra: Obra) => void;
  onDeleteObra: (id: string) => void;
  onAddDocumentToObra: (doc: ObraDocumento) => void;
  userRole: UserRole;
}

export default function ObrasModule({ 
  obras, medicoes, transacoes, documentos, onAddObra, onEditObra, onDeleteObra, onAddDocumentToObra, userRole 
}: ObrasModuleProps) {
  const [viewState, setViewState] = useState<'list' | 'detail' | 'form'>('list');
  const [selectedObraId, setSelectedObraId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Form States
  const [formNome, setFormNome] = useState('');
  const [formCidade, setFormCidade] = useState('');
  const [formPrefeitura, setFormPrefeitura] = useState('');
  const [formValorContratado, setFormValorContratado] = useState(0);
  const [formPrazoInicio, setFormPrazoInicio] = useState('');
  const [formPrazoFim, setFormPrazoFim] = useState('');
  const [formPercentualExecutado, setFormPercentualExecutado] = useState(0);
  const [formStatus, setFormStatus] = useState<'Planejada' | 'Em Andamento' | 'Paralisada' | 'Concluída'>('Planejada');
  const [formResponsavel, setFormResponsavel] = useState('');
  const [formObservacoes, setFormObservacoes] = useState('');

  // Local document state
  const [docNome, setDocNome] = useState('');
  const [docTipo, setDocTipo] = useState<'Contrato' | 'Aditivo' | 'Planilha' | 'Cronograma' | 'Nota Fiscal' | 'Foto' | 'Medição' | 'Outro'>('Contrato');

  // Permissions Check
  const canModify = userRole === 'Administrador' || userRole === 'Engenharia';

  const handleOpenAddForm = () => {
    if (!canModify) return;
    setIsEditing(false);
    setFormNome('');
    setFormCidade('');
    setFormPrefeitura('');
    setFormValorContratado(0);
    setFormPrazoInicio('');
    setFormPrazoFim('');
    setFormPercentualExecutado(0);
    setFormStatus('Planejada');
    setFormResponsavel('');
    setFormObservacoes('');
    setViewState('form');
  };

  const handleOpenEditForm = (obra: Obra) => {
    if (!canModify) return;
    setIsEditing(true);
    setSelectedObraId(obra.id);
    setFormNome(obra.nome);
    setFormCidade(obra.cidade);
    setFormPrefeitura(obra.prefeitura_cliente);
    setFormValorContratado(obra.valor_contratado);
    setFormPrazoInicio(obra.prazo_inicio);
    setFormPrazoFim(obra.prazo_fim);
    setFormPercentualExecutado(obra.percentual_executado);
    setFormStatus(obra.status);
    setFormResponsavel(obra.responsavel);
    setFormObservacoes(obra.observacoes);
    setViewState('form');
  };

  const handleSaveObra = (e: FormEvent) => {
    e.preventDefault();
    if (!canModify) return;

    const obraData: Obra = {
      id: isEditing && selectedObraId ? selectedObraId : `obra-${Date.now()}`,
      nome: formNome,
      cidade: formCidade,
      prefeitura_cliente: formPrefeitura,
      valor_contratado: Number(formValorContratado),
      prazo_inicio: formPrazoInicio,
      prazo_fim: formPrazoFim,
      percentual_executado: Number(formPercentualExecutado),
      status: formStatus,
      valor_medido: isEditing && selectedObraId ? (obras.find(o => o.id === selectedObraId)?.valor_medido || 0) : 0,
      valor_recebido: isEditing && selectedObraId ? (obras.find(o => o.id === selectedObraId)?.valor_recebido || 0) : 0,
      responsavel: formResponsavel,
      observacoes: formObservacoes
    };

    if (isEditing) {
      onEditObra(obraData);
    } else {
      onAddObra(obraData);
    }
    setViewState('list');
  };

  const handleViewDetail = (id: string) => {
    setSelectedObraId(id);
    setViewState('detail');
  };

  const handleAddDocument = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedObraId || !docNome) return;
    
    const newDoc: ObraDocumento = {
      id: `doc-${Date.now()}`,
      obra_id: selectedObraId,
      nome: docNome,
      tipo: docTipo,
      data_upload: new Date().toISOString().split('T')[0],
      tamanho: '1.2 MB',
      url: '#'
    };

    onAddDocumentToObra(newDoc);
    setDocNome('');
  };

  const filteredObras = obras.filter(o => 
    o.nome.toLowerCase().includes(searchQuery.toLowerCase()) ||
    o.cidade.toLowerCase().includes(searchQuery.toLowerCase()) ||
    o.prefeitura_cliente.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatBRL = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  // Detailed view analytical data
  const selectedObra = obras.find(o => o.id === selectedObraId);
  const selectedMedicoes = medicoes.filter(m => m.obra_id === selectedObraId);
  const selectedTransacoes = transacoes.filter(t => t.obra_id === selectedObraId);
  const selectedDocList = documentos.filter(d => d.obra_id === selectedObraId);

  // Financial Breakdown per Obra
  const totalMedidoObra = selectedMedicoes.reduce((sum, m) => sum + m.valor_bruto, 0);
  const totalRecebidoObra = selectedTransacoes
    .filter(t => t.tipo === 'RECEBIMENTO' && t.status === 'Pago')
    .reduce((sum, t) => sum + t.valor, 0);

  const totalAExecutarObra = selectedObra ? Math.max(0, selectedObra.valor_contratado - totalMedidoObra) : 0;
  const totalAReceberObra = selectedObra ? Math.max(0, totalMedidoObra - totalRecebidoObra) : 0;

  // Real profit projection: Contract value - Expenses attached to the work (paid or pending)
  const totalDespesasObraPagas = selectedTransacoes
    .filter(t => t.tipo === 'DESPESA' && t.status === 'Pago')
    .reduce((sum, t) => sum + t.valor, 0);

  const totalDespesasObraGerais = selectedTransacoes
    .filter(t => t.tipo === 'DESPESA')
    .reduce((sum, t) => sum + t.valor, 0);

  const lucroRealPago = totalRecebidoObra - totalDespesasObraPagas;
  const lucroProjetado = (selectedObra?.valor_contratado || 0) - totalDespesasObraGerais;

  return (
    <div className="space-y-6">
      
      {/* 1. GENERAL WORKS LIST */}
      {viewState === 'list' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
            <div>
              <h1 className="text-xl font-bold text-slate-800">Módulo de Obras</h1>
              <p className="text-xs text-slate-500 mt-0.5">Visão geral do cronograma físico-financeiro e cadastro de obras públicas.</p>
            </div>
            
            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              {/* Search */}
              <input
                type="text"
                placeholder="Pesquisar obras..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="text-xs bg-slate-50 border border-slate-200 text-slate-700 py-2 px-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 w-full sm:w-60"
              />
              {canModify && (
                <button
                  onClick={handleOpenAddForm}
                  className="flex items-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-xl transition-all shadow-sm cursor-pointer whitespace-nowrap"
                >
                  <Plus className="w-4 h-4" /> Cadastrar Obra
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredObras.map((obra) => {
              const statusColors = {
                Planejada: 'bg-indigo-50 text-indigo-700 border-indigo-100',
                'Em Andamento': 'bg-emerald-50 text-emerald-700 border-emerald-100',
                Paralisada: 'bg-rose-50 text-rose-700 border-rose-100',
                Concluída: 'bg-slate-100 text-slate-700 border-slate-200'
              }[obra.status];

              return (
                <div key={obra.id} className="bg-white rounded-2xl border border-slate-150 shadow-sm overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-all group">
                  <div className="p-5 space-y-4">
                    {/* Header */}
                    <div className="flex justify-between items-start gap-2">
                      <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full border ${statusColors}`}>
                        {obra.status}
                      </span>
                      <span className="text-xs text-slate-400 font-mono flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" /> {obra.cidade}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-800 text-base leading-tight group-hover:text-indigo-600 transition-colors">
                        {obra.nome}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1 font-medium">{obra.prefeitura_cliente}</p>
                    </div>

                    {/* Progress Bar */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-500">Executado Físico</span>
                        <strong className="text-slate-800">{obra.percentual_executado}%</strong>
                      </div>
                      <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                        <div 
                          className="bg-indigo-600 h-full rounded-full transition-all duration-500" 
                          style={{ width: `${obra.percentual_executado}%` }}
                        ></div>
                      </div>
                    </div>

                    {/* Financial Summary */}
                    <div className="grid grid-cols-2 gap-3 pt-2 text-xs">
                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <span className="text-[10px] text-slate-400 block font-mono">VALOR CONTRATADO</span>
                        <strong className="text-slate-700">{formatBRL(obra.valor_contratado)}</strong>
                      </div>
                      <div className="bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <span className="text-[10px] text-slate-400 block font-mono">SALDO A RECEBER</span>
                        <strong className="text-indigo-600 font-bold">
                          {formatBRL(obra.valor_contratado - (transacoes.filter(t => t.obra_id === obra.id && t.tipo === 'RECEBIMENTO' && t.status === 'Pago').reduce((sum, t) => sum + t.valor, 0)))}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="bg-slate-50 px-5 py-3.5 border-t border-slate-150 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleViewDetail(obra.id)}
                      className="text-xs font-semibold text-slate-700 hover:text-indigo-600 transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-4 h-4" /> Detalhes & Painel Financeiro
                    </button>

                    <div className="flex gap-2">
                      {canModify && (
                        <>
                          <button
                            onClick={() => handleOpenEditForm(obra)}
                            className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500 hover:text-indigo-600 transition-all cursor-pointer"
                            title="Editar Dados"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if(confirm('Tem certeza de que deseja deletar esta obra?')) {
                                onDeleteObra(obra.id);
                              }
                            }}
                            className="p-1.5 hover:bg-slate-200 rounded-lg text-slate-500 hover:text-red-600 transition-all cursor-pointer"
                            title="Deletar Obra"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. FORM: ADD/EDIT WORK */}
      {viewState === 'form' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm max-w-3xl mx-auto space-y-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setViewState('list')}
              className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-xl font-bold text-slate-800">
              {isEditing ? 'Editar Cadastro de Obra' : 'Novo Cadastro de Obra'}
            </h2>
          </div>

          <form onSubmit={handleSaveObra} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Nome Oficial da Obra</label>
                <input
                  type="text"
                  required
                  value={formNome}
                  onChange={(e) => setFormNome(e.target.value)}
                  placeholder="Ex: Construção de Unidade de Educação Infantil"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Prefeitura / Cliente (Contratante)</label>
                <input
                  type="text"
                  required
                  value={formPrefeitura}
                  onChange={(e) => setFormPrefeitura(e.target.value)}
                  placeholder="Ex: Prefeitura Municipal de Indaiatuba"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Cidade / UF</label>
                <input
                  type="text"
                  required
                  value={formCidade}
                  onChange={(e) => setFormCidade(e.target.value)}
                  placeholder="Ex: Campinas - SP"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Valor Total Contratado (R$)</label>
                <input
                  type="number"
                  required
                  value={formValorContratado}
                  onChange={(e) => setFormValorContratado(Number(e.target.value))}
                  placeholder="0.00"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Prazo de Início</label>
                <input
                  type="date"
                  required
                  value={formPrazoInicio}
                  onChange={(e) => setFormPrazoInicio(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Prazo de Conclusão Contratual</label>
                <input
                  type="date"
                  required
                  value={formPrazoFim}
                  onChange={(e) => setFormPrazoFim(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Responsável Técnico / Engenheiro</label>
                <input
                  type="text"
                  required
                  value={formResponsavel}
                  onChange={(e) => setFormResponsavel(e.target.value)}
                  placeholder="Ex: Eng. Carlos Ramos"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Físico Executado (%)</label>
                  <strong className="text-xs text-indigo-600">{formPercentualExecutado}%</strong>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formPercentualExecutado}
                  onChange={(e) => setFormPercentualExecutado(Number(e.target.value))}
                  className="w-full h-2 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Status Operacional</label>
                <select
                  value={formStatus}
                  onChange={(e) => setFormStatus(e.target.value as any)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Planejada">Planejada</option>
                  <option value="Em Andamento">Em Andamento</option>
                  <option value="Paralisada">Paralisada</option>
                  <option value="Concluída">Concluída</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Observações Importantes</label>
              <textarea
                value={formObservacoes}
                onChange={(e) => setFormObservacoes(e.target.value)}
                placeholder="Indique possíveis atrasos, aditivos, escopos adicionais..."
                className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500 h-24"
              />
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
                Salvar Cadastro
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. INDIVIDUAL DETAILED VIEW (PAINEL DA OBRA INDIVIDUAL) */}
      {viewState === 'detail' && selectedObra && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setViewState('list')}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div>
                <span className="text-[9px] uppercase font-bold text-indigo-600 tracking-wider font-mono">Painel Individual</span>
                <h2 className="text-lg font-bold text-slate-800 tracking-tight leading-tight">{selectedObra.nome}</h2>
                <span className="text-xs text-slate-500 mt-0.5 block">{selectedObra.prefeitura_cliente}</span>
              </div>
            </div>

            <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-100 px-3 py-1 rounded-full font-bold self-start sm:self-center">
              Físico real: {selectedObra.percentual_executado}%
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* General Information, Schedule & Delays */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-800 text-sm border-b pb-2 flex items-center gap-1.5">
                <Info className="w-4 h-4 text-indigo-500" /> Detalhes Contratuais e Prazos
              </h3>

              <div className="space-y-3.5 text-xs">
                <div className="flex justify-between py-1 border-b border-dashed border-slate-100">
                  <span className="text-slate-500">Engenheiro Responsável</span>
                  <strong className="text-slate-800 flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-slate-400" /> {selectedObra.responsavel}
                  </strong>
                </div>

                <div className="flex justify-between py-1 border-b border-dashed border-slate-100">
                  <span className="text-slate-500">Localização</span>
                  <strong className="text-slate-800">{selectedObra.cidade}</strong>
                </div>

                <div className="flex justify-between py-1 border-b border-dashed border-slate-100">
                  <span className="text-slate-500">Início do Prazo</span>
                  <strong className="text-slate-800 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" /> {selectedObra.prazo_inicio}
                  </strong>
                </div>

                <div className="flex justify-between py-1 border-b border-dashed border-slate-100">
                  <span className="text-slate-500">Vencimento do Contrato</span>
                  <strong className="text-slate-800 flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-slate-400" /> {selectedObra.prazo_fim}
                  </strong>
                </div>

                <div className="p-3 bg-indigo-50/50 rounded-xl space-y-1.5 border border-indigo-150/50">
                  <div className="flex justify-between">
                    <span className="text-indigo-600 font-semibold font-mono text-[10px]">EXECUÇÃO CONTRATUAL</span>
                    <span className="font-bold text-indigo-800 font-mono text-[10px]">{selectedObra.percentual_executado}%</span>
                  </div>
                  <div className="w-full bg-indigo-100 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-indigo-600 h-full" style={{ width: `${selectedObra.percentual_executado}%` }}></div>
                  </div>
                </div>

                {/* Delay & Risk status */}
                {selectedObra.percentual_executado < 10 && selectedObra.status === 'Em Andamento' ? (
                  <div className="p-3 bg-red-50 text-red-700 border border-red-100 rounded-xl flex items-start gap-2">
                    <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-xs">Alerta de Atraso Operacional</h4>
                      <p className="text-[10px] mt-0.5 leading-relaxed text-red-600">
                        O progresso físico está muito deficitário em relação à curva planejada. Risco de multa contratual.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-100 rounded-xl flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-xs text-emerald-800">Cronograma Físico Estável</h4>
                      <p className="text-[10px] mt-0.5 leading-relaxed text-emerald-600">
                        As frentes de trabalho indicam evolução compatível com o prazo regulamentar.
                      </p>
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <span className="text-slate-400 text-[10px] font-semibold uppercase tracking-wider block font-mono">OBSERVAÇÕES ADICIONAIS:</span>
                  <p className="p-3 bg-slate-50 rounded-xl border border-slate-100 mt-1.5 italic text-[11px] text-slate-500">
                    {selectedObra.observacoes || 'Sem anotações complementares registradas para essa obra.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Financial controls & Profitability */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4">
              <h3 className="font-bold text-slate-800 text-sm border-b pb-2 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4 text-emerald-500" /> Controle de Lucro & Caixa Real
              </h3>

              <div className="space-y-3.5 text-xs">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1">
                  <span className="text-[10px] font-semibold uppercase font-mono text-slate-400">Receita Contratada</span>
                  <h4 className="text-base font-bold text-slate-700">{formatBRL(selectedObra.valor_contratado)}</h4>
                </div>

                <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100 space-y-1">
                  <span className="text-[10px] font-semibold uppercase font-mono text-emerald-600">Receitas Recebidas</span>
                  <h4 className="text-base font-bold text-emerald-700">{formatBRL(totalRecebidoObra)}</h4>
                </div>

                <div className="bg-rose-50/50 p-3 rounded-xl border border-rose-100 space-y-1">
                  <span className="text-[10px] font-semibold uppercase font-mono text-rose-500">Despesas Totais Vinculadas</span>
                  <h4 className="text-base font-bold text-rose-700">{formatBRL(totalDespesasObraGerais)}</h4>
                </div>

                {/* Real Financial Profit */}
                <div className="p-3.5 rounded-xl border space-y-1 bg-indigo-50/50 border-indigo-100">
                  <span className="text-[10px] font-semibold uppercase font-mono text-indigo-600">Lucro Real Estimado da Obra</span>
                  <div className="flex justify-between items-center">
                    <h4 className="text-lg font-extrabold text-indigo-700">{formatBRL(lucroProjetado)}</h4>
                    <span className="text-[10px] bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full font-bold">
                      Margem {((lucroProjetado / (selectedObra.valor_contratado || 1)) * 100).toFixed(1)}%
                    </span>
                  </div>
                  <p className="text-[9px] text-slate-400 mt-1">(Valor Contratado menos as Despesas registradas)</p>
                </div>

                <div className="pt-2 text-[11px] text-slate-500 space-y-1.5 leading-relaxed bg-slate-50 p-3 rounded-lg border border-slate-100">
                  <div className="flex justify-between">
                    <span>Saldo a Medir:</span>
                    <span className="font-bold">{formatBRL(totalAExecutarObra)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Saldo a Receber (Em aberto):</span>
                    <span className="font-bold text-amber-600">{formatBRL(totalAReceberObra)}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Medições & Documentos vinculados */}
            <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-5">
              
              {/* Measurements */}
              <div>
                <h3 className="font-bold text-slate-800 text-sm border-b pb-2 mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><FileText className="w-4 h-4 text-indigo-500" /> Medições Vinculadas</span>
                  <span className="text-xs text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded-full font-mono">{selectedMedicoes.length}</span>
                </h3>

                {selectedMedicoes.length === 0 ? (
                  <p className="text-xs text-slate-400 py-3 text-center bg-slate-50 rounded-xl border border-dashed">Sem medições emitidas ainda.</p>
                ) : (
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {selectedMedicoes.map(m => (
                      <div key={m.id} className="p-2.5 bg-slate-50 rounded-xl border border-slate-150 flex items-center justify-between gap-1 text-xs">
                        <div>
                          <strong className="text-slate-800">Nº {m.numero}</strong>
                          <span className="text-[9px] text-slate-400 font-mono block">Data: {m.data_envio}</span>
                        </div>
                        <div className="text-right">
                          <strong className="text-slate-700 block">{formatBRL(m.valor_bruto)}</strong>
                          <span className="text-[9px] font-bold text-indigo-600 block">{m.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Document Repository per Work */}
              <div>
                <h3 className="font-bold text-slate-800 text-sm border-b pb-2 mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-1.5"><Paperclip className="w-4 h-4 text-slate-500" /> Repositório de Documentos</span>
                </h3>

                <div className="space-y-3">
                  {/* Local add document shortcut */}
                  <form onSubmit={handleAddDocument} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Anexar nome de doc..."
                      value={docNome}
                      onChange={(e) => setDocNome(e.target.value)}
                      className="text-[11px] bg-slate-50 border border-slate-200 text-slate-700 py-1 px-2.5 rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500 flex-1"
                    />
                    <select
                      value={docTipo}
                      onChange={(e) => setDocTipo(e.target.value as any)}
                      className="text-[10px] bg-slate-50 border border-slate-200 text-slate-650 py-1 px-2 rounded-lg"
                    >
                      <option value="Contrato">Contrato</option>
                      <option value="Aditivo">Aditivo</option>
                      <option value="Planilha">Planilha</option>
                      <option value="Cronograma">Cronograma</option>
                    </select>
                    <button
                      type="submit"
                      className="bg-slate-750 text-white font-semibold text-[10px] px-2.5 py-1 rounded-lg hover:bg-slate-900 transition-colors cursor-pointer"
                    >
                      Anexar
                    </button>
                  </form>

                  {/* Doc list */}
                  {selectedDocList.length === 0 ? (
                    <p className="text-xs text-slate-400 py-4 text-center bg-slate-50 rounded-xl border border-dashed">Nenhum documento físico anexado.</p>
                  ) : (
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {selectedDocList.map(doc => (
                        <div key={doc.id} className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between gap-1 text-xs">
                          <div className="min-w-0 flex-1">
                            <span className="text-[9px] bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-mono uppercase mr-2 inline-block">
                              {doc.tipo}
                            </span>
                            <span className="text-slate-800 font-medium truncate inline-block max-w-[150px] align-middle">{doc.nome}</span>
                            <span className="text-[9px] text-slate-400 block mt-0.5 font-mono">Enviado: {doc.data_upload} ({doc.tamanho})</span>
                          </div>
                          <a
                            href="#"
                            onClick={(e) => { e.preventDefault(); alert('Iniciando download simulado do documento!'); }}
                            className="p-1 hover:bg-white text-indigo-600 rounded border border-slate-100 flex items-center justify-center transition-all bg-slate-100"
                            title="Fazer Download"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
