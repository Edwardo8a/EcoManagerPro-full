// =====================================================
// EmpresaDashboard.jsx - CON DENUNCIAS ASIGNADAS Y CÉDULA SEMARNAT
// =====================================================
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/authContext';
import Header from '../components/sections/Header';
import Modal from '../components/Modal';
import SemarnatForm from '../components/SemarnatForm';
import { exportarSemarnatPDF, exportarSemarnatWord } from '../utils/semarnatExporter';

import {
  Factory, MapPin, Phone, FileText, Wind, Cloud, Droplets, TrendingUp,
  Target, BarChart3, AlertTriangle, AlertOctagon, Info, Search, CheckCircle2,
  Clock, ClipboardList, FileDown, RefreshCw, ShieldAlert, Gauge, Plus, ShieldCheck, Award,
  Eye, Edit3, MessageSquare, Save, XCircle
} from 'lucide-react';

const MetricCard = ({ icon, label, value, unit, status, loading = false }) => {
  return (
    <div className="card-clean p-5 border border-slate-200 bg-white">
      <div className="flex items-center justify-between mb-3">
        <div className="p-3 bg-teal-50 rounded-xl text-teal-700 border border-teal-200">{icon}</div>
        <span className={status === 'BUENO' ? 'badge-emerald' : 'badge-rose'}>{status}</span>
      </div>
      <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{label}</p>
      <h3 className="text-3xl font-black text-slate-900">{value} <span className="text-sm font-medium text-slate-500">{unit}</span></h3>
    </div>
  );
};

