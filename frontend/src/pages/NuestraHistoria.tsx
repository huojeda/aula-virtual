import { ArrowLeft, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';
import fondoImg from '../assets/Fondo.png';

export default function NuestraHistoria() {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-4 relative" style={{ backgroundImage: `url(${fondoImg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      <div className="z-10 w-full max-w-2xl">
        <div className="mb-6">
          <Link to="/" className="inline-flex items-center text-stone-200 hover:text-white transition-colors text-sm font-medium">
            <ArrowLeft className="h-4 w-4 mr-2" /> Volver al inicio
          </Link>
        </div>
        <div className="bg-[#fcf9f2]/50 backdrop-blur-md rounded-3xl shadow-2xl border border-[#e8dcc4] p-8 md:p-12 text-center">
          <div className="inline-flex bg-[#8b7355]/20 p-4 rounded-full mb-6">
            <BookOpen className="h-10 w-10 text-[#8b7355]" />
          </div>
          <h2 className="text-3xl font-bold text-[#8b7355] mb-6">Nuestra Historia</h2>
          <p className="text-lg text-stone-600 leading-relaxed font-medium mb-4">
            Todo comenzó con la idea de simplificar el acceso al material de estudio. Durante años, hemos visto cómo 
            profesores y alumnos luchan con plataformas complejas y desorganizadas. Por esto decidimos crear un espacio 
            diseñado específicamente para las ciencias exactas.
          </p>
          <p className="text-lg text-stone-600 leading-relaxed font-medium">
            Hoy en día, nuestra Aula Virtual es utilizada para organizar clases, compartir guías y realizar evaluaciones 
            de forma segura y eficiente, enfocados en lo que realmente importa: <span className="font-bold text-[#8b7355]">la educación</span>.
          </p>
        </div>
      </div>
    </div>
  );
}
