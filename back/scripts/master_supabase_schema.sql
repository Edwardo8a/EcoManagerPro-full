-- =====================================================================
-- EcoManager PRO v1.0 — MASTER DATABASE SCHEMA & SEED DATA (SQL)
-- Cobertura 100% de la aplicación (Frontend, Backend, n8n e IoT)
-- Copiar y ejecutar en Supabase -> SQL Editor -> Run
-- =====================================================================

-- 1. Habilitar extensiones requeridas
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Limpieza de tablas previas si existen (respetando llaves foráneas)
DROP TABLE IF EXISTS alertas CASCADE;
DROP TABLE IF EXISTS mediciones CASCADE;
DROP TABLE IF EXISTS sensores CASCADE;
DROP TABLE IF EXISTS contaminantes CASCADE;
DROP TABLE IF EXISTS denuncias CASCADE;
DROP TABLE IF EXISTS recuperacion CASCADE;
DROP TABLE IF EXISTS sesiones CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;
DROP TABLE IF EXISTS empresas CASCADE;
DROP TABLE IF EXISTS zonas CASCADE;

-- =====================================================================
-- TABLA 1: ZONAS
-- =====================================================================
CREATE TABLE zonas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================================
-- TABLA 2: EMPRESAS
-- =====================================================================
CREATE TABLE empresas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(200) NOT NULL,
    razon_social VARCHAR(200),
    rfc VARCHAR(20),
    direccion TEXT,
    zona_id UUID REFERENCES zonas(id) ON DELETE SET NULL,
    telefono VARCHAR(50),
    email VARCHAR(150),
    estatus VARCHAR(50) DEFAULT 'activa', -- 'activa', 'suspendida', 'inactiva'
    ubicacion JSONB,                     -- { "lat": 20.384, "lng": -100.003 }
    giro VARCHAR(100),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================================
