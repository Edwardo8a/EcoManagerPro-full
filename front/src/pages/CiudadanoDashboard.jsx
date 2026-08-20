// =====================================================
// CiudadanoDashboard.jsx - TEMA DE ALTO CONTRASTE Y ALTA LEGIBILIDAD
// =====================================================
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { useAuth } from '../context/authContext';
import Header from '../components/sections/Header';
import Modal from '../components/Modal';
import DenunciaForm from '../components/DenunciaForm';

import {
  ClipboardList, AlertTriangle, CheckCircle2, Search,
  RefreshCw, MapPin, Calendar, Building2, Clock,
  MessageSquare, Plus, Activity, Filter, ShieldAlert, Sparkles, ExternalLink, Award
} from 'lucide-react';

const StatCard = ({ icon, label, value, badgeText, badgeColor = 'badge-emerald', loading = false }) => {
  return (
    <div className="card-clean-hover p-5 relative overflow-hidden group">
      <div className="flex items-center justify-between mb-3">
        <div className="p-3 bg-teal-50 rounded-xl text-teal-700 border border-teal-200">
          {icon}
        </div>
        {badgeText && <span className={badgeColor}>{badgeText}</span>}
      </div>
      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{label}</p>
      {loading ? (
        <div className="h-8 w-16 bg-slate-200 animate-pulse rounded-lg mt-1"></div>
      ) : (
        <h3 className="text-3xl font-black text-slate-900 tracking-tight">{value}</h3>
      )}
    </div>
  );
};

const ReporteCard = ({ reporte, onVerDetalle }) => {
  const estadoConfig = {
    'pendiente': { color: 'badge-amber', icon: <Clock className="w-3 h-3" />, label: 'Pendiente' },
    'en_proceso': { color: 'badge-emerald', icon: <Activity className="w-3 h-3" />, label: 'En Proceso' },
    'atendida': { color: 'badge-emerald', icon: <CheckCircle2 className="w-3 h-3" />, label: 'Atendida' },
    'rechazada': { color: 'badge-rose', icon: <AlertTriangle className="w-3 h-3" />, label: 'Rechazada' },
  };

  const estadoKey = reporte.estado?.toLowerCase() || 'pendiente';
  const cfg = estadoConfig[estadoKey] || estadoConfig.pendiente;

  return (
    <div 
      className="card-clean-hover p-5 cursor-pointer bg-white"
      onClick={() => onVerDetalle && onVerDetalle(reporte)}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="font-mono text-xs font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg border border-teal-200">
          {reporte.folio || reporte.idSeguimiento || 'SIN FOLIO'}
        </span>
        <div className="flex items-center gap-2">
          <span className={cfg.color}>{cfg.icon} {cfg.label}</span>
          {reporte.urgencia && (
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-amber-800 border border-amber-300">
              {reporte.urgencia}
            </span>
          )}
        </div>
      </div>

      <h4 className="font-bold text-slate-900 text-base mb-1.5 line-clamp-1">{reporte.tipo}</h4>
      <p className="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed font-medium">{reporte.descripcion}</p>

      <div className="flex items-center justify-between text-[11px] text-slate-500 border-t border-slate-100 pt-3">
        <span className="flex items-center gap-1 font-semibold">
          <MapPin className="w-3.5 h-3.5 text-teal-700" />
          <span className="truncate max-w-[180px]">{reporte.ubicacion || 'San Juan del Río'}</span>
        </span>
        <span className="flex items-center gap-1 font-mono text-slate-500 font-semibold">
          <Calendar className="w-3.5 h-3.5 text-slate-400" />
          {reporte.created_at ? new Date(reporte.created_at).toLocaleDateString('es-MX') : 'Reciente'}
        </span>
      </div>
    </div>
  );
};

