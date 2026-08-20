-- =====================================================================
-- Tabla: DENUNCIAS (Solución para error PGRST205 - Tabla no encontrada)
-- Ejecutar en Supabase -> SQL Editor -> Run
-- =====================================================================

CREATE TABLE IF NOT EXISTS denuncias (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    folio VARCHAR(100) UNIQUE NOT NULL,
    tipo VARCHAR(150) NOT NULL,
    descripcion TEXT NOT NULL,
    direccion TEXT,
    ubicacion TEXT,                              -- Formato WKT: POINT(lng lat)
    fecha_incidente TIMESTAMPTZ,
    responsable VARCHAR(200),
    urgencia VARCHAR(50) DEFAULT 'media',        -- 'baja', 'media', 'alta', 'crítica'
    telefono_contacto VARCHAR(50),
    estado VARCHAR(50) DEFAULT 'pendiente',     -- 'pendiente', 'en_proceso', 'atendida', 'rechazada'
    nota_admin TEXT,
    nota TEXT,
    responsable_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    usuario_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para búsquedas rápidas
CREATE INDEX IF NOT EXISTS idx_denuncias_folio ON denuncias(folio);
CREATE INDEX IF NOT EXISTS idx_denuncias_usuario ON denuncias(usuario_id);
CREATE INDEX IF NOT EXISTS idx_denuncias_estado ON denuncias(estado);
CREATE INDEX IF NOT EXISTS idx_denuncias_urgencia ON denuncias(urgencia);

-- Denuncias de prueba iniciales
INSERT INTO denuncias (folio, tipo, descripcion, direccion, ubicacion, urgencia, estado, created_at) VALUES
('ECO-202608-ABC123', 'Contaminación del aire', 'Humo negro persistente emitido por chimenea industrial', 'Av. Central 45, Valle de Oro', 'POINT(-100.002 20.385)', 'alta', 'en_proceso', NOW() - INTERVAL '2 days'),
('ECO-202608-XYZ789', 'Descarga de aguas residuales', 'Vertimiento de residuos con coloración extraña en canal', 'Calle 5 Poniente 12, Banthí', 'POINT(-99.988 20.391)', 'crítica', 'pendiente', NOW() - INTERVAL '5 hours')
ON CONFLICT (folio) DO NOTHING;
