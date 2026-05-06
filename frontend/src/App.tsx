import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Home from './pages/Home';

import LoginProfesor from './pages/LoginProfesor';
import DashboardProfesor from './pages/DashboardProfesor';
import DetalleRamo from './pages/DetalleRamo';
import GestionAlumnos from './pages/GestionAlumnos';
import DetalleUnidad from './pages/DetalleUnidad';
import CreadorPrueba from './pages/CreadorPrueba';

import LoginAlumno from './pages/LoginAlumno';

import ClaseCompartida from './pages/ClaseCompartida';



function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Home />} />

        <Route path="/login-profesor" element={<LoginProfesor />} />
        <Route path="/dashboard-profesor" element={<DashboardProfesor />} />
        <Route path="/ramo/:id" element={<DetalleRamo />} />
        <Route path="/unidad/:id" element={<DetalleUnidad />} />
        <Route path="/unidad/:id/crear-prueba" element={<CreadorPrueba />} />
        <Route path="/alumnos-profesor" element={<GestionAlumnos />} />

        <Route path="/acceso-alumno" element={<LoginAlumno />} />

        <Route path="/clase/:token" element={<ClaseCompartida />} />

        

      </Routes>
    </BrowserRouter>
  );
}

export default App;