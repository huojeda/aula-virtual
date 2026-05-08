import { useState, useEffect } from 'react';
import { User, Mail, IdCard, GraduationCap, BookOpen, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function Perfil() {
  const [tipoUsuario, setTipoUsuario] = useState<'profesor' | 'alumno' | null>(null);
  const [datosUsuario, setDatosUsuario] = useState<any>(null);
  const [estadisticas, setEstadisticas] = useState({ ramos: 0 });
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    const fetchDatos = async () => {
      try {
        // 1. Verificar si es ALUMNO
        const alumnoGuardado = localStorage.getItem('alumnoActivo');
        if (alumnoGuardado) {
          const alumno = JSON.parse(alumnoGuardado);
          setTipoUsuario('alumno');
          setDatosUsuario(alumno);
          
          // Buscar cuántos ramos tiene inscritos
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
            email: user.email,
            nombre: user.user_metadata?.nombre || 'Profesor'
          });
          
          // Buscar cuántos ramos ha creado
          const { data: ramosProfe } = await supabase
            .from('ramos')
            .select('id')
            .eq('profesor_id', user.id);
            
          setEstadisticas({ ramos: ramosProfe?.length || 0 });
          setCargando(false);
          return;
        }
      } catch (error) {
        console.error("Error cargando perfil:", error);
      }
    };

    fetchDatos();
  }, []);

  if (cargando) return <div className="p-8 text-center text-stone-400 animate-pulse font-medium">Cargando perfil...</div>;

  const iniciales = datosUsuario?.nombre 
    ? datosUsuario.nombre.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() 
    : 'U';

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto w-full animate-in fade-in duration-300">
      
      {/* TARJETA PRINCIPAL DEL PERFIL */}
      <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xl border border-stone-200 overflow-hidden mb-8">
        
        {/* Banner Superior Decorativo */}
        <div className="h-32 md:h-40 bg-gradient-to-r from-[#8b7355] to-[#a38a6a] relative">
          <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '24px 24px' }}></div>
        </div>

        {/* Contenido del Perfil */}
        <div className="px-6 md:px-10 pb-8 relative">
          
          {/* Avatar (Superpuesto al banner) */}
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

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Bloque de Información Personal */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-stone-400 uppercase tracking-wider border-b border-stone-100 pb-2">Información Personal</h3>
              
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

            {/* Bloque de Estadísticas */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-stone-400 uppercase tracking-wider border-b border-stone-100 pb-2">Actividad Académica</h3>
              
              <div className="flex items-center gap-3">
                <div className="bg-[#8b7355]/10 p-2.5 rounded-xl text-[#8b7355]"><BookOpen className="h-5 w-5" /></div>
                <div>
                  <p className="text-xs text-stone-500 font-medium">
                    {tipoUsuario === 'profesor' ? 'Ramos Creados' : 'Ramos Inscritos'}
                  </p>
                  <p className="font-bold text-stone-800 text-lg leading-tight">{estadisticas.ramos}</p>
                </div>
              </div>
            </div>

          </div>

        </div>
      </div>
      
    </div>
  );
}