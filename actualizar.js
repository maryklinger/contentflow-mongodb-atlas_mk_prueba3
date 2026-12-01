// CONTENTFLOW - TRANSFORMACIONES ANALÍTICAS
// Origen: contentflow -> Destino: contentflow_analitica (MongoDB 8.0)

const origen = db.getSiblingDB("contentflow");


//Profee, tuve que eliminar mis bases de datos que uses en los labs, 
//me daba un error tremendo el ejecutar ese archivo con el comando.
//luego me decían que debía crear índice porque las consultas
//anidadas hacía que fuera muy lento el proceso, y por eso nunca se terminaba de ejecutar

origen.reacciones_limpias.createIndex({ publicacion_id: 1 });
origen.reacciones_limpias.createIndex({ usuario_id: 1 });
origen.comentarios.createIndex({ publicacion_id: 1 });
origen.comentarios.createIndex({ usuario_id: 1 });
origen.publicaciones.createIndex({ usuario_id: 1 });


// 1. COLECCIÓN: interacciones_publicacion (Transformaciones 1, 2, 4, 5 y 6)
// Genera un resumen por publicación (600 docs)
origen.publicaciones.aggregate([
  // Transformación 4: paso la fecha de texto a tipo Date para poder sacar la hora
  {
    $set: {
      fecha_publicacion: { $toDate: "$fecha_publicacion" }
    }
  },

  // Transformación 1 y 5: cuento cuántas reacciones limpias tiene cada publicación
  {
    $lookup: {
      from: "reacciones_limpias",
      let: { idPublicacion: "$_id" },
      pipeline: [
        {
          $match: {
            $expr: { $eq: ["$publicacion_id", "$$idPublicacion"] }
          }
        },
        { $count: "total" }
      ],
      as: "datos_reacciones"
    }
  },

  // Transformación 2 y 5: cuento solo los comentarios reales (descarto los vacíos o con espacios)
  {
    $lookup: {
      from: "comentarios",
      let: { idPublicacion: "$_id" },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $eq: ["$publicacion_id", "$$idPublicacion"] },
                {
                  $ne: [
                    { $trim: { input: { $ifNull: ["$comentario", ""] } } },
                    ""
                  ]
                }
              ]
            }
          }
        },
        { $count: "total" }
      ],
      as: "datos_comentarios"
    }
  },

  // Transformación 6: saco los totales (si no hay, queda en 0) y extraigo la hora de publicación
  {
    $set: {
      reacciones: {
        $ifNull: [
          { $arrayElemAt: ["$datos_reacciones.total", 0] },
          0
        ]
      },
      comentarios: {
        $ifNull: [
          { $arrayElemAt: ["$datos_comentarios.total", 0] },
          0
        ]
      },
      hora: { $hour: "$fecha_publicacion" }
    }
  },
  // Transformación 6: sumo reacciones + comentarios para tener el total de interacciones
  {
    $set: {
      interacciones: { $add: ["$reacciones", "$comentarios"] }
    }
  },

  {
    $project: {
      _id: 1,
      categoria: 1,
      tipo: 1,
      fecha_publicacion: 1,
      hora: 1,
      reacciones: 1,
      comentarios: 1,
      interacciones: 1
    }
  },

  // Guardo el resultado en la nueva base (sobrescribe si ya existía)
  {
    $out: {
      db: "contentflow_analitica",
      coll: "interacciones_publicacion"
    }
  }
]);

print("OK: interacciones_publicacion generada.");

// 2. COLECCIÓN: actividad_usuario (Transformaciones 3, 5 y 6)
// Resumen de actividad por usuario (300 docs)
origen.usuarios.aggregate([
  // Transformación 3: limpio espacios y dejo los países en formato Título (ej: "chile" -> "Chile")
  {
    $set: {
      pais: {
        $let: {
          vars: {
            paisLimpio: {
              $trim: { input: { $ifNull: ["$pais", ""] } }
            }
          },
          in: {
            $cond: [
              { $eq: ["$$paisLimpio", ""] },
              "",
              {
                $concat: [
                  { $toUpper: { $substrCP: ["$$paisLimpio", 0, 1] } },
                  {
                    $toLower: {
                      $substrCP: [
                        "$$paisLimpio",
                        1,
                        { $strLenCP: "$$paisLimpio" }
                      ]
                    }
                  }
                ]
              }
            ]
          }
        }
      }
    }
  },

  // Transformación 5: cuento cuántas publicaciones creó el usuario
  {
    $lookup: {
      from: "publicaciones",
      let: { idUsuario: "$_id" },
      pipeline: [
        {
          $match: {
            $expr: { $eq: ["$usuario_id", "$$idUsuario"] }
          }
        },
        { $count: "total" }
      ],
      as: "datos_publicaciones"
    }
  },

  // Transformación 5: cuento las reacciones limpias que hizo el usuario
  {
    $lookup: {
      from: "reacciones_limpias",
      let: { idUsuario: "$_id" },
      pipeline: [
        {
          $match: {
            $expr: { $eq: ["$usuario_id", "$$idUsuario"] }
          }
        },
        { $count: "total" }
      ],
      as: "datos_reacciones"
    }
  },

  // Transformación 5: cuento sus comentarios con texto (sin contar vacíos)
  {
    $lookup: {
      from: "comentarios",
      let: { idUsuario: "$_id" },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $eq: ["$usuario_id", "$$idUsuario"] },
                {
                  $ne: [
                    { $trim: { input: { $ifNull: ["$comentario", ""] } } },
                    ""
                  ]
                }
              ]
            }
          }
        },
        { $count: "total" }
      ],
      as: "datos_comentarios"
    }
  },

  // Dejo los tres conteos en 0 si el usuario no tiene actividad en alguno
  {
    $set: {
      publicaciones: {
        $ifNull: [
          { $arrayElemAt: ["$datos_publicaciones.total", 0] },
          0
        ]
      },
      reacciones: {
        $ifNull: [
          { $arrayElemAt: ["$datos_reacciones.total", 0] },
          0
        ]
      },
      comentarios: {
        $ifNull: [
          { $arrayElemAt: ["$datos_comentarios.total", 0] },
          0
        ]
      }
    }
  },

  // Transformación 6: sumo toda su actividad y lo clasifico según su nivel de interacción
  {
    $set: {
      interacciones: {
        $add: ["$publicaciones", "$reacciones", "$comentarios"]
      }
    }
  },
  {
    $set: {
      segmento: {
        $switch: {
          branches: [
            {
              case: { $gte: ["$interacciones", 40] },
              then: "Alto"
            },
            {
              case: { $gte: ["$interacciones", 10] },
              then: "Medio"
            },
            {
              case: { $gte: ["$interacciones", 1] },
              then: "Bajo"
            }
          ],
          default: "Inactivo"
        }
      }
    }
  },

  {
    $project: {
      _id: 1,
      nombre: 1,
      pais: 1,
      dispositivo: 1,
      interacciones: 1,
      segmento: 1
    }
  },

  {
    $out: {
      db: "contentflow_analitica",
      coll: "actividad_usuario"
    }
  }
]);

