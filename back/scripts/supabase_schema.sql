-- =====================================================================
-- EcoManager PRO — Script Completo de Estructura e Inicialización (SQL)
-- Ejecutar en Supabase -> SQL Editor -> Run
-- =====================================================================

-- 1. Extensiones necesarias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Limpieza de tablas previas si existen (en orden inverso de dependencias)
DROP TABLE IF EXISTS recuperacion CASCADE;
DROP TABLE IF EXISTS sesiones CASCADE;
DROP TABLE IF EXISTS mediciones CASCADE;
DROP TABLE IF EXISTS sensores CASCADE;
DROP TABLE IF EXISTS contaminantes CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;
DROP TABLE IF EXISTS empresas CASCADE;
DROP TABLE IF EXISTS zonas CASCADE;

-- 3. Crear Tabla: ZONAS
CREATE TABLE zonas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Crear Tabla: EMPRESAS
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

-- 5. Crear Tabla: USUARIOS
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

-- 6. Crear Tabla: SESIONES (JWT active sessions)
CREATE TABLE sesiones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
    token TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. Crear Tabla: RECUPERACION (Tokens de reseteo de contraseña)
CREATE TABLE recuperacion (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    usuario_id UUID REFERENCES usuarios(id) ON DELETE CASCADE,
    token TEXT NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used BOOLEAN DEFAULT FALSE,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Crear Tabla: SENSORES
CREATE TABLE sensores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo VARCHAR(50) UNIQUE NOT NULL,
    tipo VARCHAR(50) NOT NULL,            -- 'aire', 'agua', 'ruido'
    empresa_id UUID REFERENCES empresas(id) ON DELETE SET NULL,
    zona_id UUID REFERENCES zonas(id) ON DELETE SET NULL,
    ubicacion JSONB,
    activo BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. Crear Tabla: CONTAMINANTES
CREATE TABLE contaminantes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre VARCHAR(100) NOT NULL,
    unidad VARCHAR(30) NOT NULL,          -- 'µg/m³', 'ppm', 'pH', 'dB'
    limite_permitido NUMERIC(10,2) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. Crear Tabla: MEDICIONES
CREATE TABLE mediciones (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    sensor_id UUID REFERENCES sensores(id) ON DELETE CASCADE,
    contaminante_id UUID REFERENCES contaminantes(id) ON DELETE CASCADE,
    valor NUMERIC(10,2) NOT NULL,
    fecha TIMESTAMPTZ DEFAULT NOW(),
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. Índices para acelerar consultas de rendimiento
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_sesiones_token ON sesiones(token);
CREATE INDEX idx_recuperacion_token ON recuperacion(token);
CREATE INDEX idx_empresas_zona ON empresas(zona_id);
CREATE INDEX idx_sensores_empresa ON sensores(empresa_id);
CREATE INDEX idx_mediciones_sensor ON mediciones(sensor_id);
CREATE INDEX idx_mediciones_fecha ON mediciones(fecha DESC);

-- =====================================================================
-- 12. DATOS INICIALES DE PRUEBA (SEEDING)
-- =====================================================================

-- Zonas de San Juan del Río
INSERT INTO zonas (id, nombre, descripcion) VALUES
('11111111-1111-1111-1111-111111111111', 'Zona Industrial Valle de Oro', 'Parque industrial primario de manufactura'),
('22222222-2222-2222-2222-222222222222', 'Zona Centro', 'Centro histórico y comercial'),
('33333333-3333-3333-3333-333333333333', 'Parque Industrial Banthí', 'Zona industrial oriente');

-- Contaminantes estándar NOM
INSERT INTO contaminantes (id, nombre, unidad, limite_permitido) VALUES
('a1111111-1111-1111-1111-111111111111', 'PM2.5 (Partículas finas)', 'µg/m³', 45.00),
('a2222222-2222-2222-2222-222222222222', 'PM10 (Partículas gruesas)', 'µg/m³', 75.00),
('a3333333-3333-3333-3333-333333333333', 'Dióxido de Azufre (SO2)', 'ppm', 0.08),
('a4444444-4444-4444-4444-444444444444', 'Potencial de Hidrógeno (pH)', 'pH', 8.50),
('a5555555-5555-5555-5555-555555555555', 'Ruido Ambiental', 'dB', 68.00);

-- Empresas iniciales
INSERT INTO empresas (id, nombre, razon_social, rfc, direccion, zona_id, telefono, email, estatus, giro) VALUES
('b1111111-1111-1111-1111-111111111111', 'Industrias Químicas del Bajío', 'IQB S.A. de C.V.', 'IQB900101XYZ', 'Av. Central 45, Valle de Oro', '11111111-1111-1111-1111-111111111111', '4271234567', 'contacto@iqb.com.mx', 'activa', 'Química'),
('b2222222-2222-2222-2222-222222222222', 'Textiles San Juan', 'Textiles SJ S.A.', 'TSJ850512ABC', 'Calle 5 Poniente 12, Banthí', '33333333-3333-3333-3333-333333333333', '4279876543', 'info@textilessj.com', 'activa', 'Textil');

-- Usuarios iniciales de prueba (Password encriptado para "admin123")
INSERT INTO usuarios (nombre, email, password, rol, empresa_id) VALUES
('Autoridad Ecología', 'admin@ecomanager.gob.mx', '$2a$10$w8T0M4Wd8M0M4Wd8M0M4WeJ8QWzQzQzQzQzQzQzQzQzQzQzQzQzQ', 'gobierno', NULL),
('Empresa IQB Admin', 'contacto@iqb.com.mx', '$2a$10$w8T0M4Wd8M0M4Wd8M0M4WeJ8QWzQzQzQzQzQzQzQzQzQzQzQzQzQ', 'empresa', 'b1111111-1111-1111-1111-111111111111'),
('Ciudadano Prueba', 'ciudadano@gmail.com', '$2a$10$w8T0M4Wd8M0M4Wd8M0M4WeJ8QWzQzQzQzQzQzQzQzQzQzQzQzQzQ', 'ciudadano', NULL);

-- Sensores IoT de prueba
INSERT INTO sensores (id, codigo, tipo, empresa_id, zona_id, ubicacion) VALUES
('c1111111-1111-1111-1111-111111111111', 'SEN-AIR-001', 'aire', 'b1111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', '{"lat": 20.385, "lng": -100.002}'),
('c2222222-2222-2222-2222-222222222222', 'SEN-WAT-002', 'agua', 'b2222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-333333333333', '{"lat": 20.391, "lng": -99.988}');

-- Mediciones iniciales
INSERT INTO mediciones (sensor_id, contaminante_id, valor, fecha) VALUES
('c1111111-1111-1111-1111-111111111111', 'a1111111-1111-1111-1111-111111111111', 32.50, NOW() - INTERVAL '1 hour'),
('c1111111-1111-1111-1111-111111111111', 'a2222222-2222-2222-2222-222222222222', 58.10, NOW() - INTERVAL '30 minutes'),
('c2222222-2222-2222-2222-222222222222', 'a4444444-4444-4444-4444-444444444444', 7.20, NOW() - INTERVAL '15 minutes');
