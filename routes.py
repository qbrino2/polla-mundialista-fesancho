import traceback

from flask import Blueprint, render_template, request, redirect, url_for, session, jsonify
from werkzeug.security import generate_password_hash, check_password_hash
import time
import random

# Importar funciones de la base de datos
from db import actualizar_trabajador, actualizar_usuario,  correo_existe, eliminar_trabajador, eliminar_usuario, guardar_partidos_eliminacion, guardar_podio_real, limpiar_apuestas, limpiar_podio_real, limpiar_resultados_partidos, obtener_cedulas_top3, obtener_lider, obtener_mi_posicion, obtener_mi_posicion_numero, obtener_partidos_por_fase_consulta, obtener_podio_real, obtener_ranking, obtener_trabajadores, correo_ya_registrado, obtener_trabajador_por_correo, insertar_usuario, actualizar_password_por_correo, obtener_grupos_con_equipos, obtener_partidos_por_grupo, obtener_partidos_grupos_por_dia, obtener_todos_los_equipos, obtener_apuesta_podio, guardar_o_actualizar_apuesta_podio,  obtener_usuario_por_correo, obtener_usuarios,verificar_login, guardar_o_actualizar_apuesta,obtener_apuestas_usuario_por_grupo,eliminar_apuesta, insertar_trabajador
from db import contar_total_apuestas, top_5_campeones,obtener_puntos_usuario, obtener_total_puntos, contar_trabajadores, contar_usuarios, guardar_resultados_partidos
from db import (
    contar_total_apuestas,
    top_5_campeones,
    contar_trabajadores,
    contar_usuarios,
    contar_partidos,
    campeon_mas_elegido,
    apuestas_por_dia,
    ultimos_movimientos,
     eliminar_partido_por_id,
     obtener_partidos_por_columna, obtener_apuestas_completas_usuario
)
from db import (
    obtener_partidos_por_fase,
    registrar_resultado_eliminatoria,
    actualizar_partido_eliminatoria,
    obtener_partido_por_id,obtener_apuestas_por_columna
)

from db import (
        obtener_campeon_mas_elegido_dashboard,
        obtener_top_10_ranking,
        obtener_total_participantes,
        obtener_total_apuestas_usuario,
        obtener_porcentaje_participacion
    )

# Importar función de envío de correo
from email_service import enviar_codigo, enviar_codigo_recuperacion, enviar_confirmacion_password_cambiada

# Blueprint para organizar rutas en un archivo separado
routes = Blueprint("routes", __name__)


# ==============================
# RUTA PRINCIPAL
# ==============================
@routes.route("/")
def inicio():
    # Renderiza la página principal
    return render_template("index.html")


# ==============================
# RUTA REGLAS
# ==============================
@routes.route("/reglas")
def reglas():
    # Renderiza la página de reglas
    return render_template("reglas.html")


# ==============================
# RUTA RECUPERAR
# ==============================
@routes.route("/recuperar")
def recuperar():
    # Renderiza la página de recuperar contraseña
    return render_template("recuperar.html")


# ==============================
# RUTA GRUPOS
# ==============================
@routes.route("/grupos")
def grupos():
    grupos = obtener_grupos_con_equipos()
    return render_template("grupos.html", grupos=grupos)


@routes.route("/api/grupos")
def api_grupos():
    grupos = obtener_grupos_con_equipos()
    return jsonify(grupos)



# ==============================
# RUTA HOME
# ==============================
@routes.route("/home")
def home():

    # Verificar si el usuario está logueado
    if not session.get("logueado"):
        return redirect(url_for("routes.inicio"))

    # SOLO renderiza la vista
    return render_template(
        "home.html",
        nombre=session.get("nombre")
    )

# ==============================
# API DATOS DASHBOARD
# ==============================
@routes.route("/api/dashboard")
def api_dashboard():

    if not session.get("logueado"):
        return {"error": "No autorizado"}, 401

    usuario_id = session.get("usuario_id")

    data = {
        "campeon": obtener_campeon_mas_elegido_dashboard(),
        "ranking": obtener_top_10_ranking(),
        "total_participantes": obtener_total_participantes(),
        "mis_apuestas": obtener_total_apuestas_usuario(usuario_id),
        "porcentaje_participacion": obtener_porcentaje_participacion(usuario_id)
    }

    return data



# ==============================
# RUTA FASES
# ==============================
@routes.route("/fases")
def fases():

    if "usuario_id" not in session:
        return redirect(url_for("routes.inicio"))
    
    # Renderiza la página de fases
    return render_template("fases.html")



# ==============================
# RUTA PARTIDOS POR GRUPO
# ==============================
@routes.route("/partidos_grupo/<letra>")
def partidos_grupo(letra):

    if "usuario_id" not in session:
        return redirect(url_for("routes.inicio"))
    
    usuario_id = session.get("usuario_id")

    partidos = obtener_partidos_por_grupo(letra)
    puntos_usuario = obtener_total_puntos(usuario_id)

    return render_template(
        "partidos_grupo.html",
        letra=letra,
        partidos=partidos,
        nombre=session.get("nombre"),
        correo=session.get("correo"),
        puntos=puntos_usuario
    )



# ==============================
# RUTA CONSULTA DE PARTIDOS
# ==============================
@routes.route("/consulta_partidos")
def consulta_partidos():

    if "usuario_id" not in session:
        return redirect(url_for("routes.inicio"))
    
    # Renderiza la página de consultas de paridos
    return render_template("consulta_partidos.html")


@routes.route("/consulta_grupos")
def consulta_grupos():

    if "usuario_id" not in session:
        return redirect(url_for("routes.inicio"))

    partidos = obtener_partidos_grupos_por_dia()

    

    return render_template(
        "consulta_grupos.html",
        partidos=partidos
    )


