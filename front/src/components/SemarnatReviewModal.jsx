// =====================================================
// SemarnatReviewModal.jsx - MODAL DE REVISIÓN CON EXPORTACIÓN A PDF Y WORD (.DOCX)
// =====================================================
import { useState } from 'react';
import { ShieldCheck, CheckCircle2, XCircle, AlertTriangle, FileText, Building2, Calendar, Award, FileDown } from 'lucide-react';
import { exportarSemarnatPDF, exportarSemarnatWord } from '../utils/semarnatExporter';

export default function SemarnatReviewModal({ reporte, onClose, onUpdated }) {
  const [estado, setEstado] = useState(reporte?.estado || 'aprobado');
  const [notaGobierno, setNotaGobierno] = useState(reporte?.nota_gobierno || '');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleReview = async (nuevoEstado) => {
    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/semarnat/admin/reportes/${reporte.id}/revisar`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          estado: nuevoEstado,
          nota_gobierno: notaGobierno
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Error al revisar reporte');
      }

      if (onUpdated) onUpdated(result.reporte);
      if (onClose) onClose();

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!reporte) return null;

  return (
    <div className="space-y-4 text-slate-900">
      
      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {/* BOTONES DE DESCARGA OFICIAL PDF Y WORD */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-teal-50 p-3.5 rounded-2xl border border-teal-200">
        <div>
          <h4 className="text-xs font-bold text-teal-900">Formato Oficial de Cédula (SEMARNAT)</h4>
          <p className="text-[11px] text-teal-700">Descarga la cédula oficial membretada lista para firmar o editar.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => exportarSemarnatPDF(reporte)}
            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm transition-all"
            title="Descargar Formato PDF"
          >
            <FileDown className="w-3.5 h-3.5" />
            <span>Descargar PDF</span>
          </button>

          <button
            onClick={() => exportarSemarnatWord(reporte)}
            className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold flex items-center gap-1 shadow-sm transition-all"
            title="Descargar Formato Word .docx"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Descargar Word (.docx)</span>
          </button>
        </div>
      </div>

      {/* DETALLES DEL REPORTE */}
      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
        <div className="flex items-center justify-between">
          <span className="font-mono text-xs font-bold text-teal-800 bg-teal-100 px-2.5 py-1 rounded-lg border border-teal-300">
            {reporte.folio_semarnat}
          </span>
          <span className="text-xs font-bold text-slate-700">{reporte.periodo}</span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-slate-500 block font-semibold">Empresa Solicitante</span>
            <span className="text-slate-900 font-bold flex items-center gap-1 mt-0.5">
              <Building2 className="w-3.5 h-3.5 text-teal-700" />
              {reporte.empresa?.nombre || 'Industrias Químicas del Bajío'}
            </span>
          </div>
          <div>
            <span className="text-slate-500 block font-semibold">Norma Evaluada</span>
            <span className="text-slate-900 font-mono font-bold">{reporte.norma_aplicable}</span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs border-t border-slate-200 pt-2">
          <div>
            <span className="text-slate-500 block font-semibold">Tipo de Emisión</span>
            <span className="text-slate-800 font-medium">{reporte.tipo_emision}</span>
          </div>
          <div>
            <span className="text-slate-500 block font-semibold">Volumen Declarado</span>
            <span className="text-teal-800 font-bold">{reporte.volumen_anual} {reporte.unidad_medida}</span>
          </div>
        </div>

        <div className="border-t border-slate-200 pt-2">
          <span className="text-slate-500 block text-xs font-semibold mb-1">Plan de Manejo Registrado</span>
          <p className="text-xs text-slate-800 bg-white p-2.5 rounded-xl border border-slate-200 leading-relaxed font-medium">
            {reporte.plan_manejo_descripcion || 'Sin descripción adicional'}
          </p>
        </div>
      </div>

      {/* RESOLUCIÓN DE LA AUTORIDAD */}
      <div>
        <label className="block text-xs font-bold text-slate-800 mb-1">Observaciones u Dictamen Oficial de la Autoridad</label>
        <textarea
          rows={3}
          value={notaGobierno}
          onChange={(e) => setNotaGobierno(e.target.value)}
          className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:border-teal-600 outline-none resize-none font-medium shadow-sm"
          placeholder="Escribe el dictamen técnico o requisitos de ajuste para la empresa..."
        />
      </div>

      {/* ACCIONES DE APROBACIÓN */}
      <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3">
        <button
          onClick={() => handleReview('rechazado')}
          disabled={loading}
          className="flex-1 px-4 py-2.5 bg-rose-100 hover:bg-rose-200 text-rose-900 border border-rose-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
        >
          <XCircle className="w-4 h-4 text-rose-700" />
          <span>Rechazar / Requerir Ajustes</span>
        </button>

        <button
          onClick={() => handleReview('aprobado')}
          disabled={loading}
          className="flex-1 btn-emerald text-xs !py-2.5 flex items-center justify-center gap-1.5"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Aprobar Cédula SEMARNAT</span>
        </button>
      </div>

    </div>
  );
}
