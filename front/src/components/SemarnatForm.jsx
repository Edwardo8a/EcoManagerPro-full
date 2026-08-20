// =====================================================
// SemarnatForm.jsx - FORMULARIO OFICIAL CÉDULA DE OPERACIÓN ANUAL (SEMARNAT / COA)
// =====================================================
import { useState } from 'react';
import { FileText, Send, AlertTriangle, CheckCircle2, Building2, UploadCloud } from 'lucide-react';

export default function SemarnatForm({ onSuccess, onCancel }) {
  const [formData, setFormData] = useState({
    periodo: 'COA 2026',
    norma_aplicable: 'NOM-043-SEMARNAT-2008',
    tipo_emision: 'Emisiones a la atmósfera (Partículas)',
    volumen_anual: '',
    unidad_medida: 'ton/año',
    cumple_limites: true,
    plan_manejo_descripcion: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const normasList = [
    { code: 'NOM-043-SEMARNAT-2008', label: 'NOM-043-SEMARNAT-2008 (Partículas sólidas en fuentes fijas)' },
    { code: 'NOM-085-SEMARNAT-2011', label: 'NOM-085-SEMARNAT-2011 (Contaminantes en humo y gases)' },
    { code: 'NOM-001-SEMARNAT-2021', label: 'NOM-001-SEMARNAT-2021 (Descargas de aguas residuales)' },
    { code: 'NOM-081-SEMARNAT-1994', label: 'NOM-081-SEMARNAT-1994 (Emisiones de ruido en fuentes fijas)' },
    { code: 'NOM-052-SEMARNAT-2005', label: 'NOM-052-SEMARNAT-2005 (Manejo de residuos peligrosos)' },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/semarnat/reportes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Error al registrar la Cédula SEMARNAT');
      }

      setSuccessMsg(`¡Cédula CREADA exitosamente! Folio Oficial: ${result.reporte?.folio_semarnat}`);
      setTimeout(() => {
        if (onSuccess) onSuccess();
      }, 1500);

    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 text-slate-900">
      
      {error && (
        <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 flex-shrink-0 text-rose-600" />
          <span>{error}</span>
        </div>
      )}

      {successMsg && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* PERIODO Y NORMA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Periodo Evaluado</label>
          <input
            type="text"
            required
            value={formData.periodo}
            onChange={(e) => setFormData({ ...formData, periodo: e.target.value })}
            className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:border-teal-600 outline-none font-medium shadow-sm"
            placeholder="Ej: COA 2026"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Norma Oficial Mexicana (NOM)</label>
          <select
            value={formData.norma_aplicable}
            onChange={(e) => setFormData({ ...formData, norma_aplicable: e.target.value })}
            className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:border-teal-600 outline-none font-medium shadow-sm"
          >
            {normasList.map((n) => (
              <option key={n.code} value={n.code}>{n.label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* TIPO Y VOLUMEN */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-1">
          <label className="block text-xs font-bold text-slate-700 mb-1">Tipo de Emisión</label>
          <input
            type="text"
            required
            value={formData.tipo_emision}
            onChange={(e) => setFormData({ ...formData, tipo_emision: e.target.value })}
            className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:border-teal-600 outline-none font-medium shadow-sm"
            placeholder="Ej: Gases / Partículas"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Volumen Anual</label>
          <input
            type="number"
            step="0.01"
            required
            value={formData.volumen_anual}
            onChange={(e) => setFormData({ ...formData, volumen_anual: e.target.value })}
            className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:border-teal-600 outline-none font-medium shadow-sm"
            placeholder="Ej: 124.50"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700 mb-1">Unidad de Medida</label>
          <select
            value={formData.unidad_medida}
            onChange={(e) => setFormData({ ...formData, unidad_medida: e.target.value })}
            className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:border-teal-600 outline-none font-medium shadow-sm"
          >
            <option value="ton/año">toneladas/año</option>
            <option value="m³/año">m³/año</option>
            <option value="kg/día">kg/día</option>
            <option value="dB">decibeles (dB)</option>
          </select>
        </div>
      </div>

      {/* CUMPLE LÍMITES */}
      <div className="flex items-center gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
        <input
          type="checkbox"
          id="cumple"
          checked={formData.cumple_limites}
          onChange={(e) => setFormData({ ...formData, cumple_limites: e.target.checked })}
          className="w-4 h-4 accent-teal-600 rounded cursor-pointer"
        />
        <label htmlFor="cumple" className="text-xs font-bold text-slate-800 cursor-pointer">
          La empresa certifica que las emisiones están dentro de los Límites Máximos Permisibles (LMP) de la NOM.
        </label>
      </div>

      {/* PLAN DE MANEJO AMBIENTAL */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1">Plan de Manejo y Mitigación Ambiental</label>
        <textarea
          rows={3}
          required
          value={formData.plan_manejo_descripcion}
          onChange={(e) => setFormData({ ...formData, plan_manejo_descripcion: e.target.value })}
          className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:border-teal-600 outline-none resize-none font-medium shadow-sm"
          placeholder="Describe la infraestructura de control ambiental, mantenimientos y acciones de mitigación implementadas..."
        />
      </div>

      {/* BOTONES */}
      <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-3">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all"
          >
            Cancelar
          </button>
        )}
        <button
          type="submit"
          disabled={loading}
          className="btn-emerald text-xs !py-2 !px-5"
        >
          {loading ? (
            <span>Enviando a SEMARNAT...</span>
          ) : (
            <>
              <Send className="w-4 h-4" />
              <span>Enviar Cédula a Revisión Oficial</span>
            </>
          )}
        </button>
      </div>

    </form>
  );
}