# ==============================
# RUTA PARA ENVIAR CÓDIGO DE VERIFICACIÓN
# ==============================
@routes.route("/enviar_codigo", methods=["POST"])
def enviar_codigo_route():
    # Obtener correo desde el formulario
    correo = request.form.get("email")

    # Validar que el correo exista
    if not correo:
        return jsonify({"ok": False, "msg": "Correo inválido"}), 400

    # Verificar que el correo exista en la tabla Trabajador
    if not correo_existe(correo):
        return jsonify({
            "ok": False,
            "msg": "Correo no autorizado, solo correos institucionales de la empresa"
        }), 403

    # Verificar si el correo ya está registrado
    if correo_ya_registrado(correo):
        return jsonify({
            "ok": False,
            "msg": "Este correo ya tiene una cuenta. Inicia sesión."
        }), 409

    # Generar código aleatorio de 6 dígitos
    codigo = random.randint(100000, 999999)

    # Guardar datos en sesión para compararlos después
    session["codigo_verificacion"] = str(codigo)
    session["correo"] = correo
    session["autenticado"] = False

    # Intentar enviar el correo con el código
    try:
        enviar_codigo(correo, codigo)
        return jsonify({"ok": True, "msg": "Código enviado correctamente"})
    except Exception as e:
        return jsonify({"ok": False, "msg": f"Error enviando correo: {str(e)}"}), 500


# ==============================
# RUTA PARA VERIFICAR CÓDIGO (AJAX)
# ==============================
@routes.route("/verificar_codigo_ajax", methods=["POST"])
def verificar_codigo_ajax():
    # Obtener código que el usuario escribió
    codigo_usuario = request.form.get("codigo")

    # Validar que el usuario haya escrito algo
    if not codigo_usuario:
        return jsonify({"ok": False, "msg": "Debes ingresar el código"}), 400

    # Comparar código ingresado con el código guardado en sesión
    if codigo_usuario == session.get("codigo_verificacion"):
        session["autenticado"] = True
        return jsonify({"ok": True})

    # Si no coincide, devolver error
    return jsonify({"ok": False, "msg": "Código incorrecto"}), 401


# ==============================
# RUTA FORMULARIO DE REGISTRO
# ==============================
@routes.route("/registro")
def registro():
    # Obtener correo guardado en sesión
    correo = session.get("correo")

    # Si no hay correo en sesión, volver al inicio
    if not correo:
        return redirect(url_for("routes.inicio"))

    # Si no está autenticado con código, volver al inicio
    if not session.get("autenticado"):
        return redirect(url_for("routes.inicio"))

    # Mostrar formulario de registro con el correo precargado
    return render_template("registro.html", correo=correo)


# ==============================
# RUTA PARA GUARDAR EL REGISTRO EN LA BASE DE DATOS
# ==============================
@routes.route("/guardar_registro", methods=["POST"])
def guardar_registro():
    # Obtener datos del formulario
    correo = request.form.get("correo")
    cedula = request.form.get("cedula")
    password = request.form.get("password")
    telefono = request.form.get("telefono")

    # Validar que todos los campos estén llenos
    if not all([correo, cedula, password, telefono]):
        return "Error: Todos los campos son obligatorios", 400

    # Buscar datos del trabajador en la tabla Trabajador
    trabajador = obtener_trabajador_por_correo(correo)

    if not trabajador:
        return "Error: el correo no existe en Trabajador", 404

    # Verificar que el correo no esté ya registrado
    if correo_ya_registrado(correo):
        return "Este correo ya está registrado", 409

    # Encriptar la contraseña para guardarla segura
    password_hash = generate_password_hash(password)

    # Insertar usuario en la tabla usuarios_registrados
    insertar_usuario(
        trabajador["nombre1"],
        trabajador["apellido1"],
        correo,
        cedula,
        password_hash,
        telefono
    )

    # Limpiar sesión después de registrarse
    session.pop("codigo_verificacion", None)
    session.pop("autenticado", None)
    session.pop("correo", None)

    # Redirigir al inicio
    return redirect(url_for("routes.inicio"))


# ==============================
# RUTA PARA ENVIAR CÓDIGO DE RECUPERACIÓN
# ==============================
@routes.route("/enviar_recuperacion", methods=["POST"])
def enviar_recuperacion_route():
    correo = request.form.get("email")

    if not correo:
        return jsonify({"ok": False, "msg": "Correo inválido"}), 400

    # Verificar si el correo está registrado
    if not correo_ya_registrado(correo):
        return jsonify({
            "ok": False,
            "msg": "Este correo no está registrado."
        }), 409

    # Generar código aleatorio de 6 dígitos
    codigo = random.randint(100000, 999999)

    # Guardar datos en sesión para comparar después
    session["codigo_recuperacion"] = str(codigo)
    session["correo_recuperacion"] = correo
    session["recuperacion_autorizada"] = False

    try:
        enviar_codigo_recuperacion(correo, codigo)
        return jsonify({"ok": True, "msg": "Código enviado correctamente"})
    except Exception as e:
        return jsonify({"ok": False, "msg": f"Error enviando correo: {str(e)}"}), 500


# ==============================
# RUTA PARA VERIFICAR CÓDIGO DE RECUPERACIÓN (AJAX)
# ==============================
@routes.route("/verificar_codigo_recuperacion_ajax", methods=["POST"])
def verificar_codigo_recuperacion_ajax():
    codigo_usuario = request.form.get("codigo")

    if not codigo_usuario:
        return jsonify({"ok": False, "msg": "Debes ingresar el código"}), 400

    # Comparar código ingresado con el código guardado en sesión
    if codigo_usuario == session.get("codigo_recuperacion"):
        session["recuperacion_autorizada"] = True
        return jsonify({"ok": True})

    return jsonify({"ok": False, "msg": "Código incorrecto"}), 401


