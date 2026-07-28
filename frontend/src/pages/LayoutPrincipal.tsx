import { useEffect, useState } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { 
  BookOpen, LayoutDashboard, Users, LogOut, Settings, Menu, X, User, Inbox 
} from 'lucide-react';
import { supabase } from '../lib/supabase';
import fondoImg from '../assets/Fondo.png';

export default function LayoutPrincipal() {
  const navigate = useNavigate();
  const location = useLocation();
  
  const [tipoUsuario, setTipoUsuario] = useState<'profesor' | 'alumno' | null>(null);
  const [datosUsuario, setDatosUsuario] = useState<any>(null);
  const [cargando, setCargando] = useState(true);
  
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false);

  useEffect(() => {
    const verificarSesion = async () => {
      // 1. Alumno
      const alumnoGuardado = localStorage.getItem('alumnoActivo');
      if (alumnoGuardado) {
        setTipoUsuario('alumno');
        setDatosUsuario(JSON.parse(alumnoGuardado));
        setCargando(false);
        return;
      }

      // 2. Profesor
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        setTipoUsuario('profesor');
        setDatosUsuario({
          email: user.email,
          nombre: user.user_metadata?.nombre || 'Profesor'
        });
        setCargando(false);
        return;
      }

      // 3. Nadie
      navigate('/');
    };

    verificarSesion();
  }, [navigate]);

  const handleCerrarSesion = async () => {
    if (tipoUsuario === 'alumno') {
      localStorage.removeItem('alumnoActivo');
    } else {
      await supabase.auth.signOut();
    }
    navigate('/');
  };

  // Títulos dinámicos según la ruta donde estemos
  const getTitulo = () => {
    if (location.pathname.includes('perfil')) return 'Mi Perfil';
    if (location.pathname.includes('ramos-profesor')) return 'Mis Ramos y Cursos'; 
    if (location.pathname.includes('ramos-alumno')) return 'Mis Clases'; 
    if (location.pathname.includes('alumnos')) return 'Directorio de Alumnos';
    if (location.pathname.includes('mensajes')) return 'Bandeja de Mensajes';
    if (location.pathname.includes('configuracion')) return 'Configuración de Cuenta';
    return 'Aula Virtual';
  };

  if (cargando) return <div className="min-h-screen bg-stone-900 flex items-center justify-center text-stone-400">Cargando plataforma...</div>;

  const iniciales = datosUsuario?.nombre 
    ? datosUsuario.nombre.split(' ').map((n: string) => n[0]).join('').substring(0, 2).toUpperCase() 
    : 'U';

  return (
    <div className="min-h-screen flex font-sans text-stone-800 relative overflow-hidden" style={{ backgroundImage: `url(${fondoImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-stone-900/85 z-0"></div>

      <div className="z-10 flex w-full h-screen">
        
        {/* OVERLAY PARA CELULARES */}
        {menuMovilAbierto && (
          <div className="fixed inset-0 bg-black/60 z-40 md:hidden" onClick={() => setMenuMovilAbierto(false)}></div>
        )}

        {/* SIDEBAR INTELIGENTE (Profe o Alumno) */}
        <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-stone-900/95 md:bg-stone-900/50 backdrop-blur-xl border-r border-white/10 flex flex-col transform transition-transform duration-300 md:relative md:translate-x-0 ${menuMovilAbierto ? 'translate-x-0' : '-translate-x-full'}`}>
          <div className="p-6 border-b border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="bg-[#8b7355] p-2 rounded-xl shadow-sm"><BookOpen className="h-6 w-6 text-[#fcf9f2]" /></div>
              <span className="text-xl font-bold tracking-tight text-[#fcf9f2]">Aula Virtual</span>
            </div>
            <button className="md:hidden text-stone-400 hover:text-white" onClick={() => setMenuMovilAbierto(false)}>
              <X className="h-6 w-6" />
            </button>
          </div>

          <nav className="flex-1 p-4 space-y-2">
            
            {/* 1. BOTÓN PERFIL (Para ambos) */}
            <Link to="/perfil" onClick={() => setMenuMovilAbierto(false)} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium ${location.pathname.includes('/perfil') ? 'bg-[#8b7355]/80 text-white shadow-sm' : 'text-stone-300 hover:bg-white/10 hover:text-white'}`}>
              <User className="h-5 w-5" /> Mi Perfil
            </Link>

            {/* 2. BOTONES PRINCIPALES (Depende del rol) */}
            {tipoUsuario === 'profesor' ? (
              <>
                <Link to="/ramos-profesor" onClick={() => setMenuMovilAbierto(false)} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium ${location.pathname.includes('ramos-profesor') ? 'bg-[#8b7355]/80 text-white shadow-sm' : 'text-stone-300 hover:bg-white/10 hover:text-white'}`}>
                  <BookOpen className="h-5 w-5" /> Ramos
                </Link>
                <Link to="/alumnos-profesor" onClick={() => setMenuMovilAbierto(false)} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium ${location.pathname.includes('alumnos') ? 'bg-[#8b7355]/80 text-white shadow-sm' : 'text-stone-300 hover:bg-white/10 hover:text-white'}`}>
                  <Users className="h-5 w-5" /> Alumnos
                </Link>
                <Link to="/profesor/mensajes" onClick={() => setMenuMovilAbierto(false)} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium ${location.pathname.includes('mensajes') ? 'bg-[#8b7355]/80 text-white shadow-sm' : 'text-stone-300 hover:bg-white/10 hover:text-white'}`}>
                  <Inbox className="h-5 w-5" /> Mensajes
                </Link>
              </>
            ) : (
              <>
                <Link to="/ramos-alumno" onClick={() => setMenuMovilAbierto(false)} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium ${location.pathname.includes('ramos-alumno') ? 'bg-[#8b7355]/80 text-white shadow-sm' : 'text-stone-300 hover:bg-white/10 hover:text-white'}`}>
                  <BookOpen className="h-5 w-5" /> Mis Ramos
                </Link>
                <Link to="/alumno/mensajes" onClick={() => setMenuMovilAbierto(false)} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium ${location.pathname.includes('mensajes') ? 'bg-[#8b7355]/80 text-white shadow-sm' : 'text-stone-300 hover:bg-white/10 hover:text-white'}`}>
                  <Inbox className="h-5 w-5" /> Mensajes
                </Link>
              </>
            )}
            
            {/* ÚLTIMO BOTÓN: CONFIGURACIÓN */}
            <Link to="/configuracion" onClick={() => setMenuMovilAbierto(false)} className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-medium ${location.pathname.includes('configuracion') ? 'bg-[#8b7355]/80 text-white shadow-sm' : 'text-stone-300 hover:bg-white/10 hover:text-white'}`}>
              <Settings className="h-5 w-5" /> Configuración
            </Link>
          </nav>

          <div className="p-4 border-t border-white/10">
            <button onClick={handleCerrarSesion} className="flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors font-medium w-full text-left">
              <LogOut className="h-5 w-5" /> Cerrar Sesión
            </button>
          </div>
        </aside>

        {/* CONTENIDO PRINCIPAL Y BARRA SUPERIOR */}
        <main className="flex-1 flex flex-col overflow-hidden relative">
          
          {/* BARRA SUPERIOR FIJA */}
          <header className="bg-white/5 backdrop-blur-sm border-b border-white/10 px-6 md:px-8 py-4 flex items-center justify-between z-20 shrink-0">
            <div className="flex items-center gap-4">
              <button className="md:hidden text-stone-300 hover:text-white bg-white/10 p-2 rounded-lg" onClick={() => setMenuMovilAbierto(true)}>
                <Menu className="h-6 w-6" />
              </button>
              <h1 className="text-xl md:text-2xl font-bold text-[#fcf9f2]">{getTitulo()}</h1>
            </div>

            {/* BOTÓN PERFIL A LA DERECHA */}
            <Link to="/perfil" className="flex items-center gap-3 group hover:bg-white/10 p-1.5 pr-4 rounded-full transition-all">
              <div className="w-10 h-10 shrink-0 rounded-full bg-stone-700 flex items-center justify-center text-white font-bold shadow-inner border-2 border-[#fcf9f2]/30 group-hover:border-[#8b7355] transition-colors uppercase">
                {iniciales}
              </div>
              <div className="hidden sm:block text-right">
                <p className="text-sm font-bold text-[#fcf9f2] leading-tight capitalize">{datosUsuario?.nombre}</p>
                <p className="text-xs text-stone-400">{tipoUsuario === 'profesor' ? 'Profesor' : 'Estudiante'}</p>
              </div>
            </Link>
          </header>

          {/* AQUÍ SE INYECTAN LAS PANTALLAS (Dashboards, Alumnos, Configuración) */}
          <div className="flex-1 overflow-y-auto">
            <Outlet />
          </div>

        </main>
      </div>
    </div>
  );
}