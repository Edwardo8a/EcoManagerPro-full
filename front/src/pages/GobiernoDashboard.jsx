// =====================================================
// GobiernoDashboard.jsx - DASHBOARD INTEGRAL DE GOBIERNO Y ADMINISTRACIÓN
// Incluye: KPIs Municipales, Gestión de Empresas, Usuarios, Denuncias y Dictamen SEMARNAT
// =====================================================
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/authContext';
import Header from '../components/sections/Header';
import Modal from '../components/Modal';
import SemarnatReviewModal from '../components/SemarnatReviewModal';
import { exportarSemarnatPDF, exportarSemarnatWord } from '../utils/semarnatExporter';
import { 
  StackedBarChart, ComparisonBarChart, MultiLineChart, PieDistributionChart 
} from '../components/ChartComponents';

import { 
  Building2, Factory, MapPin, AlertOctagon, ClipboardList, Thermometer,
  Trophy, TrendingUp, BarChart3, Map, Settings, Users, RefreshCw,
  AlertTriangle, CheckCircle2, Clock, ShieldCheck, FileText, Award, Eye, XCircle, FileDown,
  ChevronRight, ExternalLink, Activity, Filter
} from 'lucide-react';

const StatCard = ({ icon, label, value, sublabel, loading = false, color = 'bg-teal-50 text-teal-700 border-teal-200' }) => (
  <div className="card-clean p-5 border border-slate-200 bg-white">
    <div className="flex items-start justify-between">
      <div className={`p-3 rounded-xl border ${color}`}>
        {icon}
      </div>
      <div className="bg-slate-100 px-3 py-1 rounded-xl border border-slate-200">
        {loading ? (
          <div className="w-12 h-8 bg-slate-200 animate-pulse rounded" />
        ) : (
          <span className="text-2xl font-black text-slate-900">
            {value}
          </span>
        )}
      </div>
    </div>
    <p className="text-xs text-slate-500 font-bold uppercase tracking-wider mt-3">{label}</p>
    {sublabel && <p className="text-[11px] text-slate-600 font-medium mt-0.5">{sublabel}</p>}
  </div>
);

