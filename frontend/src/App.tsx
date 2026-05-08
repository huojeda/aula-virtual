import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Home from './pages/Home';

import LoginProfesor from './pages/LoginProfesor';
import DashboardProfesor from './pages/DashboardProfesor';
import DetalleRamo from './pages/DetalleRamo';
import GestionAlumnos from './pages/GestionAlumnos';
import DetalleUnidad from './pages/DetalleUnidad';
import CreadorPrueba from './pages/CreadorPrueba';
import ResultadosPrueba from './pages/ResultadosPrueba';

import LoginAlumno from './pages/LoginAlumno';
import DashboardAlumno from './pages/DashboardAlumno';
import DetalleRamoAlumno from './pages/DetalleRamoAlumno';
import DetalleUnidadAlumno from './pages/DetalleUnidadAlumno';
import CalendarioAlumno from './pages/CalendarioAlumno';

import ClaseCompartida from './pages/ClaseCompartida';
import RamoCompartido from './pages/RamoCompartido'; 
import UnidadCompartida from './pages/UnidadCompartida'; 

import Configuracion from './pages/Configuracion';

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
        <Route path="/resultados-prueba/:id" element={<ResultadosPrueba />} />

        <Route path="/acceso-alumno" element={<LoginAlumno />} />
        <Route path="/dashboard-alumno" element={<DashboardAlumno />} />
        <Route path="/alumno/ramo/:id" element={<DetalleRamoAlumno />} />
        <Route path="/alumno/unidad/:id" element={<DetalleUnidadAlumno />} />
        <Route path="/calendario-alumno" element={<CalendarioAlumno />} />
        

        <Route path="/ingresar-pin" element={<ClaseCompartida />} />
        <Route path="/compartido/ramo/:id" element={<RamoCompartido/>} />
        <Route path="/compartido/unidad/:id" element={<UnidadCompartida />} />
        
        <Route path="/configuracion" element={<Configuracion />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;