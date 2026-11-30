// Punto de entrada para Vercel.
// Todo archivo dentro de api/ se convierte en una Vercel Function. vercel.json manda aquí
// todas las peticiones a /api/..., y esta función se las pasa a la app de Express.
// Los archivos de public/ (HTML, CSS, JS, imágenes) los sirve Vercel directamente desde su CDN.
// En local se sigue usando `npm run dev` (backend/server.js).
import express from "express";
import { conectarDB } from "../backend/db.js";
import { crearApp } from "../backend/app.js";

// La conexión a MongoDB se reutiliza mientras la función siga "caliente"
let conexion = null;

// Explica por qué falló la conexión sin mostrar la contraseña (para revisar la configuración en Vercel)
function motivoFallo(err) {
    const uri = process.env.MONGODB_URI || "";
    const host = uri.match(/@([^/?]+)/)?.[1] || uri.match(/^mongodb(?:\+srv)?:\/\/([^/?]+)/)?.[1] || "(vacía)";
    const texto = `${err.name}: ${err.message}`;
    let causa = "otro";
    if (!uri) causa = "falta la variable MONGODB_URI";
    else if (/127\.0\.0\.1|localhost/.test(uri)) causa = "MONGODB_URI apunta a una base local (¿se importó .env.example?)";
    else if (/auth|password|credential/i.test(texto)) causa = "usuario o contraseña incorrectos en MONGODB_URI";
    else if (/ENOTFOUND|querySrv|ENODATA/i.test(texto)) causa = "la dirección del cluster en MONGODB_URI no existe";
    else if (/timed out|Server selection/i.test(texto)) causa = "Atlas no responde (revisa Network Access)";
    return { causa, host, detalle: texto.replace(/\/\/[^@\s]*@/g, "//***@").slice(0, 200) };
}

const app = express();
app.use(async (req, res, next) => {
    try {
        conexion ??= conectarDB();
        await conexion;
        next();
    } catch (err) {
        conexion = null; // en la siguiente petición se vuelve a intentar
        console.error("No se pudo conectar a MongoDB:", err.message);
        res.status(503).json({ error: "La base de datos no está disponible. Intenta en un momento.", motivo: motivoFallo(err) });
    }
});
app.use(crearApp());

export default app;
