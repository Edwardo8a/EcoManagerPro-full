// =====================================================
// semarnatExporter.js - GENERADOR DE DOCUMENTOS OFICIALES (PDF & WORD .DOCX)
// Cédula de Operación Anual (SEMARNAT / COA)
// =====================================================
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, AlignmentType, HeadingLevel } from 'docx';
import { saveAs } from 'file-saver';

/**
 * Obtiene los datos formateados según el estado real del dictamen
 */
const getDictamenData = (reporte) => {
  const estadoRaw = (reporte.estado || 'pendiente_revision').toLowerCase();
  
  if (estadoRaw === 'aprobado') {
    return {
      estadoLabel: 'APROBADO',
      statusColor: [16, 185, 129], // Emerald
      cumplimientoLmp: 'CUMPLE CON LA NORMATIVA NOM',
      dictamenDefault: reporte.nota_gobierno || 'DICTAMEN OFICIAL: Cédula APROBADA. La empresa cumple satisfactoriamente con los límites de emisión establecidos en la Norma Oficial Mexicana aplicable.'
    };
  } else if (estadoRaw === 'rechazado') {
    return {
      estadoLabel: 'RECHAZADO / NO CUMPLE',
      statusColor: [225, 29, 72], // Rose / Red
      cumplimientoLmp: 'NO CUMPLE LÍMITES / EXCEDE NORMA',
      dictamenDefault: reporte.nota_gobierno || 'DICTAMEN OFICIAL: Cédula RECHAZADA. Las emisiones declaradas o el plan de manejo no cumplen con la Normativa Ambiental aplicable. Se requiere presentación de plan de ajuste de inmediato.'
    };
  } else {
    return {
      estadoLabel: 'PENDIENTE DE REVISIÓN',
      statusColor: [217, 119, 6], // Amber
      cumplimientoLmp: 'EN EVALUACIÓN TÉCNICA',
      dictamenDefault: reporte.nota_gobierno || 'DICTAMEN OFICIAL: Cédula PENDIENTE DE REVISIÓN. El expediente se encuentra en proceso de dictamen técnico por la autoridad ambiental del municipio.'
    };
  }
};

/**
 * Genera y descarga el documento oficial en formato PDF
 */
