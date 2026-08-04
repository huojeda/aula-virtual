import { useEffect, useState } from 'react';
import { BookOpen, Search, User, GraduationCap, Building, MapPin, FileText, MessageSquare, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export default function RamosAlumno() {
  const navigate = useNavigate();
  const [alumno, setAlumno] = useState<any>(null);
  const [ramosInscritos, setRamosInscritos] = useState<any[]>([]);
  
  // Estado para el perfil del profesor
  const [perfilProfesor, setPerfilProfesor] = useState<any>(null);
  const [cargando, setCargando] = useState(true);

  // NUEVOS ESTADOS: Sistema de Mensajería
  const [mostrarModalMsj, setMostrarModalMsj] = useState(false);
  const [asuntoMsj, setAsuntoMsj] = useState('');
  const [contenidoMsj, setContenidoMsj] = useState('');
  const [enviandoMsj, setEnviandoMsj] = useState(false);

  useEffect(() => {
    const alumnoGuardado = localStorage.getItem('alumnoActivo');
    if (!alumnoGuardado) return;

    const alumnoData = JSON.parse(alumnoGuardado);
    setAlumno(alumnoData);

    const fetchRamosYProfesor = async () => {
      try {
        const { data: ramosData, error: ramosError } = await supabase
          .from('alumnos_ramos')
          .select(`ramo_id, ramos (id, nombre, profesor_id)`)
          .eq('alumno_id', alumnoData.id);

        if (ramosError) throw ramosError;

        const ramosMapeados = (ramosData || []).map((insc: any) => ({
          id: insc.ramos?.id,
          nombre: insc.ramos?.nombre || 'Ramo sin nombre',
          profesor_id: insc.ramos?.profesor_id,
          profesor: 'Profesor Titular', 
          progreso: 0 
        })).filter((r: any) => r.id); 

        if (ramosMapeados.length > 0 && ramosMapeados[0].profesor_id) {
            const { data: perfilData, error: perfilError } = await supabase
                .from('perfiles')
                .select('*')
                .eq('id', ramosMapeados[0].profesor_id)
                .single();
            
            if (perfilData && !perfilError) {
                setPerfilProfesor(perfilData);
            }
        }

        const idsRamos = ramosMapeados.map((r: any) => r.id);

        if (idsRamos.length > 0) {
          const { data: unidadesData } = await supabase
            .from('unidades')
            .select('id, ramo_id')
            .in('ramo_id', idsRamos);

          const idsUnidades = (unidadesData || []).map((u: any) => u.id);

          let materialesData: any[] = [];
          if (idsUnidades.length > 0) {
            const { data } = await supabase
              .from('materiales')
              .select('id, unidad_id')
              .in('unidad_id', idsUnidades);
            materialesData = data || [];
          }

          const { data: progresoData } = await supabase
            .from('progreso_alumnos')
            .select('material_id')
            .eq('alumno_id', alumnoData.id);

          const idsVistos = (progresoData || []).map((p: any) => p.material_id);

          const ramosConProgreso = ramosMapeados.map((ramo: any) => {
            const unidadesDelRamo = (unidadesData || []).filter((u: any) => u.ramo_id === ramo.id).map((u: any) => u.id);
            const materialesDelRamo = materialesData.filter((m: any) => unidadesDelRamo.includes(m.unidad_id));
            
            const totalMateriales = materialesDelRamo.length;
            const vistosMateriales = materialesDelRamo.filter((m: any) => idsVistos.includes(m.id)).length;

            let porcentaje = 0;
            if (totalMateriales > 0) {
              porcentaje = Math.round((vistosMateriales / totalMateriales) * 100);
            }

            return {
              ...ramo,
              progreso: porcentaje 
            };
          });

          setRamosInscritos(ramosConProgreso);
        } else {
          setRamosInscritos([]);
        }

      } catch (error) {
        console.error("Error cargando los ramos y perfil:", error);
      } finally {
        setCargando(false);
      }
    };
    
    fetchRamosYProfesor();
  }, []);

  // NUEVA FUNCIÓN: Enviar Mensaje a Supabase
  const manejarEnvioMensaje = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnviandoMsj(true);

    if (!alumno || !perfilProfesor) {
      alert("Error: Faltan datos del alumno o profesor.");
      setEnviandoMsj(false);
      return;
    }

    const { error } = await supabase
      .from('mensajes')
      .insert([
        {
          remitente_id: alumno.id,
          remitente_nombre: alumno.nombre || 'Alumno',
          destinatario_id: perfilProfesor.id,
          asunto: asuntoMsj,
          contenido: contenidoMsj
        }
      ]);

    if (error) {
      console.error("Error al enviar mensaje:", error);
      alert("Hubo un error al conectar con el servidor.");
    } else {
      alert("¡Mensaje enviado con éxito al profesor!");
      setAsuntoMsj('');
      setContenidoMsj('');
      setMostrarModalMsj(false);
    }
    
    setEnviandoMsj(false);
  };

  if (!alumno) return null;

  const iniciales = alumno.nombre ? alumno.nombre.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() : 'AL';

  return (
    <div className="p-4 md:p-8 max-w-6xl mx-auto w-full animate-in fade-in duration-300">
      
      {/* Buscador */}
      <div className="mb-8 relative w-full sm:w-auto">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
        <input type="text" placeholder="Buscar mi ramo..." className="pl-10 pr-4 py-2.5 border border-white/20 rounded-xl bg-stone-900/50 text-white placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#8b7355] w-full sm:w-64 text-sm transition-all backdrop-blur-md"/>
      </div>

      {/* Tarjeta del Profesor */}
      {perfilProfesor && (
        <div className="bg-[#e8dccb]/90 backdrop-blur-md p-6 md:p-8 rounded-3xl shadow-lg border border-[#e8dcc4] mb-10">
          <h3 className="text-sm font-bold text-[#8b7355] uppercase tracking-wider border-b border-stone-300/50 pb-2 mb-4 flex items-center gap-2">
             <User className="h-4 w-4" /> Sobre tu Profesor
          </h3>
          
          <div className="flex flex-col md:flex-row gap-6 md:gap-10">
            <div className="flex-1 space-y-4">
              <div>
                <p className="font-bold text-stone-800 text-2xl">
                  {perfilProfesor.nombre_completo || 'Profesor'}
                </p>
                {perfilProfesor.titulo && (
                  <p className="text-stone-600 font-medium flex items-center gap-2 mt-1">
                    <GraduationCap className="h-4 w-4 text-[#8b7355]" /> {perfilProfesor.titulo}
                  </p>
                )}
              </div>

              {(perfilProfesor.institucion || perfilProfesor.ciudad) && (
                <div className="flex flex-wrap gap-4 pt-2">
                  {perfilProfesor.institucion && (
                    <div className="flex items-center gap-2 text-sm text-stone-600 bg-white/50 px-3 py-1.5 rounded-lg">
                      <Building className="h-4 w-4 text-[#8b7355]" />
                      <span className="font-medium">{perfilProfesor.institucion}</span>
                    </div>
                  )}
                  {perfilProfesor.ciudad && (
                    <div className="flex items-center gap-2 text-sm text-stone-600 bg-white/50 px-3 py-1.5 rounded-lg">
                      <MapPin className="h-4 w-4 text-[#8b7355]" />
                      <span className="font-medium">{perfilProfesor.ciudad}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="flex-1 flex flex-col justify-between md:border-l md:border-stone-300/50 md:pl-10">
              {perfilProfesor.biografia && (
                <p className="text-stone-700 italic text-sm leading-relaxed flex gap-2 mb-4">
                  <FileText className="h-5 w-5 text-[#8b7355] shrink-0 mt-0.5" />
                  "{perfilProfesor.biografia}"
                </p>
              )}
              
              {/* Botón de Contacto */}
              <div className="mt-auto flex justify-end">
                <button 
                  onClick={() => setMostrarModalMsj(true)}
                  className="flex items-center gap-2 bg-[#8b7355] text-white px-5 py-2.5 rounded-xl hover:bg-[#7a6548] transition-colors shadow-md font-medium text-sm w-full md:w-auto justify-center"
                >
                  <MessageSquare className="h-4 w-4" />
                  Contactar al Profesor
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lista de Ramos */}
      <h2 className="text-xl md:text-2xl font-bold text-[#fcf9f2] mb-6">Mis Ramos Inscritos</h2>

      {cargando ? (
        <p className="text-stone-400 text-center py-10 animate-pulse font-medium">Buscando tus clases...</p>
      ) : ramosInscritos.length === 0 ? (
        <div className="bg-[#e8dccb]/50 border border-dashed border-[#8b7355]/30 rounded-3xl p-10 text-center">
          <BookOpen className="h-12 w-12 text-[#8b7355]/50 mx-auto mb-4" />
          <p className="text-stone-600 font-medium text-lg">Aún no estás matriculado en ningún ramo.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {ramosInscritos.map((ramo) => (
            <div key={ramo.id} onClick={() => navigate(`/alumno/ramo/${ramo.id}`)} className="bg-[#e8dccb]/80 backdrop-blur-md rounded-3xl p-6 shadow-lg border border-[#e8dcc4] hover:shadow-2xl transition-all hover:-translate-y-1 group cursor-pointer flex flex-col h-full">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-5 bg-white/50 shadow-sm text-[#8b7355]">
                <BookOpen className="h-7 w-7" />
              </div>
              <h3 className="font-bold text-xl text-stone-800 mb-1 leading-tight">{ramo.nombre}</h3>
              <p className="text-sm font-medium text-stone-600 mb-6">Profesor: {perfilProfesor?.nombre_completo || ramo.profesor}</p>
              <div className="mt-auto">
                <div className="w-full bg-white/40 rounded-full h-2.5 mb-2 overflow-hidden border border-white/20">
                  <div className="bg-[#8b7355] h-2.5 rounded-full transition-all duration-1000" style={{ width: `${ramo.progreso}%` }}></div>
                </div>
                <p className="text-xs font-bold text-stone-500 text-right">{ramo.progreso}% Completado</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL DE MENSAJERÍA */}
      {mostrarModalMsj && (
        <div className="fixed inset-0 bg-stone-900/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-[#fcf9f2] rounded-3xl p-6 md:p-8 w-full max-w-lg shadow-2xl border border-[#e8dcc4]">
            
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-stone-800 flex items-center gap-2">
                <MessageSquare className="h-6 w-6 text-[#8b7355]" />
                Mensaje para {perfilProfesor.nombre_completo}
              </h3>
              <button 
                onClick={() => setMostrarModalMsj(false)} 
                className="text-stone-400 hover:text-stone-600 transition-colors bg-stone-200/50 hover:bg-stone-200 p-2 rounded-full"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={manejarEnvioMensaje} className="flex flex-col gap-5">
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2 ml-1">Asunto</label>
                <input 
                  type="text" 
                  placeholder="Ej: Duda sobre entrega final" 
                  value={asuntoMsj}
                  onChange={(e) => setAsuntoMsj(e.target.value)}
                  className="w-full p-3.5 border border-stone-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#8b7355] text-stone-800 placeholder-stone-400 transition-shadow"
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-2 ml-1">Mensaje</label>
                <textarea 
                  placeholder="Escribe tu consulta detallada aquí..." 
                  value={contenidoMsj}
                  onChange={(e) => setContenidoMsj(e.target.value)}
                  className="w-full p-3.5 border border-stone-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-[#8b7355] text-stone-800 min-h-[160px] resize-y placeholder-stone-400 transition-shadow"
                  required
                />
              </div>
              
              <div className="flex justify-end gap-3 mt-2">
                <button 
                  type="button" 
                  onClick={() => setMostrarModalMsj(false)}
                  className="px-6 py-2.5 text-stone-600 font-bold rounded-xl hover:bg-stone-200 transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={enviandoMsj}
                  className="px-6 py-2.5 bg-[#8b7355] text-white font-bold rounded-xl hover:bg-[#7a6548] transition-colors shadow-md disabled:opacity-50 flex items-center gap-2"
                >
                  {enviandoMsj ? 'Enviando...' : 'Enviar Mensaje'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
}