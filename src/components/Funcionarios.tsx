import { useState, FormEvent } from 'react';
import { Funcionario, Obra, UserRole, RateioObra } from '../types';
import { 
  Users, Plus, Trash2, Edit, ChevronLeft, MapPin, 
  DollarSign, Briefcase, Paperclip, CheckCircle, Clock
} from 'lucide-react';

interface FuncionariosProps {
  funcionarios: Funcionario[];
  obras: Obra[];
  onAddFuncionario: (func: Funcionario) => void;
  onEditFuncionario: (func: Funcionario) => void;
  onDeleteFuncionario: (id: string) => void;
  userRole: UserRole;
}

export default function Funcionarios({ funcionarios, obras, onAddFuncionario, onEditFuncionario, onDeleteFuncionario, userRole }: FuncionariosProps) {
  const [viewState, setViewState] = useState<'list' | 'form'>('list');
  const [isEditing, setIsEditing] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Form States
  const [nome, setNome] = useState('');
  const [tipo, setTipo] = useState<'FIXO' | 'EMPREITEIRO' | 'TERCEIRIZADO'>('FIXO');
  const [cargoFuncao, setCargoFuncao] = useState('');
  const [custoMensal, setCustoMensal] = useState(0);
  const [obraVinculadaId, setObraVinculadaId] = useState('');
  const [rateio, setRateio] = useState<RateioObra[]>([]);
  const [contratoNome, setContratoNome] = useState('');
  const [statusPagamento, setStatusPagamento] = useState<'Em dia' | 'Pendente'>('Em dia');

  const canModify = userRole === 'Administrador' || userRole === 'Financeiro';

  const formatBRL = (val: number) => {
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(val);
  };

  const handleOpenAdd = () => {
    if (!canModify) return;
    setIsEditing(false);
    setNome('');
    setTipo('FIXO');
    setCargoFuncao('');
    setCustoMensal(0);
    setObraVinculadaId('');
    setRateio([]);
    setContratoNome('');
    setStatusPagamento('Em dia');
    setViewState('form');
  };

  const handleOpenEdit = (f: Funcionario) => {
    if (!canModify) return;
    setIsEditing(true);
    setSelectedId(f.id);
    setNome(f.nome);
    setTipo(f.tipo);
    setCargoFuncao(f.cargo_funcao);
    setCustoMensal(f.custo_mensal);
    setObraVinculadaId(f.obra_vinculada_id || '');
    setRateio(f.rateio_obras || []);
    setContratoNome(f.contrato_anexo_nome || '');
    setStatusPagamento(f.status_pagamento);
    setViewState('form');
  };

  const handleAddRateioNode = () => {
    setRateio([...rateio, { obra_id: obras[0]?.id || '', percentual: 50 }]);
  };

  const handleRemoveRateioNode = (idx: number) => {
    setRateio(rateio.filter((_, i) => i !== idx));
  };

  const handleUpdateRateioNode = (idx: number, field: keyof RateioObra, val: string | number) => {
    setRateio(rateio.map((r, i) => i === idx ? { ...r, [field]: val } : r));
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (!canModify) return;

    // Check sum of rateio does not exceed 100%
    const sum = rateio.reduce((s, r) => s + r.percentual, 0);
    if (rateio.length > 0 && sum > 100) {
      alert(`Erro: A soma dos rateios (${sum}%) não pode ultrapassar 100%!`);
      return;
    }

    const func: Funcionario = {
      id: isEditing && selectedId ? selectedId : `func-${Date.now()}`,
      nome,
      tipo,
      cargo_funcao: cargoFuncao,
      custo_mensal: Number(custoMensal),
      obra_vinculada_id: obraVinculadaId || null,
      rateio_obras: rateio,
      contrato_anexo_nome: contratoNome || null,
      contrato_anexo_url: contratoNome ? '#' : null,
      status_pagamento: statusPagamento
    };

    if (isEditing) {
      onEditFuncionario(func);
    } else {
      onAddFuncionario(func);
    }
    setViewState('list');
  };

  return (
    <div className="space-y-6 font-sans">
      
      {/* 1. LISTING */}
      {viewState === 'list' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-800 flex items-center gap-1.5">
                <Users className="w-6 h-6 text-indigo-600" /> Funcionários e Empreitadas
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Controle de custos salariais, empreiteiros e rateios para cada obra da construtora.
              </p>
            </div>

            {canModify && (
              <button
                onClick={handleOpenAdd}
                className="flex items-center gap-1.5 text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-4 rounded-xl transition-all shadow-sm cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" /> Adicionar / Cadastrar Equipe
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {funcionarios.map((f) => {
              const staticObra = obras.find(o => o.id === f.obra_vinculada_id)?.nome;
              
              const statusPgtColors = f.status_pagamento === 'Em dia' 
                ? 'bg-emerald-50 text-emerald-800 border-emerald-100'
                : 'bg-red-50 text-red-800 border-red-100';

              const roleColors = {
                FIXO: 'bg-slate-100 text-slate-800',
                EMPREITEIRO: 'bg-indigo-50 text-indigo-800 border-indigo-100',
                TERCEIRIZADO: 'bg-amber-50 text-amber-800 border-amber-100'
              }[f.tipo];

              return (
                <div key={f.id} className="bg-white p-5 rounded-2xl border border-slate-150 shadow-sm flex flex-col justify-between hover:shadow-md transition-all group">
                  <div className="space-y-4">
                    {/* Badge */}
                    <div className="flex justify-between items-center text-xs">
                      <span className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${roleColors}`}>
                        {f.tipo}
                      </span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded border uppercase ${statusPgtColors}`}>
                        {f.status_pagamento}
                      </span>
                    </div>

                    <div>
                      <h3 className="font-bold text-slate-800 text-base">{f.nome}</h3>
                      <p className="text-xs text-slate-400 font-medium flex items-center gap-1 mt-1">
                        <Briefcase className="w-3.5 h-3.5" /> {f.cargo_funcao}
                      </p>
                    </div>

                    {/* Cost info */}
                    <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-between text-xs font-mono">
                      <span className="text-slate-400 font-semibold font-sans">VALOR MENSAL:</span>
                      <strong className="text-indigo-600 text-sm font-bold">{formatBRL(f.custo_mensal)}</strong>
                    </div>

                    {/* Rateios Visual Percentages block */}
                    {f.rateio_obras && f.rateio_obras.length > 0 ? (
                      <div className="space-y-1.5 pt-2 border-t border-slate-100">
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block font-mono">Rateio entre Obras</span>
                        <div className="space-y-2">
                          {f.rateio_obras.map((rate, i) => {
                            const obraName = obras.find(o => o.id === rate.obra_id)?.nome || 'Administrativo';
                            return (
                              <div key={i} className="text-xs space-y-0.5">
                                <div className="flex justify-between font-medium text-slate-650">
                                  <span className="truncate max-w-[150px]">{obraName}</span>
                                  <span className="font-bold">{rate.percentual}%</span>
                                </div>
                                <div className="w-full bg-slate-100 h-1 rounded-full overflow-hidden">
                                  <div className="bg-indigo-500 h-full" style={{ width: `${rate.percentual}%` }}></div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ) : (
                      <div className="pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                        {staticObra ? (
                          <span>Alocado integralmente na obra: <strong className="text-slate-755">{staticObra}</strong></span>
                        ) : (
                          <span>Alocado integralmente em: <strong className="text-slate-755">Administrativo / Central</strong></span>
                        )}
                      </div>
                    )}

                    {/* Contrato anexo link */}
                    {f.contrato_anexo_nome && (
                      <div className="text-[10px] bg-slate-50 p-2 border rounded border-dashed text-slate-500 flex items-center justify-between gap-1 overflow-hidden">
                        <span className="flex items-center gap-1 truncate max-w-[170px]">
                          <Paperclip className="w-3.5 h-3.5" /> {f.contrato_anexo_nome}
                        </span>
                        <a href="#" className="font-bold text-indigo-600 hover:underline">Baixar</a>
                      </div>
                    )}
                  </div>

                  {canModify && (
                    <div className="flex justify-end gap-2 pt-4 border-t border-slate-100 mt-4">
                      <button
                        onClick={() => handleOpenEdit(f)}
                        className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-indigo-650 rounded-lg transition-transform cursor-pointer"
                        title="Editar"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('Deseja excluir este funcionário?')) onDeleteFuncionario(f.id);
                        }}
                        className="p-1.5 hover:bg-slate-100 text-slate-500 hover:text-red-500 rounded-lg transition-transform cursor-pointer"
                        title="Deletar"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. FORM */}
      {viewState === 'form' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-150 shadow-sm max-w-2xl mx-auto space-y-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setViewState('list')}
              className="p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="text-lg font-bold text-slate-800">
              {isEditing ? 'Editar cadastro de Equipe' : 'Adicionar Colaborador'}
            </h2>
          </div>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Nome Completo / Empresa Prestadora</label>
                <input
                  type="text"
                  required
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex: Empreiteira Vale Verde Ltda"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Tipo Contrato</label>
                <select
                  value={tipo}
                  onChange={(e) => setTipo(e.target.value as any)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3 focus:outline-none"
                >
                  <option value="FIXO">CLT / Fixo (CLA)</option>
                  <option value="EMPREITEIRO">Subempreiteira (Lote de Obra)</option>
                  <option value="TERCEIRIZADO">Terceirizado (Horista/Mensalista)</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Cargo / Escopo Prestado</label>
                <input
                  type="text"
                  required
                  value={cargoFuncao}
                  onChange={(e) => setCargoFuncao(e.target.value)}
                  placeholder="Ex: Escavações e Fundação rasa"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Custo Global Mensal (R$)</label>
                <input
                  type="number"
                  required
                  value={custoMensal}
                  onChange={(e) => setCustoMensal(Number(e.target.value))}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Status de Pagamento</label>
                <select
                  value={statusPagamento}
                  onChange={(e) => setStatusPagamento(e.target.value as any)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3"
                >
                  <option value="Em dia">Em dia</option>
                  <option value="Pendente">Aguardando / Pendente</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Contrato Físico Anexo (MOCK)</label>
                <input
                  type="text"
                  value={contratoNome}
                  onChange={(e) => setContratoNome(e.target.value)}
                  placeholder="Ex: Contrato_Assinado_Carpintaria.pdf"
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3"
                />
              </div>

              <div className="space-y-1 col-span-1 md:col-span-2">
                <label className="text-xs font-semibold text-slate-500 uppercase font-mono">Lotação Fixa Principal</label>
                <select
                  value={obraVinculadaId}
                  onChange={(e) => setObraVinculadaId(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg py-2.5 px-3"
                >
                  <option value="">Administrativo Central</option>
                  {obras.map(o => (
                    <option key={o.id} value={o.id}>{o.nome}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Rateio Nodes (Page 5: Split multi-obras) */}
            <div className="bg-slate-50 p-4 border rounded-xl space-y-3">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-bold text-slate-800">Rateio Multi-Obras Compartilhado</h4>
                <button
                  type="button"
                  onClick={handleAddRateioNode}
                  className="text-[10px] text-indigo-650 hover:underline font-bold"
                >
                  + Adicionar Obra no Rateio
                </button>
              </div>

              {rateio.map((rate, idx) => (
                <div key={idx} className="flex gap-2 items-center text-xs">
                  <select
                    value={rate.obra_id}
                    onChange={(e) => handleUpdateRateioNode(idx, 'obra_id', e.target.value)}
                    className="bg-white border rounded p-1 flex-1 text-xs"
                  >
                    {obras.map(o => (
                      <option key={o.id} value={o.id}>{o.nome}</option>
                    ))}
                  </select>
                  
                  <div className="flex items-center gap-1">
                    <input
                      type="number"
                      value={rate.percentual}
                      onChange={(e) => handleUpdateRateioNode(idx, 'percentual', Number(e.target.value))}
                      className="bg-white border rounded p-1 w-16 text-center text-xs"
                    />
                    <span>%</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveRateioNode(idx)}
                    className="p-1 hover:bg-slate-200 text-red-500 rounded"
                    title="Remover"
                  >
                    ×
                  </button>
                </div>
              ))}

              <p className="text-[9px] text-slate-400">
                *O rateio divide os custos deste colaborador de forma balanceada nos centros de custo selecionados. A soma deve fechar em até 100%!
              </p>
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <button
                type="button"
                onClick={() => setViewState('list')}
                className="text-xs bg-slate-100 hover:bg-slate-200 hover:text-slate-800 py-2.5 px-5 rounded-xl transition-all cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-700 py-2.5 px-5 rounded-xl transition-all cursor-pointer shadow-sm"
              >
                Gravar Configuração
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