# ==============================
# RUTA PARA CAMBIAR CONTRASEÑA (AJAX)
# ==============================
@routes.route("/cambiar_password_ajax", methods=["POST"])
def cambiar_password_ajax():

    password = request.form.get("password")
    confirm_password = request.form.get("confirm_password")

    if not password or not confirm_password:
        return jsonify({"ok": False, "msg": "Todos los campos son obligatorios."})

    if password != confirm_password:
        return jsonify({"ok": False, "msg": "Las contraseñas no coinciden."})

    if not session.get("recuperacion_autorizada"):
        return jsonify({"ok": False, "msg": "No estás autorizado. Primero valida el código."})

    correo = session.get("correo_recuperacion")

    if not correo:
        return jsonify({"ok": False, "msg": "No se encontró el correo en sesión. Vuelve a iniciar la recuperación."})

    password_hash = generate_password_hash(password)

    actualizado = actualizar_password_por_correo(correo, password_hash)

    if actualizado:

        ip_usuario = request.remote_addr
        user_agent = request.headers.get("User-Agent")

        enviar_confirmacion_password_cambiada(correo, ip_usuario, user_agent)

        # Limpiar sesión
        session.pop("correo_recuperacion", None)
        session.pop("codigo_recuperacion", None)
        session.pop("codigo_expira", None)

        return jsonify({"ok": True, "msg": "Contraseña actualizada correctamente."})


    return jsonify({"ok": False, "msg": "No se pudo actualizar la contraseña."})

    # =========================
    # GUARDAR DATOS EN SESIÓN
    # =========================

    # Guardar el ID del usuario (clave para todo el sistema)
    session["usuario_id"] = usuario["id"]

    # Guardar nombre para mostrar en la interfaz
    session["nombre"] = usuario["nombre1"]

    # Guardar correo por referencia
    session["correo"] = usuario["correo"]

    # Marcar al usuario como logueado
    session["logueado"] = True

    # Respuesta exitosa
    return jsonify({"ok": True})

# ==============================
# RUTA LOGIN (AJAX)
# ==============================
@routes.route("/login", methods=["POST"])
def login():

    correo = request.form.get("correo")
    password = request.form.get("password")

    if not correo or not password:
        return jsonify({
            "ok": False,
            "msg": "Todos los campos son obligatorios"
        }), 400

   
    # CONTROL DE BLOQUEO POR INTENTOS
    ahora = time.time()

    intentos = session.get("login_intentos", 0)
    bloqueado_hasta = session.get("login_bloqueado_hasta")

    # Si está bloqueado y aún no expira el tiempo
    if bloqueado_hasta and ahora < bloqueado_hasta:
        minutos_restantes = int((bloqueado_hasta - ahora) / 60) + 1
        return jsonify({
            "ok": False,
            "msg": f"Demasiados intentos fallidos. Intenta de nuevo en {minutos_restantes} minutos."
        }), 429

    # Si el bloqueo ya expiró, limpiar datos
    if bloqueado_hasta and ahora >= bloqueado_hasta:
        session.pop("login_bloqueado_hasta", None)
        session["login_intentos"] = 0

    # VALIDAR USUARIO
    usuario = verificar_login(correo)

    if not usuario:
        session["login_intentos"] = intentos + 1
        return _verificar_bloqueo()

    # VALIDAR CONTRASEÑA
    if not check_password_hash(usuario["password"], password):
        session["login_intentos"] = intentos + 1
        return _verificar_bloqueo()

    # LOGIN CORRECTO (RESETEAR INTENTOS)

    session.pop("login_intentos", None)
    session.pop("login_bloqueado_hasta", None)

    session["usuario_id"] = usuario["id"]
    session["nombre"] = f'{usuario["nombre1"]} {usuario["apellido1"]}'
    session["correo"] = usuario["correo"]
    session["rol"] = usuario["rol"]
    session["logueado"] = True

    return jsonify({"ok": True})
def _verificar_bloqueo():
    intentos = session.get("login_intentos", 0)

    if intentos >= 5:
        # Bloquear por 15 minutos
        session["login_bloqueado_hasta"] = time.time() + (15 * 60)
        return jsonify({
            "ok": False,
            "msg": "Has superado el número de intentos. Tu cuenta fue bloqueada por 15 minutos."
        }), 429

    return jsonify({
        "ok": False,
        "msg": f"Credenciales incorrectas. Intentos restantes: {5 - intentos}"
    }), 401

# ==============================
# RUTA LOGIN DE ADMIN EN HOME  (AJAX)
# ==============================
@routes.route("/login_admin", methods=["POST"])
def login_admin():

    correo = request.form.get("correo")
    password = request.form.get("password")

    if not correo or not password:
        return jsonify({
            "ok": False,
            "msg": "Todos los campos son obligatorios"
        }), 400

    usuario = verificar_login(correo)

    if not usuario:
        return jsonify({
            "ok": False,
            "msg": "Credenciales incorrectas"
        }), 401

    if not check_password_hash(usuario["password"], password):
        return jsonify({
            "ok": False,
            "msg": "Credenciales incorrectas"
        }), 401

    # 🔐 VALIDACIÓN CLAVE
    if usuario["rol"] != "admin":
        return jsonify({
            "ok": False,
            "msg": "No tienes permisos de administrador"
        }), 403

    # LOGIN ADMIN OK
    session["usuario_id"] = usuario["id"]
    session["nombre"] = f'{usuario["nombre1"]} {usuario["apellido1"]}'
    session["correo"] = usuario["correo"]
    session["rol"] = usuario["rol"]
    session["logueado"] = True
    session["admin"] = True

    return jsonify({"ok": True})


# ==============================
# DATOS DEL USUARIO LOGUEADO
# ==============================
@routes.route("/api/usuario")
def api_usuario():

    if not session.get("logueado"):
        return jsonify({"ok": False}), 401

    return jsonify({
        "ok": True,
        "nombre": session.get("nombre"),
        "correo": session.get("correo"),
        "rol": session.get("rol")
    })

# ==============================
# LOGOUT O CERRAR SESION
# ==============================
@routes.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("routes.inicio"))

@routes.route("/logout_admin")
def logout_admin():

    if "usuario_id" not in session:
        return redirect(url_for("routes.inicio"))

    session.pop("admin", None)
    session["rol"] = "usuario"

    return redirect(url_for("routes.home"))