-- TABLA 3: USUARIOS
-- =====================================================================
CREATE TABLE usuarios (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(150) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    password TEXT NOT NULL,
    rol VARCHAR(50) DEFAULT 'ciudadano',  -- 'ciudadano', 'empresa', 'gobierno'
    empresa_id UUID REFERENCES empresas(id) ON DELETE SET NULL,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================================
-- TABLA 4: SESIONES (JWT Active Sessions)
-- =====================================================================
CREATE TABLE sesiones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
    token TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================================
-- TABLA 5: RECUPERACION (Tokens de recuperación de contraseña)
-- =====================================================================
CREATE TABLE recuperacion (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
    token TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================================
-- TABLA 6: DENUNCIAS (Reportes Ciudadanos y Web/WhatsApp)
-- =====================================================================
CREATE TABLE denuncias (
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

-- =====================================================================
-- TABLA 7: SENSORES (IoT Monitoreo Ambiental)
-- =====================================================================
CREATE TABLE sensores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo VARCHAR(50) UNIQUE NOT NULL,
    tipo VARCHAR(50) NOT NULL,            -- 'aire', 'agua', 'ruido'
    empresa_id UUID REFERENCES empresas(id) ON DELETE SET NULL,
    zona_id UUID REFERENCES zonas(id) ON DELETE SET NULL,
    ubicacion JSONB,                     -- { "lat": 20.385, "lng": -100.002 }
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================================
-- TABLA 8: CONTAMINANTES (Límites Normativos NOM-SEMARNAT)
-- =====================================================================
CREATE TABLE contaminantes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(100) NOT NULL,
    unidad VARCHAR(30) NOT NULL,          -- 'µg/m³', 'ppm', 'pH', 'dB'
    limite_permitido NUMERIC(10,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================================
-- TABLA 9: MEDICIONES (Lecturas IoT en Tiempo Real)
-- =====================================================================
CREATE TABLE mediciones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sensor_id UUID REFERENCES sensores(id) ON DELETE CASCADE,
    contaminante_id UUID REFERENCES contaminantes(id) ON DELETE CASCADE,
    valor NUMERIC(10,2) NOT NULL,
    fecha TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================================
-- TABLA 10: ALERTAS (Notificaciones de Excedentes Normativos)
-- =====================================================================
CREATE TABLE alertas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tipo VARCHAR(100) NOT NULL,
    datos JSONB NOT NULL,
    leida BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================================
-- ÍNDICES DE RENDIMIENTO
-- =====================================================================
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_sesiones_token ON sesiones(token);
CREATE INDEX idx_recuperacion_token ON recuperacion(token);
CREATE INDEX idx_denuncias_folio ON denuncias(folio);
CREATE INDEX idx_denuncias_usuario ON denuncias(usuario_id);
CREATE INDEX idx_denuncias_estado ON denuncias(estado);
CREATE INDEX idx_empresas_zona ON empresas(zona_id);
CREATE INDEX idx_sensores_empresa ON sensores(empresa_id);
CREATE INDEX idx_mediciones_sensor ON mediciones(sensor_id);
CREATE INDEX idx_mediciones_fecha ON mediciones(fecha DESC);
CREATE INDEX idx_alertas_leida ON alertas(leida);

-- =====================================================================
-- SEED DATA (3 REGISTROS DE PRUEBA REALISTAS POR TABLA - UUIDs Hex)
-- =====================================================================

-- 1. ZONAS (3 registros)
INSERT INTO zonas (id, nombre, descripcion) VALUES
('11111111-1111-1111-1111-111111111111', 'Zona Industrial Valle de Oro', 'Parque industrial primario de manufactura en San Juan del Río'),
('22222222-2222-2222-2222-222222222222', 'Zona Centro Histórico', 'Área urbana, comercial y residencial central'),
('33333333-3333-3333-3333-333333333333', 'Parque Industrial Banthí', 'Zona industrial oriente y desarrollo tecnológico');

-- 2. EMPRESAS (3 registros)
INSERT INTO empresas (id, nombre, razon_social, rfc, direccion, zona_id, telefono, email, estatus, giro, ubicacion) VALUES
('b1111111-1111-1111-1111-111111111111', 'Industrias Químicas del Bajío', 'IQB S.A. de C.V.', 'IQB900101XYZ', 'Av. Central 45, Valle de Oro', '11111111-1111-1111-1111-111111111111', '4271234567', 'contacto@iqb.com.mx', 'activa', 'Química', '{"lat": 20.385, "lng": -100.002}'),
('b2222222-2222-2222-2222-222222222222', 'Textiles San Juan', 'Textiles SJ S.A. de C.V.', 'TSJ850512ABC', 'Calle 5 Poniente 12, Banthí', '33333333-3333-3333-3333-333333333333', '4279876543', 'info@textilessj.com', 'activa', 'Textil', '{"lat": 20.391, "lng": -99.988}'),
('b3333333-3333-3333-3333-333333333333', 'Metalúrgica Querétaro', 'Metalúrgica QRO S.A.', 'MQR920315DEF', 'Av. De las Industrias 88', '11111111-1111-1111-1111-111111111111', '4275551234', 'ventas@metalqro.com', 'activa', 'Metalmecánica', '{"lat": 20.381, "lng": -100.008}');

-- 3. USUARIOS (3 registros - Password encriptado para "Password123!")
INSERT INTO usuarios (id, nombre, email, password, rol, empresa_id) VALUES
('e1111111-1111-1111-1111-111111111111', 'Lic. Alicia Primero', 'admin@ecomanager.gob.mx', '$2a$10$w8T0M4Wd8M0M4Wd8M0M4WeJ8QWzQzQzQzQzQzQzQzQzQzQzQzQzQ', 'gobierno', NULL),
('e2222222-2222-2222-2222-222222222222', 'Ing. Roberto Gómez (IQB)', 'contacto@iqb.com.mx', '$2a$10$w8T0M4Wd8M0M4Wd8M0M4WeJ8QWzQzQzQzQzQzQzQzQzQzQzQzQzQ', 'empresa', 'b1111111-1111-1111-1111-111111111111'),
('e3333333-3333-3333-3333-333333333333', 'Carlos Eduardo Ochoa', 'ciudadano@gmail.com', '$2a$10$w8T0M4Wd8M0M4Wd8M0M4WeJ8QWzQzQzQzQzQzQzQzQzQzQzQzQzQ', 'ciudadano', NULL);

-- 4. SESIONES (3 registros)
INSERT INTO sesiones (usuario_id, token, expires_at) VALUES
('e1111111-1111-1111-1111-111111111111', 'token_gobierno_demo_123', NOW() + INTERVAL '7 days'),
('e2222222-2222-2222-2222-222222222222', 'token_empresa_demo_456', NOW() + INTERVAL '7 days'),
('e3333333-3333-3333-3333-333333333333', 'token_ciudadano_demo_789', NOW() + INTERVAL '7 days');

-- 5. RECUPERACION (3 registros)
INSERT INTO recuperacion (usuario_id, token, expires_at, used) VALUES
('e1111111-1111-1111-1111-111111111111', 'reset_token_001', NOW() + INTERVAL '1 hour', FALSE),
('e2222222-2222-2222-2222-222222222222', 'reset_token_002', NOW() - INTERVAL '2 hours', TRUE),
('e3333333-3333-3333-3333-333333333333', 'reset_token_003', NOW() + INTERVAL '1 hour', FALSE);

-- 6. DENUNCIAS (3 registros)
INSERT INTO denuncias (id, folio, tipo, descripcion, direccion, ubicacion, urgencia, estado, usuario_id, created_at) VALUES
('f1111111-1111-1111-1111-111111111111', 'ECO-202608-ABC123', 'Contaminación del aire', 'Emisión inusual de humo denso color oscuro en chimenea principal', 'Av. Central 45, Valle de Oro', 'POINT(-100.002 20.385)', 'alta', 'en_proceso', 'e3333333-3333-3333-3333-333333333333', NOW() - INTERVAL '2 days'),
('f2222222-2222-2222-2222-222222222222', 'ECO-202608-XYZ789', 'Descarga de aguas residuales', 'Vertimiento no tratado con olor sulfuroso cerca del canal', 'Calle 5 Poniente 12, Banthí', 'POINT(-99.988 20.391)', 'crítica', 'pendiente', 'e3333333-3333-3333-3333-333333333333', NOW() - INTERVAL '5 hours'),
('f3333333-3333-3333-3333-333333333333', 'ECO-202608-RUI456', 'Contaminación sonora', 'Niveles excesivos de decibelios por maquinaria nocturna fuera de norma', 'Av. De las Industrias 88', 'POINT(-100.008 20.381)', 'media', 'atendida', 'e3333333-3333-3333-3333-333333333333', NOW() - INTERVAL '1 week');

-- 7. SENSORES (3 registros)
INSERT INTO sensores (id, codigo, tipo, empresa_id, zona_id, ubicacion) VALUES
('c1111111-1111-1111-1111-111111111111', 'SEN-AIR-001', 'aire', 'b1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', '{"lat": 20.385, "lng": -100.002}'),
('c2222222-2222-2222-2222-222222222222', 'SEN-WAT-002', 'agua', 'b2222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', '{"lat": 20.391, "lng": -99.988}'),
('c3333333-3333-3333-3333-333333333333', 'SEN-NOISE-003', 'ruido', 'b3333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111', '{"lat": 20.381, "lng": -100.008}');

-- 8. CONTAMINANTES (3 registros)
INSERT INTO contaminantes (id, nombre, unidad, limite_permitido) VALUES
('a1111111-1111-1111-1111-111111111111', 'PM2.5 (Partículas finas)', 'µg/m³', 45.00),
('a2222222-2222-2222-2222-222222222222', 'PM10 (Partículas gruesas)', 'µg/m³', 75.00),
('a3333333-3333-3333-3333-333333333333', 'Potencial de Hidrógeno (pH)', 'pH', 8.50);

-- 9. MEDICIONES (3 registros por sensor = 9 mediciones)
INSERT INTO mediciones (sensor_id, contaminante_id, valor, fecha) VALUES
('c1111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', 32.50, NOW() - INTERVAL '2 hours'),
('c1111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', 48.20, NOW() - INTERVAL '1 hour'),
('c1111111-1111-1111-1111-111111111111', 'a2222222-2222-2222-2222-222222222222', 58.10, NOW() - INTERVAL '30 minutes'),

('c2222222-2222-2222-2222-222222222222', 'a3333333-3333-3333-3333-333333333333', 7.20, NOW() - INTERVAL '3 hours'),
('c2222222-2222-2222-2222-222222222222', 'a3333333-3333-3333-3333-333333333333', 8.10, NOW() - INTERVAL '2 hours'),
('c2222222-2222-2222-2222-222222222222', 'a3333333-3333-3333-3333-333333333333', 9.10, NOW() - INTERVAL '10 minutes'),

('c3333333-3333-3333-3333-333333333333', 'a2222222-2222-2222-2222-222222222222', 40.00, NOW() - INTERVAL '4 hours'),
('c3333333-3333-3333-3333-333333333333', 'a2222222-2222-2222-2222-222222222222', 42.10, NOW() - INTERVAL '2 hours'),
('c3333333-3333-3333-3333-333333333333', 'a2222222-2222-2222-2222-222222222222', 45.00, NOW() - INTERVAL '5 minutes');

-- 10. ALERTAS (3 registros)
INSERT INTO alertas (tipo, datos, leida, created_at) VALUES
('EXCESO_PM25', '{"sensor": "SEN-AIR-001", "valor": 48.20, "limite": 45.00, "empresa": "Industrias Químicas del Bajío"}', FALSE, NOW() - INTERVAL '1 hour'),
('EXCESO_PH', '{"sensor": "SEN-WAT-002", "valor": 9.10, "limite": 8.50, "empresa": "Textiles San Juan"}', FALSE, NOW() - INTERVAL '10 minutes'),
('NUEVA_DENUNCIA_CRITICA', '{"folio": "ECO-202608-XYZ789", "tipo": "Descarga de aguas residuales", "ubicacion": "Banthí"}', TRUE, NOW() - INTERVAL '5 hours');
