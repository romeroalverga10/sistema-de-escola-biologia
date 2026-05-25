import { Outlet, useParams, NavLink, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { api } from '../../api/client';

const navItems = [
  { to: '', label: 'Dashboard', icon: '📊' },
  { to: 'alunos', label: 'Alunos', icon: '👥' },
  { to: 'frequencia', label: 'Frequência', icon: '📋' },
  { to: 'notas', label: 'Notas', icon: '✏️' },
  { to: 'conceito', label: '5º Conceito', icon: '🏆' },
  { to: 'conteudo', label: 'Conteúdo', icon: '📖' },
  { to: 'ocorrencias', label: 'Ocorrências', icon: '⚠️' },
  { to: 'relatorios', label: 'Relatórios', icon: '📄' },
];

export default function TurmaLayout() {
  const { turmaId } = useParams();
  const navigate = useNavigate();
  const [turma, setTurma] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    api.get(`/api/turmas/${turmaId}`).then(setTurma).catch(() => {});
  }, [turmaId]);

  const turmaLabel = turma ? `${turma.serie} Série ${turma.turma} — EM` : '...';

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-green-800 text-white flex flex-col
        transform transition-transform duration-200
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0 md:flex
      `}>
        <div className="p-4 border-b border-green-700">
          <button
            onClick={() => navigate('/')}
            className="text-green-200 text-sm hover:text-white flex items-center gap-1 mb-2"
          >
            ← Todas as Turmas
          </button>
          <h1 className="font-bold text-lg leading-tight">{turmaLabel}</h1>
          {turma?.disciplina && (
            <p className="text-green-300 text-sm">{turma.disciplina}</p>
          )}
          {turma?.professor && (
            <p className="text-green-300 text-xs mt-1">{turma.professor}</p>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto py-2">
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to === '' ? `/turma/${turmaId}` : `/turma/${turmaId}/${item.to}`}
              end={item.to === ''}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 text-sm font-medium transition-colors
                ${isActive
                  ? 'bg-green-900 text-white border-r-4 border-green-300'
                  : 'text-green-200 hover:bg-green-700 hover:text-white'
                }`
              }
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar (mobile) */}
        <header className="md:hidden bg-green-800 text-white px-4 py-3 flex items-center gap-3 z-30 relative">
          <button
            onClick={() => setSidebarOpen(true)}
            className="p-1 rounded hover:bg-green-700"
          >
            ☰
          </button>
          <span className="font-semibold text-sm">{turmaLabel}</span>
        </header>

        <main className="flex-1 overflow-auto">
          <Outlet context={{ turma, setTurma }} />
        </main>
      </div>
    </div>
  );
}