export const exportarSemarnatPDF = (reporte) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter'
  });

  const folio = reporte.folio_semarnat || 'SEMARNAT-COA-2026-0001';
  const empresaNombre = reporte.empresa?.nombre || 'Industrias Químicas del Bajío S.A. de C.V.';
  const empresaRfc = reporte.empresa?.rfc || 'IQB900101XYZ';
  const empresaGiro = reporte.empresa?.giro || 'Química Industrial';
  const periodo = reporte.periodo || 'COA 2026';
  const fechaGeneracion = new Date().toLocaleDateString('es-MX', { year: 'numeric', month: 'long', day: 'numeric' });

  const dictamen = getDictamenData(reporte);

  // Encabezado Oficial
  doc.setFillColor(0, 83, 87); // #005357 Teal
  doc.rect(0, 0, 216, 25, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('CÉDULA DE OPERACIÓN ANUAL (COA) — SEMARNAT', 14, 12);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('SECRETARÍA DE MEDIO AMBIENTE Y RECURSOS NATURALES · MUNICIPIO DE SAN JUAN DEL RÍO', 14, 18);

  // Sub-encabezado / Estado
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`FOLIO OFICIAL: ${folio}`, 14, 34);
  doc.text(`FECHA DE EMISIÓN: ${fechaGeneracion}`, 135, 34);

  // Badge de Estatus Oficial
  doc.setFillColor(...dictamen.statusColor);
  doc.roundedRect(14, 38, 65, 7, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.text(`ESTATUS: ${dictamen.estadoLabel}`, 17, 42.5);

  // Tabla 1: Datos de la Empresa Solicitante
  autoTable(doc, {
    startY: 48,
    head: [['DATOS DE LA EMPRESA Y REGISTRO AMBIENTAL', 'INFORMACIÓN OFICIAL']],
    body: [
      ['Razón Social / Empresa:', empresaNombre],
      ['RFC Registro Federal:', empresaRfc],
      ['Giro de la Empresa:', empresaGiro],
      ['Periodo Declarado:', periodo],
      ['Ubicación de Planta:', 'San Juan del Río, Querétaro'],
    ],
    headStyles: { fillColor: [0, 153, 133], textColor: 255, fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { textColor: [30, 41, 59], fontSize: 8.5 },
    columnStyles: { 0: { cellWidth: 70, fontStyle: 'bold' } },
    theme: 'grid'
  });

  // Tabla 2: Parámetros Normativos y Evaluaciones
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 6,
    head: [['NORMA OFICIAL APLICABLE', 'TIPO DE EMISIÓN', 'VOLUMEN DECLARADO', 'EVALUACIÓN CUMPLIMIENTO']],
    body: [
      [
        reporte.norma_aplicable || 'NOM-043-SEMARNAT-2008',
        reporte.tipo_emision || 'Emisiones a la atmósfera',
        `${reporte.volumen_anual || 0} ${reporte.unidad_medida || 'ton/año'}`,
        dictamen.cumplimientoLmp
      ]
    ],
    headStyles: { fillColor: [0, 83, 87], textColor: 255, fontStyle: 'bold', fontSize: 8.5 },
    bodyStyles: { textColor: [30, 41, 59], fontSize: 8.5, halign: 'center' },
    theme: 'grid'
  });

  // Sección Plan de Manejo
  const startYPlan = doc.lastAutoTable.finalY + 8;
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 83, 87);
  doc.text('PLAN DE MANEJO Y MITIGACIÓN AMBIENTAL DECLARADO:', 14, startYPlan);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(51, 65, 85);
  const planText = reporte.plan_manejo_descripcion || 'La empresa manifiesta contar con equipos de control de emisiones, filtros y plan de mantenimiento preventivo para mantener los parámetros dentro de la Norma Oficial Mexicana.';
  const splitPlan = doc.splitTextToSize(planText, 185);
  doc.text(splitPlan, 14, startYPlan + 5);

  // Sección Dictamen Técnico de Autoridad
  const startYDictamen = startYPlan + 5 + (splitPlan.length * 4) + 6;
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 83, 87);
  doc.text('OBSERVACIONES Y DICTAMEN OFICIAL DE LA AUTORIDAD:', 14, startYDictamen);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(30, 41, 59);
  const splitNota = doc.splitTextToSize(dictamen.dictamenDefault, 185);
  doc.text(splitNota, 14, startYDictamen + 5);

  // Bloque de Firmas y Sello Oficial
  const startYFirmas = startYDictamen + 5 + (splitNota.length * 4) + 20;
  
  // Línea Firma 1
  doc.setLineWidth(0.5);
  doc.setDrawColor(148, 163, 184);
  doc.line(25, startYFirmas, 90, startYFirmas);
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(30, 41, 59);
  doc.text('FIRMA DEL REPRESENTANTE LEGAL', 27, startYFirmas + 4);
  doc.setFont('helvetica', 'normal');
  doc.text(empresaNombre, 25, startYFirmas + 8);

  // Línea Firma 2
  doc.line(125, startYFirmas, 190, startYFirmas);
  doc.setFont('helvetica', 'bold');
  doc.text('AUTORIZACIÓN Y DICTAMEN ECOLÓGICO', 127, startYFirmas + 4);
  doc.setFont('helvetica', 'normal');
  doc.text('MUNICIPIO DE SAN JUAN DEL RÍO', 127, startYFirmas + 8);

  // Pie de página
  doc.setFontSize(7.5);
  doc.setTextColor(148, 163, 184);
  doc.text('Documento oficial generado por la Plataforma de Monitoreo Ambiental EcoManager PRO v1.0', 14, 270);

  doc.save(`SEMARNAT_COA_${folio}.pdf`);
};

