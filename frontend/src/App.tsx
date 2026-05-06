import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import LoginProfesor from './pages/LoginProfesor';
import LoginAlumno from './pages/LoginAlumno';
import ClaseCompartida from './pages/ClaseCompartida';

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Home />} />

        <Route path="/login-profesor" element={<LoginProfesor />} />

        <Route path="/acceso-alumno" element={<LoginAlumno />} />

        <Route path="/clase/:token" element={<ClaseCompartida />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;