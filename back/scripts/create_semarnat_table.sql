-- =====================================================================
-- TABLA 11: REPORTES_SEMARNAT (Cédula de Operación Anual COA / SEMARNAT)
-- =====================================================================
CREATE TABLE IF NOT EXISTS reportes_semarnat (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    empresa_id UUID REFERENCES empresas(id) ON DELETE CASCADE,
    usuario_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    periodo VARCHAR(50) NOT NULL,                    -- Ej: 'COA 2026', '2025-Q4'
    folio_semarnat VARCHAR(100) UNIQUE NOT NULL,    -- Ej: 'SEMARNAT-COA-2026-0042'
    norma_aplicable VARCHAR(150) NOT NULL,          -- Ej: 'NOM-043-SEMARNAT-2008 / NOM-001'
    tipo_emision VARCHAR(100) NOT NULL,             -- Ej: 'Emisiones a la atmósfera', 'Aguas residuales'
    volumen_anual NUMERIC(12,2) NOT NULL,
    unidad_medida VARCHAR(50) NOT NULL,             -- Ej: 'ton/año', 'm³/año'
    cumple_limites BOOLEAN DEFAULT TRUE,
    plan_manejo_descripcion TEXT,
    archivo_evidencia_url TEXT,
    estado VARCHAR(50) DEFAULT 'pendiente_revision',-- 'pendiente_revision', 'aprobado', 'rechazado'
    nota_gobierno TEXT,
    aprobado_por UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha_revision TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices
CREATE INDEX IF NOT EXISTS idx_semarnat_empresa ON reportes_semarnat(empresa_id);
CREATE INDEX IF NOT EXISTS idx_semarnat_estado ON reportes_semarnat(estado);

-- Datos iniciales de prueba para SEMARNAT (3 registros de prueba)
INSERT INTO reportes_semarnat (id, empresa_id, usuario_id, periodo, folio_semarnat, norma_aplicable, tipo_emision, volumen_anual, unidad_medida, cumple_limites, plan_manejo_descripcion, estado, created_at) VALUES
('s1111111-1111-1111-1111-111111111111', 'b1111111-1111-1111-1111-111111111111', 'e2222222-2222-2222-2222-222222222222', 'COA 2026', 'SEMARNAT-COA-2026-001', 'NOM-043-SEMARNAT-2008', 'Partículas Sólidas a Atmósfera', 124.50, 'ton/año', TRUE, 'Instalación de lavadores de gases de alta eficiencia y filtros Baghouse.', 'pendiente_revision', NOW() - INTERVAL '1 day'),
('s2222222-2222-2222-2222-222222222222', 'b2222222-2222-2222-2222-222222222222', 'e2222222-2222-2222-2222-222222222222', 'COA 2026', 'SEMARNAT-COA-2026-002', 'NOM-001-SEMARNAT-2021', 'Descargas a Cuerpos de Agua', 85.00, 'm³/año', TRUE, 'Planta tratadora de aguas por osmosis inversa y lodos activados.', 'aprobado', NOW() - INTERVAL '1 week'),
('s3333333-3333-3333-3333-333333333333', 'b3333333-3333-3333-3333-333333333333', 'e2222222-2222-2222-2222-222222222222', 'COA 2025-Q4', 'SEMARNAT-COA-2025-099', 'NOM-081-SEMARNAT-1994', 'Emisión de Ruido Perimetral', 72.40, 'dB', FALSE, 'Barreras acústicas en proceso de calibración.', 'rechazado', NOW() - INTERVAL '2 weeks')
ON CONFLICT (folio_semarnat) DO NOTHING;
