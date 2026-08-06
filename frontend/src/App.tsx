import { BrowserRouter, Routes, Route } from 'react-router-dom';

import LayoutPrincipal from './pages/LayoutPrincipal';

import Home from './pages/Home';

import Perfil from './pages/Perfil';

import LoginProfesor from './pages/LoginProfesor';
import RamosProfesor from './pages/RamosProfesor';
import DetalleRamo from './pages/DetalleRamo';
import GestionAlumnos from './pages/GestionAlumnos';
import DetalleUnidad from './pages/DetalleUnidad';
import CreadorPrueba from './pages/CreadorPrueba';
import ResultadosPrueba from './pages/ResultadosPrueba';

import LoginAlumno from './pages/LoginAlumno';
import RamosAlumno from './pages/RamosAlumno';
import DetalleRamoAlumno from './pages/DetalleRamoAlumno';
import DetalleUnidadAlumno from './pages/DetalleUnidadAlumno';

import ClaseCompartida from './pages/ClaseCompartida';
import RamoCompartido from './pages/RamoCompartido'; 
import UnidadCompartida from './pages/UnidadCompartida'; 

import Configuracion from './pages/Configuracion';

import Ayuda from './pages/Ayuda';
import QuienesSomos from './pages/QuienesSomos';
import NuestraHistoria from './pages/NuestraHistoria';
import Ubicacion from './pages/Ubicacion';
import Contacto from './pages/Contacto';
import BandejaMensajes from './pages/BandejaMensajes';
import MensajesAlumno from './pages/MensajesAlumno';

function App() {
  return (
    <BrowserRouter>
      <Routes>

        {/* =========================================
            RUTAS LIBRES (Sin barra lateral)
            Login, Landing, Detalles que necesitan pantalla completa
        ========================================= */}
        <Route path="/" element={<Home />} />

        <Route path="/login-profesor" element={<LoginProfesor />} />
        <Route path="/acceso-alumno" element={<LoginAlumno />} />
        <Route path="/ingresar-pin" element={<ClaseCompartida />} />

        <Route path="/quienes-somos" element={<QuienesSomos />} />
        <Route path="/historia" element={<NuestraHistoria />} />
        <Route path="/ubicacion" element={<Ubicacion />} />
        <Route path="/contacto" element={<Contacto />} />
        <Route path="/ayuda" element={<Ayuda />} />

        <Route path="/ramo/:id" element={<DetalleRamo />} />
        <Route path="/unidad/:id" element={<DetalleUnidad />} />
        <Route path="/unidad/:id/crear-prueba" element={<CreadorPrueba />} />
        <Route path="/resultados-prueba/:id" element={<ResultadosPrueba />} />

        <Route path="/alumno/ramo/:id" element={<DetalleRamoAlumno />} />
        <Route path="/alumno/unidad/:id" element={<DetalleUnidadAlumno />} />

        <Route path="/compartido/ramo/:id" element={<RamoCompartido />} />
        <Route path="/compartido/unidad/:id" element={<UnidadCompartida />} />


        {/* =========================================
            RUTAS DEL LAYOUT PRINCIPAL 
            (Llevan el menú lateral y la barra superior automáticamente)
        ========================================= */}
        <Route element={<LayoutPrincipal />}>
          
          {/* Rutas del Profesor */}
          <Route path="/alumnos-profesor" element={<GestionAlumnos />} />
          <Route path="/ramos-profesor" element={<RamosProfesor />} />
          <Route path="/profesor/mensajes" element={<BandejaMensajes />} />
          
          {/* Rutas del Alumno */}
          <Route path="/ramos-alumno" element={<RamosAlumno />} />
          <Route path="/alumno/mensajes" element={<MensajesAlumno />} />
          
          {/* Rutas Compartidas */}
          <Route path="/perfil" element={<Perfil />} />
          <Route path="/configuracion" element={<Configuracion />} />

        </Route>

      </Routes>
    </BrowserRouter>
  );
}

export default App;