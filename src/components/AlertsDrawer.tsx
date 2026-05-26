import { SistemaAlerta } from '../types';
import { AlertCircle, AlertTriangle, Info, CheckCircle, X, Check } from 'lucide-react';

interface AlertsDrawerProps {
  alerts: SistemaAlerta[];
  onResolve: (id: string) => void;
  isOpen: boolean;
  onClose: () => void;
}

export default function AlertsDrawer({ alerts, onResolve, isOpen, onClose }: AlertsDrawerProps) {
  if (!isOpen) return null;

  const activeAlerts = alerts.filter(a => !a.resolvido);

  const getIcon = (tipo: string) => {
    switch (tipo) {
      case 'danger':
        return <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0" />;
      case 'success':
        return <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />;
      default:
        return <Info className="w-5 h-5 text-blue-500 shrink-0" />;
    }
  };

  const getBg = (tipo: string) => {
    switch (tipo) {
      case 'danger':
        return 'bg-red-50 hover:bg-red-100 border-red-200';
      case 'warning':
        return 'bg-amber-50 hover:bg-amber-100 border-amber-200';
      case 'success':
        return 'bg-emerald-50 hover:bg-emerald-100 border-emerald-200';
      default:
        return 'bg-blue-50 hover:bg-blue-100 border-blue-200';
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden" aria-labelledby="slide-over-title" role="dialog" aria-modal="true">
      <div className="absolute inset-0 overflow-hidden">
        {/* Backdrop */}
        <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm transition-opacity" onClick={onClose}></div>

        <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
          <div className="pointer-events-auto w-screen max-w-md">
            <div className="flex h-full flex-col overflow-y-scroll bg-white shadow-2xl border-l border-slate-100">
              <div className="p-6 border-b border-slate-100">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="relative flex h-3.5 w-3.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-red-500"></span>
                    </span>
                    <h2 className="text-xl font-semibold text-slate-800" id="slide-over-title">
                      Alertas e Notificações
                    </h2>
                  </div>
                  <button
                    onClick={onClose}
                    className="rounded-lg p-1.5 text-slate-400 hover:text-slate-500 hover:bg-slate-100 transition-all"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Aviso imediato de problemas críticos, medições atrasadas ou fluxo de caixa negativo.
                </p>
              </div>

              <div className="flex-1 py-6 px-4 sm:px-6">
                <div className="space-y-4">
                  {activeAlerts.length === 0 ? (
                    <div className="text-center py-12 text-slate-400">
                      <CheckCircle className="w-12 h-12 text-emerald-500/30 mx-auto mb-3" />
                      <p className="text-sm font-medium">Tudo sob controle!</p>
                      <p className="text-xs">Não existem alertas pendentes no momento.</p>
                    </div>
                  ) : (
                    activeAlerts.map((alert) => (
                      <div
                        key={alert.id}
                        className={`flex gap-3 p-4 rounded-xl border text-slate-700 transition-all ${getBg(alert.tipo)}`}
                      >
                        {getIcon(alert.tipo)}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold text-slate-800 leading-tight">
                              {alert.titulo}
                            </h3>
                            <button
                              onClick={() => onResolve(alert.id)}
                              title="Marcar como resolvido"
                              className="rounded bg-white/60 hover:bg-white text-slate-600 p-0.5 transition-all text-xs border border-slate-200/50 flex items-center justify-center h-5 w-5"
                            >
                              <Check className="w-3.5 h-3.5 text-slate-600" />
                            </button>
                          </div>
                          <p className="text-xs mt-1 leading-relaxed text-slate-600">
                            {alert.descricao}
                          </p>
                          <span className="text-[10px] text-slate-400 block mt-2 font-mono">
                            {alert.data}
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="border-t border-slate-100 p-6 bg-slate-50">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Total de alertas ativos: {activeAlerts.length}</span>
                  <button
                    onClick={() => {
                      alerts.forEach(a => onResolve(a.id));
                    }}
                    className="text-indigo-600 hover:text-indigo-700 font-semibold transition-colors"
                  >
                    Resolver todos os alertas
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
