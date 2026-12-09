# Polla Mundialista 2026 — FESANCHO

Aplicación web para la gestión de una polla de pronósticos de la Copa Mundial de la FIFA 2026, desarrollada para el Fondo de Empleados FESANCHO. Permite a los afiliados registrar pronósticos de cada partido, acumular puntos según un sistema de puntuación definido y consultar su posición en una clasificación general, mientras un módulo de administración gestiona usuarios, resultados y fases del torneo.

## Características específicas de esta versión

- **Acceso con correo institucional.** Solo pueden registrarse los correos institucionales presentes en la base de trabajadores habilitados.
- **Registro con datos de identificación.** Además del correo y la contraseña, el formulario solicita cédula de ciudadanía y número de teléfono, con validación de entrada exclusivamente numérica.
- **Validación de contraseña en el cliente**, con indicador de nivel de seguridad y verificación de coincidencia en tiempo real.
- **Premiación en especie** para las tres primeras posiciones.

| Posición        | Premio                      |
|-----------------|-----------------------------|
| Primer lugar    | Televisor de 65 pulgadas    |
| Segundo lugar   | Consola PlayStation 5       |
| Tercer lugar    | Bono Sodexo por $300.000    |

## Funcionalidades

### Módulo de participantes

- Registro con verificación del correo mediante código de un solo uso.
- Recuperación de contraseña con código enviado por correo.
- Pronóstico de marcadores en fase de grupos y en fase eliminatoria (dieciseisavos de final, octavos, cuartos, semifinales, tercer puesto y final).
- Predicción del podio del torneo (campeón, subcampeón y tercer puesto).
- Consulta de pronósticos propios, calendario de partidos, tablas de grupos y cuadro de eliminatorias.
- Ranking y tabla general de posiciones actualizados con los resultados oficiales.

### Módulo de administración

- Panel con indicadores generales de participación.
- Gestión de la base de trabajadores habilitados y de los usuarios registrados.
- Registro de resultados de fase de grupos y de eliminatorias.
- Creación, edición y eliminación de los cruces de cada fase eliminatoria.
- Registro del podio oficial y reemplazo de equipos clasificados.

## Sistema de puntuación

| Pronóstico por partido                     | Puntos |
|--------------------------------------------|:------:|
| Marcador exacto                            | 3      |
| Ganador o empate acertado                  | 1      |
| Pronóstico incorrecto o no registrado      | 0      |

| Predicción del podio                       | Puntos |
|--------------------------------------------|:------:|
| Campeón                                    | 30     |
| Subcampeón                                 | 20     |
| Tercer puesto                              | 10     |
| Bonificación por acertar los tres puestos  | +20    |

Reglas de negocio principales:

- Los pronósticos se bloquean automáticamente una hora antes del inicio de cada partido.
- La predicción del podio cierra el 11 de junio de 2026 a las 6:00 a. m. (hora de Colombia).
- Se considera el resultado de los 90 minutos reglamentarios más el tiempo de adición; la prórroga y los penales no afectan la puntuación.
- Criterios de desempate: mayor número de marcadores exactos, luego mayor número de aciertos de ganador o empate.

## Seguridad

- Contraseñas almacenadas como hash con `werkzeug.security`.
- Verificación de correo y recuperación de cuenta mediante códigos de seis dígitos.
- Bloqueo temporal de 15 minutos tras cinco intentos fallidos de inicio de sesión.
- Sesiones con expiración por inactividad de 30 minutos.
- Separación de roles entre participante y administrador.
- Consultas SQL parametrizadas.
- Reglas de cierre de apuestas aplicadas también en la base de datos mediante triggers, independientemente del cliente.
- Credenciales y configuración sensible gestionadas mediante variables de entorno, excluidas del control de versiones.

## Base de datos

El archivo [`database/schema.sql`](database/schema.sql) crea la base de datos `polla_fesancho` con:

- **Tablas:** `trabajador`, `usuarios_registrados`, `grupos`, `equipos`, `partidos`, `apuestas`, `podio_real` y `apuestas_podio`.
- **Datos iniciales:** los 12 grupos, las 48 selecciones con su bandera y los 72 partidos de la fase de grupos.
- **Procedimientos almacenados:** cálculo de puntos por partido, cálculo de puntos del podio y ranking general.
- **Triggers:** recálculo automático de puntos al registrar un resultado o el podio oficial, y bloqueo de pronósticos una hora antes de cada partido y del podio después de la fecha límite.
- **Vista** `vista_puntos_usuario` con el puntaje consolidado de cada participante.

## Tecnologías

| Capa            | Tecnología                                              |
|-----------------|---------------------------------------------------------|
| Backend         | Python 3, Flask (Blueprints)                            |
| Base de datos   | MySQL, `mysql-connector-python` con pool de conexiones  |
| Frontend        | Jinja2, HTML5, CSS3, JavaScript (Fetch API)             |
| Correo          | SMTP sobre SSL (`smtplib`) con plantillas HTML          |
| Seguridad       | `werkzeug.security`, `python-dotenv`                    |

## Estructura del proyecto

```
.
├── index.py            # Punto de entrada y configuración de la aplicación
├── config.py           # Carga de variables de entorno
├── routes.py           # Rutas web y endpoints de la API
├── db.py               # Capa de acceso a datos (MySQL)
├── email_service.py    # Envío de correos transaccionales
├── templates/          # Vistas Jinja2
├── static/             # Hojas de estilo, scripts e imágenes
├── database/
│   └── schema.sql      # Esquema, datos iniciales, procedimientos y triggers
├── requirements.txt    # Dependencias
└── .env.example        # Plantilla de configuración
```

## Instalación y ejecución

Requisitos: Python 3.11 o superior y un servidor MySQL.

```bash
# Clonar el repositorio
git clone https://github.com/qbrino2/polla-mundialista-fesancho.git
cd polla-mundialista-fesancho

# Crear y activar un entorno virtual
python -m venv venv
venv\Scripts\activate            # Windows
source venv/bin/activate         # Linux / macOS

# Instalar dependencias
pip install -r requirements.txt

# Crear la base de datos
mysql -u root -p < database/schema.sql

# Configurar variables de entorno (DB_NAME=polla_fesancho)
cp .env.example .env             # En Windows: copy .env.example .env

# Ejecutar la aplicación
python index.py
```

La aplicación queda disponible en `http://localhost:5000`.

### Variables de entorno

| Variable         | Descripción                                   |
|------------------|-----------------------------------------------|
| `SECRET_KEY`     | Clave secreta para la firma de sesiones Flask |
| `SMTP_SERVER`    | Servidor SMTP para el envío de correos        |
| `SMTP_PORT`      | Puerto SMTP (SSL)                             |
| `EMAIL_FROM`     | Cuenta remitente                              |
| `EMAIL_PASSWORD` | Contraseña o clave de aplicación del correo   |
| `DB_HOST`        | Host de MySQL                                 |
| `DB_USER`        | Usuario de MySQL                              |
| `DB_PASSWORD`    | Contraseña de MySQL                           |
| `DB_NAME`        | Nombre de la base de datos                    |

Para crear un usuario administrador, siga las instrucciones de la sección *Datos de prueba* de `database/schema.sql`.

### Despliegue en producción

Se recomienda desactivar el modo `debug` en `index.py` y servir la aplicación con un servidor WSGI como `gunicorn` detrás de un proxy inverso.