# ===============================
# API APUESTAS
# ===============================
@routes.route("/api/apuestas/<grupo>", methods=["GET"])
def obtener_apuestas_grupo(grupo):
    if "usuario_id" not in session:
        return jsonify({"error": "No autorizado"}), 401

    usuario_id = session["usuario_id"]

    apuestas = obtener_apuestas_usuario_por_grupo(usuario_id, grupo)

    return jsonify(apuestas)


@routes.route("/api/apuestas", methods=["POST"])
def guardar_apuestas():
    if "usuario_id" not in session:
        return jsonify({"success": False, "message": "No autorizado"}), 401

    usuario_id = session["usuario_id"]
    data = request.get_json()

    try:
        for apuesta in data:
            guardar_o_actualizar_apuesta(
                usuario_id=usuario_id,
                partido_id=apuesta["partido_id"],
                goles_a=apuesta["goles_a"],
                goles_b=apuesta["goles_b"]
            )

        return jsonify({"success": True, "message": "Apuestas guardadas correctamente"}), 200

    except Exception as e:
        return jsonify({"success": False, "message": "Error guardando las apuestas"}), 500


@routes.route("/api/apuestas/<int:partido_id>", methods=["DELETE"])
def borrar_apuesta(partido_id):
    if "usuario_id" not in session:
        return jsonify({"success": False, "message": "No autorizado"}), 401

    usuario_id = session["usuario_id"]

    try:
        eliminar_apuesta(usuario_id, partido_id)
        return jsonify({"success": True, "message": "Apuesta eliminada correctamente"}), 200

    except Exception as e:
        return jsonify({"success": False, "message": "Error eliminando la apuesta"}), 500

#redireccion admin login 

@routes.route("/admin/dashboard")
def admin_dashboard():

    if not session.get("logueado") or session.get("rol") != "admin":
        return redirect(url_for("routes.inicio"))

    top_cedulas = obtener_cedulas_top3()

    return render_template(
        "admin_home.html",
        admin_nombre=session.get("nombre"),
        admin_correo=session.get("correo"),
        top1=top_cedulas["top1"],
        top2=top_cedulas["top2"],
        top3=top_cedulas["top3"]
    )

#API DEL DASHBOARD DE ADMIN QUE MUESTRA LOS DATOS
@routes.route("/api/admin/dashboard")
def api_admin_dashboard():

    # Seguridad: solo admin puede acceder
    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    # Obtener datos
    total_apuestas = contar_total_apuestas()
    total_usuarios = contar_usuarios()
    total_trabajadores = contar_trabajadores()
    total_partidos = contar_partidos()
    top_campeones = top_5_campeones()
    campeon_top = campeon_mas_elegido()
    apuestas_dia = apuestas_por_dia()
    movimientos = ultimos_movimientos()

    # Retornar JSON
    return jsonify({
    "ok": True,
    "total_apuestas": int(total_apuestas),
    "total_usuarios": int(total_usuarios),
    "total_trabajadores": int(total_trabajadores),
    "total_partidos": int(total_partidos),
    "top_campeones": top_campeones or [],
    "campeon_top": campeon_top or {},
    "apuestas_por_dia": apuestas_dia or [],
    "ultimos_movimientos": movimientos or []
    })




@routes.route("/guardar_apuesta_campeon", methods=["POST"])
def guardar_apuesta_campeon():
    data = request.get_json()

    campeon = data.get("campeon")
    subcampeon = data.get("subcampeon")
    tercero = data.get("tercero")

    # Guardar en BD...
    return jsonify({"success": True})



@routes.route("/apostar_campeon")
def apostar_campeon():

    if "usuario_id" not in session:
        return redirect(url_for("routes.inicio"))

    usuario_id = session["usuario_id"]

    equipos = obtener_todos_los_equipos()
    apuesta_podio = obtener_apuesta_podio(usuario_id)

    return render_template(
        "apostar_campeon.html",
        equipos=equipos,
        apuesta_podio=apuesta_podio
    )



@routes.route("/api/apuesta_podio", methods=["POST"])
def guardar_apuesta_podio():

    if "usuario_id" not in session:
        return jsonify({"ok": False, "msg": "No autorizado"}), 401

    usuario_id = session["usuario_id"]
    data = request.get_json()

    campeon = data.get("campeon")
    subcampeon = data.get("subcampeon")
    tercer_puesto = data.get("tercero")

    if not campeon or not subcampeon or not tercer_puesto:
        return jsonify({"ok": False, "msg": "Debe seleccionar Campeón, Subcampeón y Tercer Lugar."}), 400

    if campeon == subcampeon or campeon == tercer_puesto or subcampeon == tercer_puesto:
        return jsonify({"ok": False, "msg": "No se permite repetir equipos dentro del podio."}), 400

    guardado = guardar_o_actualizar_apuesta_podio(usuario_id, campeon, subcampeon, tercer_puesto)

    if guardado:
        return jsonify({"ok": True, "msg": "Apuesta guardada correctamente."})

    return jsonify({"ok": False, "msg": "Error guardando la apuesta."}), 500





@routes.route("/admin/partidos")
def admin_partidos_menu():
    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403
    
    admin_nombre = session.get("nombre")
    admin_correo = session.get("correo")

    return render_template(
        "admin_partidos.html",
        admin_nombre=admin_nombre,
        admin_correo=admin_correo
    )



# --------------------------------------------
# Rutas de administración de usuarios
# --------------------------------------------
@routes.route("/admin/usuarios")
def admin_usuarios():
    if not session.get("logueado") or session.get("rol") != "admin":
        return redirect(url_for("routes.login"))
    
    admin_nombre = session.get("nombre")
    admin_correo = session.get("correo")

    return render_template(
        "admin_usuarios.html",
        admin_nombre=admin_nombre,
        admin_correo=admin_correo
    )

# Obtener usuarios
@routes.route("/api/admin/usuarios", methods=["GET"])
def api_obtener_usuarios():
    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    usuarios = obtener_usuarios()
    return jsonify({"ok": True, "usuarios": usuarios})

