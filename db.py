import mysql.connector
from mysql.connector import pooling
from config import DB_CONFIG
import bcrypt 
import datetime
import traceback
from datetime import timedelta


# ===============================
# POOL DE CONEXIONES
# ===============================

connection_pool = pooling.MySQLConnectionPool(
    pool_name="mi_pool",
    pool_size=10,  
    **DB_CONFIG
)

def get_connection():
    return connection_pool.get_connection()


def correo_existe(correo):
    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor(buffered=True)  

        query = "SELECT id FROM trabajador WHERE correo = %s LIMIT 1"
        cursor.execute(query, (correo,))

        resultado = cursor.fetchone()
        return resultado is not None

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


def correo_ya_registrado(correo):
    conn = None
    cursor = None
    try:
        conn = get_connection()
        cursor = conn.cursor(buffered=True)  # ← añade buffered=True
        cursor.execute("SELECT id FROM usuarios_registrados WHERE correo = %s", (correo,))
        return cursor.fetchone() is not None
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


def obtener_trabajador_por_correo(correo):
    conn = None
    cursor = None
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True, buffered=True)  # ← añade buffered=True
        cursor.execute(
            "SELECT nombre1, apellido1 FROM trabajador WHERE correo = %s",
            (correo,)
        )
        return cursor.fetchone()
    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