export default function EmpresaDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [empresaData, setEmpresaData] = useState(null);
  
  // Estado SEMARNAT
  const [showSemarnatModal, setShowSemarnatModal] = useState(false);
  const [reportesSemarnat, setReportesSemarnat] = useState([]);

  // Estado Denuncias Asignadas
  const [denunciasEmpresa, setDenunciasEmpresa] = useState([]);
  const [selectedDenuncia, setSelectedDenuncia] = useState(null);
  const [nuevoEstado, setNuevoEstado] = useState('');
  const [notaEmpresa, setNotaEmpresa] = useState('');
  const [savingDenuncia, setSavingDenuncia] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      
      // 1. Cargar datos de empresa
      if (user?.empresa_id) {
        const resEmp = await fetch(`/api/empresas/${user.empresa_id}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (resEmp.ok) {
          const empObj = await resEmp.json();
          setEmpresaData(empObj);
        }
      } else {
        setEmpresaData({
          nombre: 'Industrias Químicas del Bajío S.A. de C.V.',
          rfc: 'IQB900101XYZ',
          giro: 'Química Industrial',
          direccion: 'Av. Central 45, Valle de Oro, San Juan del Río'
        });
      }

      // 2. Cargar reportes SEMARNAT
      const resSem = await fetch('/api/semarnat/mis-reportes', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resSem.ok) {
        const dataSem = await resSem.json();
        setReportesSemarnat(dataSem.reportes || []);
      }

      // 3. Cargar Denuncias Asignadas a esta Empresa
      const resDen = await fetch('/api/denuncias/empresa', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (resDen.ok) {
        const dataDen = await resDen.json();
        setDenunciasEmpresa(dataDen.denuncias || []);
      }
    } catch (error) {
      console.error('Error cargando datos de empresa:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleActualizarDenuncia = async (e) => {
    e.preventDefault();
    if (!selectedDenuncia) return;
    setSavingDenuncia(true);

    try {
      const token = localStorage.getItem('token');
      const folioId = selectedDenuncia.folio || selectedDenuncia.id;
      const res = await fetch(`/api/denuncias/empresa/${folioId}/estado`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          estado: nuevoEstado || selectedDenuncia.estado,
          nota: notaEmpresa
        })
      });

      if (res.ok) {
        setSelectedDenuncia(null);
        await loadData();
      }
    } catch (err) {
      console.error('Error al actualizar denuncia:', err);
    } finally {
      setSavingDenuncia(false);
    }
  };

  const denunciasPendientes = denunciasEmpresa.filter(d => d.estado === 'pendiente' || d.estado === 'en_proceso').length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 pb-20">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
        
        {/* ENCABEZADO DE EMPRESA */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 mb-8 border border-slate-200 shadow-md">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div>
              <span className="badge-emerald mb-2 inline-flex">
                <Factory className="w-3.5 h-3.5" /> Portal de Cumplimiento Industrial
              </span>
              <h1 className="text-3xl font-black text-slate-900">
                {empresaData?.nombre || 'Industrias Químicas del Bajío'}
              </h1>
              <div className="flex flex-wrap gap-4 text-xs font-semibold text-slate-600 mt-2">
                <span className="flex items-center gap-1 font-mono text-teal-800">
                  <FileText className="w-4 h-4" /> RFC: {empresaData?.rfc || 'IQB900101XYZ'}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-slate-400" /> {empresaData?.direccion || 'Valle de Oro'}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowSemarnatModal(true)}
                className="btn-emerald"
              >
                <Plus className="w-5 h-5" />
                <span>Nueva Cédula SEMARNAT</span>
              </button>
            </div>
          </div>
        </div>

        {/* METRICAS AMBIENTALES Y DENUNCIAS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <MetricCard
            icon={<ClipboardList className="w-6 h-6 text-amber-700" />}
            label="Denuncias Asignadas Pendientes"
            value={denunciasPendientes}
            unit="reportes"
            status={denunciasPendientes > 0 ? 'REVISIÓN' : 'BUENO'}
          />
          <MetricCard
            icon={<Droplets className="w-6 h-6 text-teal-700" />}
            label="Emisión PM2.5 Promedio"
            value="32.50"
            unit="µg/m³"
            status="BUENO"
          />
          <MetricCard
            icon={<ShieldCheck className="w-6 h-6 text-teal-700" />}
            label="Estatus Cumplimiento NOM"
            value="Cumple"
            unit="SEMARNAT"
            status="BUENO"
          />
        </div>

        {/* SECCIÓN 1: DENUNCIAS ASIGNADAS A ESTA EMPRESA */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md mb-8">
          <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-teal-700" />
              <h2 className="text-lg font-bold text-slate-900">Denuncias Ambientalmente Señaladas a Mi Empresa</h2>
            </div>
            <span className="text-xs text-slate-500 font-bold font-mono">Atención y Cambio de Estado</span>
          </div>

          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left text-xs text-slate-800">
              <thead className="bg-slate-100 text-slate-700 uppercase font-bold font-mono border-b border-slate-200">
                <tr>
                  <th className="p-3">Folio</th>
                  <th className="p-3">Tipo de Incidente</th>
                  <th className="p-3">Descripción</th>
                  <th className="p-3">Urgencia</th>
                  <th className="p-3">Estatus Actual</th>
                  <th className="p-3 text-right">Acción Empresa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {denunciasEmpresa.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-500 font-semibold">
                      No hay denuncias señaladas a tu empresa actualmente.
                    </td>
                  </tr>
                ) : (
                  denunciasEmpresa.map((den) => (
                    <tr key={den.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-mono font-bold text-teal-800">{den.folio || den.idSeguimiento}</td>
                      <td className="p-3 font-bold text-slate-900">{den.tipo}</td>
                      <td className="p-3 max-w-xs truncate">{den.descripcion}</td>
                      <td className="p-3 uppercase font-bold text-amber-800">{den.urgencia || 'media'}</td>
                      <td className="p-3">
                        {den.estado === 'atendida' && <span className="badge-emerald">Atendida</span>}
                        {den.estado === 'en_proceso' && <span className="badge-amber">En Proceso</span>}
                        {den.estado === 'pendiente' && <span className="badge-amber">Pendiente</span>}
                        {den.estado === 'rechazada' && <span className="badge-rose">Rechazada</span>}
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => {
                            setSelectedDenuncia(den);
                            setNuevoEstado(den.estado);
                            setNotaEmpresa(den.nota_admin || den.nota || '');
                          }}
                          className="btn-emerald text-xs !py-1.5 !px-3"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>Actualizar Estatus</span>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* SECCIÓN 2: SEMARNAT / COA (CÉDULA DE OPERACIÓN ANUAL) */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-md mb-8">
          <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-teal-700" />
              <h2 className="text-lg font-bold text-slate-900">Histórico de Cédulas de Operación Anual (SEMARNAT / COA)</h2>
            </div>
            <button
              onClick={() => setShowSemarnatModal(true)}
              className="btn-emerald text-xs !py-1.5 !px-3"
            >
              <Plus className="w-3.5 h-3.5" /> Presentar Cédula COA
            </button>
          </div>

          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-left text-xs text-slate-800">
              <thead className="bg-slate-100 text-slate-700 uppercase font-bold font-mono border-b border-slate-200">
                <tr>
                  <th className="p-3">Folio SEMARNAT</th>
                  <th className="p-3">Periodo</th>
                  <th className="p-3">Norma Aplicable</th>
                  <th className="p-3">Emisión Declarada</th>
                  <th className="p-3">Estado Dictamen</th>
                  <th className="p-3">Observaciones Autoridad</th>
                  <th className="p-3 text-right">Descarga Oficial</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {reportesSemarnat.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="p-6 text-center text-slate-500 font-semibold">
                      No hay cédulas presentadas. Haz clic en "Presentar Cédula COA" para comenzar.
                    </td>
                  </tr>
                ) : (
                  reportesSemarnat.map((rep) => (
                    <tr key={rep.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-3 font-mono font-bold text-teal-800">{rep.folio_semarnat}</td>
                      <td className="p-3 font-bold text-slate-900">{rep.periodo}</td>
                      <td className="p-3 font-mono">{rep.norma_aplicable}</td>
                      <td className="p-3 font-bold text-teal-800">{rep.volumen_anual} {rep.unidad_medida}</td>
                      <td className="p-3">
                        {rep.estado === 'aprobado' && <span className="badge-emerald">Aprobado</span>}
                        {rep.estado === 'pendiente_revision' && <span className="badge-amber">Pendiente Revisión</span>}
                        {rep.estado === 'rechazado' && <span className="badge-rose">Rechazado</span>}
                      </td>
                      <td className="p-3 text-slate-600 italic max-w-xs truncate">
                        {rep.nota_gobierno || 'En espera de dictamen técnico'}
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => exportarSemarnatPDF(rep)}
                            className="px-2.5 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded-md text-[11px] font-bold flex items-center gap-1 shadow-sm transition-all"
                            title="Descargar PDF Oficial"
                          >
                            <FileDown className="w-3 h-3" />
                            <span>PDF</span>
                          </button>
                          <button
                            onClick={() => exportarSemarnatWord(rep)}
                            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-[11px] font-bold flex items-center gap-1 shadow-sm transition-all"
                            title="Descargar Word Editable (.docx)"
                          >
                            <FileText className="w-3 h-3" />
                            <span>Word</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>

      {/* MODAL CAMBIO DE ESTADO DE DENUNCIA POR LA EMPRESA */}
      {selectedDenuncia && (
        <Modal isOpen={true} onClose={() => setSelectedDenuncia(null)} title={`Actualizar Estado de Denuncia: ${selectedDenuncia.folio || selectedDenuncia.idSeguimiento}`}>
          <form onSubmit={handleActualizarDenuncia} className="space-y-4 text-slate-900">
            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
              <span className="font-bold block text-slate-700">{selectedDenuncia.tipo}</span>
              <p className="text-slate-600 mt-1">{selectedDenuncia.descripcion}</p>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Nuevo Estado de la Denuncia</label>
              <select
                value={nuevoEstado}
                onChange={(e) => setNuevoEstado(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 font-bold focus:border-teal-600 outline-none"
              >
                <option value="pendiente">Pendiente</option>
                <option value="en_proceso">En Proceso (Implementando Correctivos)</option>
                <option value="atendida">Atendida (Problema Solucionado)</option>
                <option value="rechazada">Rechazada (No aplica a la empresa)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Respuesta u Observaciones Oficiales de la Empresa</label>
              <textarea
                rows={3}
                required
                value={notaEmpresa}
                onChange={(e) => setNotaEmpresa(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 font-medium focus:border-teal-600 outline-none resize-none"
                placeholder="Explica las acciones tomadas por la empresa para corregir o atender este reporte..."
              />
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-3">
              <button
                type="button"
                onClick={() => setSelectedDenuncia(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={savingDenuncia}
                className="btn-emerald text-xs !py-2 !px-5 flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                <span>{savingDenuncia ? 'Guardando...' : 'Guardar y Notificar'}</span>
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* MODAL NUEVA CÉDULA SEMARNAT */}
      {showSemarnatModal && (
        <Modal isOpen={true} onClose={() => setShowSemarnatModal(false)} title="Presentación de Cédula de Operación Anual (SEMARNAT / COA)">
          <SemarnatForm
            onSuccess={() => { setShowSemarnatModal(false); loadData(); }}
            onCancel={() => setShowSemarnatModal(false)}
          />
        </Modal>
      )}

    </div>
  );
}