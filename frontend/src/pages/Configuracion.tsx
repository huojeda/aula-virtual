import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  ArrowLeft, Settings, KeyRound, CheckCircle2, AlertCircle, Save, User 
} from 'lucide-react';
import fondoImg from '../assets/Fondo.png';
import { supabase } from '../lib/supabase';

export default function Configuracion() {
  const navigate = useNavigate();
  
  const [tipoUsuario, setTipoUsuario] = useState<'profesor' | 'alumno' | null>(null);
  const [datosUsuario, setDatosUsuario] = useState<any>(null);
  const [cargando, setCargando] = useState(true);

  // Estados del formulario
  const [passwordActual, setPasswordActual] = useState('');
  const [nuevaPassword, setNuevaPassword] = useState('');
  const [confirmarPassword, setConfirmarPassword] = useState('');
  
  // Estados de feedback
  const [guardando, setGuardando] = useState(false);
  const [mensajeExito, setMensajeExito] = useState('');
  const [errorForm, setErrorForm] = useState('');

  useEffect(() => {
    const verificarSesion = async () => {
      // 1. ¿Es un ALUMNO? (Revisamos el bolsillo local)
      const alumnoGuardado = localStorage.getItem('alumnoActivo');
      if (alumnoGuardado) {
        setTipoUsuario('alumno');
        setDatosUsuario(JSON.parse(alumnoGuardado));
        setCargando(false);
        return;
      }

      // 2. ¿Es un PROFESOR? (Revisamos Supabase Auth)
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

      // 3. Si no es ninguno, pa' fuera
      navigate('/');
    };

    verificarSesion();
  }, [navigate]);

  const handleCambiarPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorForm('');
    setMensajeExito('');

    // Validaciones básicas
    if (nuevaPassword.length < 4) {
      setErrorForm('La nueva contraseña debe tener al menos 4 caracteres.');
      return;
    }
    if (nuevaPassword !== confirmarPassword) {
      setErrorForm('Las contraseñas nuevas no coinciden.');
      return;
    }

    setGuardando(true);

    try {
      if (tipoUsuario === 'alumno') {
        // ---- LÓGICA PARA ALUMNOS (Tabla propia) ----
        
        // 1. Verificamos que la contraseña actual sea correcta
        if (passwordActual !== datosUsuario.password) {
          throw new Error('La contraseña actual es incorrecta.');
        }

        // 2. Actualizamos en la tabla
        const { error: updateError } = await supabase
          .from('alumnos')
          .update({ password: nuevaPassword })
          .eq('id', datosUsuario.id);

        if (updateError) throw new Error('Error al conectar con la base de datos.');

        // 3. Actualizamos el "Pase VIP" en memoria
        const alumnoActualizado = { ...datosUsuario, password: nuevaPassword };
        localStorage.setItem('alumnoActivo', JSON.stringify(alumnoActualizado));
        setDatosUsuario(alumnoActualizado);

      } else if (tipoUsuario === 'profesor') {
        // ---- LÓGICA PARA PROFESORES (Supabase Auth) ----
        
        // Supabase Auth no pide la contraseña antigua si ya tienes sesión iniciada activa, 
        // solo le mandamos la nueva.
        const { error } = await supabase.auth.updateUser({
          password: nuevaPassword
        });

        if (error) throw new Error(error.message);
      }

      // Si llegó hasta aquí, todo salió bien
      setMensajeExito('¡Contraseña actualizada exitosamente!');
      setPasswordActual('');
      setNuevaPassword('');
      setConfirmarPassword('');

    } catch (err: any) {
      setErrorForm(err.message);
    } finally {
      setGuardando(false);
    }
  };

  const rutaVolver = tipoUsuario === 'profesor' ? '/dashboard-profesor' : '/dashboard-alumno';

  if (cargando) return <div className="min-h-screen bg-stone-900"></div>;

  return (
    <div className="min-h-screen flex flex-col font-sans text-stone-800 relative overflow-hidden" style={{ backgroundImage: `url(${fondoImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="absolute inset-0 bg-stone-900/85 z-0"></div>

      <div className="z-10 w-full h-screen flex flex-col overflow-y-auto">
        <header className="bg-white/5 backdrop-blur-sm border-b border-white/10 px-8 py-5 flex items-center gap-4 sticky top-0 z-20">
          <Link to={rutaVolver} className="bg-white/10 p-2 rounded-xl text-white hover:bg-white/20 transition-colors">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-[#fcf9f2] flex items-center gap-3">
              <Settings className="h-6 w-6 text-[#8b7355]" />
              Configuración de Cuenta
            </h1>
            <p className="text-sm text-stone-400 mt-1">Gestiona tu perfil y seguridad</p>
          </div>
        </header>

        <div className="p-8 max-w-3xl mx-auto w-full">
          
          {/* Tarjeta Info Usuario */}
          <div className="bg-[#e8dccb]/90 backdrop-blur-md rounded-3xl shadow-xl border border-[#e8dcc4] p-6 mb-8 flex items-center gap-5">
            <div className="w-16 h-16 bg-stone-800 rounded-full flex items-center justify-center text-[#8b7355] border-4 border-white/50">
              <User className="h-8 w-8" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-stone-800 capitalize">{datosUsuario?.nombre}</h2>
              <p className="text-sm text-stone-600 font-medium mt-0.5">
                Rol: {tipoUsuario === 'profesor' ? 'Profesor / Administrador' : 'Estudiante'}
              </p>
            </div>
          </div>

          {/* Tarjeta Cambiar Contraseña */}
          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xl border border-stone-200 p-8">
            <div className="flex items-center gap-3 mb-6 border-b border-stone-200 pb-4">
              <div className="bg-stone-100 p-2.5 rounded-xl">
                <KeyRound className="h-5 w-5 text-stone-700" />
              </div>
              <h2 className="text-xl font-bold text-stone-800">Cambiar Contraseña</h2>
            </div>

            {errorForm && (
              <div className="mb-6 flex items-start bg-red-50 p-4 rounded-xl border border-red-200">
                <AlertCircle className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-red-700 font-medium">{errorForm}</p>
              </div>
            )}

            {mensajeExito && (
              <div className="mb-6 flex items-start bg-emerald-50 p-4 rounded-xl border border-emerald-200">
                <CheckCircle2 className="h-5 w-5 text-emerald-500 mr-2 flex-shrink-0 mt-0.5" />
                <p className="text-sm text-emerald-700 font-medium">{mensajeExito}</p>
              </div>
            )}

            <form onSubmit={handleCambiarPassword} className="space-y-5 max-w-md">
              
              {/* Solo los alumnos necesitan poner su contraseña actual (porque la validamos nosotros manual) */}
              {tipoUsuario === 'alumno' && (
                <div>
                  <label className="block text-sm font-bold text-stone-700 mb-1.5">Contraseña Actual</label>
                  <input 
                    type="password" 
                    required 
                    value={passwordActual} 
                    onChange={(e) => setPasswordActual(e.target.value)} 
                    disabled={guardando}
                    className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] focus:bg-white transition-all" 
                    placeholder="••••••••" 
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1.5">Nueva Contraseña</label>
                <input 
                  type="password" 
                  required 
                  value={nuevaPassword} 
                  onChange={(e) => setNuevaPassword(e.target.value)} 
                  disabled={guardando}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] focus:bg-white transition-all" 
                  placeholder="••••••••" 
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1.5">Confirmar Nueva Contraseña</label>
                <input 
                  type="password" 
                  required 
                  value={confirmarPassword} 
                  onChange={(e) => setConfirmarPassword(e.target.value)} 
                  disabled={guardando}
                  className="w-full px-4 py-2.5 rounded-xl border border-stone-300 bg-stone-50 text-stone-800 focus:outline-none focus:ring-2 focus:ring-[#8b7355] focus:bg-white transition-all" 
                  placeholder="••••••••" 
                />
              </div>

              <div className="pt-4">
                <button 
                  type="submit" 
                  disabled={guardando} 
                  className="w-full bg-[#8b7355] hover:bg-[#766248] text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md flex justify-center items-center gap-2 disabled:opacity-70"
                >
                  {guardando ? 'Guardando cambios...' : <><Save className="h-5 w-5" /> Guardar Contraseña</>}
                </button>
              </div>
            </form>

          </div>
        </div>
      </div>
    </div>
  );
}