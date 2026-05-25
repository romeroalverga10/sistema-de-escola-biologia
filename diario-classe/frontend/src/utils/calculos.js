// KEEP IN SYNC WITH backend/helpers/calculos.js

export function mediaSimples(nota) {
  const campos = [nota.t1, nota.t2, nota.avm, nota.avb, nota.pontos_extras];
  const vals = campos.filter(v => v !== null && v !== undefined && v !== '' && !isNaN(Number(v)));
  if (vals.length === 0) return null;
  return vals.reduce((a, b) => a + Number(b), 0) / vals.length;
}

export function mediaRecuperacao(ms, notaRecuperacao) {
  if (notaRecuperacao === null || notaRecuperacao === undefined || notaRecuperacao === '') return null;
  if (ms === null) return null;
  return (Number(ms) + Number(notaRecuperacao)) / 2;
}

export function mediaParcial(nota) {
  const ms = mediaSimples(nota);
  const mr = mediaRecuperacao(ms, nota.nota_recuperacao);
  return mr !== null ? mr : ms;
}

export function mediaArredondada(nota) {
  const mp = mediaParcial(nota);
  if (mp === null) return null;
  return Math.round(mp);
}

export function mediaAnual(notas) {
  const vals = notas
    .map(n => (n ? mediaParcial(n) : null))
    .filter(v => v !== null);
  if (vals.length === 0) return null;
  return vals.reduce((a, b) => a + b, 0) / vals.length;
}

export function mediaFinal(ma, pontosExtras, exame) {
  if (ma === null) return null;
  const ajustada = Number(ma) + (pontosExtras != null && pontosExtras !== '' ? Number(pontosExtras) : 0);
  if (exame !== null && exame !== undefined && exame !== '') {
    return (ajustada + Number(exame)) / 2;
  }
  return ajustada;
}

export function situacao(mf, totalFaltas, totalAulas) {
  if (mf === null) return '-';
  const pct = totalAulas > 0 ? totalFaltas / totalAulas : 0;
  if (pct > 0.25) return 'Reprovado por Falta';
  if (mf >= 7) return 'Aprovado';
  if (mf >= 5) return 'Em Exame';
  return 'Reprovado';
}

export function fmt(val, decimals = 1) {
  if (val === null || val === undefined) return '-';
  return Number(val).toFixed(decimals);
}
