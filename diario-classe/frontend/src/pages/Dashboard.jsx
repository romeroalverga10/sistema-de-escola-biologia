import { useEffect, useState } from 'react';
import { useParams, useOutletContext } from 'react-router-dom';
import { api } from '../api/client';
import Badge from '../components/ui/Badge';

export default function Dashboard() {
  const { turmaId } = useParams();
  const { turma } = useOutletContext();
  const [alunos, setAlunos] = useState([]);
  const [conceito, setConceito] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/api/turmas/${turmaId}/alunos`),
      api.get(`/api/turmas/${turmaId}/conceito-final`),
    ]).then(([a, c]) => {
      setAlunos(a);
      setConceito(c);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [turmaId]);

  if (loading) return <div className="p-6 text-gray-500">Carregando...</div>;

  const total = alunos.length;
  const ativos = alunos.filter(a => a.status === 'ativo').length;
  const transferidos = alunos.filter(a => a.status === 'transferido').length;
  const remanejados = alunos.filter(a => a.status === 'remanejado').length;

  const mediaPorBim = [1, 2, 3, 4].map(b => {
    const vals = conceito.map(c => c[`media_${b}bim`]).filter(v => v !== null);
    if (!vals.length) return null;
    return vals.reduce((a, x) => a + x, 0) / vals.length;
  });

  const topFaltas = [...conceito]
    .sort((a, b) => b.total_faltas - a.total_faltas)
    .slice(0, 5)
    .filter(c => c.total_faltas > 0);

  return (
    <div className="p-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Dashboard</h2>
        {turma && (
          <p className="text-gray-500 text-sm mt-1">
            {turma.serie} Série {turma.turma} — {turma.disciplina} — {turma.ano}
          </p>
        )}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Total de Alunos', value: total, color: 'bg-green-50 border-green-200', text: 'text-green-800' },
          { label: 'Ativos', value: ativos, color: 'bg-emerald-50 border-emerald-200', text: 'text-emerald-800' },
          { label: 'Transferidos', value: transferidos, color: 'bg-red-50 border-red-200', text: 'text-red-800' },
          { label: 'Remanejados', value: remanejados, color: 'bg-blue-50 border-blue-200', text: 'text-blue-800' },
        ].map(s => (
          <div key={s.label} className={`rounded-xl border p-4 ${s.color}`}>
            <p className={`text-3xl font-bold ${s.text}`}>{s.value}</p>
            <p className="text-gray-600 text-sm mt-1">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Médias por Bimestre */}
      <div className="bg-white rounded-xl border p-5">
        <h3 className="font-semibold text-gray-800 mb-4">Média da Turma por Bimestre</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {mediaPorBim.map((m, i) => {
            const cor = m === null ? 'text-gray-400' : m >= 7 ? 'text-green-600' : m >= 5 ? 'text-yellow-600' : 'text-red-600';
            return (
              <div key={i} className="text-center p-3 rounded-lg bg-gray-50">
                <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">{i + 1}º Bimestre</p>
                <p className={`text-2xl font-bold ${cor}`}>
                  {m !== null ? m.toFixed(1) : '—'}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Top Faltas */}
      {topFaltas.length > 0 && (
        <div className="bg-white rounded-xl border p-5">
          <h3 className="font-semibold text-gray-800 mb-4">Alunos com Mais Faltas</h3>
          <div className="space-y-2">
            {topFaltas.map(c => (
              <div key={c.aluno_id} className="flex items-center justify-between py-2 border-b last:border-0">
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-400 w-6">{c.numero}</span>
                  <span className="text-sm font-medium text-gray-800">{c.nome}</span>
                  <Badge value={c.status} />
                </div>
                <span className="text-sm font-bold text-red-600">{c.total_faltas} faltas</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
