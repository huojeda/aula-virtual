import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, FolderOpen, CheckCircle2, PlaySquare, FileText, ListChecks } from 'lucide-react';
import fondoImg from '../assets/Fondo.png';
import { supabase } from '../lib/supabase';

export default function DetalleRamoAlumno() {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const [nombreRamo, setNombreRamo] = useState("Cargando...");
  const [profesor, setProfesor] = useState("Profesor Titular");
  const [progresoGeneral, setProgresoGeneral] = useState(0);
  const [unidades, setUnidades] = useState<any[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const alumnoGuardado = localStorage.getItem('alumnoActivo');
    if (!alumnoGuardado) {
      navigate('/acceso-alumno');
      return;
    }
    const alumnoData = JSON.parse(alumnoGuardado);

    const fetchDatosRamo = async () => {
      try {
        // 1. Traemos el nombre del Ramo
        const { data: ramoData } = await supabase
          .from('ramos')
          .select('nombre')
          .eq('id', id)
          .single();
          
        if (ramoData) setNombreRamo(ramoData.nombre);

        // 2. Traemos las Unidades
        const { data: unidadesData, error } = await supabase
          .from('unidades')
          .select('*')
          .eq('ramo_id', id)
          .order('creado_at', { ascending: true });

        if (error) throw error;

        // Si no hay unidades, salimos temprano
        if (!unidadesData || unidadesData.length === 0) {
          setUnidades([]);
          setCargando(false);
          return;
        }

        const idsUnidades = unidadesData.map(u => u.id);

        // 3. Traemos TODOS los materiales de estas unidades
        const { data: materialesData } = await supabase
          .from('materiales')
          .select('id, unidad_id, categoria, tipo')
          .in('unidad_id', idsUnidades);

        // 4. Traemos TODOS los materiales que ESTE alumno ya vio
        const { data: progresoData } = await supabase
          .from('progreso_alumnos')
          .select('material_id')
          .eq('alumno_id', alumnoData.id);

        const idsVistos = (progresoData || []).map(p => p.material_id);

        // Variables para calcular el círculo gigante general
        let totalMaterialesRamo = 0;
        let totalVistosRamo = 0;

        // 5. Calculamos los porcentajes unidad por unidad
        const unidadesConResumen = unidadesData.map(u => {
          const matsUnidad = (materialesData || []).filter(m => m.unidad_id === u.id);
          
          // Clasificamos para los iconos
          const pdfs = matsUnidad.filter(m => m.categoria === 'guia' || m.categoria === 'presentacion' || m.categoria === 'pdf').length;
          const videos = matsUnidad.filter(m => m.categoria === 'video' || m.categoria === 'youtube').length;
          const pruebas = matsUnidad.filter(m => m.categoria === 'prueba' || m.tipo?.toLowerCase().includes('prueba')).length;

          // MATEMÁTICA DEL PROGRESO
          const totalArchivos = matsUnidad.length;
          const vistosArchivos = matsUnidad.filter(m => idsVistos.includes(m.id)).length;

          totalMaterialesRamo += totalArchivos;
          totalVistosRamo += vistosArchivos;

          let porcentaje = 0;
          let estado = 'en_curso';

          if (totalArchivos > 0) {
            porcentaje = Math.round((vistosArchivos / totalArchivos) * 100);
            if (porcentaje === 100) estado = 'completado';
          }

          return {
            id: u.id,
            titulo: u.titulo,
            estado: estado, 
            progreso: porcentaje,
            resumen: { pdfs, videos, pruebas }
          };
        });

        // Calculamos el círculo general de arriba
        if (totalMaterialesRamo > 0) {
          setProgresoGeneral(Math.round((totalVistosRamo / totalMaterialesRamo) * 100));
        } else {
          setProgresoGeneral(0);
        }

        setUnidades(unidadesConResumen);
      } catch (error) {
        console.error("Error cargando el ramo:", error);
      } finally {
        setCargando(false);
      }
    };

    fetchDatosRamo();
  }, [id, navigate]);

  return (
    <div className="min-h-screen flex flex-col font-sans text-stone-800 relative overflow-hidden" style={{ backgroundImage: `url(${fondoImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-stone-900/85 z-0"></div>

      <div className="z-10 w-full h-screen flex flex-col overflow-y-auto">
        
        {/* Header Superior */}
        <header className="bg-white/5 backdrop-blur-sm border-b border-white/10 px-8 py-5 flex items-center gap-4 sticky top-0 z-20">
          <Link to="/ramos-alumno" className="bg-white/10 p-2 rounded-xl text-white hover:bg-white/20 transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-[#fcf9f2] flex items-center gap-3">
              <BookOpen className="h-6 w-6 text-[#8b7355]" />
              {nombreRamo}
            </h1>
            <p className="text-sm text-stone-400 mt-1">Profesor: {profesor}</p>
          </div>
        </header>

        <div className="p-8 max-w-5xl mx-auto w-full">
          
          {/* Tarjeta de Progreso General */}
          <div className="bg-[#e8dccb]/90 backdrop-blur-md rounded-3xl p-8 mb-8 shadow-lg border border-[#e8dcc4] flex flex-col md:flex-row items-center gap-8">
            <div className="relative w-24 h-24 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path className="text-stone-300" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path 
                  className="text-[#8b7355] transition-all duration-1000 ease-out" 
                  strokeWidth="3" 
                  strokeDasharray={`${progresoGeneral}, 100`} 
                  stroke="currentColor" 
                  fill="none" 
                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
                />
              </svg>
              <span className="absolute text-xl font-bold text-stone-800">{progresoGeneral}%</span>
            </div>
            
            <div className="text-center md:text-left flex-1">
              <h2 className="text-2xl font-bold text-stone-800 mb-2">Tu progreso en este ramo</h2>
              <p className="text-stone-600 font-medium">
                {progresoGeneral === 100 
                  ? "¡Felicidades! Has completado todo el material de este ramo." 
                  : progresoGeneral > 50 
                    ? "¡Vas por la mitad! Sigue así, estás avanzando súper rápido."
                    : "Estás comenzando. Revisa las unidades disponibles para avanzar."}
              </p>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-[#fcf9f2] mb-6">Unidades de Estudio</h2>

          {/* Lista de Unidades */}
          {cargando ? (
            <p className="text-stone-400 text-center py-10 animate-pulse font-medium">Calculando tu progreso...</p>
          ) : unidades.length === 0 ? (
            <div className="bg-[#e8dccb]/50 border border-dashed border-[#8b7355]/30 rounded-3xl p-10 text-center">
              <FolderOpen className="h-12 w-12 text-[#8b7355]/50 mx-auto mb-4" />
              <p className="text-stone-600 font-medium text-lg">Aún no hay unidades en este ramo.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5">
              {unidades.map((unidad) => {
                const isBloqueado = unidad.estado === 'bloqueado';
                const isCompletado = unidad.estado === 'completado';
                
                return (
                  <div 
                    key={unidad.id} 
                    onClick={() => !isBloqueado && navigate(`/alumno/unidad/${unidad.id}`)}
                    className={`rounded-3xl p-6 border transition-all ${
                      isBloqueado 
                        ? 'bg-stone-800/60 backdrop-blur-md border-stone-700/50 opacity-75 cursor-not-allowed' 
                        : 'bg-white/90 hover:bg-white border-[#e8dcc4] shadow-lg cursor-pointer hover:-translate-y-1'
                    }`}
                  >
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                      
                      <div className="flex items-center gap-5">
                        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner ${
                          isBloqueado ? 'bg-stone-700 text-stone-500' : 
                          isCompletado ? 'bg-emerald-100 text-emerald-600' : 
                          'bg-[#8b7355]/20 text-[#8b7355]'
                        }`}>
                          {isCompletado ? <CheckCircle2 className="h-7 w-7" /> : <FolderOpen className="h-7 w-7" />}
                        </div>
                        
                        <div>
                          <h3 className={`font-bold text-xl mb-1 ${isBloqueado ? 'text-stone-400' : 'text-stone-800'}`}>
                            {unidad.titulo}
                          </h3>
                          
                          {!isBloqueado && (
                            <div className="flex items-center gap-3 mt-2">
                              {unidad.resumen.pdfs > 0 && (
                                <span className="flex items-center gap-1 text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-md">
                                  <FileText className="h-3.5 w-3.5" /> {unidad.resumen.pdfs} Docs
                                </span>
                              )}
                              {unidad.resumen.videos > 0 && (
                                <span className="flex items-center gap-1 text-xs font-bold text-red-600 bg-red-50 px-2 py-1 rounded-md">
                                  <PlaySquare className="h-3.5 w-3.5" /> {unidad.resumen.videos} Videos
                                </span>
                              )}
                              {unidad.resumen.pruebas > 0 && (
                                <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
                                  <ListChecks className="h-3.5 w-3.5" /> {unidad.resumen.pruebas} Pruebas
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="md:w-48">
                        {isBloqueado ? (
                          <div className="text-right">
                            <span className="text-xs font-bold text-stone-500 uppercase tracking-wider bg-stone-700/50 px-3 py-1.5 rounded-lg">
                              Aún sin contenido
                            </span>
                          </div>
                        ) : (
                          <div>
                            <div className="flex justify-between text-xs font-bold mb-1.5">
                              <span className={isCompletado ? 'text-emerald-600' : 'text-[#8b7355]'}>
                                {isCompletado ? '¡Completado!' : 'En Curso'}
                              </span>
                              <span className="text-stone-500">{unidad.progreso}%</span>
                            </div>
                            <div className="w-full bg-stone-200 rounded-full h-2 overflow-hidden">
                              <div 
                                className={`h-2 rounded-full transition-all duration-1000 ${isCompletado ? 'bg-emerald-500' : 'bg-[#8b7355]'}`} 
                                style={{ width: `${unidad.progreso}%` }}
                              ></div>
                            </div>
                          </div>
                        )}
                      </div>

                    </div>
                  </div>
                );
              })}
            </div>
          )}

        </div>
      </div>
    </div>
  );
}