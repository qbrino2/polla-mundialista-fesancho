import os
from dotenv import load_dotenv

# Cargar variables del archivo .env
load_dotenv()

# Clave secreta para sesiones Flask
SECRET_KEY = os.getenv("SECRET_KEY")

# Configuración del servidor SMTP (correo)
SMTP_SERVER = os.getenv("SMTP_SERVER")
SMTP_PORT = int(os.getenv("SMTP_PORT"))
EMAIL_FROM = os.getenv("EMAIL_FROM")
EMAIL_PASSWORD = os.getenv("EMAIL_PASSWORD")

# Configuración de conexión a la base de datos
DB_CONFIG = {
    "host": os.getenv("DB_HOST"),
    "user": os.getenv("DB_USER"),
    "password": os.getenv("DB_PASSWORD"),
    "database": os.getenv("DB_NAME")
}
