import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/client';
import BimestreSelector from '../components/ui/BimestreSelector';

export default function Frequencia() {
  const { turmaId } = useParams();
  const [bimestre, setBimestre] = useState(1);
  const [alunos, setAlunos] = useState([]);
  const [datas, setDatas] = useState([]);
  const [registros, setRegistros] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [novaData, setNovaData] = useState('');
  const [showAddData, setShowAddData] = useState(false);
  const datasRef = useRef(datas);
  const registrosRef = useRef(registros);
  const timerRef = useRef(null);
  useEffect(() => { datasRef.current = datas; });
  useEffect(() => { registrosRef.current = registros; });

  const load = useCallback(async () => {
    setLoading(true);
    const [alunosData, freq] = await Promise.all([
      api.get(`/api/turmas/${turmaId}/alunos`),
      api.get(`/api/turmas/${turmaId}/frequencia/${bimestre}`),
    ]);
    setAlunos(alunosData);
    setDatas(freq.datas || []);

    const reg = { ...freq.registros };
    alunosData.forEach(a => {
      if (!reg[a.id]) reg[a.id] = (freq.datas || []).map(() => 'C');
    });
    setRegistros(reg);
    setDirty(false);
    setLoading(false);
  }, [turmaId, bimestre]);

  useEffect(() => { load(); }, [load]);

  async function save() {
    if (saving) return;
    setSaving(true);
    await api.post(`/api/turmas/${turmaId}/frequencia/${bimestre}`, {
      datas: datasRef.current,
      registros: registrosRef.current,
    });
    setDirty(false);
    setSaving(false);
  }

  function scheduleAutoSave() {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(save, 800);
  }

  function toggle(alunoId, idx) {
    setRegistros(prev => {
      const cur = [...(prev[alunoId] || [])];
      cur[idx] = cur[idx] === 'C' ? 'F' : 'C';
      return { ...prev, [alunoId]: cur };
    });
    setDirty(true);
    scheduleAutoSave();
  }

  function addData(date, dobrada = false) {
    if (!date) return;
    const newDatas = [...datas, date];
    const newReg = {};
    alunos.forEach(a => {
      newReg[a.id] = [...(registros[a.id] || Array(datas.length).fill('C')), 'C'];
    });
    setDatas(newDatas);
    setRegistros(newReg);
    setDirty(true);
    setShowAddData(false);
    setNovaData('');
    scheduleAutoSave();
  }

  function removeData(idx) {
    if (!confirm(`Remover coluna de data ${datas[idx]}?`)) return;
    const newDatas = datas.filter((_, i) => i !== idx);
    const newReg = {};
    alunos.forEach(a => {
      newReg[a.id] = (registros[a.id] || []).filter((_, i) => i !== idx);
    });
    setDatas(newDatas);
    setRegistros(newReg);
    setDirty(true);
    scheduleAutoSave();
  }

  function faltasBimestre(alunoId) {
    return (registros[alunoId] || []).filter(p => p === 'F').length;
  }

  function formatDate(d) {
    if (!d) return '';
    const [y, m, day] = d.split('-');
    return `${day}/${m}`;
  }

  if (loading) return <div className="p-6 text-gray-500">Carregando...</div>;

  return (
    <div className="p-4 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold text-gray-900">Frequência</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowAddData(!showAddData)}
            className="px-3 py-2 text-sm border border-green-600 text-green-700 rounded-lg hover:bg-green-50"
          >
            + Data
          </button>
          <span className="px-4 py-2 text-sm text-gray-400">
            {saving ? '💾 Salvando...' : dirty ? '⏳ Aguardando...' : '✓ Salvo'}
          </span>
        </div>
      </div>

      <BimestreSelector value={bimestre} onChange={b => { setBimestre(b); setDirty(false); }} />

      {showAddData && (
        <div className="bg-white border rounded-xl p-4 flex flex-wrap gap-3 items-end">
          <div>
            <label className="block text-xs text-gray-600 mb-1">Data da Aula</label>
            <input
              type="date"
              className="border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              value={novaData}
              onChange={e => setNovaData(e.target.value)}
            />
          </div>
          <button
            onClick={() => addData(novaData)}
            className="px-3 py-2 text-sm bg-green-700 text-white rounded-lg hover:bg-green-800"
          >
            Adicionar
          </button>
          <button
            onClick={() => addData(novaData, true)}
            className="px-3 py-2 text-sm border border-green-600 text-green-700 rounded-lg hover:bg-green-50"
            title="Adiciona a mesma data duas vezes (aula dobrada)"
          >
            + Dobrada
          </button>
        </div>
      )}

      {datas.length === 0 ? (
        <div className="bg-white rounded-xl border p-10 text-center text-gray-400">
          <p className="text-lg">Nenhuma data cadastrada</p>
          <p className="text-sm mt-1">Clique em "+ Data" para adicionar aulas</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="border-collapse text-sm">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="sticky-col-header px-3 py-2 text-left font-semibold text-gray-600 min-w-[2rem] border-r">Nº</th>
                  <th className="sticky-col-header px-3 py-2 text-left font-semibold text-gray-600 min-w-[14rem] border-r">Nome</th>
                  {datas.map((d, i) => (
                    <th key={i} className="px-2 py-2 text-center font-semibold text-gray-600 min-w-[3.5rem]">
                      <div className="flex flex-col items-center gap-1">
                        <span>{formatDate(d)}</span>
                        <button
                          onClick={() => removeData(i)}
                          className="text-red-300 hover:text-red-500 text-xs leading-none"
                          title="Remover coluna"
                        >×</button>
                      </div>
                    </th>
                  ))}
                  <th className="px-3 py-2 text-center font-semibold text-gray-600 min-w-[4rem] border-l bg-gray-100">Faltas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {alunos.map(a => (
                  <tr key={a.id} className="hover:bg-gray-50/50">
                    <td className="sticky-col px-3 py-2 text-gray-400 text-xs border-r">{a.numero}</td>
                    <td className="sticky-col px-3 py-2 font-medium text-gray-800 border-r whitespace-nowrap max-w-[200px] overflow-hidden text-ellipsis">
                      {a.nome}
                    </td>
                    {datas.map((_, i) => {
                      const p = (registros[a.id] || [])[i] ?? 'C';
                      return (
                        <td key={i} className="px-1 py-1 text-center">
                          <button
                            onClick={() => toggle(a.id, i)}
                            className={`w-9 h-8 rounded font-bold text-xs transition-colors
                              ${p === 'F'
                                ? 'bg-red-100 text-red-700 hover:bg-red-200 border border-red-300'
                                : 'bg-green-50 text-green-700 hover:bg-green-100 border border-green-200'
                              }`}
                          >
                            {p}
                          </button>
                        </td>
                      );
                    })}
                    <td className="px-3 py-2 text-center border-l bg-gray-50">
                      <span className={`font-bold text-sm ${faltasBimestre(a.id) > 0 ? 'text-red-600' : 'text-gray-400'}`}>
                        {faltasBimestre(a.id)}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-gray-50 border-t">
                <tr>
                  <td className="sticky-col-header px-3 py-2 border-r"></td>
                  <td className="sticky-col-header px-3 py-2 text-xs font-semibold text-gray-600 border-r">Faltas por Data</td>
                  {datas.map((_, i) => {
                    const faltas = alunos.filter(a => (registros[a.id] || [])[i] === 'F').length;
                    return (
                      <td key={i} className="px-2 py-2 text-center">
                        <span className={`text-xs font-bold ${faltas > 0 ? 'text-red-500' : 'text-gray-300'}`}>
                          {faltas || '—'}
                        </span>
                      </td>
                    );
                  })}
                  <td className="px-3 py-2 border-l bg-gray-100"></td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
