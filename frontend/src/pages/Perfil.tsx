import { useState, useEffect } from 'react';
import { User, Mail, IdCard, GraduationCap, BookOpen, ShieldCheck, MapPin, Building, FileText, Edit2, Save, X, Inbox } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { useNavigate } from 'react-router-dom';

export default function Perfil() {
  const navigate = useNavigate();
  const [tipoUsuario, setTipoUsuario] = useState<'profesor' | 'alumno' | null>(null);
  const [datosUsuario, setDatosUsuario] = useState<any>(null);
  const [estadisticas, setEstadisticas] = useState({ ramos: 0 });
  const [cargando, setCargando] = useState(true);

  // Estados para el perfil público del profesor
  const [perfilPublico, setPerfilPublico] = useState({
    nombre_completo: '',
    titulo: '',
    institucion: '',
    ciudad: '',
    biografia: ''
  });
  const [editandoPerfil, setEditandoPerfil] = useState(false);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    const fetchDatos = async () => {
      try {
        // 1. Verificar si es ALUMNO
        const alumnoGuardado = localStorage.getItem('alumnoActivo');
        if (alumnoGuardado) {
          const alumno = JSON.parse(alumnoGuardado);
          setTipoUsuario('alumno');
          setDatosUsuario(alumno);
          
          const { data: ramosAlumno } = await supabase
            .from('alumnos_ramos')
            .select('ramo_id')
            .eq('alumno_id', alumno.id);
            
          setEstadisticas({ ramos: ramosAlumno?.length || 0 });
          setCargando(false);
          return;
        }

        // 2. Verificar si es PROFESOR
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          setTipoUsuario('profesor');
          setDatosUsuario({
            id: user.id, 
            email: user.email,
            nombre: user.user_metadata?.nombre || 'Profesor'
          });
          
          const { data: ramosProfe } = await supabase
            .from('ramos')
            .select('id')
            .eq('profesor_id', user.id);
            
          setEstadisticas({ ramos: ramosProfe?.length || 0 });

          // Cargar datos públicos del profesor
          const { data: perfilData, error: perfilError } = await supabase
            .from('perfiles')
            .select('*')
            .eq('id', user.id)
            .single();

          if (perfilData) {
            setPerfilPublico({
              nombre_completo: perfilData.nombre_completo || '',
              titulo: perfilData.titulo || '',
              institucion: perfilData.institucion || '',
              ciudad: perfilData.ciudad || '',
              biografia: perfilData.biografia || ''
            });
          } else if (perfilError && perfilError.code !== 'PGRST116') {
             console.error("Error cargando perfil público:", perfilError);
          }

          setCargando(false);
          return;
        }
      } catch (error) {
        console.error("Error cargando perfil:", error);
        setCargando(false);
      }
    };

    fetchDatos();
  }, []);

  const handleGuardarPerfil = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!datosUsuario?.id) return;
    
    setGuardando(true);
    try {
      const { error } = await supabase
        .from('perfiles')
        .upsert({ 
          id: datosUsuario.id, 
          ...perfilPublico,
          actualizado_at: new Date().toISOString()
        });

      if (error) throw error;
      
      setEditandoPerfil(false);
      alert("¡Perfil público guardado con éxito!");
    } catch (error: any) {
      alert("Error al guardar el perfil: " + error.message);
    } finally {
      setGuardando(false);
    }
  };

  if (cargando) return <div className="p-8 text-center text-stone-400 animate-pulse font-medium">Cargando perfil...</div>;

  const iniciales = datosUsuario?.nombre 
    ? datosUsuario.nombre.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() 
    : 'U';

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto w-full animate-in fade-in duration-300">
      
      <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xl border border-stone-200 overflow-hidden mb-8">
        
        {/* Banner Superior Decorativo */}
        <div className="h-32 md:h-40 bg-gradient-to-r from-[#8b7355] to-[#a38a6a] relative">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
        </div>

        {/* Contenido del Perfil */}
        <div className="px-6 md:px-10 pb-8 relative">
          
          {/* Avatar */}
          <div className="flex justify-between items-end -mt-16 mb-6 relative z-10">
            <div className="w-32 h-32 bg-stone-800 rounded-full flex items-center justify-center text-white text-4xl font-bold shadow-xl border-4 border-white uppercase">
              {iniciales}
            </div>
            <div className="bg-[#e8dccb] text-[#8b7355] px-4 py-1.5 rounded-full text-sm font-bold shadow-sm border border-[#8b7355]/20 flex items-center gap-2">
              {tipoUsuario === 'profesor' ? <ShieldCheck className="h-4 w-4" /> : <GraduationCap className="h-4 w-4" />}
              {tipoUsuario === 'profesor' ? 'Profesor / Admin' : 'Alumno Regular'}
            </div>
          </div>

          <h1 className="text-3xl font-bold text-stone-800 mb-1 capitalize">{datosUsuario?.nombre}</h1>
          <p className="text-stone-500 font-medium mb-8">Bienvenido a tu panel personal de Aula Virtual.</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Bloque de Información de Cuenta */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-stone-400 uppercase tracking-wider border-b border-stone-100 pb-2">Datos de Cuenta</h3>
              
              <div className="flex items-center gap-3">
                <div className="bg-stone-100 p-2.5 rounded-xl text-stone-600"><Mail className="h-5 w-5" /></div>
                <div>
                  <p className="text-xs text-stone-500 font-medium">Correo Electrónico</p>
                  <p className="font-bold text-stone-800">{datosUsuario?.email}</p>
                </div>
              </div>

              {tipoUsuario === 'alumno' && (
                <div className="flex items-center gap-3">
                  <div className="bg-stone-100 p-2.5 rounded-xl text-stone-600"><IdCard className="h-5 w-5" /></div>
                  <div>
                    <p className="text-xs text-stone-500 font-medium">RUT</p>
                    <p className="font-bold text-stone-800">{datosUsuario?.rut}</p>
                  </div>
                </div>
              )}
            </div>

            {/* Bloque de Estadísticas y Acciones */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-stone-400 uppercase tracking-wider border-b border-stone-100 pb-2">Actividad Académica</h3>
              
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-[#8b7355]/10 p-2.5 rounded-xl text-[#8b7355]"><BookOpen className="h-5 w-5" /></div>
                <div>
                  <p className="text-xs text-stone-500 font-medium">
                    {tipoUsuario === 'profesor' ? 'Ramos Creados' : 'Ramos Inscritos'}
                  </p>
                  <p className="font-bold text-stone-800 text-lg leading-tight">{estadisticas.ramos}</p>
                </div>
              </div>

              {/* NUEVO BOTÓN DE BANDEJA DE ENTRADA */}
              {tipoUsuario === 'profesor' && (
                <button 
                  onClick={() => navigate('/profesor/mensajes')}
                  className="w-full flex items-center justify-center gap-2 bg-[#8b7355] text-white px-4 py-2.5 rounded-xl hover:bg-[#7a6548] transition-colors shadow-md font-bold mt-2"
                >
                  <Inbox className="h-5 w-5" />
                  Ir a Bandeja de Entrada
                </button>
              )}
            </div>

            {/* NUEVO: Botón de Bandeja (Alumno) */}
            {tipoUsuario === 'alumno' && (
              <button 
                onClick={() => navigate('/alumno/mensajes')}
                className="w-full flex items-center justify-center gap-2 bg-[#8b7355] text-white px-4 py-2.5 rounded-xl hover:bg-[#7a6548] transition-colors shadow-md font-bold mt-2"
              >
                <Inbox className="h-5 w-5" />
                Ver Mis Mensajes
              </button>
            )}

            {/* Bloque de Perfil Público (SOLO PROFESOR) */}
            {tipoUsuario === 'profesor' && (
              <div className="col-span-1 md:col-span-2 mt-4">
                <div className="flex items-center justify-between border-b border-stone-100 pb-2 mb-4">
                  <h3 className="text-sm font-bold text-stone-400 uppercase tracking-wider">Perfil Público (Visible para alumnos)</h3>
                  {!editandoPerfil && (
                    <button onClick={() => setEditandoPerfil(true)} className="text-[#8b7355] hover:text-[#766248] text-sm font-bold flex items-center gap-1 bg-[#8b7355]/10 px-3 py-1.5 rounded-lg transition-colors">
                      <Edit2 className="h-4 w-4" /> Editar
                    </button>
                  )}
                </div>

                {editandoPerfil ? (
                  <form onSubmit={handleGuardarPerfil} className="bg-stone-50 p-6 rounded-2xl border border-stone-200 space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="col-span-1 md:col-span-2">
                         <label className="block text-xs font-bold text-stone-500 mb-1">Nombre Completo (Opcional)</label>
                         <input type="text" value={perfilPublico.nombre_completo} onChange={(e) => setPerfilPublico({...perfilPublico, nombre_completo: e.target.value})} placeholder="Ej: Juan Pérez" className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:ring-2 focus:ring-[#8b7355] outline-none text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-stone-500 mb-1">Título o Profesión</label>
                        <input type="text" value={perfilPublico.titulo} onChange={(e) => setPerfilPublico({...perfilPublico, titulo: e.target.value})} placeholder="Ej: Profesor de Matemáticas" className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:ring-2 focus:ring-[#8b7355] outline-none text-sm" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-stone-500 mb-1">Institución / Estudios</label>
                        <input type="text" value={perfilPublico.institucion} onChange={(e) => setPerfilPublico({...perfilPublico, institucion: e.target.value})} placeholder="Ej: Universidad de Chile" className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:ring-2 focus:ring-[#8b7355] outline-none text-sm" />
                      </div>
                      <div className="col-span-1 md:col-span-2">
                        <label className="block text-xs font-bold text-stone-500 mb-1">Ciudad</label>
                        <input type="text" value={perfilPublico.ciudad} onChange={(e) => setPerfilPublico({...perfilPublico, ciudad: e.target.value})} placeholder="Ej: Santiago, Chile" className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:ring-2 focus:ring-[#8b7355] outline-none text-sm" />
                      </div>
                      <div className="col-span-1 md:col-span-2">
                        <label className="block text-xs font-bold text-stone-500 mb-1">Biografía / Presentación</label>
                        <textarea value={perfilPublico.biografia} onChange={(e) => setPerfilPublico({...perfilPublico, biografia: e.target.value})} placeholder="Cuéntale a tus alumnos sobre ti..." rows={3} className="w-full px-3 py-2 rounded-lg border border-stone-300 focus:ring-2 focus:ring-[#8b7355] outline-none text-sm resize-none" />
                      </div>
                    </div>
                    
                    <div className="flex justify-end gap-3 pt-2">
                      <button type="button" onClick={() => setEditandoPerfil(false)} className="px-4 py-2 text-sm font-bold text-stone-500 hover:bg-stone-200 rounded-lg transition-colors flex items-center gap-1">
                        <X className="h-4 w-4" /> Cancelar
                      </button>
                      <button type="submit" disabled={guardando} className="bg-[#8b7355] hover:bg-[#766248] text-white px-5 py-2 text-sm font-bold rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50">
                        <Save className="h-4 w-4" /> {guardando ? 'Guardando...' : 'Guardar Datos'}
                      </button>
                    </div>
                  </form>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-stone-50/50 p-5 rounded-2xl border border-stone-100">
                    <div className="flex items-start gap-3">
                      <User className="h-5 w-5 text-stone-400 mt-0.5" />
                      <div>
                        <p className="text-xs text-stone-500 font-medium">Nombre Mostrado</p>
                        <p className="font-semibold text-stone-800 text-sm">{perfilPublico.nombre_completo || 'No especificado'}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <GraduationCap className="h-5 w-5 text-stone-400 mt-0.5" />
                      <div>
                        <p className="text-xs text-stone-500 font-medium">Título</p>
                        <p className="font-semibold text-stone-800 text-sm">{perfilPublico.titulo || 'No especificado'}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Building className="h-5 w-5 text-stone-400 mt-0.5" />
                      <div>
                        <p className="text-xs text-stone-500 font-medium">Institución</p>
                        <p className="font-semibold text-stone-800 text-sm">{perfilPublico.institucion || 'No especificada'}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-stone-400 mt-0.5" />
                      <div>
                        <p className="text-xs text-stone-500 font-medium">Ciudad</p>
                        <p className="font-semibold text-stone-800 text-sm">{perfilPublico.ciudad || 'No especificada'}</p>
                      </div>
                    </div>
                    {perfilPublico.biografia && (
                      <div className="col-span-1 md:col-span-2 mt-2 pt-4 border-t border-stone-200">
                        <div className="flex items-start gap-3">
                          <FileText className="h-5 w-5 text-stone-400 mt-0.5" />
                          <div>
                            <p className="text-xs text-stone-500 font-medium mb-1">Biografía</p>
                            <p className="text-stone-700 text-sm italic">"{perfilPublico.biografia}"</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

          </div>
        </div>
      </div>
      
    </div>
  );
}