# Inserta un nuevo usuario en la tabla usuarios_registrados
def insertar_usuario(nombre1, apellido1, correo, cedula, password_hash, telefono):
    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor()

        # Insertar datos del usuario en la base de datos
        cursor.execute("""
            INSERT INTO usuarios_registrados
            (nombre1, apellido1, correo, cedula, password, telefono)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, (nombre1, apellido1, correo, cedula, password_hash, telefono))

        # Guardar cambios
        conn.commit()

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
# Actualiza la contraseña de un usuario por correo
def actualizar_password_por_correo(correo, password_hash):
    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor()

        query = """
            UPDATE usuarios_registrados
            SET password = %s
            WHERE correo = %s
        """

        cursor.execute(query, (password_hash, correo))
        conn.commit()

        # Si se actualizó algo devuelve True, si no False
        return cursor.rowcount > 0

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


# Obtener todos los grupos ordenados por letra
def obtener_grupos():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM grupos ORDER BY letra")
    grupos = cursor.fetchall()
    cursor.close()
    conn.close()
    return grupos


# Obtener todos los equipos ordenados por grupo
def obtener_equipos():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)
    cursor.execute("SELECT * FROM equipos ORDER BY grupo")
    equipos = cursor.fetchall()
    cursor.close()
    conn.close()
    return equipos


# Combina grupos con sus equipos
def obtener_grupos_con_equipos():
    grupos = obtener_grupos()
    equipos = obtener_equipos()
    grupos_dic = {}

    for g in grupos:
        grupos_dic[g["letra"]] = {
            "nombre": g["nombre"],
            "letra": g["letra"],
            "equipos": []
        }

    for e in equipos:
        if e["grupo"] in grupos_dic:
            grupos_dic[e["grupo"]]["equipos"].append(e)

    return list(grupos_dic.values())


# Obtener partidos de un grupo específico
def obtener_partidos_por_grupo(letra):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = """
        SELECT 
            p.id,
            p.fase,
            p.grupo,
            p.fecha,
            p.hora,
            p.equipo_a,
            p.equipo_b,
            p.goles_a,
            p.goles_b,
            p.estado,
            ea.bandera_url AS bandera_a,
            eb.bandera_url AS bandera_b
        FROM partidos p
        JOIN equipos ea ON p.equipo_a = ea.nombre
        JOIN equipos eb ON p.equipo_b = eb.nombre
        WHERE p.grupo = %s
        ORDER BY p.fecha, p.hora
    """

    cursor.execute(query, (letra,))
    partidos = cursor.fetchall()

    for p in partidos:
        # FECHA
        if isinstance(p['fecha'], (datetime.date, datetime.datetime)):
            p['fecha'] = p['fecha'].strftime('%Y-%m-%d')

        # HORA
        if isinstance(p['hora'], (datetime.time, datetime.timedelta)):
            if isinstance(p['hora'], datetime.timedelta):
                total_seconds = int(p['hora'].total_seconds())
                horas = total_seconds // 3600
                minutos = (total_seconds % 3600) // 60
                p['hora'] = f"{horas:02}:{minutos:02}"
            else:
                p['hora'] = p['hora'].strftime('%H:%M')

        # Renombrar para JS
        p['local'] = p.pop('equipo_a')
        p['visitante'] = p.pop('equipo_b')
        p['local_bandera'] = p.pop('bandera_a')
        p['visitante_bandera'] = p.pop('bandera_b')

    cursor.close()
    conn.close()

    return partidos

def obtener_usuario_por_correo(correo):
    # Crear conexión a la base de datos
    conn = get_connection()

    # Cursor en modo diccionario (para acceder por nombre de campo)
    cursor = conn.cursor(dictionary=True)

    # Consulta para traer los datos necesarios del usuario
    cursor.execute("""
        SELECT id, nombre1, apellido1, correo, password
        FROM usuarios_registrados
        WHERE correo = %s
    """, (correo,))

    # Obtener un solo usuario (o None si no existe)
    usuario = cursor.fetchone()

    # Cerrar cursor y conexión
    cursor.close()
    conn.close()

    # Retornar el usuario encontrado
    return usuario


# Verifica credenciales de login
def verificar_login(correo):
    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("""
            SELECT id, nombre1, apellido1, correo, password, rol
            FROM usuarios_registrados
            WHERE correo = %s
        """, (correo,))

        return cursor.fetchone()

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


# ==============================
# APUESTAS (CRUD)
# ==============================
def guardar_o_actualizar_apuesta(usuario_id, partido_id, goles_a, goles_b):
    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("""
            SELECT fecha, hora
            FROM partidos
            WHERE id = %s
        """, (partido_id,))

        partido = cursor.fetchone()

        if not partido:
            return False, "El partido no existe."

        fecha_partido = partido["fecha"]
        hora_partido = partido["hora"]

        # Validar que no vengan nulos
        if not fecha_partido or not hora_partido:
            return False, "El partido no tiene fecha u hora asignada."

        # Si hora viene como timedelta, convertirla a time
        if isinstance(hora_partido, datetime.timedelta):
            total_seconds = int(hora_partido.total_seconds())
            horas = total_seconds // 3600
            minutos = (total_seconds % 3600) // 60
            segundos = total_seconds % 60
            hora_partido = datetime.time(horas, minutos, segundos)

        # Ahora sí combinar bien
        fecha_hora_partido = datetime.datetime.combine(fecha_partido, hora_partido)
        limite = fecha_hora_partido - timedelta(hours=1)

        if datetime.datetime.now() >= limite:
            return False, "No puedes apostar, ya cerró el tiempo (1 hora antes del partido)."

        query = """
            INSERT INTO apuestas (usuario_id, partido_id, prediccion_goles_a, prediccion_goles_b)
            VALUES (%s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
                prediccion_goles_a = VALUES(prediccion_goles_a),
                prediccion_goles_b = VALUES(prediccion_goles_b),
                fecha_apuesta = CURRENT_TIMESTAMP
        """

        cursor.execute(query, (usuario_id, partido_id, goles_a, goles_b))
        conn.commit()

        return True, "Apuesta guardada correctamente."

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


# Obtener todas las apuestas de un usuario
def obtener_apuestas_usuario(usuario_id):
    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("""
            SELECT 
                partido_id,
                prediccion_goles_a,
                prediccion_goles_b,
                puntos
            FROM apuestas
            WHERE usuario_id = %s
        """, (usuario_id,))

        return cursor.fetchall()

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


# Eliminar una apuesta específica
def eliminar_apuesta(usuario_id, partido_id):
    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            DELETE FROM apuestas
            WHERE usuario_id = %s AND partido_id = %s
        """, (usuario_id, partido_id))

        conn.commit()

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


# Obtener apuestas de un usuario por grupo (para precargar partidos)
def obtener_apuestas_usuario_por_grupo(usuario_id, grupo):
    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("""
            SELECT 
                a.partido_id,
                a.prediccion_goles_a,
                a.prediccion_goles_b
            FROM apuestas a
            JOIN partidos p ON a.partido_id = p.id
            WHERE a.usuario_id = %s AND p.grupo = %s
        """, (usuario_id, grupo))

        return cursor.fetchall()

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()



def obtener_partidos_grupos_por_dia():

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = """
        SELECT 
            p.id,
            p.fase,
            p.grupo,
            p.fecha,
            p.hora,
            p.equipo_a,
            p.equipo_b,
            p.goles_a,
            p.goles_b,
            p.estado,
            ea.bandera_url AS bandera_a,
            eb.bandera_url AS bandera_b
        FROM partidos p
        JOIN equipos ea ON p.equipo_a = ea.nombre
        JOIN equipos eb ON p.equipo_b = eb.nombre
        WHERE p.fase = 'grupos'
        ORDER BY p.fecha, p.hora
    """

    cursor.execute(query)
    partidos = cursor.fetchall()

    for p in partidos:

        # ---------- FECHA ----------
        if isinstance(p["fecha"], (datetime.date, datetime.datetime)):
            p["fecha"] = p["fecha"].strftime("%Y-%m-%d")

        # ---------- HORA ----------
        hora = p["hora"]

        if isinstance(hora, timedelta):
            total_seconds = int(hora.total_seconds())
            horas = total_seconds // 3600
            minutos = (total_seconds % 3600) // 60
            p["hora"] = f"{horas:02d}:{minutos:02d}"

        elif isinstance(hora, datetime.time):
            p["hora"] = hora.strftime("%H:%M")

        else:
            p["hora"] = str(hora)

        # ---------- RENOMBRAR CAMPOS PARA JS ----------
        p["local"] = p.pop("equipo_a")
        p["visitante"] = p.pop("equipo_b")

        p["local_bandera"] = p.pop("bandera_a")
        p["visitante_bandera"] = p.pop("bandera_b")

        # ---------- RESULTADO Y ESTADO ----------
        p["goles_local"] = p.pop("goles_a")
        p["goles_visitante"] = p.pop("goles_b")
        p["estado"] = p.get("estado")

    cursor.close()
    conn.close()

    return partidos


#-------------------------------------------------
#---------- A P U E S T A S   P O D I O ----------
#-------------------------------------------------

#Obtener todos los equipos de la base de datos
def obtener_todos_los_equipos():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT nombre, bandera_url
        FROM equipos
        ORDER BY nombre
    """)

    equipos = cursor.fetchall()

    cursor.close()
    conn.close()

    return equipos


#Obtener las apuestas de un usuario en especifico
def obtener_apuesta_podio(usuario_id):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT campeon, subcampeon, tercer_puesto
        FROM apuestas_podio
        WHERE usuario_id = %s
    """, (usuario_id,))

    apuesta = cursor.fetchone()

    cursor.close()
    conn.close()

    return apuesta


#Guardar o actualizar la apuesta del podio dependiento 
def guardar_o_actualizar_apuesta_podio(usuario_id, campeon, subcampeon, tercer_puesto):
    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor()

        query = """
            INSERT INTO apuestas_podio (usuario_id, campeon, subcampeon, tercer_puesto)
            VALUES (%s, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
                campeon = VALUES(campeon),
                subcampeon = VALUES(subcampeon),
                tercer_puesto = VALUES(tercer_puesto),
                fecha_apuesta = CURRENT_TIMESTAMP
        """

        cursor.execute(query, (usuario_id, campeon, subcampeon, tercer_puesto))
        conn.commit()

        return True

    except Exception as e:
        print("Error guardando apuesta podio:", e)
        return False

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


