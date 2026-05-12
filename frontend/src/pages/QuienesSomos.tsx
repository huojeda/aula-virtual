import { ArrowLeft, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import fondoImg from '../assets/Fondo.png';

export default function QuienesSomos() {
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
            <Users className="h-10 w-10 text-[#8b7355]" />
          </div>
          <h2 className="text-3xl font-bold text-[#8b7355] mb-6">Quiénes Somos</h2>
          <p className="text-lg text-stone-600 leading-relaxed font-medium">
            Somos una plataforma educativa dedicada a transformar la enseñanza de las Matemáticas y la Física. 
            Nuestro objetivo es conectar a profesores y alumnos a través de un aula virtual intuitiva, rápida y accesible, 
            donde el aprendizaje no tiene límites.
          </p>
        </div>
      </div>
    </div>
  );
}