# Eliminar usuario
@routes.route("/api/admin/usuario/<int:id>", methods=["DELETE"])
def api_eliminar_usuario(id):
    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    eliminado = eliminar_usuario(id)
    if eliminado:
        return jsonify({"ok": True, "msg": "Usuario eliminado correctamente"})
    return jsonify({"ok": False, "msg": "Error eliminando usuario"}), 500

# Editar usuario
# Editar usuario (solo cedula, telefono y rol)
@routes.route("/api/admin/usuario/<int:id>", methods=["PUT"])
def api_editar_usuario(id):
    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    data = request.get_json()
    cedula = data.get("cedula")
    telefono = data.get("telefono")
    rol = data.get("rol")

    # Validar que al menos uno de los campos venga
    if not any([cedula, telefono, rol]):
        return jsonify({"ok": False, "msg": "Debe enviar al menos un campo para actualizar"}), 400

    resultado = actualizar_usuario(id, cedula=cedula, telefono=telefono, rol=rol)

    if resultado:
        return jsonify({"ok": True, "msg": "Usuario actualizado correctamente"})
    else:
        return jsonify({"ok": False, "msg": "Error actualizando usuario"}), 500

#--------------------------------------------
#----------T R A B A J A D O R E S ----------
#--------------------------------------------

#Ruta trabajador
@routes.route("/admin/trabajador")
def admin_trabajador():
    if not session.get("logueado") or session.get("rol") != "admin":
        return redirect(url_for("routes.inicio"))

    # Datos del admin para mostrar en topbar
    admin_nombre = session.get("nombre")
    admin_correo = session.get("correo")

    return render_template(
        "admin_trabajador.html",
        admin_nombre=admin_nombre,
        admin_correo=admin_correo
    )

#Insertar trabajdor
@routes.route("/api/admin/trabajador", methods=["POST"])
def crear_trabajador_admin():

    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    data = request.get_json()

    nombre1 = data.get("nombre1")
    apellido1 = data.get("apellido1")
    correo = data.get("correo")

    if not nombre1 or not apellido1 or not correo:
        return jsonify({"ok": False, "msg": "Todos los campos son obligatorios"}), 400

    creado = insertar_trabajador(nombre1, apellido1, correo)

    if creado:
        return jsonify({"ok": True, "msg": "Trabajador creado correctamente ✅"})

    return jsonify({"ok": False, "msg": "Error creando trabajador"}), 500



# Obtener todos los trabajadores
@routes.route("/api/admin/trabajadores", methods=["GET"])
def api_obtener_trabajadores():
    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    trabajadores = obtener_trabajadores()
    return jsonify({"ok": True, "trabajadores": trabajadores})  

#ACTUALIZAR TRABAJADOR 
@routes.route("/api/admin/trabajador/<int:id>", methods=["DELETE"])
def api_eliminar_trabajador(id):
    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    eliminado = eliminar_trabajador(id)
    if eliminado:
        return jsonify({"ok": True, "msg": "Trabajador eliminado ✅"})
    else:
        return jsonify({"ok": False, "msg": "Error eliminando trabajador"}), 500

@routes.route("/api/admin/trabajador/<int:id>", methods=["PUT"])
def editar_trabajador_admin(id):

    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    data = request.get_json()

    nombre1 = data.get("nombre1")
    apellido1 = data.get("apellido1")
    correo = data.get("correo")

    if not nombre1 or not apellido1 or not correo:
        return jsonify({"ok": False, "msg": "Todos los campos son obligatorios"}), 400

    actualizado = actualizar_trabajador(id, nombre1, apellido1, correo)

    if actualizado:
        return jsonify({"ok": True, "msg": "Trabajador actualizado correctamente"})

    return jsonify({"ok": False, "msg": "No se pudo actualizar"}), 500




@routes.route("/admin/partidos_grupos")
def admin_partidos_grupos():
    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403
    
    admin_nombre = session.get("nombre")
    admin_correo = session.get("correo")
    grupos = obtener_grupos_con_equipos() 

    return render_template(
        "admin_partidos_grupos.html", 
        grupos=grupos,
        admin_nombre=admin_nombre,
        admin_correo=admin_correo
    )



    


@routes.route("/admin/registrar_partido/<letra>")
def admin_partidos_grupo(letra):

    if not session.get("logueado") or session.get("rol") != "admin":
        return redirect(url_for("routes.inicio"))
    

    admin_nombre = session.get("nombre")
    admin_correo = session.get("correo")
    partidos = obtener_partidos_por_grupo(letra)

    return render_template(
        "admin_registrar_partido.html",
        letra=letra,
        partidos=partidos,
        admin_nombre=admin_nombre,
        admin_correo=admin_correo
    )

# =========================================
# API ADMIN: GUARDAR RESULTADOS REALES
# =========================================
@routes.route("/admin/api/guardar_resultados", methods=["POST"])
def admin_guardar_resultados():

    # Seguridad: solo admin
    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    data = request.get_json()

    if not data:
        return jsonify({"ok": False, "msg": "No llegaron datos"}), 400

    try:
        guardado = guardar_resultados_partidos(data)

        if guardado:
            return jsonify({"ok": True, "msg": "Resultados guardados correctamente"})
        else:
            return jsonify({"ok": False, "msg": "Error guardando resultados"}), 500

    except Exception as e:
        print("Error:", e)
        return jsonify({"ok": False, "msg": "Error interno"}), 500
    
    



@routes.route("/admin/partidos_eliminatorias")
def admin_partidos_eliminatorias():
    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403
    
    admin_nombre = session.get("nombre")
    admin_correo = session.get("correo")

    return render_template(
        "admin_eliminatorias.html",
        admin_nombre=admin_nombre,
        admin_correo=admin_correo
    )

