import { useState, useEffect } from 'react';
import { 
  Obra, Medicao, Transacao, Categoria, CentroCusto, 
  Funcionario, ObraDocumento, SistemaAlerta, UserRole, MedicaoStatus 
} from './types';
import { 
  INITIAL_OBRAS, INITIAL_MEDICOES, INITIAL_TRANSACTIONS, 
  INITIAL_CATEGORIES, INITIAL_COST_CENTERS, INITIAL_STAFF, 
  INITIAL_DOCUMENTS, INITIAL_ALERTS, StateManager 
} from './mockData';
import { isSupabaseConfigured } from './supabaseClient';

// Views
import Dashboard from './components/Dashboard';
import ObrasModule from './components/ObrasModule';
import MedicoesModule from './components/MedicoesModule';
import FinanceiroModule from './components/FinanceiroModule';
import FluxoCaixa from './components/FluxoCaixa';
import Importacao from './components/Importacao';
import Funcionarios from './components/Funcionarios';
import Documentos from './components/Documentos';
import Relatorios from './components/Relatorios';
import Configuracoes from './components/Configuracoes';
import AlertsDrawer from './components/AlertsDrawer';

// Icons
import { 
  Building2, Calendar, FileText, PiggyBank, Users, 
  FolderLock, FileSpreadsheet, Settings, LogOut, Menu, X, 
  Bell, HelpCircle, HardHat, ShieldCheck, Database, FileCode
} from 'lucide-react';