#--------------------------------------------
#----------USUARIOS REGISTRADOS ----------
#--------------------------------------------

def obtener_usuarios():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    cursor.execute("""
        SELECT id, nombre1, apellido1, correo, cedula, telefono, rol, fecha_registro
        FROM usuarios_registrados
    """)

    usuarios = cursor.fetchall()

    # Renombrar fecha_registro a fechaRegistro para que coincida con el JS
    for u in usuarios:
        u["fechaRegistro"] = u.pop("fecha_registro", None)

    cursor.close()
    conn.close()

    return usuarios


def actualizar_usuario(id_usuario, cedula=None, telefono=None, rol=None):
    conn = get_connection()
    cursor = conn.cursor()

    try:
        campos = []
        valores = []

        if cedula is not None:
            campos.append("cedula = %s")
            valores.append(cedula)
        if telefono is not None:
            campos.append("telefono = %s")
            valores.append(telefono)
        if rol is not None:
            campos.append("rol = %s")
            valores.append(rol)

        # Si no hay campos para actualizar, salir
        if not campos:
            return False

        valores.append(id_usuario)  # id para el WHERE
        query = f"UPDATE usuarios_registrados SET {', '.join(campos)} WHERE id = %s"
        cursor.execute(query, valores)
        conn.commit()

        return True
    except Exception as e:
        print("Error actualizando usuario:", e)
        return False
    finally:
        cursor.close()
        conn.close()


def eliminar_usuario(id_usuario):
    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("DELETE FROM usuarios_registrados WHERE id = %s", (id_usuario,))
        conn.commit()
        return True
    except Exception as e:
        print("Error eliminando usuario:", e)
        return False
    finally:
        cursor.close()
        conn.close()


#--------------------------------------------
#----------T R A B A J A D O R E S ----------
#--------------------------------------------


#Insertar o crear un trabajador
def insertar_trabajador(nombre1, apellido1, correo):
    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("""
            INSERT INTO trabajador (nombre1, apellido1, correo)
            VALUES (%s, %s, %s)
        """, (nombre1, apellido1, correo))

        conn.commit()
        return True
    except Exception as e:
        print("Error insertando trabajador:", e)
        return False
    finally:
        cursor.close()
        conn.close()

#actualizar rabajdor 
def actualizar_trabajador(id, nombre1, apellido1, correo):
    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("""
            UPDATE trabajador
            SET nombre1 = %s,
                apellido1 = %s,
                correo = %s
            WHERE id = %s
        """, (nombre1, apellido1, correo, id))

        conn.commit()
        return cursor.rowcount > 0

    finally:
        cursor.close()
        conn.close()



def obtener_trabajadores():
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT id, nombre1, apellido1, correo FROM trabajador ORDER BY id DESC")
        trabajadores = cursor.fetchall()
        cursor.close()
        conn.close()
        return trabajadores
    except Exception as e:
        print("Error obteniendo trabajadores:", e)
        return []


def eliminar_trabajador(id_trabajador):

    conn = get_connection()
    cursor = conn.cursor()

    try:
        sql = "DELETE FROM trabajador WHERE id = %s"
        cursor.execute(sql, (id_trabajador,))
        conn.commit()
        cursor.close()
        conn.close()
        return True
    except Exception as e:
        print("Error eliminando trabajador:", e)
        return False
    
    
 #================================================
#CONSULTAS PARA EL DASHBOARD DEL ADMIN 
#==================================================
#FUNCION PARA EL DASHBOARD DE ADMIN QUE CUENTA EL TOTAL DE APUESTAS REALIZADAS
def contar_total_apuestas():
    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("SELECT COUNT(*) FROM apuestas")
        total = cursor.fetchone()[0]
        return total
    finally:
        cursor.close()
        conn.close()

#FUNCION PARA EL DASHBOARD DE ADMIN QUE MUESTRA EL TOP 5 DE MAS APUESTAS A QUE SALE CAMPEON (ES DECIR QUE SELECCION SALE CAMPEONA)
def top_5_campeones():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT campeon, COUNT(*) as total
            FROM apuestas_podio
            GROUP BY campeon
            ORDER BY total DESC
            LIMIT 5
        """)
        return cursor.fetchall()
    finally:
        cursor.close()
        conn.close()

#FUNCION PARA EL DASHBOARD DE ADMIN QUE MUESTRA EL TOTAL DE TRABAJADORES
def contar_trabajadores():
    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("SELECT COUNT(*) FROM trabajador")
        total = cursor.fetchone()[0]
        return total
    finally:
        cursor.close()
        conn.close()
#FUNCION PARA EL DASHBOARD DE ADMIN QUE MUESTRA EL TOTAL DE USUARIOS REGISTRADOS
def contar_usuarios():
    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("SELECT COUNT(*) FROM usuarios_registrados")
        total = cursor.fetchone()[0]
        return total
    finally:
        cursor.close()
        conn.close()


#contar partidos
def contar_partidos():
    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("SELECT COUNT(*) FROM partidos")
        total = cursor.fetchone()[0]
        return total
    finally:
        cursor.close()
        conn.close()

#campeon mas ewlegido
def campeon_mas_elegido():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT campeon, COUNT(*) as total
            FROM apuestas_podio
            GROUP BY campeon
            ORDER BY total DESC
            LIMIT 1
        """)
        return cursor.fetchone()
    finally:
        cursor.close()
        conn.close()

