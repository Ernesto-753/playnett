import mongoose from "mongoose";

// MONGODB_DB permite elegir otra base (por ejemplo, una para las pruebas)
export async function conectarDB(dbName = process.env.MONGODB_DB) {
    const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/playnett";
    if (!process.env.MONGODB_URI && process.env.VERCEL) {
        throw new Error("Falta la variable de entorno MONGODB_URI en Vercel");
    }
    // Si Atlas no responde, falla en 8 s en lugar de dejar la página esperando
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000, ...(dbName ? { dbName } : {}) });
    if (process.env.NODE_ENV !== "test") {
        console.log(`MongoDB conectado: ${mongoose.connection.host}/${mongoose.connection.name}`);
    }
}
