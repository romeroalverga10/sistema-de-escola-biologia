import { useEffect, useState, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client';
import Badge from '../components/ui/Badge';
import { fmt } from '../utils/calculos';

function mediaColor(v) {
  if (v === null || v === undefined) return 'text-gray-400';
  if (v >= 7) return 'text-green-600 font-semibold';
  if (v >= 5) return 'text-yellow-600 font-semibold';
  return 'text-red-600 font-semibold';
}

function EditableCell({ value, onChange, onBlur }) {
  return (
    <input
      type="number"
      min="0"
      max="10"
      step="0.1"
      value={value ?? ''}
      onChange={e => onChange(e.target.value === '' ? null : parseFloat(e.target.value))}
      onBlur={onBlur}
      className="w-16 text-center border-0 border-b border-gray-200 py-1 text-sm focus:outline-none focus:border-green-500 bg-transparent"
    />
  );
}

export default function ConceitoFinal() {
  const { turmaId } = useParams();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState({});

  const load = useCallback(async () => {
    setLoading(true);
    const data = await api.get(`/api/turmas/${turmaId}/conceito-final`);
    setRows(data);
    setLoading(false);
  }, [turmaId]);

  useEffect(() => { load(); }, [load]);

  function updateRow(alunoId, field, val) {
    setRows(prev => prev.map(r =>
      r.aluno_id === alunoId ? { ...r, [field]: val } : r
    ));
  }

  async function saveRow(alunoId) {
    const row = rows.find(r => r.aluno_id === alunoId);
    if (!row) return;
    setSaving(s => ({ ...s, [alunoId]: true }));
    await api.put(`/api/conceito-final/${alunoId}`, {
      pontos_extras: row.pontos_extras ?? null,
      nota_exame_final: row.nota_exame_final ?? null,
    });
    await load();
    setSaving(s => ({ ...s, [alunoId]: false }));
  }

  if (loading) return <div className="p-6 text-gray-500">Carregando...</div>;

  return (
    <div className="p-4 space-y-4">
      <h2 className="text-2xl font-bold text-gray-900">5º Conceito — Resumo Anual</h2>

      <div className="bg-white rounded-xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="border-collapse text-sm min-w-full">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="sticky-col-header px-2 py-3 text-xs font-semibold text-gray-600 border-r w-8">Nº</th>
                <th className="sticky-col-header px-3 py-3 text-left text-xs font-semibold text-gray-600 min-w-[12rem] border-r">Nome</th>
                <th className="px-2 py-3 text-center text-xs font-semibold text-gray-600 min-w-[4rem] bg-blue-50/40">1º Bim</th>
                <th className="px-2 py-3 text-center text-xs font-semibold text-gray-600 min-w-[4rem] bg-blue-50/40">2º Bim</th>
                <th className="px-2 py-3 text-center text-xs font-semibold text-gray-600 min-w-[4rem] bg-blue-50/40">3º Bim</th>
                <th className="px-2 py-3 text-center text-xs font-semibold text-gray-600 min-w-[4rem] bg-blue-50/40">4º Bim</th>
                <th className="px-2 py-3 text-center text-xs font-semibold text-gray-600 min-w-[4rem]">P.E.</th>
                <th className="px-2 py-3 text-center text-xs font-semibold text-gray-600 min-w-[4.5rem] bg-green-50/60">Méd.Anual</th>
                <th className="px-2 py-3 text-center text-xs font-semibold text-gray-600 min-w-[4rem]">Exame</th>
                <th className="px-2 py-3 text-center text-xs font-semibold text-gray-600 min-w-[4.5rem] bg-green-50/60">Méd.Final</th>
                <th className="px-2 py-3 text-center text-xs font-semibold text-gray-600 min-w-[3.5rem]">Faltas</th>
                <th className="px-2 py-3 text-center text-xs font-semibold text-gray-600 min-w-[6rem]">Situação</th>
                <th className="px-2 py-3 w-12"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map(r => (
                <tr key={r.aluno_id} className="hover:bg-gray-50/50">
                  <td className="sticky-col px-2 py-2 text-gray-400 text-xs text-center border-r">{r.numero}</td>
                  <td className="sticky-col px-3 py-2 font-medium text-gray-800 border-r whitespace-nowrap max-w-[200px] overflow-hidden text-ellipsis">
                    {r.nome}
                  </td>
                  {[1, 2, 3, 4].map(b => {
                    const v = r[`media_${b}bim`];
                    return (
                      <td key={b} className={`px-2 py-2 text-center text-sm bg-blue-50/20 ${mediaColor(v)}`}>
                        {fmt(v)}
                      </td>
                    );
                  })}
                  <td className="px-1 py-1 text-center">
                    <EditableCell
                      value={r.pontos_extras}
                      onChange={v => updateRow(r.aluno_id, 'pontos_extras', v)}
                      onBlur={() => saveRow(r.aluno_id)}
                    />
                  </td>
                  <td className={`px-2 py-2 text-center text-sm font-semibold bg-green-50/30 ${mediaColor(r.media_anual)}`}>
                    {fmt(r.media_anual)}
                  </td>
                  <td className="px-1 py-1 text-center">
                    <EditableCell
                      value={r.nota_exame_final}
                      onChange={v => updateRow(r.aluno_id, 'nota_exame_final', v)}
                      onBlur={() => saveRow(r.aluno_id)}
                    />
                  </td>
                  <td className={`px-2 py-2 text-center text-sm font-bold bg-green-50/30 ${mediaColor(r.media_final)}`}>
                    {fmt(r.media_final)}
                  </td>
                  <td className={`px-2 py-2 text-center text-sm ${r.total_faltas > 0 ? 'text-red-500 font-semibold' : 'text-gray-400'}`}>
                    {r.total_faltas}
                  </td>
                  <td className="px-2 py-2 text-center">
                    <Badge value={r.situacao} />
                  </td>
                  <td className="px-2 py-2 text-center">
                    {saving[r.aluno_id] && <span className="text-xs text-gray-400">⏳</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <p className="text-xs text-gray-400">
        P.E. = Pontos Extras (somado à Média Anual antes do Exame) · Alterações são salvas automaticamente ao sair do campo
      </p>
    </div>
  );
}