#apuestas por dia
def apuestas_por_dia():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT 
                DATE_FORMAT(fecha_apuesta, '%Y-%m-%d') as fecha,
                COUNT(*) as total
            FROM apuestas
            GROUP BY DATE(fecha_apuesta)
            ORDER BY fecha ASC
        """)
        return cursor.fetchall()
    finally:
        cursor.close()
        conn.close()

#ultimos mov reales
def ultimos_movimientos(limit=5):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT 
                CONCAT(u.nombre1, ' ', u.apellido1) AS usuario,
                a.fecha_apuesta,
                a.prediccion_goles_a,
                a.prediccion_goles_b
            FROM apuestas a
            JOIN usuarios_registrados u ON a.usuario_id = u.id
            ORDER BY a.fecha_apuesta DESC
            LIMIT %s
        """, (limit,))

        resultados = cursor.fetchall()

        movimientos = []

        for r in resultados:
            movimientos.append({
                "usuario": r["usuario"],
                "accion": "Registró o actualizó una apuesta",
                "fecha": r["fecha_apuesta"].strftime("%Y-%m-%d %H:%M"),
                "estado": "ok"
            })

        return movimientos

    finally:
        cursor.close()
        conn.close()


# =====================================
# ACTUALIZAR RESULTADOS DE UN PARTIDO
# =====================================
def actualizar_resultado_partido(partido_id, goles_a, goles_b):
    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor()

        query = """
            UPDATE partidos
            SET goles_a = %s,
                goles_b = %s,
                estado = 'jugado'
            WHERE id = %s
        """

        cursor.execute(query, (goles_a, goles_b, partido_id))
        conn.commit()

        return cursor.rowcount > 0

    except Exception as e:
        print("Error actualizando resultado:", e)
        return False

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()


# =====================================
# GUARDAR VARIOS RESULTADOS (BATCH)
# =====================================
def guardar_resultados_partidos(data):
    conn = get_connection()
    cursor = conn.cursor()

    try:
        for partido in data:

            partido_id = partido["id"]
            goles_a = partido["goles_a"]
            goles_b = partido["goles_b"]


            query = """
                UPDATE partidos
                SET goles_a = %s,
                    goles_b = %s,
                    estado = 'jugado'
                WHERE id = %s
            """
            cursor.execute(query, (goles_a, goles_b, partido_id))


            ##calcular_puntos_apuestas(partido_id) --------------------------> TOCA HACER ESTO MEJOR

        conn.commit()
        cursor.close()
        conn.close()
        return True

    except Exception as e:
        print("Error guardando resultados:", e)
        conn.rollback()
        cursor.close()
        conn.close()
        return False


# =========================================
# CREAR PARTIDOS ELIMINATORIAS (LLAVES)
# =========================================
def guardar_llaves_eliminatorias(fase, partidos):
    """
    partidos = [
        {"equipo_a": "...", "equipo_b": "...", "fecha": "2026-06-30", "hora": "18:00:00"},
        ...
    ]
    """

    conn = get_connection()
    cursor = conn.cursor()

    query = """
        INSERT INTO partidos (fase, grupo, equipo_a, equipo_b, goles_a, goles_b, fecha, hora, estado)
        VALUES (%s, NULL, %s, %s, NULL, NULL, %s, %s, 'pendiente')
    """

    for p in partidos:
        cursor.execute(query, (
            fase,
            p["equipo_a"],
            p["equipo_b"],
            p["fecha"],
            p["hora"]
        ))

    conn.commit()
    cursor.close()
    conn.close()

    return True


# =========================================
# ACTUALIZAR PARTIDO ELIMINATORIA
# =========================================
def actualizar_partido_eliminatoria(partido_id, equipo_a, equipo_b, fecha, hora):
    conn = get_connection()
    cursor = conn.cursor()

    query = """
        UPDATE partidos
        SET equipo_a = %s,
            equipo_b = %s,
            fecha = %s,
            hora = %s
        WHERE id = %s
    """

    cursor.execute(query, (equipo_a, equipo_b, fecha, hora, partido_id))

    conn.commit()
    cursor.close()
    conn.close()

    return True


# =========================================
# REGISTRAR RESULTADO REAL (ADMIN)
# =========================================
def registrar_resultado_eliminatoria(partido_id, goles_a, goles_b):
    conn = get_connection()
    cursor = conn.cursor()

    query = """
        UPDATE partidos
        SET goles_a = %s,
            goles_b = %s,
            estado = 'jugado'
        WHERE id = %s
    """

    cursor.execute(query, (goles_a, goles_b, partido_id))

    conn.commit()
    cursor.close()
    conn.close()

    return True


# =========================================
# OBTENER PARTIDO POR ID
# =========================================
def obtener_partido_por_id(partido_id):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = "SELECT * FROM partidos WHERE id = %s"
    cursor.execute(query, (partido_id,))
    partido = cursor.fetchone()

    cursor.close()
    conn.close()
    return partido
# =========================================
# ELIMINAR PARTIDO POR ID
# =========================================
def eliminar_partido_por_id(partido_id):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT id FROM partidos WHERE id = %s", (partido_id,))
    existe = cursor.fetchone()

    if not existe:
        cursor.close()
        conn.close()
        return False

    cursor.execute("DELETE FROM partidos WHERE id = %s", (partido_id,))
    conn.commit()

    cursor.close()
    conn.close()

    return True

