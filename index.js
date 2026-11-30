// Punto de entrada para Vercel.
// Vercel busca este archivo, importa la app de Express que exporta y la ejecuta como Vercel Function.
// Los archivos de public/ (HTML, CSS, JS, imágenes) los sirve Vercel directamente desde su CDN.
// En local se sigue usando `npm run dev` (backend/server.js).
import express from "express";
import { conectarDB } from "./backend/db.js";
import { crearApp } from "./backend/app.js";

// La conexión a MongoDB se reutiliza mientras la función siga "caliente"
let conexion = null;

const app = express();
app.use(async (req, res, next) => {
    try {
        conexion ??= conectarDB();
        await conexion;
        next();
    } catch (err) {
        conexion = null; // en la siguiente petición se vuelve a intentar
        console.error("No se pudo conectar a MongoDB:", err.message);
        res.status(503).json({ error: "La base de datos no está disponible. Intenta en un momento." });
    }
});
app.use(crearApp());

export default app;
