import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client';
import BimestreSelector from '../components/ui/BimestreSelector';

export default function Conteudo() {
  const { turmaId } = useParams();
  const [bimestre, setBimestre] = useState(1);
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ data: '', descricao: '' });
  const [editItem, setEditItem] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    const data = await api.get(`/api/turmas/${turmaId}/conteudo?bimestre=${bimestre}`);
    setItems(data);
  }, [turmaId, bimestre]);

  useEffect(() => { load(); }, [load]);

  async function save() {
    if (!form.data || !form.descricao.trim()) return;
    setSaving(true);
    if (editItem) {
      await api.put(`/api/conteudo/${editItem.id}`, { ...form, bimestre });
    } else {
      await api.post(`/api/turmas/${turmaId}/conteudo`, { ...form, bimestre });
    }
    setForm({ data: '', descricao: '' });
    setEditItem(null);
    await load();
    setSaving(false);
  }

  async function del(id) {
    if (!confirm('Excluir este conteúdo?')) return;
    await api.del(`/api/conteudo/${id}`);
    load();
  }

  function startEdit(item) {
    setEditItem(item);
    setForm({ data: item.data, descricao: item.descricao });
  }

  function formatDate(d) {
    if (!d) return '';
    const [y, m, day] = d.split('-');
    return `${day}/${m}/${y}`;
  }

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-2xl font-bold text-gray-900">Conteúdo Ministrado</h2>
      <BimestreSelector value={bimestre} onChange={setBimestre} />

      <div className="grid lg:grid-cols-2 gap-4">
        {/* Form */}
        <div className="bg-white rounded-xl border p-5 space-y-3">
          <h3 className="font-semibold text-gray-800">{editItem ? 'Editar Conteúdo' : 'Novo Conteúdo'}</h3>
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
            <label className="block text-xs text-gray-600 mb-1">Conteúdo</label>
            <textarea
              rows={4}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
              value={form.descricao}
              onChange={e => setForm({ ...form, descricao: e.target.value })}
              placeholder="Descreva o conteúdo ministrado..."
            />
          </div>
          <div className="flex gap-2">
            {editItem && (
              <button
                onClick={() => { setEditItem(null); setForm({ data: '', descricao: '' }); }}
                className="px-3 py-2 text-sm text-gray-600 hover:text-gray-900"
              >
                Cancelar
              </button>
            )}
            <button
              onClick={save}
              disabled={saving || !form.data || !form.descricao.trim()}
              className="px-4 py-2 text-sm bg-green-700 text-white rounded-lg hover:bg-green-800 disabled:opacity-40"
            >
              {saving ? 'Salvando...' : editItem ? 'Atualizar' : 'Adicionar'}
            </button>
          </div>
        </div>

        {/* List */}
        <div className="space-y-3">
          {items.length === 0 && (
            <div className="bg-white rounded-xl border p-8 text-center text-gray-400">
              Nenhum conteúdo registrado para o {bimestre}º bimestre
            </div>
          )}
          {items.map(item => (
            <div key={item.id} className="bg-white rounded-xl border p-4 hover:border-green-300 transition-colors">
              <div className="flex justify-between items-start">
                <span className="text-xs font-medium text-green-700 bg-green-50 px-2 py-0.5 rounded">
                  {formatDate(item.data)}
                </span>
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
