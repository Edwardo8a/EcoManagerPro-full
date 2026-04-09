// src/pages/LandingPage.jsx
import Header from '../components/sections/Header';
import Hero from '../components/sections/Hero';
import Problema from '../components/sections/Problema';
import Solucion from '../components/sections/Solucion';
import Beneficios from '../components/sections/Beneficios';
import Indicadores from '../components/sections/Indicadores';
import CTA from '../components/sections/CTA';
import Footer from '../components/sections/Footer';
import { Link } from 'react-router-dom';
import { Megaphone } from 'lucide-react';

const LandingPage = () => {
  return (
    <div className="min-h-screen">
      <Header />
      <main>
        <Hero />
        <Problema />
        <Solucion />
        <Beneficios />
        <Indicadores />
        
        {/* Sección adicional de denuncias - opcional */}
        <section className="section bg-gradient-brand text-white">
          <div className="container-custom text-center">
            <h2 className="text-3xl md:text-4xl font-extrabold mb-4">
              ¿Viste un problema ambiental?
            </h2>
            <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
              Reporta incidentes de contaminación y daños ambientales. Tu denuncia ayuda a construir un municipio más limpio.
            </p>
            <Link
              to="/denuncias"
              className="inline-flex items-center gap-2 bg-white text-primary px-8 py-4 rounded-xl font-bold text-lg hover:bg-primary-50 transition-colors shadow-xl"
            >
              <Megaphone className="w-5 h-5" aria-hidden="true" />
              Hacer una denuncia
            </Link>
          </div>
        </section>

        <CTA />
      </main>
      <Footer />
    </div>
  );
};

export default LandingPage;