# =========================================
# GUARDAR PARTIDOS ELIMINACIÓN DIRECTA
# =========================================
def guardar_partidos_eliminacion(partidos, fase):

    print("ENTRÓ A guardar_partidos_eliminacion CON FASE:", fase)

    maximos = {
      
       "dieciseisavos": 16,
        "octavos": 8,
        "cuartos": 4,
        "semifinal": 2,
        "final": 1,
        "tercer_puesto": 1
    }

    if fase not in maximos:
        return {"ok": False, "msg": "Fase inválida"}

    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)

        # Contar partidos existentes en la fase
        cursor.execute("""
            SELECT COUNT(*) as total
            FROM partidos
            WHERE fase = %s
        """, (fase,))

        total_actual = cursor.fetchone()["total"]

        if total_actual >= maximos[fase]:
            cursor.close()
            conn.close()
            return {
                "ok": False,
                "msg": f"La fase {fase} ya tiene el máximo de partidos ({maximos[fase]})."
            }

        guardados = 0

        for p in partidos:

            if total_actual + guardados >= maximos[fase]:
                break

            # Verificar si ya existe
            cursor.execute("""
                SELECT id FROM partidos
                WHERE fase = %s
                AND equipo_a = %s
                AND equipo_b = %s
                AND fecha = %s
                AND hora = %s
            """, (
                fase,
                p["equipo_a"],
                p["equipo_b"],
                p["fecha"],
                p["hora"]
            ))

            existe = cursor.fetchone()

            if existe:
                continue

            # Insertar partido
            cursor.execute("""
                INSERT INTO partidos 
                (fase, grupo, equipo_a, equipo_b, fecha, hora, estado)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """, (
                fase,
                None,
                p["equipo_a"],
                p["equipo_b"],
                p["fecha"],
                p["hora"],
                "pendiente"
            ))

            guardados += 1

        conn.commit()
        cursor.close()
        conn.close()

        return {"ok": True, "guardados": guardados}

    except Exception as e:
        traceback.print_exc()
    return {"ok": False, "msg": str(e)}


# =========================================
# OBTENER PARTIDOS POR FASE
# =========================================
def obtener_partidos_por_fase(fase):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = """
        SELECT 
            p.id,
            p.fase,
            p.fecha,
            p.hora,
            p.equipo_a,
            p.equipo_b,
            p.goles_a,
            p.goles_b,
            p.estado,
            ea.bandera_url AS bandera_a,
            eb.bandera_url AS bandera_b
        FROM partidos p
        JOIN equipos ea ON p.equipo_a = ea.nombre
        JOIN equipos eb ON p.equipo_b = eb.nombre
        WHERE p.fase = %s
        ORDER BY p.fecha, p.hora
    """

    cursor.execute(query, (fase,))
    partidos = cursor.fetchall()

    for p in partidos:

        # =========================
        # FORMATEAR FECHA
        # =========================
        if isinstance(p["fecha"], (datetime.date, datetime.datetime)):
            p["fecha"] = p["fecha"].strftime("%Y-%m-%d")

        # =========================
        # FORMATEAR HORA
        # =========================
        if isinstance(p["hora"], datetime.timedelta):
            total_seconds = int(p["hora"].total_seconds())
            horas = total_seconds // 3600
            minutos = (total_seconds % 3600) // 60
            p["hora"] = f"{horas:02d}:{minutos:02d}"

        elif isinstance(p["hora"], datetime.time):
            p["hora"] = p["hora"].strftime("%H:%M")

        # =========================
        # RENOMBRAR CAMPOS PARA JS
        # =========================
        p["local"] = p.pop("equipo_a")
        p["visitante"] = p.pop("equipo_b")

        p["local_bandera"] = p.pop("bandera_a")
        p["visitante_bandera"] = p.pop("bandera_b")

        p["goles_local"] = p.pop("goles_a")
        p["goles_visitante"] = p.pop("goles_b")

        # estado se queda igual (no lo tocamos)

    cursor.close()
    conn.close()

    return partidos


# ==============================
# OBTENER PARTIDOS
# ==============================
def obtener_partidos_por_columna(columna, valor):
    """
    columna: 'grupo' o 'fase'
    valor: letra o nombre de fase
    """

    if columna not in ["grupo", "fase"]:
        return []

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = f"""
        SELECT 
            p.id,
            p.fase,
            p.grupo,
            p.fecha,
            p.hora,
            p.equipo_a,
            p.equipo_b,
            ea.bandera_url AS bandera_a,
            eb.bandera_url AS bandera_b
        FROM partidos p
        JOIN equipos ea ON p.equipo_a = ea.nombre
        JOIN equipos eb ON p.equipo_b = eb.nombre
        WHERE p.{columna} = %s
        ORDER BY p.fecha, p.hora
    """

    cursor.execute(query, (valor,))
    partidos = cursor.fetchall()

    for p in partidos:

        if isinstance(p['fecha'], (datetime.date, datetime.datetime)):
            p['fecha'] = p['fecha'].strftime('%Y-%m-%d')

        if isinstance(p['hora'], (datetime.time, datetime.timedelta)):
            if isinstance(p['hora'], datetime.timedelta):
                total_seconds = int(p['hora'].total_seconds())
                horas = total_seconds // 3600
                minutos = (total_seconds % 3600) // 60
                p['hora'] = f"{horas:02}:{minutos:02}"
            else:
                p['hora'] = p['hora'].strftime('%H:%M')

        p['local'] = p.pop('equipo_a')
        p['visitante'] = p.pop('equipo_b')
        p['local_bandera'] = p.pop('bandera_a')
        p['visitante_bandera'] = p.pop('bandera_b')

    cursor.close()
    conn.close()

    return partidos




# ==============================
# OBTENER APUESTAS POR COLUMNA
# ==============================
def obtener_apuestas_por_columna(usuario_id, columna, valor):

    if columna not in ["grupo", "fase"]:
        return []

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = f"""
        SELECT 
            a.partido_id,
            a.prediccion_goles_a,
            a.prediccion_goles_b
        FROM apuestas a
        JOIN partidos p ON a.partido_id = p.id
        WHERE a.usuario_id = %s AND p.{columna} = %s
    """

    cursor.execute(query, (usuario_id, valor))
    apuestas = cursor.fetchall()

    cursor.close()
    conn.close()

    return apuestas



