-- ============================================
-- Autoescuela Lemans — Esquema de base de datos
-- ============================================
-- Ejecuta este archivo en tu base de datos PostgreSQL:
--   psql -U postgres -d lemans -f db/init.sql

-- Crear tabla de exámenes
CREATE TABLE IF NOT EXISTS examenes (
    id          SERIAL PRIMARY KEY,
    mes         VARCHAR(20)  NOT NULL,
    anio        INTEGER      NOT NULL,
    fechas      VARCHAR(100) NOT NULL,
    descripcion VARCHAR(255) DEFAULT '',
    created_at  TIMESTAMP    DEFAULT NOW()
);

-- Crear tabla de ofertas
CREATE TABLE IF NOT EXISTS ofertas (
    id              SERIAL PRIMARY KEY,
    titulo          VARCHAR(150) NOT NULL,
    descripcion     TEXT         NOT NULL,
    precio          VARCHAR(30)  NOT NULL,
    precio_anterior VARCHAR(30)  DEFAULT '',
    destacada       BOOLEAN      DEFAULT FALSE,
    activa          BOOLEAN      DEFAULT TRUE,
    created_at      TIMESTAMP    DEFAULT NOW()
);

-- ============================================
-- Datos de ejemplo
-- ============================================

INSERT INTO examenes (mes, anio, fechas, descripcion) VALUES
('Marzo',  2025, '10, 11 y 12', '1ª convocatoria'),
('Marzo',  2025, '24, 25 y 26', '2ª convocatoria'),
('Abril',  2025, '7, 8 y 9',   '1ª convocatoria'),
('Abril',  2025, '28, 29 y 30', '2ª convocatoria'),
('Mayo',   2025, '12, 13 y 14', ''),
('Junio',  2025, '9, 10 y 11',  '1ª convocatoria'),
('Junio',  2025, '23, 24 y 25', '2ª convocatoria');

INSERT INTO ofertas (titulo, descripcion, precio, precio_anterior, destacada, activa) VALUES
('Pack Permiso B Completo',
 'Incluye matrícula, clases teóricas ilimitadas, acceso a test online, 12 clases prácticas y tasas de examen. ¡Todo lo que necesitas para sacarte el carnet!',
 '699€', '850€', TRUE, TRUE),
('Intensivo de Prácticas',
 'Curso intensivo de 10 clases prácticas en 2 semanas. Ideal para quienes ya tienen la teórica aprobada y quieren prepararse rápidamente.',
 '399€', '480€', FALSE, TRUE),
('Renovación de Carnet',
 'Servicio de renovación del permiso de conducir. Incluye reconocimiento médico, fotografías y tramitación completa.',
 '35€', '', FALSE, TRUE);
