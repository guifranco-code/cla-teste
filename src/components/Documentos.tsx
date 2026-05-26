import { useState, FormEvent } from 'react';
import { Obra, ObraDocumento } from '../types';
import { 
  FolderLock, Paperclip, Search, Filter, Calendar, 
  ExternalLink, FileText, CheckCircle2
} from 'lucide-react';

interface DocumentosProps {
  documentos: ObraDocumento[];
  obras: Obra[];
  onAddDocument: (doc: ObraDocumento) => void;
}

export default function Documentos({ documentos, obras, onAddDocument }: DocumentosProps) {
  const [filterType, setFilterType] = useState<string>('all');
  const [filterObraId, setFilterObraId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [formNome, setFormNome] = useState('');
  const [formTipo, setFormTipo] = useState<any>('Contrato');
  const [formObraId, setFormObraId] = useState('');

  const handleManualUpload = (e: FormEvent) => {
    e.preventDefault();
    if (!formNome || !formObraId) return;

    const newDoc: ObraDocumento = {
      id: `doc-vault-${Date.now()}`,
      obra_id: formObraId,
      nome: formNome,
      tipo: formTipo,
      data_upload: new Date().toISOString().split('T')[0],
      tamanho: '2.4 MB',
      url: '#'
    };

    onAddDocument(newDoc);
    setFormNome('');
    alert(`Documento "${newDoc.nome}" catalogado com sucesso!`);
  };

  const filteredDocs = documentos.filter(doc => {
    const matchType = filterType === 'all' || doc.tipo === filterType;
    const matchObra = filterObraId === 'all' || doc.obra_id === filterObraId;
    const matchQuery = doc.nome.toLowerCase().includes(searchQuery.toLowerCase());
    return matchType && matchObra && matchQuery;
  });

  return (
    <div className="space-y-6 font-sans">
      
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-slate-800 flex items-center gap-1.5 animate-none">
            <FolderLock className="w-6 h-6 text-indigo-605" /> Repositório de Documentos Geral
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Visualização consolidada de todos os contratos, termos aditivos, diários de obra e planilhas de medições da construtora.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Sidebar uploader */}
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-150 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider font-mono">Catalogar Novo Documento</h3>
            
            <form onSubmit={handleManualUpload} className="space-y-3.5 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono block">Nome do Arquivo</label>
                <input
                  type="text"
                  required
                  value={formNome}
                  onChange={(e) => setFormNome(e.target.value)}
                  placeholder="Ex: Contrato_Aditivo_02_Valinhos.pdf"
                  className="w-full text-xs bg-slate-50 border p-2.5 rounded-lg focus:ring-1"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono block font-bold">Vincular a Obra Contratante</label>
                <select
                  required
                  value={formObraId}
                  onChange={(e) => setFormObraId(e.target.value)}
                  className="w-full text-xs bg-slate-50 border p-2.5 rounded-lg focus:ring-1"
                >
                  <option value="">Selecione a obra...</option>
                  {obras.map(o => (
                    <option key={o.id} value={o.id}>{o.nome}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-mono block">Tipo Documental</label>
                <select
                  value={formTipo}
                  onChange={(e) => setFormTipo(e.target.value as any)}
                  className="w-full text-xs bg-slate-50 border p-2.5 rounded-lg"
                >
                  <option value="Contrato">Contrato</option>
                  <option value="Aditivo">Aditivo</option>
                  <option value="Planilha">Planilha</option>
                  <option value="Cronograma">Cronograma</option>
                  <option value="Nota Fiscal">Nota Fiscal</option>
                  <option value="Foto">Foto</option>
                  <option value="Medição">Medição</option>
                  <option value="Outro">Outro</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full text-center text-xs font-bold bg-indigo-650 hover:bg-indigo-700 text-white rounded-xl py-2.5 shadow-sm cursor-pointer transition-colors"
              >
                Registrar no Vault
              </button>
            </form>
          </div>
        </div>

        {/* vault list */}
        <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-slate-150 shadow-sm space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            
            {/* Search query */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-2.5 top-2.5" />
              <input
                type="text"
                placeholder="Pesquisar arquivos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 text-xs bg-slate-50 border rounded-lg py-2 px-3 w-full"
              />
            </div>

            {/* Filter type */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="text-xs bg-slate-50 border rounded-lg py-2 px-3 focus:outline-none"
            >
              <option value="all">Qualquer Tipo Documento</option>
              <option value="Contrato">Contratos</option>
              <option value="Aditivo">Aditivos</option>
              <option value="Planilha">Planilhas</option>
              <option value="Cronograma">Cronogramas</option>
              <option value="Nota Fiscal">Notas Fiscais</option>
            </select>

            {/* Filter obra */}
            <select
              value={filterObraId}
              onChange={(e) => setFilterObraId(e.target.value)}
              className="text-xs bg-slate-50 border rounded-lg py-2 px-3 focus:outline-none"
            >
              <option value="all">Qualquer Obra Associada</option>
              {obras.map(o => (
                <option key={o.id} value={o.id}>{o.nome}</option>
              ))}
            </select>
          </div>

          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {filteredDocs.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-12">Nenhum documento encontrado para os filtros.</p>
            ) : (
              filteredDocs.map(doc => {
                const obra = obras.find(o => o.id === doc.obra_id);
                return (
                  <div key={doc.id} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between text-xs hover:border-slate-300 transition-colors">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[8px] bg-slate-200 text-slate-800 px-1.5 py-0.5 rounded font-bold font-mono uppercase">
                          {doc.tipo}
                        </span>
                        <strong className="text-slate-800 truncate block max-w-sm">{doc.nome}</strong>
                      </div>
                      <span className="text-[9px] text-slate-400 block font-mono">
                        Upload: {doc.data_upload} • Tamanho: {doc.tamanho} • Obra: {obra?.nome || 'N/A'}
                      </span>
                    </div>

                    <a
                      href="#"
                      onClick={(e) => { e.preventDefault(); alert('Iniciando download simulado do documento!'); }}
                      className="p-1.5 bg-white hover:bg-slate-100 text-indigo-600 rounded border flex items-center justify-center transition-all shadow-xs"
                      title="Download"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