# =========================================
# API ADMIN: GUARDAR LLAVES (PARTIDOS)
# =========================================
@routes.route("/admin/api/guardar_llaves/<fase>", methods=["POST"])
def guardar_llaves(fase):
    # Validar sesión admin
    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({
            "ok": False,
            "msg": "No autorizado"
        }), 403

    # Obtener JSON
    data = request.get_json()

    if not data:
        return jsonify({
            "ok": False,
            "msg": "No llegaron datos"
        }), 400

    partidos = data.get("partidos")

    if not partidos or not isinstance(partidos, list):
        return jsonify({
            "ok": False,
            "msg": "Lista de partidos inválida"
        }), 400

    try:
        # Guardar usando función genérica
        resultado = guardar_partidos_eliminacion(partidos, fase)

        if resultado.get("ok"):
            return jsonify({
                "ok": True,
                "msg": f"Llaves guardadas correctamente ({resultado.get('guardados', 0)} partidos)"
            })

        return jsonify({
            "ok": False,
            "msg": resultado.get("msg", "Error guardando llaves")
        }), 500

    except Exception as e:
        print("Error guardando llaves:", e)
        return jsonify({
            "ok": False,
            "msg": "Error interno del servidor"
        }), 500


# =========================================
# VER PARTIDOS POR FASE (ADMIN RESULTADOS)
# =========================================
@routes.route("/admin/eliminatorias/resultados/<fase>")
def admin_ver_resultados_fase(fase):

    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    admin_nombre = session.get("nombre")
    admin_correo = session.get("correo")

    partidos = obtener_partidos_por_fase(fase)

    return render_template(
        "admin_resultados_eliminatorias.html",
        admin_nombre=admin_nombre,
        admin_correo=admin_correo,
        fase=fase,
        partidos=partidos
    )





# =========================================
# API ADMIN: GUARDAR RESULTADO REAL
# =========================================
@routes.route("/admin/api/guardar_resultado", methods=["POST"])
def admin_guardar_resultado():

    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    data = request.get_json()

    if not data:
        return jsonify({"ok": False, "msg": "No llegaron datos"}), 400

    try:
        partido_id = data.get("partido_id")
        goles_a = data.get("goles_a")
        goles_b = data.get("goles_b")

        if not partido_id:
            return jsonify({"ok": False, "msg": "No llegó partido_id"}), 400

        guardado = registrar_resultado_eliminatoria(partido_id, goles_a, goles_b)

        if guardado:
            return jsonify({"ok": True, "msg": "Resultado guardado correctamente"})
        else:
            return jsonify({"ok": False, "msg": "Error guardando resultado"}), 500

    except Exception as e:
        print("Error:", e)
        return jsonify({"ok": False, "msg": "Error interno"}), 500



# =========================================
# EDITAR PARTIDO (ADMIN)
# =========================================
@routes.route("/admin/eliminatorias/editar/<int:partido_id>")
def admin_editar_partido(partido_id):

    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    admin_nombre = session.get("nombre")
    admin_correo = session.get("correo")

    partido = obtener_partido_por_id(partido_id)

    if not partido:
        return jsonify({"ok": False, "msg": "Partido no encontrado"}), 404

    return render_template(
        "admin_editar_partido.html",
        admin_nombre=admin_nombre,
        admin_correo=admin_correo,
        partido=partido
    )



# =========================================
# API ADMIN: ACTUALIZAR PARTIDO
# =========================================
@routes.route("/admin/api/actualizar_partido", methods=["POST"])
def admin_actualizar_partido():

    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    data = request.get_json()

    if not data:
        return jsonify({"ok": False, "msg": "No llegaron datos"}), 400

    try:
        partido_id = data.get("partido_id")
        equipo_a = data.get("equipo_a")
        equipo_b = data.get("equipo_b")
        fecha = data.get("fecha")
        hora = data.get("hora")

        if not partido_id or not equipo_a or not equipo_b or not fecha or not hora:
            return jsonify({"ok": False, "msg": "Faltan datos"}), 400

        actualizado = actualizar_partido_eliminatoria(partido_id, equipo_a, equipo_b, fecha, hora)

        if actualizado:
            return jsonify({"ok": True, "msg": "Partido actualizado correctamente"})
        else:
            return jsonify({"ok": False, "msg": "Error actualizando partido"}), 500

    except Exception as e:
        print("Error:", e)
        return jsonify({"ok": False, "msg": "Error interno"}), 500
    

    from db import obtener_equipos


# =========================================
# API ADMIN: OBTENER EQUIPOS
# =========================================
@routes.route("/admin/api/equipos", methods=["GET"])
def admin_api_obtener_equipos():

    # Seguridad: solo admin
    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    try:
        equipos = obtener_todos_los_equipos()

        return jsonify({
            "ok": True,
            "equipos": equipos
        })

    except Exception as e:
        print("Error cargando equipos:", e)
        return jsonify({"ok": False, "msg": "Error interno"}), 500
    
# =========================================
# API ADMIN: ELIMINAR PARTIDO POR ID
# =========================================
@routes.route("/admin/api/eliminar_partido", methods=["POST"])
def admin_api_eliminar_partido():

    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    data = request.get_json()

    if not data or "id" not in data:
        return jsonify({"ok": False, "msg": "Falta el ID"}), 400

    try:
        partido_id = data["id"]

        eliminado = eliminar_partido_por_id(partido_id)

        if eliminado:
            return jsonify({"ok": True, "msg": "Partido eliminado correctamente"})
        else:
            return jsonify({"ok": False, "msg": "El partido no existe"}), 404

    except Exception as e:
        print("Error eliminando partido:", e)
        return jsonify({"ok": False, "msg": "Error interno"}), 500
    
#-----------------------------------------------------------------------------
@routes.route("/admin/api/partidos/<fase>", methods=["GET"])
def admin_api_partidos_por_fase(fase):

    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    try:
        fase = fase.lower()  

        partidos = obtener_partidos_por_fase(fase)

        return jsonify({
            "ok": True,
            "partidos": partidos
        })

    except Exception as e:
        print("Error:", e)
        return jsonify({"ok": False, "msg": "Error interno"}), 500
    