def obtener_apuestas_completas_usuario(usuario_id, fase=None, fecha=None):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        query = """
            SELECT 
                a.partido_id,
                p.fase,
                p.grupo,
                p.equipo_a AS local,
                p.equipo_b AS visitante,
                ea.bandera_url AS local_bandera,
                eb.bandera_url AS visitante_bandera,
                p.fecha,
                p.hora,
                p.estado,
                a.prediccion_goles_a,
                a.prediccion_goles_b,
                IFNULL(a.puntos, 0) AS puntos
            FROM apuestas a
            JOIN partidos p ON a.partido_id = p.id
            JOIN equipos ea ON p.equipo_a = ea.nombre
            JOIN equipos eb ON p.equipo_b = eb.nombre
            WHERE a.usuario_id = %s
        """

        params = [usuario_id]

        # ✅ Fase puede ser lista o string
        if fase:

            if isinstance(fase, list):
                placeholders = ",".join(["%s"] * len(fase))
                query += f" AND LOWER(p.fase) IN ({placeholders})"
                params.extend([f.lower() for f in fase])

            else:
                query += " AND LOWER(p.fase) = %s"
                params.append(fase.lower())

        if fecha:
            query += " AND p.fecha = %s"
            params.append(fecha)

        query += " ORDER BY p.fecha ASC, p.hora ASC"

        cursor.execute(query, tuple(params))
        apuestas = cursor.fetchall()

        # Normalización JSON
        for a in apuestas:

            fecha_valor = a.get("fecha")

            if isinstance(fecha_valor, (datetime.date, datetime.datetime)):
                a["fecha"] = fecha_valor.strftime("%Y-%m-%d")
            else:
                a["fecha"] = str(fecha_valor) if fecha_valor else None

            hora_valor = a.get("hora")

            if isinstance(hora_valor, timedelta):
                total_seconds = int(hora_valor.total_seconds())
                horas = total_seconds // 3600
                minutos = (total_seconds % 3600) // 60
                a["hora"] = f"{horas:02d}:{minutos:02d}"

            elif isinstance(hora_valor, datetime.time):
                a["hora"] = hora_valor.strftime("%H:%M")

            elif isinstance(hora_valor, datetime.datetime):
                a["hora"] = hora_valor.strftime("%H:%M")

            else:
                a["hora"] = str(hora_valor) if hora_valor else None

        return apuestas

    except Exception:
        print("Error en obtener_apuestas_completas_usuario:")
        traceback.print_exc()
        return []

    finally:
        cursor.close()
        conn.close()



# ==============================
# OBTENER APUESTAS POR FASE DE ELIMINATORIA
# ==============================
def obtener_partidos_por_fase_consulta(fase):

    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = """
        SELECT 
            p.id,
            p.fase,
            p.grupo,
            p.fecha,
            p.hora,
            p.equipo_a,
            p.equipo_b,
            p.goles_a,
            p.goles_b,
            p.estado,
            ea.bandera_url AS bandera_a,
            eb.bandera_url AS bandera_b
        FROM partidos p
        JOIN equipos ea ON p.equipo_a = ea.nombre
        JOIN equipos eb ON p.equipo_b = eb.nombre
        WHERE LOWER(p.fase) = %s
        ORDER BY p.fecha, p.hora
    """

    cursor.execute(query, (fase.lower(),))
    partidos = cursor.fetchall()

    # Normalización JSON
    for p in partidos:

        # FECHA
        if isinstance(p["fecha"], (datetime.date, datetime.datetime)):
            p["fecha"] = p["fecha"].strftime("%Y-%m-%d")

        # HORA
        hora = p["hora"]

        if isinstance(hora, timedelta):
            total_seconds = int(hora.total_seconds())
            horas = total_seconds // 3600
            minutos = (total_seconds % 3600) // 60
            p["hora"] = f"{horas:02d}:{minutos:02d}"

        elif isinstance(hora, datetime.time):
            p["hora"] = hora.strftime("%H:%M")

        else:
            p["hora"] = str(hora)

        # Renombrar campos para frontend
        p["local"] = p.pop("equipo_a")
        p["visitante"] = p.pop("equipo_b")

        p["local_bandera"] = p.pop("bandera_a")
        p["visitante_bandera"] = p.pop("bandera_b")

        p["goles_local"] = p.pop("goles_a")
        p["goles_visitante"] = p.pop("goles_b")

    cursor.close()
    conn.close()

    return partidos




def obtener_puntos_usuario(usuario_id):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = """
        SELECT *
        FROM vista_puntos_usuario
        WHERE id = %s
    """

    cursor.execute(query, (usuario_id,))
    resultado = cursor.fetchone()

    cursor.close()
    conn.close()

    return resultado



def obtener_total_puntos(usuario_id):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = """
        SELECT total_puntos
        FROM vista_puntos_usuario
        WHERE id = %s
    """

    cursor.execute(query, (usuario_id,))
    resultado = cursor.fetchone()

    cursor.close()
    conn.close()

    if resultado:
        return resultado["total_puntos"]  
    return 0



def guardar_podio_real(campeon, subcampeon, tercer_puesto):
    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor()

        query = """
            INSERT INTO podio_real (id, campeon, subcampeon, tercer_puesto)
            VALUES (1, %s, %s, %s)
            ON DUPLICATE KEY UPDATE
                campeon = VALUES(campeon),
                subcampeon = VALUES(subcampeon),
                tercer_puesto = VALUES(tercer_puesto)
        """

        cursor.execute(query, (campeon, subcampeon, tercer_puesto))
        conn.commit()

        return True

    except Exception as e:
        print("Error guardando podio real:", e)
        return False

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()



def obtener_podio_real():
    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)

        query = "SELECT campeon, subcampeon, tercer_puesto FROM podio_real WHERE id = 1"
        cursor.execute(query)

        return cursor.fetchone()

    except Exception as e:
        print("Error obteniendo podio real:", e)
        return None

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

#------------------------------------------------------------------------------------------------------------------------
#-------------------------------------------------------------------------------
#------------------------------------------------------------------------------
#---------------------------------------------------------------------------------------
#_------------------------------------------------------------------------------------
#_______________________________________________________________________________

