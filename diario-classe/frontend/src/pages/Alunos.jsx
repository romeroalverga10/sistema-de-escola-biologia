import { useEffect, useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';

const statusOptions = ['ativo', 'transferido', 'remanejado'];
const generoOptions = [{ value: '', label: '—' }, { value: 'M', label: 'Masculino' }, { value: 'F', label: 'Feminino' }];

const EMPTY_FORM = { nome: '', genero: '', status: 'ativo', numero: '' };

export default function Alunos() {
  const { turmaId } = useParams();
  const [alunos, setAlunos] = useState([]);
  const [modal, setModal] = useState(null); // null | 'new' | 'edit'
  const [form, setForm] = useState(EMPTY_FORM);
  const [editId, setEditId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [csvModal, setCsvModal] = useState(false);
  const [csvStatus, setCsvStatus] = useState('');
  const fileRef = useRef();

  const load = () => api.get(`/api/turmas/${turmaId}/alunos`).then(setAlunos);

  useEffect(() => { load(); }, [turmaId]);

  function openNew() {
    setForm(EMPTY_FORM);
    setEditId(null);
    setModal('new');
  }

  function openEdit(a) {
    setForm({ nome: a.nome, genero: a.genero || '', status: a.status, numero: a.numero });
    setEditId(a.id);
    setModal('edit');
  }

  async function saveAluno() {
    setSaving(true);
    try {
      if (modal === 'new') {
        await api.post(`/api/turmas/${turmaId}/alunos`, {
          ...form, numero: form.numero ? Number(form.numero) : undefined,
        });
      } else {
        await api.put(`/api/alunos/${editId}`, {
          ...form, numero: form.numero ? Number(form.numero) : undefined,
        });
      }
      await load();
      setModal(null);
    } finally {
      setSaving(false);
    }
  }

  async function deleteAluno(id) {
    if (!confirm('Confirmar exclusão do aluno?')) return;
    await api.del(`/api/alunos/${id}`);
    load();
  }

  async function uploadCSV() {
    const file = fileRef.current?.files?.[0];
    if (!file) return;
    setCsvStatus('Importando...');
    const fd = new FormData();
    fd.append('file', file);
    try {
      const result = await fetch(`/api/turmas/${turmaId}/alunos/csv`, { method: 'POST', body: fd });
      const data = await result.json();
      if (!result.ok) throw new Error(data.error);
      setCsvStatus(`✅ ${data.inserted} alunos importados`);
      load();
    } catch (e) {
      setCsvStatus(`❌ Erro: ${e.message}`);
    }
  }

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Alunos</h2>
        <div className="flex gap-2">
          <button
            onClick={() => { setCsvModal(true); setCsvStatus(''); }}
            className="px-3 py-2 text-sm border border-green-600 text-green-700 rounded-lg hover:bg-green-50"
          >
            📥 Importar CSV
          </button>
          <button
            onClick={openNew}
            className="px-4 py-2 text-sm bg-green-700 text-white rounded-lg hover:bg-green-800"
          >
            + Novo Aluno
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Nº</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Nome</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Gênero</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {alunos.map(a => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm text-gray-500 w-12">{a.numero}</td>
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">{a.nome}</td>
                  <td className="px-4 py-3 text-sm text-gray-500">
                    {a.genero === 'M' ? 'Masc.' : a.genero === 'F' ? 'Fem.' : '—'}
                  </td>
                  <td className="px-4 py-3">
                    <Badge value={a.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => openEdit(a)} className="text-blue-500 hover:text-blue-700 text-sm mr-3">✏️</button>
                    <button onClick={() => deleteAluno(a.id)} className="text-red-400 hover:text-red-600 text-sm">🗑️</button>
                  </td>
                </tr>
              ))}
              {alunos.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-400 text-sm">
                    Nenhum aluno cadastrado. Clique em "+ Novo Aluno" para começar.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-2 border-t bg-gray-50 text-xs text-gray-500">
          Total: {alunos.length} alunos
        </div>
      </div>

      {/* Form Modal */}
      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal === 'new' ? 'Novo Aluno' : 'Editar Aluno'}
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nº</label>
            <input
              type="number"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              value={form.numero}
              onChange={e => setForm({ ...form, numero: e.target.value })}
              placeholder="Auto"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
            <input
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              value={form.nome}
              onChange={e => setForm({ ...form, nome: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Gênero</label>
            <select
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              value={form.genero}
              onChange={e => setForm({ ...form, genero: e.target.value })}
            >
              {generoOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
            <select
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              value={form.status}
              onChange={e => setForm({ ...form, status: e.target.value })}
            >
              {statusOptions.map(s => (
                <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
              ))}
            </select>
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button onClick={() => setModal(null)} className="px-4 py-2 text-sm text-gray-600">Cancelar</button>
            <button
              onClick={saveAluno}
              disabled={saving || !form.nome}
              className="px-4 py-2 text-sm bg-green-700 text-white rounded-lg hover:bg-green-800 disabled:opacity-50"
            >
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </div>
      </Modal>

      {/* CSV Modal */}
      <Modal open={csvModal} onClose={() => setCsvModal(false)} title="Importar Alunos via CSV">
        <div className="space-y-4">
          <p className="text-sm text-gray-600">
            O arquivo CSV deve ter as colunas: <code className="bg-gray-100 px-1 rounded">numero,nome,genero</code>
            <br />O cabeçalho é opcional. Gênero aceita M, F ou vazio.
          </p>
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.txt"
            className="w-full text-sm border rounded-lg px-3 py-2"
          />
          {csvStatus && (
            <p className="text-sm py-2 px-3 rounded-lg bg-gray-50 border">{csvStatus}</p>
          )}
          <div className="flex gap-2 justify-end">
            <button onClick={() => setCsvModal(false)} className="px-4 py-2 text-sm text-gray-600">Fechar</button>
            <button
              onClick={uploadCSV}
              className="px-4 py-2 text-sm bg-green-700 text-white rounded-lg hover:bg-green-800"
            >
              Importar
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