# =========================================
# CREAR LLAVES DINÁMICO (ADMIN)
# =========================================
@routes.route("/admin/eliminatorias/crear/<fase>")
def admin_crear_fase(fase):

    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    fases_validas = {
        "dieciseisavos": "16avos de Final",
        "octavos": "Octavos de Final",
        "cuartos": "Cuartos de Final",
        "semifinal": "Semifinal",
        "tercer_puesto": "Tercer Puesto",
        "final": "Final"
    }

    if fase not in fases_validas:
        return "Fase no válida", 404

    return render_template(
        "admin_crear_fase.html",
        admin_nombre=session.get("nombre"),
        admin_correo=session.get("correo"),
        fase=fase,
        fase_nombre=fases_validas[fase]
    )






@routes.route("/eliminatorias/<fase>")
def ver_eliminatoria(fase):

    if "usuario_id" not in session:
        return redirect(url_for("routes.inicio"))

    usuario_id = session.get("usuario_id")

    fase = fase.lower() 

    print("FASE RECIBIDA:", fase)

    FASES_VALIDAS = [
        "dieciseisavos",
        "octavos",
        "cuartos",
        "semifinal",
        "tercer_puesto",
        "final"
    ]

    if fase not in FASES_VALIDAS:
        return redirect(url_for("routes.home"))
    



    # Para la BD usamos mayúscula
    partidos = obtener_partidos_por_columna("fase", fase)

    print("PARTIDOS:", partidos)
    puntos_usuario = obtener_total_puntos(usuario_id)

    nombre_template = f"apostar_{fase}.html"

    return render_template(
        nombre_template,
        fase=fase,
        partidos=partidos,
        nombre=session.get("nombre"),
        correo=session.get("correo"),
        puntos=puntos_usuario
    )

@routes.route("/api/apuestas/eliminatorias/<fase>")
def api_apuestas_eliminatorias(fase):

    if "usuario_id" not in session:
        return jsonify([])

    usuario_id = session.get("usuario_id")

    fase = fase.lower()

    apuestas = obtener_apuestas_por_columna(
        usuario_id,
        "fase",
        fase.upper()
    )

    return jsonify(apuestas)


#_________________________________________________________________________________________________________________________

# ==============================
# RUTA CONSULTA DE MIS APUESTAS
# ==============================
@routes.route("/mis_apuestas_menu")
def mis_apuestas_menu():

    if "usuario_id" not in session:
        return redirect(url_for("routes.inicio"))

    fase = request.args.get("fase", "grupos")

    return render_template(
        "mis_apuestas_menu.html",
        fase=fase
    )



@routes.route("/api/mis_apuestas_grupos")
def api_apuestas_usuario():

    usuario_id = session.get("usuario_id")

    if not usuario_id:
        return jsonify({
            "ok": False,
            "error": "Usuario no autenticado"
        }), 401

    fase = request.args.get("fase")
    fecha = request.args.get("fecha")

    if fase:
        fase = fase.lower()

    try:
        apuestas = obtener_apuestas_completas_usuario(
            usuario_id,
            fase=fase,
            fecha=fecha
        )

        return jsonify({
            "ok": True,
            "apuestas": apuestas
        })

    except Exception as e:
        return jsonify({
            "ok": False,
            "error": str(e)
        }), 500

# ==============================
# RUTA CONSULTA DE MIS APUESTAS DE GRUPO
# ==============================
@routes.route("/mis_apuestas_grupos")
def vista_mis_apuestas():

    if "usuario_id" not in session:
        return redirect(url_for("routes.inicio"))
    
    usuario_id = session.get("usuario_id")
    puntos_usuario = obtener_total_puntos(usuario_id)

    return render_template(
        "mis_apuestas_grupos.html",
        nombre=session.get("nombre"),
        correo=session.get("correo"),
        fase="grupos",
        puntos=puntos_usuario
    )


# ==============================
# RUTA CONSULTA DE MIS APUESTAS ELIMINATORIAS
# ==============================
@routes.route("/mis_apuestas_eliminatorias")
def vista_mis_apuestas_eliminatorias():

    if "usuario_id" not in session:
        return redirect(url_for("routes.inicio"))
    
    usuario_id = session.get("usuario_id")
    puntos_usuario = obtener_total_puntos(usuario_id)

    return render_template(
        "mis_apuestas_eliminatorias.html",
        nombre=session.get("nombre"),
        correo=session.get("correo"),

        fase="eliminatorias",
        puntos=puntos_usuario
    )




@routes.route("/api/mis_apuestas_eliminatorias")
def api_mis_apuestas_eliminatorias():

    usuario_id = session.get("usuario_id")

    if not usuario_id:
        return jsonify({
            "ok": False,
            "error": "Usuario no autenticado"
        }), 401

    fecha = request.args.get("fecha")
    estado = request.args.get("estado")

    fase_list = [
        "dieciseisavos",
        "octavos",
        "cuartos",
        "semifinal",
        "tercer_puesto",
        "final"
    ]

    try:
        apuestas = obtener_apuestas_completas_usuario(
            usuario_id,
            fase=fase_list,
            fecha=fecha
        )

        return jsonify({
            "ok": True,
            "apuestas": apuestas
        })

    except Exception as e:
        print(traceback.format_exc())

        return jsonify({
            "ok": False,
            "error": "Error interno del servidor"
        }), 500
    




@routes.route("/consulta_eliminatoria/<fase>")
def consulta_eliminatoria(fase):

    if "usuario_id" not in session:
        return redirect(url_for("routes.inicio"))

    fases_validas = [
        "dieciseisavos",
        "octavos",
        "cuartos",
        "semifinal",
        "tercer_puesto",
        "final"
    ]

    if fase not in fases_validas:
        return redirect(url_for("routes.inicio"))

    partidos = obtener_partidos_por_fase_consulta(fase)

    return render_template(
        "consulta_eliminatoria.html",
        partidos=partidos,
        fase=fase
    )



@routes.route("/admin/podio_real")
def admin_podio_real():

    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    equipos = obtener_todos_los_equipos()
    podio = obtener_podio_real()

    return render_template(
        "admin_registrar_campeon.html",
        admin_nombre=session.get("nombre"),
        admin_correo=session.get("correo"),
        equipos=equipos,
        podio=podio
    )


