import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client';
import Modal from '../components/ui/Modal';

export default function Home() {
  const navigate = useNavigate();
  const [turmas, setTurmas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editTurma, setEditTurma] = useState(null);
  const [form, setForm] = useState({ professor: '', disciplina: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/api/turmas').then(t => { setTurmas(t); setLoading(false); });
  }, []);

  const cores = [
    'from-green-600 to-green-700',
    'from-emerald-600 to-emerald-700',
    'from-teal-600 to-teal-700',
    'from-cyan-600 to-cyan-700',
    'from-sky-600 to-sky-700',
    'from-blue-600 to-blue-700',
  ];

  function openEdit(e, t) {
    e.stopPropagation();
    setEditTurma(t);
    setForm({ professor: t.professor || '', disciplina: t.disciplina || 'Biologia' });
  }

  async function saveEdit() {
    setSaving(true);
    const updated = await api.put(`/api/turmas/${editTurma.id}`, form);
    setTurmas(turmas.map(t => t.id === updated.id ? updated : t));
    setEditTurma(null);
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Carregando...</p>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen p-6"
      style={{
        backgroundImage: 'url(/fundo.png)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-block bg-black/40 rounded-2xl px-8 py-4 mb-2">
            <h1 className="text-4xl font-bold text-white">📚 Diário de Classe</h1>
            <p className="text-green-200 text-lg font-semibold mt-1">Ensino Médio — {new Date().getFullYear()}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {turmas.map((turma, i) => (
            <div
              key={turma.id}
              onClick={() => navigate(`/turma/${turma.id}`)}
              className="cursor-pointer rounded-2xl overflow-hidden shadow-lg hover:shadow-xl transition-all hover:-translate-y-1 group"
            >
              <div className={`bg-gradient-to-br ${cores[i % cores.length]} p-6 text-white`}>
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-white/80 text-sm font-medium uppercase tracking-wide">
                      {turma.serie} Série
                    </p>
                    <h2 className="text-5xl font-black mt-1">{turma.turma}</h2>
                    <p className="text-white/90 text-sm mt-2 font-medium">Ensino Médio</p>
                  </div>
                  <span className="text-4xl opacity-80">📗</span>
                </div>
              </div>
              <div className="bg-white p-4">
                <p className="text-gray-800 font-semibold">{turma.disciplina}</p>
                <p className="text-gray-500 text-sm mt-1">
                  {turma.professor || <span className="italic text-gray-400">Professor não definido</span>}
                </p>
                <button
                  onClick={(e) => openEdit(e, turma)}
                  className="mt-3 text-xs text-green-600 hover:text-green-800 font-medium"
                >
                  ✏️ Editar informações
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal open={!!editTurma} onClose={() => setEditTurma(null)} title="Editar Turma">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Disciplina</label>
            <input
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              value={form.disciplina}
              onChange={e => setForm({ ...form, disciplina: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Professor(a)</label>
            <input
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              value={form.professor}
              onChange={e => setForm({ ...form, professor: e.target.value })}
              placeholder="Nome do professor"
            />
          </div>
          <div className="flex gap-2 justify-end pt-2">
            <button onClick={() => setEditTurma(null)} className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900">
              Cancelar
            </button>
            <button
              onClick={saveEdit}
              disabled={saving}
              className="px-4 py-2 text-sm bg-green-700 text-white rounded-lg hover:bg-green-800 disabled:opacity-50"
            >
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
