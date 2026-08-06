import { BookOpen, GraduationCap, Users, Mail, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import fondoImg from '../assets/Fondo.png';

export default function Home() {
  return (
    <div 
      className="min-h-screen flex flex-col justify-center items-center p-4 relative"
      style={{
        backgroundImage: `url(${fondoImg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Navbar Superior (Flotante) */}
      <nav className="absolute top-0 left-0 w-full z-20 px-6 py-5 bg-stone-900/30 backdrop-blur-md border-b border-white/10">
        <div className="flex w-full flex-wrap justify-between sm:justify-evenly gap-y-3 max-w-5xl mx-auto">
          <Link to="/quienes-somos" className="text-[#fcf9f2]/90 hover:text-white text-sm font-bold tracking-wide transition-colors drop-shadow-md">Quiénes Somos</Link>
          <Link to="/historia" className="text-[#fcf9f2]/90 hover:text-white text-sm font-bold tracking-wide transition-colors drop-shadow-md">Nuestra Historia</Link>
          <Link to="/ubicacion" className="text-[#fcf9f2]/90 hover:text-white text-sm font-bold tracking-wide transition-colors drop-shadow-md">Ubicación</Link>
          
          {/* Nuevo enlace a la Guía de Uso agregado aquí */}
          <Link to="/ayuda" className="text-[#fcf9f2]/90 hover:text-white text-sm font-bold tracking-wide transition-colors drop-shadow-md">Guía de Uso</Link>
          
          <Link to="/contacto" className="text-[#fcf9f2]/90 hover:text-white text-sm font-bold tracking-wide transition-colors drop-shadow-md">Contacto</Link>
        </div>
      </nav>

      {/* Capa oscura (Overlay) */}
      <div className="absolute inset-0 bg-stone-900/10 z-0"></div>

      <div className="z-10 w-full flex flex-col items-center pt-24 sm:pt-16">
        
        {/* Encabezado */}
        <div className="text-center mb-10">
          <div className="flex justify-center mb-4">
            <div className="bg-[#8b7355] p-3.5 rounded-2xl shadow-lg border border-white/10">
              <BookOpen className="h-8 w-8 text-[#fcf9f2]" />
            </div>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-[#fcf9f2] mb-3 tracking-tight drop-shadow-md">
            Aula Virtual de Matematicas y Fisica
          </h1>
          <p className="text-base text-stone-200 max-w-sm mx-auto drop-shadow">
            La plataforma más rápida para compartir y acceder a tu material educativo.
          </p>
        </div>

        {/* Contenedor de las Tarjetas */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full max-w-2xl">
          
          {/* Tarjeta: Soy Alumno */}
          <div className="bg-[#e8dccb]/70 backdrop-blur-sm rounded-3xl shadow-xl border border-[#e8dcc4] p-6 hover:shadow-2xl transition-all hover:-translate-y-1">
            <div className="bg-[#8b7355]/20 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
              <GraduationCap className="h-6 w-6 text-[#8b7355]" />
            </div>
            <h2 className="text-xl font-bold text-stone-800 mb-2">Portal Alumno</h2>
            <p className="text-stone-600 mb-6 text-sm h-10 leading-relaxed">
              Accede a tus clases, descarga material y realiza pruebas rápidamente.
            </p>
            <Link to="/acceso-alumno" className="block w-full bg-[#8b7355] hover:bg-[#766248] text-white font-semibold py-2.5 px-4 rounded-xl transition-colors shadow-sm text-sm text-center">
              Ingresar a mis clases
            </Link>
          </div>

          {/* Tarjeta: Soy Profesor */}
          <div className="bg-[#e8dccb]/70 backdrop-blur-sm rounded-3xl shadow-xl border border-[#e8dcc4] p-6 hover:shadow-2xl transition-all hover:-translate-y-1">
            <div className="bg-[#8b7355]/20 w-12 h-12 rounded-xl flex items-center justify-center mb-4">
              <Users className="h-6 w-6 text-[#8b7355]" />
            </div>
            <h2 className="text-xl font-bold text-stone-800 mb-2">Portal Profesor</h2>
            <p className="text-stone-600 mb-6 text-sm h-10 leading-relaxed">
              Sube tu material, crea links públicos y gestiona a tus alumnos.
            </p>
            <Link to="/login-profesor" className="block w-full bg-transparent border-2 border-[#8b7355] text-[#8b7355] hover:bg-[#8b7355]/10 font-semibold py-2.5 px-4 rounded-xl transition-colors text-sm text-center">
              Acceso Profesores
            </Link>
          </div>

        </div>

        {/* Footer / Firma de Desarrollador */}
        <div className="mt-12 flex flex-col items-center gap-2 text-stone-300 text-xs drop-shadow bg-stone-900/40 py-2 px-6 rounded-full border border-white/5 backdrop-blur-sm">
          <p>
            Desarrollado por <span className="font-bold text-[#fcf9f2]">Hugo Ojeda Peña</span>
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 text-stone-400">
            <a 
              href="mailto:hu.ojeda@duocuc.cl" 
              className="flex items-center gap-1.5 hover:text-[#fcf9f2] transition-colors"
            >
              <Mail className="h-3.5 w-3.5" /> 
              hu.ojeda@duocuc.cl
            </a>
            <span className="hidden sm:inline opacity-30">|</span>
            <a 
              href="https://wa.me/56933864038" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center gap-1.5 hover:text-[#fcf9f2] transition-colors"
            >
              <Phone className="h-3.5 w-3.5" /> 
              +569 3386 4038
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}