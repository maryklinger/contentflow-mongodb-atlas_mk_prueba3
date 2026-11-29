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
│   └── Archivos JSON y script de carga
├── evidencias/
│   └── Capturas del desarrollo y resultados
├── nifi/
│   └── Flujo exportado en formato JSON
├── scripts/
│   └── actualizar.js
├── docker-compose.yml
├── .gitignore
└── README.md
```

## 4. Requisitos previos

Para ejecutar el proyecto se requiere:

- Docker Desktop instalado y funcionando.
- Una cuenta en MongoDB Atlas.
- Un cluster de MongoDB Atlas configurado.
- Un usuario con permisos de lectura y escritura para cargar y transformar los datos.
- Apache NiFi ejecutándose mediante Docker.
- Acceso a Atlas Charts.

## 5. Procedimiento de ejecución

### 5.1 Carga de los datos originales

Primero, se deben disponer los archivos JSON dentro de la carpeta `datos/`. Posteriormente, se ejecuta el script `cargar.js` para importar la información en MongoDB Atlas.

En Windows PowerShell se utiliza el siguiente comando, reemplazando el host y el usuario por los datos correspondientes:

```powershell
docker run --rm -it -v "${PWD}/datos:/datos" mongo:8.0 mongosh "mongodb+srv://<TU-HOST-ATLAS>/" --username <usuario> --file /datos/cargar.js
```

### 5.2 Limpieza de reacciones con Apache NiFi

Se ejecuta el flujo de NiFi encargado de leer los documentos de `contentflow.reacciones`, eliminar los registros duplicados y guardar el resultado en `contentflow.reacciones_limpias`.

El flujo utiliza los procesadores GetMongo, QueryRecord y PutMongoRecord.

### 5.3 Generación de las colecciones analíticas

Una vez finalizada la limpieza, se ejecuta el script `scripts/actualizar.js`, que realiza las transformaciones necesarias y genera las siguientes colecciones en la base de datos `contentflow_analitica`:

- `interacciones_publicacion`
- `actividad_usuario`
- `cumplimiento_campanas`

El script utiliza operaciones de agregación para relacionar la información, calcular las interacciones y obtener los indicadores necesarios para el análisis.

### 5.4 Visualización en Atlas Charts

Finalmente, se utiliza la base de datos `contentflow_analitica` como origen de información para construir el dashboard **ContentFlow – Panel de interacción**.

El dashboard incorpora cuatro indicadores KPI y cinco visualizaciones, además de un filtro por categoría y la actualización automática de los datos.

## 6. Evidencias del proyecto

En la carpeta `evidencias/` se almacenan las capturas correspondientes a la configuración, ejecución de los procesos, resultados de las transformaciones y visualizaciones del dashboard.

También se incorporan las evidencias de automatización, comparando los resultados antes y después de agregar las nuevas reacciones.

## 7. Seguridad

Por motivos de seguridad, el repositorio no contiene contraseñas, archivos `.env` ni cadenas de conexión con credenciales. Los datos de conexión deben configurarse localmente antes de ejecutar los procesos.

## 8. Entrega

El proyecto forma parte de la Evaluación Parcial N°3, con la selección de la Forma A, de la asignatura Base de Datos No Relacionales, sigla asignatura: BDY0101.

La entrega considera este repositorio y el informe técnico en formato PDF, donde se documentan la arquitectura, las transformaciones, los indicadores y los resultados obtenidos.