print("OK: actividad_usuario generada.");

// 3. COLECCIÓN: cumplimiento_campanas (Transformaciones 5 y 6)
// Evalúa si cada campaña cumplió sus metas (12 docs)
origen.campanas.aggregate([
  // Transformación 5: cruzo las publicaciones de la campaña con sus reacciones limpias
  {
    $lookup: {
      from: "reacciones_limpias",
      let: {
        publicaciones: { $ifNull: ["$publicaciones_asociadas", []] }
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $in: ["$publicacion_id", "$$publicaciones"]
            }
          }
        },
        { $count: "total" }
      ],
      as: "datos_reacciones"
    }
  },

  // Transformación 5: cruzo las publicaciones con los comentarios válidos (sin vacíos)
  {
    $lookup: {
      from: "comentarios",
      let: {
        publicaciones: { $ifNull: ["$publicaciones_asociadas", []] }
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $in: ["$publicacion_id", "$$publicaciones"] },
                {
                  $ne: [
                    { $trim: { input: { $ifNull: ["$comentario", ""] } } },
                    ""
                  ]
                }
              ]
            }
          }
        },
        { $count: "total" }
      ],
      as: "datos_comentarios"
    }
  },

  // Junto lo logrado contra las metas definidas en la campaña
  {
    $set: {
      reacciones_logradas: {
        $ifNull: [
          { $arrayElemAt: ["$datos_reacciones.total", 0] },
          0
        ]
      },
      comentarios_logrados: {
        $ifNull: [
          { $arrayElemAt: ["$datos_comentarios.total", 0] },
          0
        ]
      },
      meta_reacciones: "$metricas_objetivo.reacciones",
      meta_comentarios: "$metricas_objetivo.comentarios"
    }
  },

  // Transformación 6: calculo el % de cumplimiento (evitando dividir por 0)
  {
    $set: {
      cumplimiento_reacciones: {
        $cond: [
          { $gt: ["$meta_reacciones", 0] },
          {
            $round: [
              {
                $multiply: [
                  { $divide: ["$reacciones_logradas", "$meta_reacciones"] },
                  100
                ]
              },
              1
            ]
          },
          0
        ]
      },
      cumplimiento_comentarios: {
        $cond: [
          { $gt: ["$meta_comentarios", 0] },
          {
            $round: [
              {
                $multiply: [
                  { $divide: ["$comentarios_logrados", "$meta_comentarios"] },
                  100
                ]
              },
              1
            ]
          },
          0
        ]
      }
    }
  },

  // Transformación 6: clasifico la campaña en Cumplida, Parcial o No cumplida
  {
    $set: {
      estado: {
        $switch: {
          branches: [
            {
              case: {
                $and: [
                  { $gte: ["$cumplimiento_reacciones", 100] },
                  { $gte: ["$cumplimiento_comentarios", 100] }
                ]
              },
              then: "Cumplida"
            },
            {
              case: {
                $or: [
                  { $gte: ["$cumplimiento_reacciones", 100] },
                  { $gte: ["$cumplimiento_comentarios", 100] }
                ]
              },
              then: "Parcial"
            }
          ],
          default: "No cumplida"
        }
      }
    }
  },

  {
    $project: {
      _id: 1,
      nombre: 1,
      reacciones_logradas: 1,
      comentarios_logrados: 1,
      meta_reacciones: 1,
      meta_comentarios: 1,
      cumplimiento_reacciones: 1,
      cumplimiento_comentarios: 1,
      estado: 1
    }
  },

  {
    $out: {
      db: "contentflow_analitica",
      coll: "cumplimiento_campanas"
    }
  }
]);

print("OK: cumplimiento_campanas generada.");
print("Transformaciones ContentFlow finalizadas.");