export default function App() {
  // Navigation
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(true);
  const [isAlertsOpen, setIsAlertsOpen] = useState<boolean>(false);

  // States
  const [obras, setObras] = useState<Obra[]>([]);
  const [medicoes, setMedicoes] = useState<Medicao[]>([]);
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [centrosCusto, setCentrosCusto] = useState<CentroCusto[]>([]);
  const [funcionarios, setFuncionarios] = useState<Funcionario[]>([]);
  const [documentos, setDocumentos] = useState<ObraDocumento[]>([]);
  const [alerts, setAlerts] = useState<SistemaAlerta[]>([]);

  // Simulation Profile Roles Tracker
  const [userRole, setUserRole] = useState<UserRole>('Administrador');

  // Load States from state-manager
  useEffect(() => {
    setObras(StateManager.get<Obra>('obras', INITIAL_OBRAS));
    setMedicoes(StateManager.get<Medicao>('medicoes', INITIAL_MEDICOES));
    setTransacoes(StateManager.get<Transacao>('transacoes', INITIAL_TRANSACTIONS));
    setCategorias(StateManager.get<Categoria>('categorias', INITIAL_CATEGORIES));
    setCentrosCusto(StateManager.get<CentroCusto>('centros_custo', INITIAL_COST_CENTERS));
    setFuncionarios(StateManager.get<Funcionario>('funcionarios', INITIAL_STAFF));
    setDocumentos(StateManager.get<ObraDocumento>('documentos', INITIAL_DOCUMENTS));
    setAlerts(StateManager.get<SistemaAlerta>('alerts', INITIAL_ALERTS));
  }, []);

  // Sync to database simulated state when modified
  const updateObras = (data: Obra[]) => { setObras(data); StateManager.save('obras', data); };
  const updateMedicoes = (data: Medicao[]) => { setMedicoes(data); StateManager.save('medicoes', data); };
  const updateTransacoes = (data: Transacao[]) => { setTransacoes(data); StateManager.save('transacoes', data); };
  const updateCategorias = (data: Categoria[]) => { setCategorias(data); StateManager.save('categorias', data); };
  const updateCentrosCusto = (data: CentroCusto[]) => { setCentrosCusto(data); StateManager.save('centros_custo', data); };
  const updateFuncionarios = (data: Funcionario[]) => { setFuncionarios(data); StateManager.save('funcionarios', data); };
  const updateDocumentos = (data: ObraDocumento[]) => { setDocumentos(data); StateManager.save('documentos', data); };
  const updateAlerts = (data: SistemaAlerta[]) => { setAlerts(data); StateManager.save('alerts', data); };

  // Core modification functions (Obras)
  const handleAddObra = (obra: Obra) => updateObras([...obras, obra]);
  const handleEditObra = (obra: Obra) => updateObras(obras.map(o => o.id === obra.id ? obra : o));
  const handleDeleteObra = (id: string) => updateObras(obras.filter(o => o.id !== id));

  // Core modification functions (Medições)
  const handleAddMedicao = (med: Medicao) => updateMedicoes([...medicoes, med]);
  const handleEditMedicao = (med: Medicao) => updateMedicoes(medicoes.map(m => m.id === med.id ? med : m));
  
  // Transition status logic (includes auto faturamento triggering)
  const handleTransitionStatus = (id: string, newStatus: MedicaoStatus, extraData?: Partial<Medicao>) => {
    updateMedicoes(medicoes.map(m => {
      if (m.id === id) {
        const updated = { ...m, status: newStatus, ...extraData };
        
        // If transitioned to Paid, automatically record RECEBIMENTO transaction (Page 3 of PDF)
        if (newStatus === 'Paga') {
          const associatedObra = obras.find(o => o.id === m.obra_id);
          const alreadyPaid = transacoes.some(t => t.medicao_id === id && t.tipo === 'RECEBIMENTO');
          
          if (!alreadyPaid) {
            const newIncome: Transacao = {
              id: `tr-auto-${Date.now()}`,
              tipo: 'RECEBIMENTO',
              descricao: `Faturamento Quitado: Medição ${m.numero} - ${associatedObra?.nome}`,
              valor: m.valor_liquido,
              data_vencimento: new Date().toISOString().split('T')[0],
              data_pagamento: new Date().toISOString().split('T')[0],
              status: 'Pago',
              obra_id: m.obra_id,
              medicao_id: m.id,
              categoria_id: 'cat-10', // Projetos e Engenharia
              centro_custo_id: associatedObra ? `cc-${associatedObra.id.split('-')[1] || '1'}` : 'cc-admin',
              inss_retido: m.retencao_inss,
              iss_retido: m.retencao_iss,
              comprovante_nome: `Comp_Receb_Med_${m.numero.replace('/', '_')}.pdf`,
              comprovante_url: '#'
            };
            
            updateTransacoes([...transacoes, newIncome]);
            
            // Also increase real work medido/recebido values
            if (associatedObra) {
              const updatedObra: Obra = {
                ...associatedObra,
                valor_medido: associatedObra.valor_medido + m.valor_bruto,
                valor_recebido: associatedObra.valor_recebido + m.valor_liquido
              };
              updateObras(obras.map(o => o.id === updatedObra.id ? updatedObra : o));
            }
          }
        }
        return updated;
      }
      return m;
    }));
  };

  // Core modification functions (Transactions)
  const handleAddTransacao = (tr: Transacao) => updateTransacoes([...transacoes, tr]);
  const handleEditTransacao = (tr: Transacao) => updateTransacoes(transacoes.map(t => t.id === tr.id ? tr : t));
  const handleDeleteTransacao = (id: string) => updateTransacoes(transacoes.filter(t => t.id !== id));

  // Core modification functions (Categories & CC)
  const handleAddCategoria = (cat: Categoria) => updateCategorias([...categorias, cat]);
  const handleEditCategoria = (cat: Categoria) => updateCategorias(categorias.map(c => c.id === cat.id ? cat : c));
  const handleAddCentroCusto = (cc: CentroCusto) => updateCentrosCusto([...centrosCusto, cc]);
  const handleEditCentroCusto = (cc: CentroCusto) => updateCentrosCusto(centrosCusto.map(c => c.id === cc.id ? cc : c));

  // Staff Subcontracts
  const handleAddFunc = (f: Funcionario) => updateFuncionarios([...funcionarios, f]);
  const handleEditFunc = (f: Funcionario) => updateFuncionarios(funcionarios.map(e => e.id === f.id ? f : e));
  const handleDeleteFunc = (id: string) => updateFuncionarios(funcionarios.filter(e => e.id !== id));

  // Documents
  const handleAddDocument = (doc: ObraDocumento) => updateDocumentos([...documentos, doc]);

  // Resolve Alerts
  const handleResolveAlert = (id: string) => {
    updateAlerts(alerts.map(a => a.id === id ? { ...a, resolvido: true } : a));
  };

  // Conciliate imported bank transactions
  const handleConciliateBankRow = (tr: Transacao) => {
    updateTransacoes([...transacoes, tr]);
  };

  // Switch View helpers
  const handleNavigateToTab = (tab: string) => {
    setActiveTab(tab);
  };

  const activeAlertsCount = alerts.filter(a => !a.resolvido).length;

  return (
    <div className="min-h-screen bg-[#09090b] flex text-zinc-100 antialiased selection:bg-emerald-950 selection:text-emerald-400 border-t-4 border-emerald-500">
      
      {/* SIDEBAR NAVIGATION (LEFT DRAWER/COLUMN) */}
      <aside className={`bg-[#0c0c0e] border-r border-zinc-800 shrink-0 select-none flex flex-col justify-between transition-all duration-300 z-30 ${
        isSidebarOpen ? 'w-64' : 'w-0 overflow-hidden'
      }`}>
        <div className="space-y-6">
          {/* Company Brand Logo and name */}
          <div className="p-6 border-b border-zinc-800 flex items-center justify-between bg-[#111115]/30">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-emerald-500/10 text-emerald-400 rounded-lg">
                <HardHat className="w-5 h-5 animate-pulse" />
              </span>
              <div>
                <h1 className="text-sm font-black text-white tracking-tight">C.L.A</h1>
                <p className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider leading-none">Engenharia & Obras</p>
              </div>
            </div>
          </div>

          {/* Navigation Links list */}
          <nav className="px-3 space-y-1">
            <button
              onClick={() => handleNavigateToTab('dashboard')}
              className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'dashboard' 
                  ? 'bg-zinc-800 text-emerald-400 border border-zinc-700/80 shadow-sm shadow-emerald-500/5' 
                  : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-white'
              }`}
            >
              <Building2 className={`w-4 h-4 shrink-0 ${activeTab === 'dashboard' ? 'text-emerald-400' : ''}`} /> Visão Geral Dashboard
            </button>

            <button
              onClick={() => handleNavigateToTab('obras')}
              className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'obras' 
                  ? 'bg-zinc-800 text-emerald-400 border border-zinc-700/80 shadow-sm shadow-emerald-500/5' 
                  : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-white'
              }`}
            >
              <Building2 className={`w-4 h-4 shrink-0 ${activeTab === 'obras' ? 'text-emerald-400' : ''}`} /> Obras Públicas
            </button>

            <button
              onClick={() => handleNavigateToTab('medicoes')}
              className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'medicoes' 
                  ? 'bg-zinc-800 text-emerald-400 border border-zinc-700/80 shadow-sm shadow-emerald-500/5' 
                  : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-white'
              }`}
            >
              <FileSpreadsheet className={`w-4 h-4 shrink-0 ${activeTab === 'medicoes' ? 'text-emerald-400' : ''}`} /> Medições de Obras
            </button>

            <button
              onClick={() => handleNavigateToTab('financeiro')}
              className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'financeiro' 
                  ? 'bg-zinc-800 text-emerald-400 border border-zinc-700/80 shadow-sm shadow-emerald-500/5' 
                  : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-white'
              }`}
            >
              <FileSpreadsheet className={`w-4 h-4 shrink-0 ${activeTab === 'financeiro' ? 'text-emerald-400' : ''}`} /> Lançamentos / Caixa
            </button>

            <button
              onClick={() => handleNavigateToTab('fluxo_caixa')}
              className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'fluxo_caixa' 
                  ? 'bg-zinc-800 text-emerald-400 border border-zinc-700/80 shadow-sm shadow-emerald-500/5' 
                  : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-white'
              }`}
            >
              <PiggyBank className={`w-4 h-4 shrink-0 ${activeTab === 'fluxo_caixa' ? 'text-emerald-400' : ''}`} /> Caixa Inteligente (Simula)
            </button>

            <button
              onClick={() => handleNavigateToTab('importacao')}
              className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'importacao' 
                  ? 'bg-zinc-800 text-emerald-400 border border-zinc-700/80 shadow-sm shadow-emerald-500/5' 
                  : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-white'
              }`}
            >
              <FileCode className={`w-4 h-4 shrink-0 ${activeTab === 'importacao' ? 'text-emerald-400' : ''}`} /> Importação OFX / Extrato
            </button>

            <button
              onClick={() => handleNavigateToTab('funcionarios')}
              className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'funcionarios' 
                  ? 'bg-zinc-800 text-emerald-400 border border-zinc-700/80 shadow-sm shadow-emerald-500/5' 
                  : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-white'
              }`}
            >
              <Users className={`w-4 h-4 shrink-0 ${activeTab === 'funcionarios' ? 'text-emerald-400' : ''}`} /> Funcionários e Empreitas
            </button>

            <button
              onClick={() => handleNavigateToTab('documentos')}
              className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'documentos' 
                  ? 'bg-zinc-800 text-emerald-400 border border-zinc-700/80 shadow-sm shadow-emerald-500/5' 
                  : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-white'
              }`}
            >
              <FolderLock className={`w-4 h-4 shrink-0 ${activeTab === 'documentos' ? 'text-emerald-400' : ''}`} /> Organização Documental
            </button>

            <button
              onClick={() => handleNavigateToTab('relatorios')}
              className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'relatorios' 
                  ? 'bg-zinc-800 text-emerald-400 border border-zinc-700/80 shadow-sm shadow-emerald-500/5' 
                  : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-white'
              }`}
            >
              <FileText className={`w-4 h-4 shrink-0 ${activeTab === 'relatorios' ? 'text-emerald-400' : ''}`} /> Relatórios Executivos
            </button>

            <button
              onClick={() => handleNavigateToTab('configuracoes')}
              className={`w-full flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'configuracoes' 
                  ? 'bg-zinc-800 text-emerald-400 border border-zinc-700/80 shadow-sm shadow-emerald-500/5' 
                  : 'text-zinc-400 hover:bg-zinc-900/50 hover:text-white'
              }`}
            >
              <Settings className={`w-4 h-4 shrink-0 ${activeTab === 'configuracoes' ? 'text-emerald-400' : ''}`} /> Supabase / Configurações
            </button>
          </nav>
        </div>

        {/* Footer info database */}
        <div className="p-4 border-t border-zinc-805 bg-[#09090b] text-[10px] text-zinc-500 space-y-2">
          {isSupabaseConfigured ? (
            <div className="flex items-center gap-1.5 text-emerald-400 bg-emerald-950/20 px-2 py-1 rounded border border-emerald-900/30">
              <Database className="w-3.5 h-3.5 text-emerald-400" />
              <span className="font-semibold text-[9px]">Supabase Operacional</span>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 text-amber-400 bg-amber-950/20 px-2 py-1 rounded border border-amber-900/30 text-xs text-zinc-500">
              <Database className="w-3.5 h-3.5 text-amber-500 animate-pulse" />
              <span className="font-semibold text-[9px]">Simulador local ativo</span>
            </div>
          )}
          <p className="font-mono text-[9px] leading-tight select-all text-zinc-600">Data: 2026-05-26 (UTC)</p>
        </div>
      </aside>

      {/* CORE CONTENT LAYOUT AREA */}
      <div className="flex-1 flex flex-col min-w-0 overflow-x-hidden">
        
        {/* Top Header navbar */}
        <header className="bg-[#0c0c0e] border-b border-zinc-800 h-16 shrink-0 px-6 flex items-center justify-between z-20 select-none">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-1.5 hover:bg-zinc-900 text-zinc-400 hover:text-white rounded-lg transition-transform cursor-pointer"
              title="Alternar Menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <span className="text-[10px] bg-zinc-900 border border-zinc-805 text-zinc-400 font-mono px-2 py-0.5 rounded-md">
              PERFIL: {userRole}
            </span>
          </div>

          <div className="flex items-center gap-4">
            {/* Clock */}
            <div className="hidden md:flex items-center gap-1.5 text-xs text-zinc-500 font-mono">
              <Calendar className="w-4 h-4" /> 26 de Maio, 20:00 (UTC)
            </div>

            {/* Notification triggers */}
            <button
              onClick={() => setIsAlertsOpen(true)}
              className="p-1.5 hover:bg-zinc-900 text-zinc-400 hover:text-emerald-400 rounded-lg transition-all cursor-pointer relative"
              title="Notificações Criticas"
            >
              <Bell className="w-5 h-5" />
              {activeAlertsCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-emerald-500 text-black rounded-full font-mono font-black text-[9px] flex items-center justify-center animate-pulse">
                  {activeAlertsCount}
                </span>
              )}
            </button>

            {/* User credentials */}
            <div className="flex items-center gap-2 border-l border-zinc-805 pl-4">
              <div className="text-right">
                <span className="text-xs font-bold text-zinc-200 block">CLA Admin</span>
                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider font-mono">guilherme19franco</span>
              </div>
              <span className="w-8 h-8 rounded-full bg-zinc-800 border border-zinc-700 flex items-center justify-center text-white font-mono text-xs font-black">
                G
              </span>
            </div>
          </div>
        </header>

        {/* Dynamic Route Screen components */}
        <main className="flex-1 p-6 overflow-y-auto print:p-0">
          
          {/* Local state simulated indicator fallback banner */}
          {!isSupabaseConfigured && activeTab !== 'configuracoes' && (
            <div className="mb-4 bg-amber-50 p-3 rounded-xl border border-amber-200 text-xs text-amber-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-amber-500 shrink-0" />
                <span>
                   Você está operando o sistema CLA no <strong>Modo de Simulação em Memória Local</strong>.
                </span>
              </div>
              <button
                onClick={() => setActiveTab('configuracoes')}
                className="text-xs font-bold text-indigo-700 hover:underline shrink-0"
              >
                Conectar ao meu Supabase agora e baixar SQL Schema →
              </button>
            </div>
          )}

          {activeTab === 'dashboard' && (
            <Dashboard 
              obras={obras}
              medicoes={medicoes}
              transacoes={transacoes}
              alerts={alerts}
              onNavigateToTab={handleNavigateToTab}
              userRole={userRole}
            />
          )}

          {activeTab === 'obras' && (
            <ObrasModule 
              obras={obras}
              medicoes={medicoes}
              transacoes={transacoes}
              documentos={documentos}
              onAddObra={handleAddObra}
              onEditObra={handleEditObra}
              onDeleteObra={handleDeleteObra}
              onAddDocumentToObra={handleAddDocument}
              userRole={userRole}
            />
          )}

          {activeTab === 'medicoes' && (
            <MedicoesModule 
              medicoes={medicoes}
              obras={obras}
              onAddMedicao={handleAddMedicao}
              onEditMedicao={handleEditMedicao}
              onTransitionStatus={handleTransitionStatus}
              userRole={userRole}
            />
          )}

          {activeTab === 'financeiro' && (
            <FinanceiroModule 
              transacoes={transacoes}
              obras={obras}
              medicoes={medicoes}
              categorias={categorias}
              centrosCusto={centrosCusto}
              onAddTransacao={handleAddTransacao}
              onEditTransacao={handleEditTransacao}
              onDeleteTransacao={handleDeleteTransacao}
              userRole={userRole}
            />
          )}

          {activeTab === 'fluxo_caixa' && (
            <FluxoCaixa 
              transacoes={transacoes}
              obras={obras}
              medicoes={medicoes}
            />
          )}

          {activeTab === 'importacao' && (
            <Importacao 
              obras={obras}
              categorias={categorias}
              centrosCusto={centrosCusto}
              onConciliateTransaction={handleConciliateBankRow}
            />
          )}

          {activeTab === 'funcionarios' && (
            <Funcionarios 
              funcionarios={funcionarios}
              obras={obras}
              onAddFuncionario={handleAddFunc}
              onEditFuncionario={handleEditFunc}
              onDeleteFuncionario={handleDeleteFunc}
              userRole={userRole}
            />
          )}

          {activeTab === 'documentos' && (
            <Documentos 
              documentos={documentos}
              obras={obras}
              onAddDocument={handleAddDocument}
            />
          )}

          {activeTab === 'relatorios' && (
            <Relatorios 
              obras={obras}
              transacoes={transacoes}
              medicoes={medicoes}
              categorias={categorias}
              centrosCusto={centrosCusto}
            />
          )}

          {activeTab === 'configuracoes' && (
            <Configuracoes 
              categorias={categorias}
              centrosCusto={centrosCusto}
              onAddCategoria={handleAddCategoria}
              onEditCategoria={handleEditCategoria}
              onAddCentroCusto={handleAddCentroCusto}
              onEditCentroCusto={handleEditCentroCusto}
              userRole={userRole}
              onChangeRole={setUserRole}
            />
          )}
        </main>
      </div>

      {/* Alerts Slide-over Drawer notification panel */}
      <AlertsDrawer 
        alerts={alerts}
        onResolve={handleResolveAlert}
        isOpen={isAlertsOpen}
        onClose={() => setIsAlertsOpen(false)}
      />
    </div>
  );
}