export default function GobiernoDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState('semarnat'); // 'semarnat', 'empresas', 'graficas'
  
  // Estado SEMARNAT
  const [reportesSemarnat, setReportesSemarnat] = useState([]);
  const [selectedSemarnat, setSelectedSemarnat] = useState(null);

  // Estado para datos reales del municipio
  const [resumen, setResumen] = useState({
    totalEmpresas: 3,
    totalSensores: 3,
    empresasCriticas: 1,
    reportesPendientes: 2,
    promedioMunicipal: 38.5,
  });

  const [topEmpresas, setTopEmpresas] = useState([
    { id: '1', nombre: 'Industrias Químicas del Bajío', pm25: 48.2, estado: 'CRÍTICO', giro: 'Química' },
    { id: '2', nombre: 'Textiles San Juan', pm25: 35.1, estado: 'MODERADO', giro: 'Textil' },
    { id: '3', nombre: 'Metalúrgica Querétaro', pm25: 22.4, estado: 'BUENO', giro: 'Metalmecánica' },
  ]);

  const loadData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      // 1. Obtener Cédulas SEMARNAT de todas las empresas
      const semarnatRes = await fetch('/api/semarnat/admin/reportes', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (semarnatRes.ok) {
        const dataSem = await semarnatRes.json();
        setReportesSemarnat(dataSem.reportes || []);
      }

      // 2. Obtener resumen municipal
      const resumenRes = await fetch('/api/gobierno/resumen', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resumenRes.ok) {
        const dataRes = await resumenRes.json();
        if (dataRes.resumen) setResumen(dataRes.resumen);
      }

      // 3. Obtener empresas
      const topRes = await fetch('/api/gobierno/top-empresas?limit=10', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (topRes.ok) {
        const dataTop = await topRes.json();
        if (dataTop.empresas?.length > 0) setTopEmpresas(dataTop.empresas);
      }
    } catch (error) {
      console.error('Error cargando datos de gobierno:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalPendientesSemarnat = reportesSemarnat.filter(r => r.estado === 'pendiente_revision').length;
  const totalAprobadosSemarnat = reportesSemarnat.filter(r => r.estado === 'aprobado').length;
  const totalRechazadosSemarnat = reportesSemarnat.filter(r => r.estado === 'rechazado').length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
        
        {/* ENCABEZADO PRINCIPAL DE GOBIERNO */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 mb-8 border border-slate-200 shadow-md">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <span className="badge-emerald mb-2 inline-flex">
                <ShieldCheck className="w-3.5 h-3.5" /> Panel Principal de Gobierno & Administración Municipal
              </span>
              <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight">
                San Juan del Río · Dirección de Ecología
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1 font-medium">
                Supervisión ambiental, gestión de empresas, atención de denuncias ciudadanas y aprobación de Cédulas COA (SEMARNAT).
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={loadData}
                disabled={refreshing}
                className="btn-emerald text-xs !py-2.5 !px-4"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
                <span>Sincronizar Todo</span>
              </button>
            </div>
          </div>
        </div>

        {/* ACCESOS DIRECTOS Y NAVEGACIÓN MUNICIPAL */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <Link
            to="/admin/empresas"
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-teal-600 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-teal-50 text-teal-700 rounded-xl">
                <Building2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Gestión de Empresas</h4>
                <p className="text-xs text-slate-500 font-medium">Alta, edición y sensores</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-teal-700 group-hover:translate-x-1 transition-all" />
          </Link>

          <Link
            to="/admin/usuarios"
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-teal-600 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-blue-50 text-blue-700 rounded-xl">
                <Users className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Gestión de Usuarios</h4>
                <p className="text-xs text-slate-500 font-medium">Cuentas y roles del sistema</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-blue-700 group-hover:translate-x-1 transition-all" />
          </Link>

          <Link
            to="/gobierno/denuncias"
            className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:border-teal-600 hover:shadow-md transition-all flex items-center justify-between group"
          >
            <div className="flex items-center gap-3">
              <div className="p-3 bg-amber-50 text-amber-700 rounded-xl">
                <ClipboardList className="w-6 h-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm">Atención de Denuncias</h4>
                <p className="text-xs text-slate-500 font-medium">Folios web y WhatsApp</p>
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-amber-700 group-hover:translate-x-1 transition-all" />
          </Link>
        </div>

        {/* METRICAS Y KPIS MUNICIPALES */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={<FileText className="w-6 h-6 text-teal-700" />}
            label="Cédulas SEMARNAT Recibidas"
            value={reportesSemarnat.length}
            sublabel="Periodo 2026"
            loading={loading}
          />
          <StatCard
            icon={<Clock className="w-6 h-6 text-amber-700" />}
            label="Cédulas Pendientes Dictamen"
            value={totalPendientesSemarnat}
            sublabel="Requieren revisión"
            loading={loading}
            color="bg-amber-50 text-amber-700 border-amber-200"
          />
          <StatCard
            icon={<Building2 className="w-6 h-6 text-blue-700" />}
            label="Empresas Registradas"
            value={resumen.totalEmpresas || 3}
            sublabel="Jurisdicción San Juan"
            loading={loading}
            color="bg-blue-50 text-blue-700 border-blue-200"
          />
          <StatCard
            icon={<AlertOctagon className="w-6 h-6 text-rose-700" />}
            label="Empresas con Alerta / Críticas"
            value={resumen.empresasCriticas || 1}
            sublabel="Superan norma de PM2.5"
            loading={loading}
            color="bg-rose-50 text-rose-700 border-rose-200"
          />
        </div>

        {/* NAVEGACIÓN POR PESTAÑAS (TABS) */}
        <div className="flex items-center gap-2 mb-6 border-b border-slate-200 pb-3">
          <button
            onClick={() => setActiveTab('semarnat')}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
              activeTab === 'semarnat' ? 'bg-teal-600 text-white shadow-md' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Aprobación Cédulas SEMARNAT ({reportesSemarnat.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('empresas')}
            className={`px-5 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-2 ${
              activeTab === 'empresas' ? 'bg-teal-600 text-white shadow-md' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Auditoría de Empresas ({topEmpresas.length})</span>
          </button>
        </div>

        {/* CONTENIDO TAB 1: REVISIÓN Y APROBACIÓN SEMARNAT */}
        {activeTab === 'semarnat' && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md mb-8">
            <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-teal-700" />
                <h2 className="text-lg font-bold text-slate-900">Módulo de Dictamen y Aprobación de Cédulas COA (SEMARNAT)</h2>
              </div>
              <span className="text-xs text-slate-500 font-mono font-bold">NOM-SEMARNAT / CONAGUA</span>
            </div>

            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left text-xs text-slate-800">
                <thead className="bg-slate-100 text-slate-700 uppercase font-bold font-mono border-b border-slate-200">
                  <tr>
                    <th className="p-3">Folio Oficial</th>
                    <th className="p-3">Empresa</th>
                    <th className="p-3">Norma Aplicable</th>
                    <th className="p-3">Volumen Declarado</th>
                    <th className="p-3">Estatus Dictamen</th>
                    <th className="p-3 text-right">Acciones y Exportación</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {reportesSemarnat.map((rep) => (
                    <tr key={rep.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-mono font-bold text-teal-800">{rep.folio_semarnat}</td>
                      <td className="p-3 font-bold text-slate-900">{rep.empresa?.nombre || 'Industrias Químicas del Bajío'}</td>
                      <td className="p-3 font-mono">{rep.norma_aplicable}</td>
                      <td className="p-3 font-bold text-teal-800">{rep.volumen_anual} {rep.unidad_medida}</td>
                      <td className="p-3">
                        {rep.estado === 'aprobado' && <span className="badge-emerald">Aprobado</span>}
                        {rep.estado === 'pendiente_revision' && <span className="badge-amber">Pendiente Revisión</span>}
                        {rep.estado === 'rechazado' && <span className="badge-rose">Rechazado</span>}
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setSelectedSemarnat(rep)}
                            className="btn-emerald text-xs !py-1.5 !px-3"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Revisar Cédula</span>
                          </button>
                          <button
                            onClick={() => exportarSemarnatPDF(rep)}
                            className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-md text-[11px] font-bold flex items-center gap-1 shadow-sm transition-all"
                            title="Descargar PDF Oficial"
                          >
                            <FileDown className="w-3 h-3" />
                            <span>PDF</span>
                          </button>
                          <button
                            onClick={() => exportarSemarnatWord(rep)}
                            className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-[11px] font-bold flex items-center gap-1 shadow-sm transition-all"
                            title="Descargar Word (.docx)"
                          >
                            <FileText className="w-3 h-3" />
                            <span>Word</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* CONTENIDO TAB 2: AUDITORÍA Y LISTADO DE EMPRESAS */}
        {activeTab === 'empresas' && (
          <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md mb-8">
            <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <Factory className="w-5 h-5 text-teal-700" />
                <h2 className="text-lg font-bold text-slate-900">Directorio y Monitoreo de Empresas Industriales</h2>
              </div>
              <Link to="/admin/empresas" className="btn-emerald text-xs !py-1.5 !px-3">
                <Plus className="w-3.5 h-3.5" /> Administrar Empresas
              </Link>
            </div>

            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left text-xs text-slate-800">
                <thead className="bg-slate-100 text-slate-700 uppercase font-bold font-mono border-b border-slate-200">
                  <tr>
                    <th className="p-3">Nombre / Razón Social</th>
                    <th className="p-3">Giro Industrial</th>
                    <th className="p-3">Emisión PM2.5</th>
                    <th className="p-3">Estatus Ambiental</th>
                    <th className="p-3 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {topEmpresas.map((emp) => (
                    <tr key={emp.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-bold text-slate-900">{emp.nombre}</td>
                      <td className="p-3">{emp.giro || 'Industrial'}</td>
                      <td className="p-3 font-mono font-bold text-teal-800">{emp.pm25} µg/m³</td>
                      <td className="p-3">
                        {emp.pm25 > 45 ? <span className="badge-rose">EXCEDE NORMA</span> : <span className="badge-emerald">BUENO</span>}
                      </td>
                      <td className="p-3 text-right">
                        <Link to={`/admin/empresas`} className="text-teal-700 font-bold hover:underline">
                          Ver Detalles →
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>

      {/* MODAL DE REVISIÓN */}
      {selectedSemarnat && (
        <Modal isOpen={true} onClose={() => setSelectedSemarnat(null)} title={`Dictamen Técnico Cédula SEMARNAT: ${selectedSemarnat.folio_semarnat}`}>
          <SemarnatReviewModal
            reporte={selectedSemarnat}
            onClose={() => setSelectedSemarnat(null)}
            onUpdated={() => loadData()}
          />
        </Modal>
      )}

    </div>
  );
}