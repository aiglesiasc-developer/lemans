// ============================================
// Autoescuela Lemans — Servidor Express + PostgreSQL
// ============================================

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// ---- Middleware ----
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// ---- PostgreSQL Connection Pool ----
const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'lemans',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
});

pool.on('error', (err) => {
    console.error('❌ Error inesperado en PostgreSQL:', err);
});

// ---- Auth Middleware ----
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'lemans2024';

function requireAuth(req, res, next) {
    const auth = req.headers.authorization;
    if (!auth || auth !== `Bearer ${ADMIN_PASSWORD}`) {
        return res.status(401).json({ error: 'No autorizado' });
    }
    next();
}

// =============================================
//  LOGIN
// =============================================
app.post('/api/login', (req, res) => {
    const { password } = req.body;
    if (password === ADMIN_PASSWORD) {
        res.json({ success: true, token: ADMIN_PASSWORD });
    } else {
        res.status(401).json({ error: 'Contraseña incorrecta' });
    }
});

// =============================================
//  EXÁMENES — API
// =============================================

// GET — Listar todos los exámenes (ordenados por año y mes)
app.get('/api/examenes', async (req, res) => {
    try {
        const { rows } = await pool.query(`
      SELECT id, mes, anio, fechas, descripcion
      FROM examenes
      ORDER BY anio ASC,
        CASE mes
          WHEN 'Enero'      THEN 1  WHEN 'Febrero'    THEN 2
          WHEN 'Marzo'      THEN 3  WHEN 'Abril'      THEN 4
          WHEN 'Mayo'       THEN 5  WHEN 'Junio'      THEN 6
          WHEN 'Julio'      THEN 7  WHEN 'Agosto'     THEN 8
          WHEN 'Septiembre' THEN 9  WHEN 'Octubre'    THEN 10
          WHEN 'Noviembre'  THEN 11 WHEN 'Diciembre'  THEN 12
        END ASC,
        id ASC
    `);
        res.json(rows);
    } catch (err) {
        console.error('Error GET /api/examenes:', err);
        res.status(500).json({ error: 'Error al obtener exámenes' });
    }
});

// POST — Crear examen
app.post('/api/examenes', requireAuth, async (req, res) => {
    try {
        const { mes, anio, fechas, descripcion } = req.body;
        if (!mes || !anio || !fechas) {
            return res.status(400).json({ error: 'Faltan campos obligatorios: mes, anio, fechas' });
        }
        const { rows } = await pool.query(
            `INSERT INTO examenes (mes, anio, fechas, descripcion)
       VALUES ($1, $2, $3, $4) RETURNING *`,
            [mes, anio, fechas, descripcion || '']
        );
        res.status(201).json(rows[0]);
    } catch (err) {
        console.error('Error POST /api/examenes:', err);
        res.status(500).json({ error: 'Error al crear examen' });
    }
});

// PUT — Actualizar examen
app.put('/api/examenes/:id', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { mes, anio, fechas, descripcion } = req.body;
        const { rows } = await pool.query(
            `UPDATE examenes SET mes=$1, anio=$2, fechas=$3, descripcion=$4
       WHERE id=$5 RETURNING *`,
            [mes, anio, fechas, descripcion || '', id]
        );
        if (rows.length === 0) return res.status(404).json({ error: 'Examen no encontrado' });
        res.json(rows[0]);
    } catch (err) {
        console.error('Error PUT /api/examenes:', err);
        res.status(500).json({ error: 'Error al actualizar examen' });
    }
});

// DELETE — Eliminar examen
app.delete('/api/examenes/:id', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM examenes WHERE id=$1', [id]);
        if (result.rowCount === 0) return res.status(404).json({ error: 'Examen no encontrado' });
        res.json({ success: true });
    } catch (err) {
        console.error('Error DELETE /api/examenes:', err);
        res.status(500).json({ error: 'Error al eliminar examen' });
    }
});

