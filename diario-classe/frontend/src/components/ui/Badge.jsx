const configs = {
  ativo:      { bg: 'bg-green-100',  text: 'text-green-800',  label: 'Ativo' },
  transferido:{ bg: 'bg-red-100',    text: 'text-red-800',    label: 'Transferido' },
  remanejado: { bg: 'bg-blue-100',   text: 'text-blue-800',   label: 'Remanejado' },
  substitutiva:{ bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Av. Substitutiva' },
  Aprovado:   { bg: 'bg-green-100',  text: 'text-green-800',  label: 'Aprovado' },
  'Em Exame': { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Em Exame' },
  Reprovado:  { bg: 'bg-red-100',    text: 'text-red-800',    label: 'Reprovado' },
  'Reprovado por Falta': { bg: 'bg-red-100', text: 'text-red-800', label: 'Rep. por Falta' },
};

export default function Badge({ value }) {
  const cfg = configs[value] || { bg: 'bg-gray-100', text: 'text-gray-600', label: value };
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${cfg.bg} ${cfg.text}`}>
      {cfg.label}
    </span>
  );
}
