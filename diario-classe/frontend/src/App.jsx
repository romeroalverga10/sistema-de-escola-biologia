import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import TurmaLayout from './components/layout/TurmaLayout';
import Home from './pages/Home';
import Dashboard from './pages/Dashboard';
import Alunos from './pages/Alunos';
import Frequencia from './pages/Frequencia';
import Notas from './pages/Notas';
import ConceitoFinal from './pages/ConceitoFinal';
import Conteudo from './pages/Conteudo';
import Ocorrencias from './pages/Ocorrencias';
import Relatorios from './pages/Relatorios';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/turma/:turmaId" element={<TurmaLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="alunos" element={<Alunos />} />
          <Route path="frequencia" element={<Frequencia />} />
          <Route path="notas" element={<Notas />} />
          <Route path="conceito" element={<ConceitoFinal />} />
          <Route path="conteudo" element={<Conteudo />} />
          <Route path="ocorrencias" element={<Ocorrencias />} />
          <Route path="relatorios" element={<Relatorios />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