// =============================================
//  OFERTAS — API
// =============================================

// GET — Listar ofertas
app.get('/api/ofertas', async (req, res) => {
    try {
        // Si viene ?all=true (admin), devuelve todas. Si no, solo activas.
        const showAll = req.query.all === 'true';
        const query = showAll
            ? 'SELECT * FROM ofertas ORDER BY destacada DESC, id ASC'
            : 'SELECT * FROM ofertas WHERE activa = TRUE ORDER BY destacada DESC, id ASC';
        const { rows } = await pool.query(query);
        // Mapear nombre de columna snake_case a camelCase para el frontend
        const mapped = rows.map(r => ({
            id: r.id,
            titulo: r.titulo,
            descripcion: r.descripcion,
            precio: r.precio,
            precioAnterior: r.precio_anterior,
            destacada: r.destacada,
            activa: r.activa
        }));
        res.json(mapped);
    } catch (err) {
        console.error('Error GET /api/ofertas:', err);
        res.status(500).json({ error: 'Error al obtener ofertas' });
    }
});

// POST — Crear oferta
app.post('/api/ofertas', requireAuth, async (req, res) => {
    try {
        const { titulo, descripcion, precio, precioAnterior, destacada, activa } = req.body;
        if (!titulo || !descripcion || !precio) {
            return res.status(400).json({ error: 'Faltan campos obligatorios: titulo, descripcion, precio' });
        }
        const { rows } = await pool.query(
            `INSERT INTO ofertas (titulo, descripcion, precio, precio_anterior, destacada, activa)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
            [titulo, descripcion, precio, precioAnterior || '', destacada || false, activa !== false]
        );
        const r = rows[0];
        res.status(201).json({
            id: r.id, titulo: r.titulo, descripcion: r.descripcion,
            precio: r.precio, precioAnterior: r.precio_anterior,
            destacada: r.destacada, activa: r.activa
        });
    } catch (err) {
        console.error('Error POST /api/ofertas:', err);
        res.status(500).json({ error: 'Error al crear oferta' });
    }
});

// PUT — Actualizar oferta
app.put('/api/ofertas/:id', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const { titulo, descripcion, precio, precioAnterior, destacada, activa } = req.body;
        const { rows } = await pool.query(
            `UPDATE ofertas SET titulo=$1, descripcion=$2, precio=$3, precio_anterior=$4, destacada=$5, activa=$6
       WHERE id=$7 RETURNING *`,
            [titulo, descripcion, precio, precioAnterior || '', destacada || false, activa !== false, id]
        );
        if (rows.length === 0) return res.status(404).json({ error: 'Oferta no encontrada' });
        const r = rows[0];
        res.json({
            id: r.id, titulo: r.titulo, descripcion: r.descripcion,
            precio: r.precio, precioAnterior: r.precio_anterior,
            destacada: r.destacada, activa: r.activa
        });
    } catch (err) {
        console.error('Error PUT /api/ofertas:', err);
        res.status(500).json({ error: 'Error al actualizar oferta' });
    }
});

// DELETE — Eliminar oferta
app.delete('/api/ofertas/:id', requireAuth, async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM ofertas WHERE id=$1', [id]);
        if (result.rowCount === 0) return res.status(404).json({ error: 'Oferta no encontrada' });
        res.json({ success: true });
    } catch (err) {
        console.error('Error DELETE /api/ofertas:', err);
        res.status(500).json({ error: 'Error al eliminar oferta' });
    }
});

// =============================================
//  START SERVER
// =============================================
app.listen(PORT, () => {
    console.log(`\n🏎️  Autoescuela Lemans — Servidor activo`);
    console.log(`   Web:   http://localhost:${PORT}`);
    console.log(`   Admin: http://localhost:${PORT}/admin.html`);
    console.log(`   API:   http://localhost:${PORT}/api/examenes\n`);
});