@routes.route("/api/admin/podio_real", methods=["POST"])
def api_guardar_podio_real():

    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    data = request.get_json()

    campeon = data.get("campeon")
    subcampeon = data.get("subcampeon")
    tercer_puesto = data.get("tercer_puesto")

    if not campeon or not subcampeon or not tercer_puesto:
        return jsonify({
            "ok": False,
            "msg": "Debe ingresar Campeón, Subcampeón y Tercer Lugar."
        }), 400

    if campeon == subcampeon or campeon == tercer_puesto or subcampeon == tercer_puesto:
        return jsonify({
            "ok": False,
            "msg": "No se pueden repetir equipos en el podio real."
        }), 400

    guardado = guardar_podio_real(campeon, subcampeon, tercer_puesto)

    if guardado:
        return jsonify({
            "ok": True,
            "msg": "Podio real guardado correctamente."
        })

    return jsonify({
        "ok": False,
        "msg": "Error guardando el podio real."
    }), 500
#actualizar llaves
@routes.route("/admin/eliminatorias/actualizar/<fase>")
def admin_actualizar_eliminatorias(fase):

    # ===============================
    # SEGURIDAD
    # ===============================
    if not session.get("logueado") or session.get("rol") != "admin":
        return redirect(url_for("routes.inicio"))

    # ===============================
    # VALIDACIÓN DE FASE
    # ===============================
    fases_validas = {
        "dieciseisavos",
        "octavos",
        "cuartos",
        "semifinal",
        "tercer_puesto",
        "final"
    }

    if fase not in fases_validas:
        return redirect(url_for("routes.admin_eliminatorias"))

    # ===============================
    # RENDER
    # ===============================
    return render_template(
        "admin_actualizar_eliminatorias.html",
        admin_nombre=session.get("nombre"),
        admin_correo=session.get("correo"),
        fase=fase  # 👈 importante para el título si lo usas
    )


@routes.route("/ranking")
def ranking():

    if "usuario_id" not in session:
        return redirect("/login")

    ranking = obtener_ranking()
    mi_posicion = obtener_mi_posicion_numero(session["usuario_id"])
    lider = obtener_lider()
    puntos = obtener_total_puntos(session["usuario_id"])

    print(mi_posicion)
    print(lider)
    print(ranking)

    return render_template(
        "consulta_ranking.html",
        ranking=ranking,
        mi_posicion=mi_posicion,
        lider=lider,
        puntos=puntos,
        nombre=session.get("nombre"),
        correo=session.get("correo"),
        apellido=session.get("apellido"),
        total_usuarios = len(ranking)

    )


# ==============================
# RUTA TABLA GENERAL (PÚBLICA)
# ==============================
@routes.route("/tabla_general")
def tabla_general():

    ranking = obtener_ranking()

    return render_template(
        "tabla_general.html",
        ranking=ranking
    )

    #============================
    #Ruta de configuracion boton admin 
    #=========================
@routes.route("/admin/configuracion")
def admin_configuracion():

    if not session.get("logueado") or session.get("rol") != "admin":
        return redirect(url_for("routes.inicio"))

    return render_template(
        "admin_configuracion.html",
        admin_nombre=session.get("nombre"),
        admin_correo=session.get("correo")
    )
# ==============================
# API ADMIN: REEMPLAZAR EQUIPO
# ==============================
@routes.route("/admin/api/reemplazar_equipo", methods=["POST"])
def admin_reemplazar_equipo():

    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "msg": "No autorizado"}), 403

    data = request.get_json()

    if not data:
        return jsonify({"ok": False, "msg": "No llegaron datos"}), 400

    placeholder = data.get("placeholder")
    nuevo_equipo = data.get("nuevo_equipo")

    if not placeholder or not nuevo_equipo:
        return jsonify({
            "ok": False,
            "msg": "Debe enviar placeholder y nuevo_equipo"
        }), 400

    try:
        from db import reemplazar_equipo_placeholder

        resultado = reemplazar_equipo_placeholder(placeholder, nuevo_equipo)

        if resultado:
            return jsonify({
                "ok": True,
                "msg": "Equipo reemplazado correctamente en todo el sistema ✅"
            })

        return jsonify({
            "ok": False,
            "msg": "No se pudo realizar el reemplazo"
        }), 500

    except Exception as e:
        print("Error reemplazando equipo:", e)
        return jsonify({
            "ok": False,
            "msg": "Error interno del servidor"
        }), 500
    
    
@routes.route("/admin/api/equipos_clasificados")
def admin_equipos_clasificados():

    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False}), 403

    try:
        from db import obtener_equipos_clasificados

        equipos = obtener_equipos_clasificados()

        return jsonify({
            "ok": True,
            "equipos": equipos
        })

    except Exception as e:
        print("Error admin_equipos_clasificados:", e)
        return jsonify({"ok": False}), 500
    
    

 # ==============================
# RUTA PREMIOS
# ==============================
@routes.route("/premios")
def premios():

    return render_template(
        "premios.html"
    )

 # ==============================
# RUTA CONTACTO
# ==============================
@routes.route("/contacto")
def contacto():

    return render_template(
        "contacto.html"
    )


@routes.route('/admin/limpiar/apuestas', methods=['POST'])
def route_limpiar_apuestas():

    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "message": "Acceso denegado"}), 403

    resultado = limpiar_apuestas()
    return jsonify(resultado)


@routes.route('/admin/limpiar/partidos', methods=['POST'])
def route_limpiar_partidos():

    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "message": "Acceso denegado"}), 403

    resultado = limpiar_resultados_partidos()
    return jsonify(resultado)

@routes.route('/admin/limpiar/podio', methods=['POST'])
def route_limpiar_podio():

    if not session.get("logueado") or session.get("rol") != "admin":
        return jsonify({"ok": False, "message": "Acceso denegado"}), 403

    resultado = limpiar_podio_real()
    return jsonify(resultado)