import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, Mail, ArrowLeft, LogIn, Eye, EyeOff } from 'lucide-react';
import fondoImg from '../assets/Fondo.png';
import { supabase } from '../lib/supabase'; // <-- Importamos nuestra conexión

export default function LoginProfesor() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false); // <-- Estado para el botón de carga
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const navigate = useNavigate();
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setCargando(true);

    try {
      // Intentamos iniciar sesión en Supabase
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });

      if (error) {
        // Si Supabase rechaza las credenciales, mostramos una alerta
        alert("Error de acceso: " + error.message);
      } else {
        // Si el login es exitoso, viajamos al dashboard
        navigate('/perfil');
      }
    } catch (error) {
      console.error("Error de conexión:", error);
      alert("Error al intentar comunicarse con el servidor.");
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
              <LogIn className="h-8 w-8 text-[#8b7355]" />
            </div>
            <h2 className="text-2xl font-bold text-stone-800">Acceso Profesores</h2>
            <p className="text-stone-500 text-sm mt-2">Ingresa tus credenciales para gestionar tus clases</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Input Email */}
            <div>
              <label className="block text-sm font-semibold text-stone-700 mb-1.5" htmlFor="email">
                Correo Electrónico
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-stone-400" />
                </div>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-stone-300 rounded-xl bg-white/50 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#8b7355]/50 focus:border-[#8b7355] transition-all"
                  placeholder="profesor@colegio.com"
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
              className="w-full bg-[#8b7355] hover:bg-[#766248] text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-lg mt-4 flex justify-center items-center disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {cargando ? 'Conectando...' : 'Iniciar Sesión'}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}