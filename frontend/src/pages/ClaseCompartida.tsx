import { useState } from 'react';
// useParams nos servirá después para leer el "token" de la URL
import { useParams } from 'react-router-dom'; 
import { Lock, FileText, Unlock } from 'lucide-react';
import fondoImg from '../assets/Fondo.png';

export default function ClaseCompartida() {
  // Simulamos que leemos el token de la URL (ej: matematicas-xyz)
  const { token } = useParams();
  const [pin, setPin] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log(`Intentando desbloquear la clase ${token} con el PIN:`, pin);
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
      <div className="absolute inset-0 bg-stone-900/10 z-0"></div>

      <div className="z-10 w-full max-w-sm">
        
        {/* Tarjeta de PIN */}
        <div className="bg-[#fcf9f2]/95 backdrop-blur-sm rounded-3xl shadow-2xl border border-[#e8dcc4] p-8 text-center">
          
          <div className="inline-flex bg-[#8b7355]/20 p-4 rounded-full mb-4 relative">
            <Lock className="h-8 w-8 text-[#8b7355]" />
            {/* Pequeño icono flotante para dar contexto de documento */}
            <div className="absolute -bottom-1 -right-1 bg-[#fcf9f2] rounded-full p-1 border border-[#e8dcc4]">
              <FileText className="h-4 w-4 text-stone-500" />
            </div>
          </div>
          
          {/* Aquí más adelante mostraremos el nombre real de la clase consultando la Base de Datos */}
          <h2 className="text-xl font-bold text-stone-800">Material Protegido</h2>
          <p className="text-stone-500 text-sm mt-2 mb-8 leading-relaxed">
            Esta clase requiere un PIN de 4 dígitos proporcionado por tu profesor.
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <input
                type="password" // Oculta los números
                inputMode="numeric" // En celulares, abre el teclado numérico directamente
                maxLength={4} // Máximo 4 números
                required
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} // Solo permite números
                className="block w-32 mx-auto text-center text-3xl tracking-widest py-3 border-2 border-stone-300 rounded-2xl bg-white/50 text-stone-800 placeholder-stone-300 focus:outline-none focus:ring-0 focus:border-[#8b7355] transition-all"
                placeholder="••••"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-[#8b7355] hover:bg-[#766248] text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md hover:shadow-lg flex justify-center items-center group"
            >
              <Unlock className="h-5 w-5 mr-2 group-hover:scale-110 transition-transform" />
              Desbloquear Material
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}
