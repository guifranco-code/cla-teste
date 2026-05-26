import { useState, FormEvent } from 'react';
import { Categoria, CentroCusto, UserRole } from '../types';
import { supabase, isSupabaseConfigured, SQL_SCHEMA } from '../supabaseClient';
import { 
  Settings, Tags, Building2, Terminal, Copy, Check, Save, Plus,
  ShieldCheck, AlertTriangle, Eye, Server, RefreshCw
} from 'lucide-react';

interface ConfiguracoesProps {
  categorias: Categoria[];
  centrosCusto: CentroCusto[];
  onAddCategoria: (cat: Categoria) => void;
  onEditCategoria: (cat: Categoria) => void;
  onAddCentroCusto: (cc: CentroCusto) => void;
  onEditCentroCusto: (cc: CentroCusto) => void;
  userRole: UserRole;
  onChangeRole: (role: UserRole) => void;
}

export default function Configuracoes({
  categorias, centrosCusto, onAddCategoria, onEditCategoria, onAddCentroCusto, onEditCentroCusto, userRole, onChangeRole
}: ConfiguracoesProps) {
  const [activeSubTab, setActiveSubTab] = useState<'parametros' | 'supabase'>('parametros');
  const [isCopied, setIsCopied] = useState(false);

  // Creators States
  const [newCatNome, setNewCatNome] = useState('');
  const [newCcNome, setNewCcNome] = useState('');

  const canModify = userRole === 'Administrador';

  const handleCopySql = () => {
    navigator.clipboard.writeText(SQL_SCHEMA);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleCreateCategory = (e: FormEvent) => {
    e.preventDefault();
    if (!newCatNome.trim()) return;
    
    const newCat: Categoria = {
      id: `cat-${Date.now()}`,
      nome: newCatNome.trim(),
      ativa: true
    };
    onAddCategoria(newCat);
    setNewCatNome('');
    alert(`Categoria "${newCat.nome}" criada com sucesso!`);
  };

  const handleCreateCostCenter = (e: FormEvent) => {
    e.preventDefault();
    if (!newCcNome.trim()) return;

    const newCC: CentroCusto = {
      id: `cc-${Date.now()}`,
      nome: newCcNome.trim(),
      ativo: true
    };
    onAddCentroCusto(newCC);
    setNewCcNome('');
    alert(`Centro de custo "${newCC.nome}" criado com sucesso!`);
  };

  const handleToggleCategory = (cat: Categoria) => {
    const updated = { ...cat, ativa: !cat.ativa };
    onEditCategoria(updated);
  };

  const handleToggleCostCenter = (cc: CentroCusto) => {
    const updated = { ...cc, ativo: !cc.ativo };
    onEditCentroCusto(updated);
  };

  return (
    <div className="space-y-6 font-sans">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-1.5 animate-none">
            <Settings className="w-6 h-6 text-indigo-650" /> Configurações de Sistema
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Gerencie perfis simulados multiusuário, parametrizações de planos de custos e configure a sua infraestrutura operacional do Supabase.
          </p>
        </div>

        {/* Dynamic User switcher drawer (Page 6: Sistema Multiusuario Roles) */}
        <div className="bg-slate-55/80 border p-2 rounded-xl flex items-center gap-1.5 bg-slate-50 border-slate-150">
          <span className="text-[10px] font-bold text-slate-400 uppercase font-mono px-2">Perfil Ativo:</span>
          <select
            value={userRole}
            onChange={(e) => onChangeRole(e.target.value as UserRole)}
            className="text-xs bg-white text-slate-700 font-bold border rounded p-1"
          >
            <option value="Administrador">Administrador (Total)</option>
            <option value="Financeiro">Financeiro (Operação/Telas)</option>
            <option value="Engenharia">Engenharia (Medições/Obras)</option>
            <option value="Somente Leitura">Somente Leitura (Consulta)</option>
          </select>
        </div>
      </div>

      <div className="flex border-b border-slate-200 gap-6 text-xs font-semibold overflow-x-auto whitespace-nowrap pb-1">
        <button
          onClick={() => setActiveSubTab('parametros')}
          className={`pb-3 text-sm hover:text-slate-800 transition-all ${
            activeSubTab === 'parametros' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-500'
          }`}
        >
          Categoria e Centros de Custo
        </button>
        <button
          onClick={() => setActiveSubTab('supabase')}
          className={`pb-3 text-sm hover:text-slate-800 transition-all ${
            activeSubTab === 'supabase' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-slate-500'
          }`}
        >
          Conexão Supabase & Scripts SQL
        </button>
      </div>

      {/* 1. COMPONENTS VIEW FOR PARAMETERS (CATEGORIES & COST CENTERS) */}
      {activeSubTab === 'parametros' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          {/* Dynamic Categories (Section 6) */}
          <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-800 text-base flex items-center gap-1.5">
              <Tags className="w-5 h-5 text-indigo-600" /> Planos de Custo (Categorias)
            </h2>
            
            {canModify ? (
              <form onSubmit={handleCreateCategory} className="flex gap-2 text-xs">
                <input
                  type="text"
                  required
                  placeholder="Nome Ex: Locação de Fôrmas Metálicas"
                  value={newCatNome}
                  onChange={(e) => setNewCatNome(e.target.value)}
                  className="bg-slate-50 border p-2 rounded-lg flex-1 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <button
                  type="submit"
                  className="bg-indigo-600 text-white font-bold py-2 px-4 rounded-lg cursor-pointer"
                >
                  Adicionar
                </button>
              </form>
            ) : (
              <p className="text-[10px] text-slate-450">Apenas perfis Administrativos podem customizar categorias.</p>
            )}

            <div className="space-y-2 max-h-80 overflow-y-auto pt-2">
              {categorias.map(cat => (
                <div key={cat.id} className="p-2.5 bg-slate-50 rounded-xl border flex justify-between items-center text-xs">
                  <div>
                    <strong className={`font-semibold ${cat.ativa ? 'text-slate-800' : 'text-slate-400 line-through'}`}>{cat.nome}</strong>
                    <span className="text-[9px] font-mono text-slate-400 block">{cat.ativa ? 'Ativo' : 'Inativa'}</span>
                  </div>
                  
                  {canModify && (
                    <button
                      onClick={() => handleToggleCategory(cat)}
                      className={`text-[10px] font-bold px-2 py-1 rounded border transition-colors cursor-pointer ${
                        cat.ativa 
                          ? 'border-amber-250 bg-amber-50 text-amber-700 hover:bg-amber-100' 
                          : 'border-emerald-250 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      }`}
                    >
                      {cat.ativa ? 'Desativar' : 'Reativar'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Dynamic Cost Centers */}
          <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-800 text-base flex items-center gap-1.5">
              <Building2 className="w-5 h-5 text-emerald-650" /> Centros de Custo
            </h2>

            {canModify ? (
              <form onSubmit={handleCreateCostCenter} className="flex gap-2 text-xs">
                <input
                  type="text"
                  required
                  placeholder="Nome Ex: Obra - Centro de Sorocaba"
                  value={newCcNome}
                  onChange={(e) => setNewCcNome(e.target.value)}
                  className="bg-slate-50 border p-2 rounded-lg flex-1 focus:outline-none focus:ring-1"
                />
                <button
                  type="submit"
                  className="bg-emerald-600 text-white font-bold py-2 px-4 rounded-lg cursor-pointer animate-none"
                >
                  Adicionar
                </button>
              </form>
            ) : (
              <p className="text-[10px] text-slate-450">Apenas Administradores podem configurar novos centros de custo.</p>
            )}

            <div className="space-y-2 max-h-80 overflow-y-auto pt-2">
              {centrosCusto.map(cc => (
                <div key={cc.id} className="p-2.5 bg-slate-50 rounded-xl border flex justify-between items-center text-xs">
                  <div>
                    <strong className={`font-semibold ${cc.ativo ? 'text-slate-800' : 'text-slate-400 line-through'}`}>{cc.nome}</strong>
                    <span className="text-[9px] font-mono text-slate-400 block">{cc.ativo ? 'Ativo' : 'Desativado'}</span>
                  </div>

                  {canModify && (
                    <button
                      onClick={() => handleToggleCostCenter(cc)}
                      className={`text-[10px] font-bold px-2 py-1 rounded border transition-colors cursor-pointer ${
                        cc.ativo 
                          ? 'border-amber-250 bg-amber-50 text-amber-700 hover:bg-amber-100' 
                          : 'border-emerald-250 bg-emerald-50 text-emerald-800 hover:bg-emerald-100'
                      }`}
                    >
                      {cc.ativo ? 'Desativar' : 'Reativar'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 2. INFRASTRUCTURE & CREDENTIALS CONFIGURATIONS (SUPABASE INTEGRATIONS) */}
      {activeSubTab === 'supabase' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Status Integration indicator block */}
            <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-indigo-600 font-mono tracking-wider">Status Conexão Supabase</span>
                <div className="flex items-center gap-2 mt-2">
                  <span className={`w-3.5 h-3.5 rounded-full ${isSupabaseConfigured ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
                  <h3 className="font-bold text-slate-800 text-lg">
                    {isSupabaseConfigured ? 'Banco de Dados Ativo' : 'Banco Simulado local'}
                  </h3>
                </div>
                <p className="text-xs text-slate-400 mt-2 select-all leading-relaxed">
                  {isSupabaseConfigured 
                    ? 'As requisições estão conectadas diretamente à sua URL remota do Supabase no Vercel!' 
                    : 'Rodando localmente em LocalStorage. Suas modificações persistem na memória de simulação continuamente.'}
                </p>
              </div>

              <div className="border-t pt-3 mt-4 text-[10px] text-slate-400 font-mono">
                Ativado via variáves VITE_SUPABASE_URL
              </div>
            </div>

            {/* Instruction block to configure credentials */}
            <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-sm md:col-span-2 space-y-3 font-sans">
              <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5"><Server className="w-5 h-5 text-indigo-650" /> Configurar Variáveis de Ambiente</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Ao enviar seu código para o seu repositório GitHub e realizar o deploy na <strong>Vercel</strong>, insira as duas variáveis a seguir no painel de Environment Variables do projeto Vercel para sincronizar a autenticação e gravação oficial do Supabase:
              </p>
              
              <div className="p-3 bg-slate-900 rounded-lg text-[11px] font-mono text-slate-300 space-y-1.5">
                <div>
                  <span className="text-slate-450">VITE_SUPABASE_URL=</span>
                  <span className="text-emerald-400">"https://suas-credenciais-do-supabase.supabase.co"</span>
                </div>
                <div>
                  <span className="text-slate-450">VITE_SUPABASE_ANON_KEY=</span>
                  <span className="text-emerald-400">"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI..."</span>
                </div>
              </div>

              <div className="p-3 bg-indigo-50 border border-indigo-100 rounded-xl text-xs text-slate-650 flex items-start gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-500 shrink-0" />
                <div>
                  <h4 className="font-bold text-indigo-900">Segurança de Dados Assegurada</h4>
                  <p className="text-[10px] mt-0.5 leading-relaxed text-indigo-800">
                    Sendo chaves anon públicas do tipo "anon public", elas são totalmente seguras para serem expostas no código do navegador compilado pelo Vite.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* SQL Editor script copy card */}
          <div className="bg-white p-6 rounded-2xl border border-slate-150 shadow-sm space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <div>
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
                  <Terminal className="w-5 h-5 text-slate-500" /> Script SQL das Tabelas Integradas (Supabase Postgre)
                </h3>
                <p className="text-xs text-slate-400">Copie o código SQL abaixo e rode no SQL Editor do Supabase para criar as estruturas exatas de relacionamentos.</p>
              </div>

              <button
                onClick={handleCopySql}
                className="flex items-center gap-1.5 text-xs bg-slate-100 hover:bg-slate-200 border text-slate-750 font-bold py-1.5 px-3 rounded-lg cursor-pointer transition-all"
              >
                {isCopied ? (
                  <>
                    <Check className="w-4 h-4 text-emerald-500" /> Copiado!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" /> Copiar SQL
                  </>
                )}
              </button>
            </div>

            <pre className="p-4 bg-slate-50 text-[10px] font-mono text-slate-650 rounded-xl overflow-x-auto border max-h-72">
              <code>{SQL_SCHEMA}</code>
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
