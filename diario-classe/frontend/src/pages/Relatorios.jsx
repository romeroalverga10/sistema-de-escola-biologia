import { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useOutletContext } from 'react-router-dom';
import { useReactToPrint } from 'react-to-print';
import { api } from '../api/client';
import BimestreSelector from '../components/ui/BimestreSelector';
import { mediaParcial, mediaAnual, mediaFinal, situacao, fmt } from '../utils/calculos';

// ─── Print: Lista de Chamada ────────────────────────────────────────────────
function ListaChamadaPrint({ turma, alunos, datas, registros, bimestre }, ref) {
  function formatDate(d) {
    if (!d) return '';
    const [y, m, day] = d.split('-');
    return `${day}/${m}`;
  }

  return (
    <div ref={ref} className="p-6 text-xs font-sans" style={{ minWidth: 800 }}>
      <div className="text-center mb-4">
        <h1 className="text-base font-bold">DIÁRIO DE CLASSE — LISTA DE CHAMADA</h1>
        {turma && (
          <p className="text-sm mt-1">
            {turma.serie} Série {turma.turma} — {turma.disciplina} — {turma.ano} — {bimestre}º Bimestre
          </p>
        )}
        {turma?.professor && <p className="text-sm">Prof(a): {turma.professor}</p>}
      </div>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr style={{ background: '#f0fdf4' }}>
            <th style={th}>Nº</th>
            <th style={{ ...th, textAlign: 'left', minWidth: 180 }}>Nome</th>
            {datas.map((d, i) => (
              <th key={i} style={{ ...th, minWidth: 28 }}>{formatDate(d)}</th>
            ))}
            <th style={th}>Faltas</th>
          </tr>
        </thead>
        <tbody>
          {alunos.map(a => {
            const faltas = (registros[a.id] || []).filter(p => p === 'F').length;
            return (
              <tr key={a.id}>
                <td style={td}>{a.numero}</td>
                <td style={{ ...td, textAlign: 'left' }}>{a.nome}</td>
                {datas.map((_, i) => {
                  const p = (registros[a.id] || [])[i] ?? 'C';
                  return (
                    <td key={i} style={{ ...td, background: p === 'F' ? '#fee2e2' : undefined, fontWeight: p === 'F' ? 'bold' : undefined, color: p === 'F' ? '#b91c1c' : undefined }}>
                      {p}
                    </td>
                  );
                })}
                <td style={{ ...td, fontWeight: 'bold', color: faltas > 0 ? '#b91c1c' : undefined }}>{faltas}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
const ListaChamadaPrintRef = ({ turma, alunos, datas, registros, bimestre, printRef }) => (
  <ListaChamadaPrint turma={turma} alunos={alunos} datas={datas} registros={registros} bimestre={bimestre} ref={printRef} />
);

// ─── Print: Boletim Individual ───────────────────────────────────────────────
function BoletimPrint({ turma, conceito }, ref) {
  const bimestres = [1, 2, 3, 4];
  return (
    <div ref={ref} className="p-8 text-xs font-sans" style={{ maxWidth: 700 }}>
      <div className="text-center mb-6">
        <h1 className="text-lg font-bold">BOLETIM INDIVIDUAL</h1>
        {turma && (
          <p className="text-sm mt-1">{turma.serie} Série {turma.turma} — {turma.disciplina} — {turma.ano}</p>
        )}
      </div>
      {conceito.map(c => (
        <div key={c.aluno_id} style={{ pageBreakAfter: 'always', marginBottom: 24 }}>
          <p style={{ fontWeight: 'bold', fontSize: 12, marginBottom: 8, borderBottom: '1px solid #ccc', paddingBottom: 4 }}>
            {c.numero}. {c.nome}
          </p>
          <table style={{ borderCollapse: 'collapse', width: '100%', marginBottom: 8 }}>
            <thead>
              <tr style={{ background: '#f0fdf4' }}>
                <th style={th}>Bimestre</th>
                <th style={th}>Média Parcial</th>
                <th style={th}>Faltas</th>
              </tr>
            </thead>
            <tbody>
              {bimestres.map(b => (
                <tr key={b}>
                  <td style={td}>{b}º Bimestre</td>
                  <td style={td}>{fmt(c[`media_${b}bim`])}</td>
                  <td style={td}>—</td>
                </tr>
              ))}
            </tbody>
          </table>
          <table style={{ borderCollapse: 'collapse', width: '100%' }}>
            <tbody>
              <tr>
                <td style={{ ...td, fontWeight: 'bold' }}>Média Anual</td>
                <td style={td}>{fmt(c.media_anual)}</td>
                <td style={{ ...td, fontWeight: 'bold' }}>Pontos Extras</td>
                <td style={td}>{fmt(c.pontos_extras) === '-' ? '—' : fmt(c.pontos_extras)}</td>
              </tr>
              <tr>
                <td style={{ ...td, fontWeight: 'bold' }}>Nota Exame</td>
                <td style={td}>{c.nota_exame_final != null ? fmt(c.nota_exame_final) : '—'}</td>
                <td style={{ ...td, fontWeight: 'bold' }}>Média Final</td>
                <td style={{ ...td, fontWeight: 'bold', color: (c.media_final ?? 0) >= 7 ? '#15803d' : '#b91c1c' }}>
                  {fmt(c.media_final)}
                </td>
              </tr>
              <tr>
                <td style={{ ...td, fontWeight: 'bold' }}>Total de Faltas</td>
                <td style={td}>{c.total_faltas}</td>
                <td style={{ ...td, fontWeight: 'bold' }}>Situação</td>
                <td style={{ ...td, fontWeight: 'bold', color: c.situacao === 'Aprovado' ? '#15803d' : '#b91c1c' }}>
                  {c.situacao}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
const BoletimPrintRef = ({ turma, conceito, printRef }) => (
  <BoletimPrint turma={turma} conceito={conceito} ref={printRef} />
);

const th = { border: '1px solid #d1d5db', padding: '4px 8px', textAlign: 'center', background: '#f9fafb' };
const td = { border: '1px solid #d1d5db', padding: '4px 8px', textAlign: 'center' };

// ─── Main component ──────────────────────────────────────────────────────────
export default function Relatorios() {
  const { turmaId } = useParams();
  const { turma } = useOutletContext();
  const [bimestre, setBimestre] = useState(1);
  const [alunos, setAlunos] = useState([]);
  const [datas, setDatas] = useState([]);
  const [registros, setRegistros] = useState({});
  const [conceito, setConceito] = useState([]);
  const [loadingFreq, setLoadingFreq] = useState(false);
  const [loadingBoletim, setLoadingBoletim] = useState(false);

  const listaPrintRef = useRef();
  const boletimPrintRef = useRef();

  const loadFreq = useCallback(async () => {
    setLoadingFreq(true);
    const [aData, freq] = await Promise.all([
      api.get(`/api/turmas/${turmaId}/alunos`),
      api.get(`/api/turmas/${turmaId}/frequencia/${bimestre}`),
    ]);
    setAlunos(aData);
    setDatas(freq.datas || []);
    const reg = { ...freq.registros };
    aData.forEach(a => {
      if (!reg[a.id]) reg[a.id] = (freq.datas || []).map(() => 'C');
    });
    setRegistros(reg);
    setLoadingFreq(false);
  }, [turmaId, bimestre]);

  const loadBoletim = useCallback(async () => {
    setLoadingBoletim(true);
    const data = await api.get(`/api/turmas/${turmaId}/conceito-final`);
    setConceito(data);
    setLoadingBoletim(false);
  }, [turmaId]);

  useEffect(() => { loadFreq(); }, [loadFreq]);
  useEffect(() => { loadBoletim(); }, [loadBoletim]);

  const printLista = useReactToPrint({ contentRef: listaPrintRef });
  const printBoletim = useReactToPrint({ contentRef: boletimPrintRef });

  return (
    <div className="p-4 space-y-6">
      <h2 className="text-2xl font-bold text-gray-900">Relatórios</h2>

      {/* Lista de Chamada */}
      <div className="bg-white rounded-xl border p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-800">📋 Lista de Chamada</h3>
            <p className="text-xs text-gray-500 mt-1">Frequência completa do bimestre selecionado</p>
          </div>
          <button
            onClick={printLista}
            disabled={loadingFreq}
            className="px-4 py-2 text-sm bg-green-700 text-white rounded-lg hover:bg-green-800 disabled:opacity-40"
          >
            🖨️ Imprimir / PDF
          </button>
        </div>
        <BimestreSelector value={bimestre} onChange={setBimestre} />
      </div>

      {/* Boletim */}
      <div className="bg-white rounded-xl border p-5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold text-gray-800">📄 Boletim Individual</h3>
            <p className="text-xs text-gray-500 mt-1">Resumo de todos os alunos com médias e situação final</p>
          </div>
          <button
            onClick={printBoletim}
            disabled={loadingBoletim}
            className="px-4 py-2 text-sm bg-green-700 text-white rounded-lg hover:bg-green-800 disabled:opacity-40"
          >
            🖨️ Imprimir / PDF
          </button>
        </div>
      </div>

      {/* Hidden print areas */}
      <div className="hidden">
        <div ref={listaPrintRef} className="p-6 text-xs font-sans" style={{ minWidth: 800 }}>
          <div className="text-center mb-4">
            <h1 className="text-base font-bold">DIÁRIO DE CLASSE — LISTA DE CHAMADA</h1>
            {turma && (
              <p className="text-sm mt-1">
                {turma.serie} Série {turma.turma} — {turma.disciplina} — {turma.ano} — {bimestre}º Bimestre
              </p>
            )}
            {turma?.professor && <p className="text-sm">Prof(a): {turma.professor}</p>}
          </div>
          <table style={{ borderCollapse: 'collapse', width: '100%' }}>
            <thead>
              <tr style={{ background: '#f0fdf4' }}>
                <th style={th}>Nº</th>
                <th style={{ ...th, textAlign: 'left', minWidth: 180 }}>Nome</th>
                {datas.map((d, i) => {
                  const [y, m, day] = d.split('-');
                  return <th key={i} style={{ ...th, minWidth: 28 }}>{`${day}/${m}`}</th>;
                })}
                <th style={th}>Faltas</th>
              </tr>
            </thead>
            <tbody>
              {alunos.map(a => {
                const faltas = (registros[a.id] || []).filter(p => p === 'F').length;
                return (
                  <tr key={a.id}>
                    <td style={td}>{a.numero}</td>
                    <td style={{ ...td, textAlign: 'left' }}>{a.nome}</td>
                    {datas.map((_, i) => {
                      const p = (registros[a.id] || [])[i] ?? 'C';
                      return (
                        <td key={i} style={{ ...td, background: p === 'F' ? '#fee2e2' : undefined, fontWeight: p === 'F' ? 'bold' : undefined, color: p === 'F' ? '#b91c1c' : undefined }}>
                          {p}
                        </td>
                      );
                    })}
                    <td style={{ ...td, fontWeight: 'bold', color: faltas > 0 ? '#b91c1c' : undefined }}>{faltas}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div ref={boletimPrintRef} className="p-8 text-xs font-sans" style={{ maxWidth: 700 }}>
          <div className="text-center mb-6">
            <h1 className="text-lg font-bold">BOLETIM INDIVIDUAL</h1>
            {turma && <p className="text-sm mt-1">{turma.serie} Série {turma.turma} — {turma.disciplina} — {turma.ano}</p>}
          </div>
          {conceito.map(c => (
            <div key={c.aluno_id} style={{ pageBreakAfter: 'always', marginBottom: 24 }}>
              <p style={{ fontWeight: 'bold', fontSize: 12, marginBottom: 8, borderBottom: '1px solid #ccc', paddingBottom: 4 }}>
                {c.numero}. {c.nome}
              </p>
              <table style={{ borderCollapse: 'collapse', width: '100%', marginBottom: 8 }}>
                <thead>
                  <tr style={{ background: '#f0fdf4' }}>
                    <th style={th}>Bimestre</th><th style={th}>Média Parcial</th><th style={th}>Faltas</th>
                  </tr>
                </thead>
                <tbody>
                  {[1, 2, 3, 4].map(b => (
                    <tr key={b}>
                      <td style={td}>{b}º Bimestre</td>
                      <td style={td}>{fmt(c[`media_${b}bim`])}</td>
                      <td style={td}>—</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <table style={{ borderCollapse: 'collapse', width: '100%' }}>
                <tbody>
                  <tr>
                    <td style={{ ...td, fontWeight: 'bold' }}>Média Anual</td><td style={td}>{fmt(c.media_anual)}</td>
                    <td style={{ ...td, fontWeight: 'bold' }}>Pontos Extras</td>
                    <td style={td}>{c.pontos_extras != null ? fmt(c.pontos_extras) : '—'}</td>
                  </tr>
                  <tr>
                    <td style={{ ...td, fontWeight: 'bold' }}>Nota Exame</td>
                    <td style={td}>{c.nota_exame_final != null ? fmt(c.nota_exame_final) : '—'}</td>
                    <td style={{ ...td, fontWeight: 'bold' }}>Média Final</td>
                    <td style={{ ...td, fontWeight: 'bold', color: (c.media_final ?? 0) >= 7 ? '#15803d' : '#b91c1c' }}>{fmt(c.media_final)}</td>
                  </tr>
                  <tr>
                    <td style={{ ...td, fontWeight: 'bold' }}>Total Faltas</td><td style={td}>{c.total_faltas}</td>
                    <td style={{ ...td, fontWeight: 'bold' }}>Situação</td>
                    <td style={{ ...td, fontWeight: 'bold', color: c.situacao === 'Aprovado' ? '#15803d' : '#b91c1c' }}>{c.situacao}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
