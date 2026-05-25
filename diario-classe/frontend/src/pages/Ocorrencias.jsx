import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client';
import BimestreSelector from '../components/ui/BimestreSelector';

export default function Ocorrencias() {
  const { turmaId } = useParams();
  const [bimestre, setBimestre] = useState(1);
  const [alunos, setAlunos] = useState([]);
  const [ocorrencias, setOcorrencias] = useState([]);
  const [form, setForm] = useState({ aluno_id: '', data: '', descricao: '' });
  const [editItem, setEditItem] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/api/turmas/${turmaId}/alunos`).then(setAlunos);
  }, [turmaId]);

  const load = useCallback(async () => {
    const data = await api.get(`/api/turmas/${turmaId}/ocorrencias?bimestre=${bimestre}`);
    setOcorrencias(data);
  }, [turmaId, bimestre]);

  useEffect(() => { load(); }, [load]);

  async function save() {
    if (!form.aluno_id || !form.data || !form.descricao.trim()) return;
    setSaving(true);
    if (editItem) {
      await api.put(`/api/ocorrencias/${editItem.id}`, { bimestre, data: form.data, descricao: form.descricao });
    } else {
      await api.post(`/api/turmas/${turmaId}/ocorrencias`, { ...form, bimestre });
    }
    setForm({ aluno_id: '', data: '', descricao: '' });
    setEditItem(null);
    await load();
    setSaving(false);
  }

  async function del(id) {
    if (!confirm('Excluir esta ocorrência?')) return;
    await api.del(`/api/ocorrencias/${id}`);
    load();
  }

  function startEdit(item) {
    setEditItem(item);
    setForm({ aluno_id: item.aluno_id, data: item.data, descricao: item.descricao });
  }

  function formatDate(d) {
    if (!d) return '';
    const [y, m, day] = d.split('-');
    return `${day}/${m}/${y}`;
  }

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-2xl font-bold text-gray-900">Ocorrências Disciplinares</h2>
      <BimestreSelector value={bimestre} onChange={setBimestre} />

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Form */}
        <div className="bg-white rounded-xl border p-5 space-y-3">
          <h3 className="font-semibold text-gray-800">{editItem ? 'Editar Ocorrência' : 'Nova Ocorrência'}</h3>
          <div>
            <label className="block text-xs text-gray-600 mb-1">Aluno</label>
            <select
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              value={form.aluno_id}
              onChange={e => setForm({ ...form, aluno_id: e.target.value })}
              disabled={!!editItem}
            >
              <option value="">Selecionar aluno...</option>
              {alunos.map(a => (
                <option key={a.id} value={a.id}>{a.numero}. {a.nome}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">Data</label>
            <input
              type="date"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              value={form.data}
              onChange={e => setForm({ ...form, data: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-xs text-gray-600 mb-1">Descrição</label>
            <textarea
              rows={4}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
              value={form.descricao}
              onChange={e => setForm({ ...form, descricao: e.target.value })}
              placeholder="Descreva a ocorrência..."
            />
          </div>
          <div className="flex gap-2">
            {editItem && (
              <button
                onClick={() => { setEditItem(null); setForm({ aluno_id: '', data: '', descricao: '' }); }}
                className="px-3 py-2 text-sm text-gray-600"
              >
                Cancelar
              </button>
            )}
            <button
              onClick={save}
              disabled={saving || !form.aluno_id || !form.data || !form.descricao.trim()}
              className="px-4 py-2 text-sm bg-green-700 text-white rounded-lg hover:bg-green-800 disabled:opacity-40"
            >
              {saving ? 'Salvando...' : editItem ? 'Atualizar' : 'Registrar'}
            </button>
          </div>
        </div>

        {/* List */}
        <div className="space-y-3">
          {ocorrencias.length === 0 && (
            <div className="bg-white rounded-xl border p-8 text-center text-gray-400">
              Nenhuma ocorrência registrada
            </div>
          )}
          {ocorrencias.map(item => (
            <div key={item.id} className="bg-white rounded-xl border border-l-4 border-l-orange-400 p-4">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-semibold text-sm text-gray-800">{item.aluno_numero}. {item.aluno_nome}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{formatDate(item.data)}</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => startEdit(item)} className="text-blue-400 hover:text-blue-600 text-sm">✏️</button>
                  <button onClick={() => del(item.id)} className="text-red-300 hover:text-red-500 text-sm">🗑️</button>
                </div>
              </div>
              <p className="mt-2 text-sm text-gray-700 whitespace-pre-wrap">{item.descricao}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
