export default function BimestreSelector({ value, onChange }) {
  return (
    <div className="flex gap-2 flex-wrap">
      {[1, 2, 3, 4].map(b => (
        <button
          key={b}
          onClick={() => onChange(b)}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors
            ${value === b
              ? 'bg-green-700 text-white shadow-sm'
              : 'bg-white border border-gray-300 text-gray-700 hover:bg-green-50 hover:border-green-400'
            }`}
        >
          {b}º Bimestre
        </button>
      ))}
    </div>
  );
}