/**
 * Genera y descarga el documento oficial en formato Word (.docx)
 */
export const exportarSemarnatWord = async (reporte) => {
  const folio = reporte.folio_semarnat || 'SEMARNAT-COA-2026-0001';
  const empresaNombre = reporte.empresa?.nombre || 'Industrias Químicas del Bajío S.A. de C.V.';
  const empresaRfc = reporte.empresa?.rfc || 'IQB900101XYZ';
  const periodo = reporte.periodo || 'COA 2026';

  const dictamen = getDictamenData(reporte);

  const doc = new Document({
    sections: [
      {
        properties: {},
        children: [
          new Paragraph({
            text: 'CÉDULA DE OPERACIÓN ANUAL (COA) — SEMARNAT',
            heading: HeadingLevel.HEADING_1,
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
          }),
          new Paragraph({
            text: 'SECRETARÍA DE MEDIO AMBIENTE Y RECURSOS NATURALES',
            alignment: AlignmentType.CENTER,
            spacing: { after: 300 },
          }),

          // Tabla Informativa
          new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            rows: [
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Folio Oficial:', bold: true })] })] }),
                  new TableCell({ children: [new Paragraph(folio)] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Empresa / Razón Social:', bold: true })] })] }),
                  new TableCell({ children: [new Paragraph(empresaNombre)] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'RFC:', bold: true })] })] }),
                  new TableCell({ children: [new Paragraph(empresaRfc)] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Periodo Evaluado:', bold: true })] })] }),
                  new TableCell({ children: [new Paragraph(periodo)] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Norma Aplicable:', bold: true })] })] }),
                  new TableCell({ children: [new Paragraph(reporte.norma_aplicable || 'NOM-043-SEMARNAT-2008')] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Volumen Declarado:', bold: true })] })] }),
                  new TableCell({ children: [new Paragraph(`${reporte.volumen_anual || 0} ${reporte.unidad_medida || 'ton/año'}`)] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Estado Dictamen:', bold: true })] })] }),
                  new TableCell({ children: [new Paragraph(dictamen.estadoLabel)] }),
                ],
              }),
              new TableRow({
                children: [
                  new TableCell({ children: [new Paragraph({ children: [new TextRun({ text: 'Evaluación LMP:', bold: true })] })] }),
                  new TableCell({ children: [new Paragraph(dictamen.cumplimientoLmp)] }),
                ],
              }),
            ],
          }),

          new Paragraph({ text: '', spacing: { after: 200 } }),

          // Plan de manejo
          new Paragraph({
            children: [new TextRun({ text: 'PLAN DE MANEJO Y MITIGACIÓN AMBIENTAL DECLARADO:', bold: true })],
            spacing: { after: 100 },
          }),
          new Paragraph({
            text: reporte.plan_manejo_descripcion || 'La empresa manifiesta contar con equipos de control de emisiones y plan de mantenimiento preventivo.',
            spacing: { after: 300 },
          }),

          // Dictamen de gobierno
          new Paragraph({
            children: [new TextRun({ text: 'DICTAMEN OFICIAL DE LA AUTORIDAD AMBIENTAL:', bold: true })],
            spacing: { after: 100 },
          }),
          new Paragraph({
            text: dictamen.dictamenDefault,
            spacing: { after: 400 },
          }),

          // Seccion Firmas
          new Paragraph({
            text: '__________________________________                __________________________________',
            alignment: AlignmentType.CENTER,
            spacing: { after: 100 },
          }),
          new Paragraph({
            text: 'Firma Representante Legal                                     Sello Autorización Gobierno',
            alignment: AlignmentType.CENTER,
          }),
        ],
      },
    ],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `SEMARNAT_COA_${folio}.docx`);
};
