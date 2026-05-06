import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { KeyRound, ArrowLeft, GraduationCap, IdCard } from 'lucide-react';
import fondoImg from '../assets/Fondo.png';

export default function LoginAlumno() {
  const navigate = useNavigate();
  const [rut, setRut] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Intentando iniciar sesión alumno con RUT:', rut);
    navigate('/dashboard-alumno');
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
                  className="block w-full pl-10 pr-3 py-2.5 border border-stone-300 rounded-xl bg-white/50 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#8b7355]/50 focus:border-[#8b7355] transition-all"
                  placeholder="12.345.678-9"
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
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-10 pr-3 py-2.5 border border-stone-300 rounded-xl bg-white/50 text-stone-800 placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-[#8b7355]/50 focus:border-[#8b7355] transition-all"
                  placeholder="••••••••"
                />
              </div>
            </div>

            {/* Botón Submit */}
            <button
              type="submit"
              className="w-full bg-[#8b7355] hover:bg-[#766248] text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-lg mt-4 flex justify-center items-center"
            >
              Entrar a mis clases
            </button>
          </form>

          {/* Mensaje para Alumnos Eventuales */}
          <div className="mt-8 pt-6 border-t border-[#e8dcc4] text-center">
            <p className="text-sm text-stone-500">
              ¿Tienes un link público de una clase? <br />
              <span className="font-semibold text-stone-700">Pídele el enlace directo a tu profesor.</span>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}