export default function CiudadanoDashboard() {
  const { user } = useAuth();
  const [showNuevoReporte, setShowNuevoReporte] = useState(false);
  const [reportes, setReportes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDenuncia, setSelectedDenuncia] = useState(null);
  const [activeFilter, setActiveFilter] = useState('mis');

  const loadData = async () => {
    setRefreshing(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/denuncias/mis-denuncias', {
        headers: { 
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      if (response.ok) {
        const result = await response.json();
        setReportes(result.denuncias || []);
      }
    } catch (error) {
      console.error('Error sincronizando datos:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const reportesFiltrados = reportes.filter(r => {
    if (activeFilter === 'mis') return true;
    if (activeFilter === 'en_proceso') return r.estado === 'en_proceso';
    if (activeFilter === 'atendidas') return r.estado === 'atendida' || r.estado === 'cerrada';
    return true;
  });

  const totalAtendidas = reportes.filter(r => r.estado === 'atendida' || r.estado === 'cerrada').length;
  const totalEnProceso = reportes.filter(r => r.estado === 'en_proceso' || r.estado === 'pendiente').length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
        
        {/* HERO BANNER */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 mb-8 border border-slate-200 shadow-md relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="badge-emerald">
                  <Sparkles className="w-3.5 h-3.5" /> Portal de Ciudadano Activo
                </span>
                <span className="text-xs font-bold font-mono text-slate-500">San Juan del Río</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                Hola, <span className="text-teal-700">{user?.name?.split(' ')[0] || 'Ciudadano'}</span> 👋
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-2xl font-medium leading-relaxed">
                Monitorea tus reportes ambientales, consulta el mapa en tiempo real o reporta cualquier anomalía por Web o WhatsApp con Inteligencia Artificial.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => setShowNuevoReporte(true)}
                className="btn-emerald"
              >
                <Plus className="w-5 h-5" />
                <span>Nuevo Reporte</span>
              </button>

              <button
                onClick={loadData}
                disabled={refreshing}
                className="btn-outline-emerald !p-2.5"
                title="Actualizar datos"
              >
                <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin text-teal-700' : ''}`} />
              </button>
            </div>
          </div>
        </div>

        {/* WHATSAPP ASSISTANT BANNER */}
        <div className="bg-teal-50 rounded-2xl p-5 mb-8 border border-teal-200 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-teal-600 text-white flex items-center justify-center font-bold shadow-md">
              <MessageSquare className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">EcoBot WhatsApp con Gemini AI</h3>
              <p className="text-xs text-slate-600 mt-0.5 font-medium">
                Envía fotos, audios o mensajes por WhatsApp y la IA registrará tu reporte automáticamente en tu cuenta.
              </p>
            </div>
          </div>
          <a
            href="https://wa.me/525660491782?text=Hola%20EcoBot,%20quiero%20hacer%20un%20reporte%20ambiental"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-emerald text-xs !py-2.5 !px-4 whitespace-nowrap flex items-center gap-1.5"
          >
            <MessageSquare className="w-4 h-4" />
            <span>Chat con EcoBot (+52 56 6049 1782)</span>
            <ExternalLink className="w-3.5 h-3.5 ml-0.5" />
          </a>
        </div>

        {/* STATS GRID */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={<ClipboardList className="w-6 h-6" />}
            label="Mis Reportes Registrados"
            value={reportes.length}
            badgeText="Total"
            badgeColor="badge-emerald"
            loading={loading}
          />
          <StatCard
            icon={<Clock className="w-6 h-6 text-amber-700" />}
            label="Reportes En Seguimiento"
            value={totalEnProceso}
            badgeText="En proceso"
            badgeColor="badge-amber"
            loading={loading}
          />
          <StatCard
            icon={<CheckCircle2 className="w-6 h-6 text-emerald-700" />}
            label="Reportes Atendidos"
            value={totalAtendidas}
            badgeText="Resueltos"
            badgeColor="badge-emerald"
            loading={loading}
          />
          <StatCard
            icon={<Activity className="w-6 h-6 text-teal-700" />}
            label="Índice Ambiental Local"
            value="Buena (35 AQI)"
            badgeText="Norma NOM"
            badgeColor="badge-emerald"
            loading={loading}
          />
        </div>

        {/* SECCIÓN PRINCIPAL: FILTROS + MAPA & TIMELINE */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md mb-10">
          
          {/* TAB FILTERS */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-6 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-teal-700" />
              <h2 className="text-lg font-bold text-slate-900">Mis Reportes y Visualización Geoespacial</h2>
            </div>

            <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
              <button
                onClick={() => setActiveFilter('mis')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeFilter === 'mis' ? 'bg-teal-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Mis Reportes ({reportes.length})
              </button>
              <button
                onClick={() => setActiveFilter('en_proceso')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeFilter === 'en_proceso' ? 'bg-amber-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                En Proceso ({totalEnProceso})
              </button>
              <button
                onClick={() => setActiveFilter('atendidas')}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  activeFilter === 'atendidas' ? 'bg-emerald-700 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Atendidos ({totalAtendidas})
              </button>
            </div>
          </div>

          {/* GRID SPLIT: MAPA (IZQUIERDA) Y LISTADO (DERECHA) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* MAPA INTERACTIVO LEAFLET */}
            <div className="lg:col-span-7 h-[450px] rounded-2xl overflow-hidden border border-slate-200 relative z-10 shadow-md">
              <MapContainer
                center={[20.385, -100.002]}
                zoom={13}
                style={{ height: '100%', width: '100%' }}
              >
                <TileLayer
                  url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                  attribution='&copy; <a href="https://carto.com/">CARTO</a>'
                />
                {reportesFiltrados.map((rep, idx) => {
                  if (!rep.coordenadas) return null;
                  return (
                    <Marker 
                      key={rep.id || idx} 
                      position={[rep.coordenadas.lat, rep.coordenadas.lng]}
                    >
                      <Popup>
                        <div className="p-2 min-w-[200px] text-slate-900">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-teal-100 text-teal-800 uppercase">
                            {rep.folio}
                          </span>
                          <h4 className="font-bold text-sm mt-1">{rep.tipo}</h4>
                          <p className="text-xs text-slate-600 mt-1 line-clamp-2">{rep.descripcion}</p>
                        </div>
                      </Popup>
                    </Marker>
                  );
                })}
              </MapContainer>
            </div>

            {/* LISTADO TIMELINE DE REPORTES */}
            <div className="lg:col-span-5 flex flex-col h-[450px]">
              <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
                {loading ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-500">
                    <RefreshCw className="w-8 h-8 animate-spin text-teal-600 mb-2" />
                    <p className="text-xs font-semibold">Cargando denuncias...</p>
                  </div>
                ) : reportesFiltrados.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center p-6 bg-slate-50 rounded-2xl border border-slate-200">
                    <ClipboardList className="w-12 h-12 text-slate-400 mb-3" />
                    <h4 className="font-bold text-slate-900 text-sm">No hay reportes en esta sección</h4>
                    <p className="text-xs text-slate-600 mt-1 mb-4 font-medium">Crea un reporte desde el botón superior o envía tu mensaje por WhatsApp.</p>
                    <button
                      onClick={() => setShowNuevoReporte(true)}
                      className="btn-emerald text-xs !py-2 !px-4"
                    >
                      <Plus className="w-4 h-4" /> Crear Reporte Ahora
                    </button>
                  </div>
                ) : (
                  reportesFiltrados.map((reporte) => (
                    <ReporteCard
                      key={reporte.id || reporte.folio}
                      reporte={reporte}
                      onVerDetalle={(r) => setSelectedDenuncia(r)}
                    />
                  ))
                )}
              </div>
            </div>

          </div>
        </div>

      </main>

      {/* MODAL DETALLE DE REPORTES */}
      <AnimatePresence>
        {selectedDenuncia && (
          <Modal isOpen={true} onClose={() => setSelectedDenuncia(null)} title={`Detalle de Reporte: ${selectedDenuncia.folio}`}>
            <div className="space-y-4 text-slate-900">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-sm font-bold text-teal-800">{selectedDenuncia.tipo}</span>
                <span className="badge-emerald">{selectedDenuncia.estado}</span>
              </div>
              <p className="text-sm leading-relaxed text-slate-700 font-medium">{selectedDenuncia.descripcion}</p>

              <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <span className="text-slate-500 block font-bold">Ubicación</span>
                  <span className="text-slate-900 font-semibold">{selectedDenuncia.ubicacion || 'San Juan del Río'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block font-bold">Fecha de Registro</span>
                  <span className="text-slate-900 font-semibold">{new Date(selectedDenuncia.created_at).toLocaleString('es-MX')}</span>
                </div>
              </div>
            </div>
          </Modal>
        )}
      </AnimatePresence>

      {/* MODAL NUEVO REPORTE */}
      {showNuevoReporte && (
        <Modal isOpen={true} onClose={() => setShowNuevoReporte(false)} title="Crear Nuevo Reporte Ambiental">
          <DenunciaForm onSuccess={() => { setShowNuevoReporte(false); loadData(); }} />
        </Modal>
      )}
    </div>
  );
}