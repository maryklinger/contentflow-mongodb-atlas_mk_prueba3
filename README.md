# ContentFlow – Explotación de datos NoSQL para el análisis organizacional

## 1. Descripción del proyecto

El presente proyecto tiene como finalidad desarrollar una solución de análisis de datos para la plataforma ContentFlow, utilizando MongoDB Atlas, Apache NiFi y Atlas Charts.

Por un lado, se trabaja con los datos originales de usuarios, publicaciones, reacciones, comentarios y campañas, almacenados en MongoDB Atlas. Por otro lado, se aplican procesos de extracción, limpieza y transformación para obtener información organizada que permita analizar las interacciones de los usuarios y el cumplimiento de las campañas.

Además, se desarrolla un dashboard en Atlas Charts que permite visualizar indicadores y responder preguntas relacionadas con la actividad de los usuarios, las categorías de publicaciones, los horarios de interacción, la distribución de la audiencia y los resultados de las campañas.

## 2. Herramientas utilizadas

- **MongoDB Atlas:** almacenamiento de los datos originales y de las colecciones analíticas.
- **Apache NiFi:** extracción y limpieza de las reacciones duplicadas.
- **Docker:** ejecución del entorno de trabajo.
- **mongosh:** ejecución de los scripts de carga y transformación.
- **Atlas Charts:** construcción del dashboard y visualización de los indicadores.
- **Git y GitHub:** control de versiones y organización de los archivos del proyecto.

## 3. Estructura del proyecto

La organización de los archivos se realiza de la siguiente manera:

```text
ContentFlow/
├── datos/
│   ├── campanas.json
│   ├── comentarios.json
│   ├── publicaciones.json
│   ├── reacciones.json
│   ├── usuarios.json
│   └── cargar.js
├── evidencias/
│   ├── 01_preparacion/
│   ├── 02_mongodb/
│   ├── 03_nifi/
│   │   └── E24_flujo_nifi.json
│   ├── 04_transformaciones/
│   ├── 05_dashboard/
│   └── 06_automatizacion/
├── scripts/
│   └── agregar_20_reacciones.js
├── actualizar.js
├── docker-compose.yml
├── .gitignore
└── README.md
```

## 4. Requisitos previos

Para reproducir el proyecto se necesita:

- Docker Desktop instalado.

- Una cuenta y un clúster en MongoDB Atlas.

- Un usuario en Atlas con permisos de lectura y escritura (readWrite).

- Acceso a Apache NiFi y a MongoDB Atlas Charts.

- Git y GitHub para el control de versiones.

- El archivo docker-compose.yml, se configuró similar a lo visto laboratorios vistos en clases.

## 5. Procedimiento de ejecución

- Carga de datos: Los archivos JSON están en la carpeta datos/. Se ejecuta el script cargar.js para subir las 5 colecciones originales a la base contentflow en MongoDB Atlas.

- Limpieza en Apache NiFi: Se ejecuta el flujo con GetMongo, QueryRecord y PutMongoRecord, que lee contentflow.reacciones, elimina los duplicados y guarda el resultado en contentflow.reacciones_limpias. El flujo exportado está en evidencias/03_nifi/E24_flujo_nifi.json.

- Colecciones analíticas: Se ejecuta el script actualizar.js (ubicado en la raíz del proyecto), que aplica las transformaciones y crea las tres colecciones en contentflow_analitica: interacciones_publicacion, actividad_usuario y cumplimiento_campanas.

- Dashboard en Atlas Charts: Se usa contentflow_analitica para armar el panel “ContentFlow – Panel de interacción”, con los 4 KPIs, las 5 visualizaciones, el filtro por categoría y la actualización automática mínima que corresponde a 4 horas, siendo esto parte del plan gratuito.


## 6. Evidencias del proyecto

En la carpeta `evidencias/` se almacenan las capturas correspondientes a la configuración, ejecución de los procesos, resultados de las transformaciones y visualizaciones del dashboard.

También se incorporan las evidencias de automatización, comparando los resultados antes y después de agregar las nuevas reacciones.

## 7. Seguridad

Por motivos de seguridad, el repositorio no contiene contraseñas, archivos `.env` ni cadenas de conexión con credenciales. Los datos de conexión deben configurarse localmente antes de ejecutar los procesos.

## 8. Entrega

El proyecto forma parte de la Evaluación Parcial N°3, con la selección de la Forma A, de la asignatura Base de Datos No Relacionales, sigla asignatura: BDY0101.

La entrega considera este repositorio y el informe técnico en formato PDF, donde se documentan la arquitectura, las transformaciones, los indicadores y los resultados obtenidos.