import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, ArrowLeft, GraduationCap, IdCard, AlertCircle, Eye, EyeOff } from 'lucide-react';
import fondoImg from '../assets/Fondo.png';
import { supabase } from '../lib/supabase';

// --- NUEVA FUNCIÓN UTILIDAD PARA LIMPIAR RUT ---
const cleanRut = (rut: string) => {
  if (!rut) return '';
  // Deja solo números y la letra k/K, y lo pasa a mayúscula
  return rut.replace(/[^0-9kK]/g, '').toUpperCase();
};

export default function LoginAlumno() {
  const navigate = useNavigate();
  const [rut, setRut] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [mostrarPassword, setMostrarPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      // 1. LIMPIEZA ABSOLUTA DE SESIONES PREVIAS
      // Cierra cualquier sesión activa de Supabase (Profesor)
      await supabase.auth.signOut();
      
      // Borra cualquier sesión previa de alumno guardada en el navegador
      localStorage.removeItem('alumnoActivo');

      // --- 2. LIMPIAMOS EL RUT INGRESADO ANTES DE BUSCAR ---
      const rutLimpio = cleanRut(rut);

      // 3. Vamos a Supabase a buscar al alumno con el RUT LIMPIO
      const { data: alumno, error: authError } = await supabase
        .from('alumnos')
        .select('*')
        .eq('rut', rutLimpio) // <-- Aquí aplicamos el filtro clave
        .eq('password', password)
        .single();

      // Si no existe o la contraseña está mal
      if (authError || !alumno) {
        throw new Error('RUT o contraseña incorrectos.');
      }

      // 4. Guardamos el nuevo alumno en localStorage
      localStorage.setItem('alumnoActivo', JSON.stringify(alumno));
      
      // 5. Redirigimos al Dashboard
      navigate('/perfil');

    } catch (err: any) {
      setError(err.message);
    } finally {
      setCargando(false);
    }
  };

  return (
    <div 
      className="min-h-screen flex flex-col justify-center items-center p-4 relative"
      style={{
        backgroundImage: `url(${fondoImg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Capa oscura (Overlay) */}
      <div className="absolute inset-0 bg-stone-900/10 z-0"></div>

      <div className="z-10 w-full max-w-md">
        
        {/* Botón para volver */}
        <div className="mb-6">
          <Link to="/" className="inline-flex items-center text-stone-300 hover:text-white transition-colors text-sm font-medium">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Volver al inicio
          </Link>
        </div>

        {/* Tarjeta de Login */}
        <div className="bg-[#fcf9f2]/95 backdrop-blur-sm rounded-3xl shadow-2xl border border-[#e8dcc4] p-8">
          
          <div className="text-center mb-8">
            <div className="inline-flex bg-[#8b7355]/20 p-3 rounded-2xl mb-4">
              <GraduationCap className="h-8 w-8 text-[#8b7355]" />
            </div>
            <h2 className="text-2xl font-bold text-stone-800">Acceso Alumnos</h2>
            <p className="text-stone-500 text-sm mt-2">Ingresa tu RUT para ir a tu panel de estudio</p>
          </div>

          {/* Mensaje de Error Visual */}
          {error && (
            <div className="mb-6 flex items-start bg-red-50 p-3 rounded-lg border border-red-200">
              <AlertCircle className="h-5 w-5 text-red-500 mr-2 flex-shrink-0 mt-0.5" />
              <p className="text-sm text-red-600 text-left">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Input RUT */}
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-1.5" htmlFor="rut">
                RUT
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <IdCard className="h-5 w-5 text-stone-400" />
                </div>
                <input
                  id="rut"
                  type="text"
                  required
                  value={rut}
                  onChange={(e) => setRut(e.target.value)}
                  disabled={cargando}
                  className="block w-full pl-10 pr-3 py-2.5 border border-stone-300 rounded-xl bg-white/50 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#8b7355]/50 focus:border-[#8b7355] transition-all"
                  placeholder="Ej: 12.345.678-9"
                />
              </div>
            </div>

            {/* Input Contraseña */}
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-1.5" htmlFor="password">
                Contraseña
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <KeyRound className="h-5 w-5 text-stone-400" />
                </div>
                <input
                  id="password"
                  type={mostrarPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={cargando}
                  className="block w-full pl-10 pr-12 py-2.5 border border-stone-300 rounded-xl bg-white/50 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#8b7355]/50 focus:border-[#8b7355] transition-all"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setMostrarPassword(!mostrarPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-stone-400 hover:text-[#8b7355] transition-colors"
                >
                  {mostrarPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Botón Submit */}
            <button
              type="submit"
              disabled={cargando}
              className={`w-full bg-[#8b7355] hover:bg-[#766248] text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-lg mt-4 flex justify-center items-center ${cargando ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {cargando ? 'Ingresando...' : 'Entrar a mis clases'}
            </button>
          </form>

          {/* Mensaje y Botón para Alumnos Eventuales */}
          <div className="mt-8 pt-6 border-t border-[#e8dcc4] text-center">
            <p className="text-sm text-stone-500 mb-4">
              ¿Eres un alumno invitado o esporádico?
            </p>
            <Link 
              to="/ingresar-pin" 
              className="inline-flex items-center justify-center w-full bg-white hover:bg-stone-50 text-[#8b7355] font-bold py-3 px-4 rounded-xl transition-all shadow-sm border border-[#e8dcc4] hover:shadow group"
            >
              <KeyRound className="h-5 w-5 mr-2 text-[#8b7355] group-hover:scale-110 transition-transform" />
              Tengo un PIN de acceso
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}