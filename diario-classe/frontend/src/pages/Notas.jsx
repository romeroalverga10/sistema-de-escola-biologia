import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client';
import BimestreSelector from '../components/ui/BimestreSelector';
import { mediaSimples, mediaParcial, mediaArredondada } from '../utils/calculos';

function parseVal(v) {
  if (v === '' || v === null || v === undefined) return null;
  const n = parseFloat(v);
  return isNaN(n) ? null : n;
}

function NotaInput({ value, onChange, onBlur }) {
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

function mediaColor(v) {
  if (v === null) return 'text-gray-400';
  if (v >= 7) return 'text-green-600 font-bold';
  if (v >= 5) return 'text-yellow-600 font-bold';
  return 'text-red-600 font-bold';
}

export default function Notas() {
  const { turmaId } = useParams();
  const [bimestre, setBimestre] = useState(1);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const rowsRef = useRef(rows);
  const timerRef = useRef(null);
  useEffect(() => { rowsRef.current = rows; });

  const load = useCallback(async () => {
    setLoading(true);
    const data = await api.get(`/api/turmas/${turmaId}/notas/${bimestre}`);
    setRows(data);
    setDirty(false);
    setLoading(false);
  }, [turmaId, bimestre]);

  useEffect(() => { load(); }, [load]);

  async function save() {
    if (saving) return;
    setSaving(true);
    await api.post(`/api/turmas/${turmaId}/notas/${bimestre}`, rowsRef.current);
    setDirty(false);
    setSaving(false);
  }

  function scheduleAutoSave() {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(save, 800);
  }

  function updateRow(alunoId, field, val) {
    setRows(prev => prev.map(r =>
      r.aluno_id === alunoId ? { ...r, [field]: parseVal(val) } : r
    ));
    setDirty(true);
    scheduleAutoSave();
  }

  if (loading) return <div className="p-6 text-gray-500">Carregando...</div>;

  const cols = [
    { key: 'pontos_extras', label: 'P.E.' },
    { key: 't1', label: 'T.1' },
    { key: 't2', label: 'T.2' },
    { key: 'avm', label: 'AVM' },
    { key: 'avb', label: 'AVB' },
    { key: 'nota_recuperacao', label: 'Rec.' },
  ];

  return (
    <div className="p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-gray-900">Notas</h2>
        <span className="px-4 py-2 text-sm text-gray-400">
          {saving ? '💾 Salvando...' : dirty ? '⏳ Aguardando...' : '✓ Salvo'}
        </span>
      </div>

      <BimestreSelector value={bimestre} onChange={b => { setBimestre(b); setDirty(false); }} />

      <div className="bg-white rounded-xl border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="border-collapse text-sm min-w-full">
            <thead>
              <tr className="bg-gray-50 border-b">
                <th className="sticky-col-header px-2 py-3 text-left text-xs font-semibold text-gray-600 w-8 border-r">Nº</th>
                <th className="sticky-col-header px-3 py-3 text-left text-xs font-semibold text-gray-600 min-w-[12rem] border-r">Nome</th>
                {cols.map(c => (
                  <th key={c.key} className="px-2 py-3 text-center text-xs font-semibold text-gray-600 min-w-[4.5rem]">
                    {c.label}
                  </th>
                ))}
                <th className="px-2 py-3 text-center text-xs font-semibold text-gray-600 min-w-[4rem] bg-blue-50/50">Méd.S</th>
                <th className="px-2 py-3 text-center text-xs font-semibold text-gray-600 min-w-[4rem] bg-blue-50/50">Méd.P</th>
                <th className="px-2 py-3 text-center text-xs font-semibold text-gray-600 min-w-[3.5rem] bg-blue-50/50">M.Arr</th>
                <th className="px-2 py-3 text-center text-xs font-semibold text-gray-600 min-w-[3.5rem]">Faltas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {rows.map(r => {
                const ms = mediaSimples(r);
                const mp = mediaParcial(r);
                const ma = mediaArredondada(r);
                return (
                  <tr key={r.aluno_id} className="hover:bg-gray-50/50">
                    <td className="sticky-col px-2 py-2 text-gray-400 text-xs text-center border-r">{r.numero ?? ''}</td>
                    <td className="sticky-col px-3 py-2 font-medium text-gray-800 border-r whitespace-nowrap max-w-[200px] overflow-hidden text-ellipsis">
                      {r.nome}
                    </td>
                    {cols.map(c => (
                      <td key={c.key} className="px-1 py-1 text-center">
                        <NotaInput
                          value={r[c.key]}
                          onChange={v => updateRow(r.aluno_id, c.key, v)}
                          onBlur={() => {}}
                        />
                      </td>
                    ))}
                    <td className={`px-2 py-2 text-center text-sm bg-blue-50/30 ${mediaColor(ms)}`}>
                      {ms !== null ? ms.toFixed(1) : '—'}
                    </td>
                    <td className={`px-2 py-2 text-center text-sm bg-blue-50/30 ${mediaColor(mp)}`}>
                      {mp !== null ? mp.toFixed(1) : '—'}
                    </td>
                    <td className={`px-2 py-2 text-center text-sm bg-blue-50/30 ${mediaColor(ma)}`}>
                      {ma !== null ? ma : '—'}
                    </td>
                    <td className={`px-2 py-2 text-center text-sm ${(r.faltas_bimestre || 0) > 0 ? 'text-red-500 font-semibold' : 'text-gray-400'}`}>
                      {r.faltas_bimestre || 0}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="text-xs text-gray-400">
        P.E. = Pontos Extras · T.1/T.2 = Trabalhos · AVM/AVB = Avaliações · Rec. = Recuperação
        · Méd.S = Média Simples · Méd.P = Média Parcial · M.Arr = Média Arredondada
      </div>
    </div>
  );
}