# ======================================================
# 🏆 1️⃣ OBTENER RANKING COMPLETO
# ======================================================
def obtener_ranking():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = """
        SELECT 
            ROW_NUMBER() OVER (ORDER BY total_puntos DESC) AS posicion,
            id,
            nombre_completo,
            total_puntos
        FROM vista_puntos_usuario
        ORDER BY total_puntos DESC
    """

    cursor.execute(query)
    ranking = cursor.fetchall()

    cursor.close()
    conn.close()

    return ranking


# ======================================================
# 🎯 2️⃣ OBTENER MI POSICIÓN
# ======================================================
def obtener_mi_posicion(usuario_id):
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = """
        SELECT *
        FROM (
            SELECT 
                ROW_NUMBER() OVER (ORDER BY total_puntos DESC) AS posicion,
                id,
                nombre_completo,
                total_puntos
            FROM vista_puntos_usuario
        ) ranking
        WHERE id = %s
    """

    cursor.execute(query, (usuario_id,))
    resultado = cursor.fetchone()

    cursor.close()
    conn.close()

    return resultado


# ======================================================
# 👑 3️⃣ OBTENER LÍDER ACTUAL
# ======================================================
def obtener_lider():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    query = """
        SELECT nombre_completo, total_puntos
        FROM vista_puntos_usuario
        ORDER BY total_puntos DESC
        LIMIT 1
    """

    cursor.execute(query)
    lider = cursor.fetchone()

    cursor.close()
    conn.close()

    return lider


    # ======================================================
# 🎯 OBTENER SOLO MI POSICIÓN (NÚMERO)
# ======================================================
def obtener_mi_posicion_numero(usuario_id):
    conn = get_connection()
    cursor = conn.cursor()

    query = """
        SELECT posicion
        FROM (
            SELECT 
                ROW_NUMBER() OVER (ORDER BY total_puntos DESC) AS posicion,
                id
            FROM vista_puntos_usuario
        ) ranking
        WHERE id = %s
    """

    cursor.execute(query, (usuario_id,))
    resultado = cursor.fetchone()

    cursor.close()
    conn.close()

    return resultado[0] if resultado else None

#METODO PARA CAMBIAR LOS EQUIPOS DE REPECHAJE POR SELECCIONES REALES.
def reemplazar_equipo_placeholder(placeholder, nuevo_equipo):
    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor()

        # =========================================
        # 1️⃣ Verificar que el placeholder exista
        # =========================================
        cursor.execute("""
            SELECT grupo
            FROM equipos
            WHERE nombre = %s
        """, (placeholder,))

        row = cursor.fetchone()

        if not row:
            return False

        # Validar que realmente sea placeholder
        if not placeholder.startswith("UEFA ") and not placeholder.startswith("FIFA "):
            return False

        grupo_placeholder = row[0]

        # =========================================
        # 2️⃣ Verificar que el nuevo equipo exista
        # =========================================
        cursor.execute("""
            SELECT grupo
            FROM equipos
            WHERE nombre = %s
        """, (nuevo_equipo,))

        row_nuevo = cursor.fetchone()

        if not row_nuevo:
            return False

        # Evitar reemplazar si ya tiene grupo asignado
        if row_nuevo[0] is not None:
            return False

        # =========================================
        # 3️⃣ Asignar grupo al nuevo equipo
        # =========================================
        cursor.execute("""
            UPDATE equipos
            SET grupo = %s
            WHERE nombre = %s
        """, (grupo_placeholder, nuevo_equipo))

        # =========================================
        # 4️⃣ Actualizar todas las referencias
        # =========================================

        # Partidos
        cursor.execute("""
            UPDATE partidos
            SET equipo_a = %s
            WHERE equipo_a = %s
        """, (nuevo_equipo, placeholder))

        cursor.execute("""
            UPDATE partidos
            SET equipo_b = %s
            WHERE equipo_b = %s
        """, (nuevo_equipo, placeholder))

        # Posiciones
        cursor.execute("""
            UPDATE posiciones
            SET equipo = %s
            WHERE equipo = %s
        """, (nuevo_equipo, placeholder))

        # Apuestas podio
        cursor.execute("""
            UPDATE apuestas_podio
            SET campeon = %s
            WHERE campeon = %s
        """, (nuevo_equipo, placeholder))

        cursor.execute("""
            UPDATE apuestas_podio
            SET subcampeon = %s
            WHERE subcampeon = %s
        """, (nuevo_equipo, placeholder))

        cursor.execute("""
            UPDATE apuestas_podio
            SET tercer_puesto = %s
            WHERE tercer_puesto = %s
        """, (nuevo_equipo, placeholder))

        # Podio real
        cursor.execute("""
            UPDATE podio_real
            SET campeon = %s
            WHERE campeon = %s
        """, (nuevo_equipo, placeholder))

        cursor.execute("""
            UPDATE podio_real
            SET subcampeon = %s
            WHERE subcampeon = %s
        """, (nuevo_equipo, placeholder))

        cursor.execute("""
            UPDATE podio_real
            SET tercer_puesto = %s
            WHERE tercer_puesto = %s
        """, (nuevo_equipo, placeholder))

        # =========================================
        # 5️⃣ Eliminar placeholder
        # =========================================
        cursor.execute("""
            DELETE FROM equipos
            WHERE nombre = %s
        """, (placeholder,))

        conn.commit()
        return True

    except Exception as e:
        print("Error reemplazando equipo:", e)
        if conn:
            conn.rollback()
        return False

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()
 # =========================================
