
const dbContentFlow = db.getSiblingDB("contentflow");

// Aquí se comprueba que los identificadores nuevos no existan.
const ids = Array.from({ length: 20 }, (_, i) => `react_${4841 + i}`);

const existentes = dbContentFlow.reacciones.countDocuments({
  _id: { $in: ids }
});

if (existentes > 0) {
  throw new Error("Hay identificadores que ya existen. No se insertaron documentos.");
}

 // Acá se crean las 20 reacciones nuevas.
const nuevasReacciones = Array.from({ length: 20 }, (_, i) => ({
  _id: `react_${4841 + i}`,
  usuario_id: `user_${i + 1}`,
  publicacion_id: `pub_${i + 1}`,
  tipo_reaccion: ["Me gusta", "Me encanta", "Me divierte"][i % 3],
  fecha: `2025-06-30T${String(10 + Math.floor(i / 6)).padStart(2, "0")}:${String((i % 6) * 10).padStart(2, "0")}:00`
}));

const resultado = dbContentFlow.reacciones.insertMany(nuevasReacciones);

print("Reacciones insertadas: " + Object.keys(resultado.insertedIds).length);
print("Total actual en reacciones: " + dbContentFlow.reacciones.countDocuments());