# OBTENER EQUIPOS CLASIFICADOS PARA ADMIN
# =========================================
def obtener_equipos_clasificados():
    conn = None
    cursor = None

    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)

        cursor.execute("""
            SELECT nombre, grupo
            FROM equipos
            ORDER BY nombre
        """)

        equipos = cursor.fetchall()

        # Listas manuales según tu DB
        uefa_repesca = {
            'TURQUÍA','ESLOVAQUIA','KOSOVO','DINAMARCA','UCRANIA',
            'IRLANDA','POLONIA','BOSNIA-HERZEGOVINA','ITALIA',
            'GALES','ALBANIA','REPÚBLICA CHECA'
        }

        fifa_repesca = {
            'BOLIVIA','SURINAM','JAMAICA',
            'NUEVA CALEDONIA','RD CONGO','IRAQ'
        }

        resultado = []

        for eq in equipos:
            nombre = eq["nombre"]
            grupo = eq["grupo"]

            if nombre.startswith("UEFA "):
                tipo = "UEFA_PLACEHOLDER"

            elif nombre.startswith("FIFA "):
                tipo = "FIFA_PLACEHOLDER"

            elif grupo is not None:
                tipo = "GRUPOS"

            elif nombre in uefa_repesca:
                tipo = "UEFA_REPESCA"

            elif nombre in fifa_repesca:
                tipo = "FIFA_REPESCA"

            else:
                tipo = "DESCONOCIDO"

            resultado.append({
                "nombre": nombre,
                "tipo": tipo
            })

        return resultado

    except Exception as e:
        print("Error obteniendo equipos clasificados:", e)
        return []

    finally:
        if cursor:
            cursor.close()
        if conn:
            conn.close()

# =========================================
# CAMPEÓN MÁS ELEGIDO (PARA GRÁFICA)
# =========================================
def obtener_campeon_mas_elegido_dashboard():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT campeon, COUNT(*) as total
            FROM apuestas_podio
            GROUP BY campeon
            ORDER BY total DESC
        """)

        resultados = cursor.fetchall()

        if not resultados:
            return None

        campeon_top = resultados[0]
        total_top = campeon_top["total"]

        total_general = sum(r["total"] for r in resultados)
        otros = total_general - total_top

        return {
            "nombre": campeon_top["campeon"],
            "votos": total_top,
            "otros": otros
        }

    finally:
        cursor.close()
        conn.close()

# =========================================
# TOP 10 RANKING
# =========================================
def obtener_top_10_ranking():
    conn = get_connection()
    cursor = conn.cursor(dictionary=True)

    try:
        cursor.execute("""
            SELECT 
                nombre_completo AS nombre,
                total_puntos AS puntos
            FROM vista_puntos_usuario
            ORDER BY total_puntos DESC
            LIMIT 10
        """)

        return cursor.fetchall()

    finally:
        cursor.close()
        conn.close()

# =========================================
# TOTAL PARTICIPANTES
# =========================================
def obtener_total_participantes():
    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("SELECT COUNT(*) FROM usuarios_registrados")
        return cursor.fetchone()[0]

    finally:
        cursor.close()
        conn.close()

# =========================================
# MIS APUESTAS
# =========================================
def obtener_total_apuestas_usuario(usuario_id):
    conn = get_connection()
    cursor = conn.cursor()

    try:
        cursor.execute("""
            SELECT COUNT(*) 
            FROM apuestas
            WHERE usuario_id = %s
        """, (usuario_id,))

        return cursor.fetchone()[0]

    finally:
        cursor.close()
        conn.close()

# =========================================
# PORCENTAJE DE PARTICIPACIÓN
# =========================================
def obtener_porcentaje_participacion(usuario_id):
    conn = get_connection()
    cursor = conn.cursor()

    try:
        # Total partidos
        cursor.execute("SELECT COUNT(*) FROM partidos")
        total_partidos = cursor.fetchone()[0]

        # Apuestas del usuario
        cursor.execute("""
            SELECT COUNT(*) 
            FROM apuestas
            WHERE usuario_id = %s
        """, (usuario_id,))
        mis_apuestas = cursor.fetchone()[0]

        if total_partidos == 0:
            return 0

        porcentaje = round((mis_apuestas / total_partidos) * 100)
        return porcentaje

    finally:
        cursor.close()
        conn.close()


def obtener_cedulas_top3():
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)

        query = """
        SELECT 
            u.cedula,
            COALESCE(v.total_puntos, 0) AS total_puntos
        FROM usuarios_registrados u
        LEFT JOIN vista_puntos_usuario v ON u.id = v.id
        ORDER BY total_puntos DESC
        LIMIT 3
        """

        cursor.execute(query)
        resultados = cursor.fetchall()

        cursor.close()
        conn.close()

        return {
            "top1": resultados[0]["cedula"] if len(resultados) > 0 else "N/A",
            "top2": resultados[1]["cedula"] if len(resultados) > 1 else "N/A",
            "top3": resultados[2]["cedula"] if len(resultados) > 2 else "N/A"
        }

    except Exception as e:
        print("Error top 3:", e)
        return {"top1": "N/A", "top2": "N/A", "top3": "N/A"}



def limpiar_apuestas():
    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("DELETE FROM apuestas")
        cursor.execute("DELETE FROM apuestas_podio")

        conn.commit()
        cursor.close()
        conn.close()

        return {
            "status": "ok",
            "message": "Todas las apuestas fueron eliminadas"
        }

    except Exception as e:
        print("Error limpiar apuestas:", e)
        return {
            "status": "error",
            "message": str(e)
        }
    
    
def limpiar_resultados_partidos():
    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            UPDATE partidos
            SET goles_a = NULL,
                goles_b = NULL,
                estado = 'pendiente'
        """)

        conn.commit()
        cursor.close()
        conn.close()

        return {
            "status": "ok",
            "message": "Resultados de partidos limpiados"
        }

    except Exception as e:
        print("Error limpiar partidos:", e)
        return {
            "status": "error",
            "message": str(e)
        }
    
def limpiar_podio_real():
    try:
        conn = get_connection()
        cursor = conn.cursor()

        cursor.execute("""
            DELETE FROM podio_real
        """)

        conn.commit()
        cursor.close()
        conn.close()

        return {
            "status": "ok",
            "message": "Tabla podio_real limpiada correctamente"
        }

    except Exception as e:
        print("Error limpiar podio_real:", e)
        return {
            "status": "error",
            "message": str(e)
        }