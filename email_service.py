import smtplib
from email.message import EmailMessage
from config import SMTP_SERVER, SMTP_PORT, EMAIL_FROM, EMAIL_PASSWORD
from datetime import datetime


def enviar_codigo(correo, codigo):
    msg = EmailMessage()

    # Asunto del correo
    msg["Subject"] = "Código de verificación | Polla Mundialista 2026 - FESANCHO"
    msg["From"] = EMAIL_FROM
    msg["To"] = correo

    # Versión en texto plano (por compatibilidad)
    msg.set_content(
        f"""
Hola,

Hemos recibido una solicitud para verificar tu correo electrónico en la plataforma
Polla Mundialista 2026 - FESANCHO.

Tu código de verificación es:
{codigo}

Si no realizaste esta solicitud, puedes ignorar este mensaje.

Atentamente,
Equipo FESANCHO
"""
    )

    # Versión en HTML (más linda y profesional)
    msg.add_alternative(
        f"""
        <html>
            <body style="font-family: Arial, sans-serif; background-color: #f4f6f8; padding: 20px;">
                <div style="max-width: 500px; margin: auto; background-color: #ffffff; padding: 30px; border-radius: 8px;">
                    
                    <h2 style="color: #222; text-align: center;">
                        Polla Mundialista 2026
                    </h2>

                    <p style="color: #555;">
                        Hola,
                    </p>

                    <p style="color: #555;">
                        Hemos recibido una solicitud para verificar tu correo electrónico en la plataforma
                        <strong>FESANCHO</strong>.
                    </p>

                    <p style="color: #555; margin-top: 20px;">
                        Tu código de verificación es:
                    </p>

                    <div style="text-align: center; margin: 25px 0;">
                        <span style="
                            display: inline-block;
                            padding: 12px 24px;
                            font-size: 20px;
                            letter-spacing: 4px;
                            background-color: #000;
                            color: #fff;
                            border-radius: 6px;
                            font-weight: bold;
                        ">
                            {codigo}
                        </span>
                    </div>

                    <p style="color: #555;">
                        Ingresa este código en la plataforma para completar el proceso de verificación.
                    </p>

                    <p style="color: #888; font-size: 12px; margin-top: 30px;">
                        Si no realizaste esta solicitud, puedes ignorar este correo.
                    </p>

                    <hr style="margin-top: 30px;">

                    <p style="color: #777; font-size: 12px; text-align: center;">
                        © 2026 FESANCHO · Polla Mundialista
                    </p>
                </div>
            </body>
        </html>
        """,
        subtype="html"
    )

    # Envío del correo
    with smtplib.SMTP_SSL(SMTP_SERVER, SMTP_PORT) as server:
        server.login(EMAIL_FROM, EMAIL_PASSWORD)
        server.send_message(msg)



# ENVIAR CODIGO DE RECUPERACION 
def enviar_codigo_recuperacion(correo, codigo):
    msg = EmailMessage()

    # Asunto del correo
    msg["Subject"] = "Código de recuperación | Polla Mundialista 2026 - FESANCHO"
    msg["From"] = EMAIL_FROM
    msg["To"] = correo

    # Versión texto plano
    msg.set_content(
        f"""
Hola,

Hemos recibido una solicitud para recuperar tu contraseña en la plataforma
Polla Mundialista 2026 - FESANCHO.

Tu código de recuperación es:
{codigo}

Este código tiene una validez limitada.
Si no realizaste esta solicitud, puedes ignorar este mensaje.

Atentamente,
Equipo FESANCHO
"""
    )

    # Versión HTML bonita
    msg.add_alternative(
        f"""
        <html>
            <body style="font-family: Arial, sans-serif; background-color: #f4f6f8; padding: 20px;">
                <div style="max-width: 520px; margin: auto; background-color: #ffffff; padding: 35px; border-radius: 10px; box-shadow: 0px 4px 12px rgba(0,0,0,0.08);">

                    <h2 style="color: #111; text-align: center; margin-bottom: 10px;">
                        Polla Mundialista 2026
                    </h2>

                    <p style="color: #777; text-align: center; margin-top: 0;">
                        Fondo de Empleados FESANCHO
                    </p>

                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">

                    <p style="color: #444; font-size: 15px;">
                        Hola,
                    </p>

                    <p style="color: #444; font-size: 15px;">
                        Recibimos una solicitud para <strong>recuperar tu contraseña</strong> en la plataforma 
                        <strong>Polla Mundialista 2026 - FESANCHO</strong>.
                    </p>

                    <p style="color: #444; font-size: 15px; margin-top: 20px;">
                        Tu código de recuperación es:
                    </p>

                    <div style="text-align: center; margin: 25px 0;">
                        <span style="
                            display: inline-block;
                            padding: 14px 30px;
                            font-size: 22px;
                            letter-spacing: 6px;
                            background-color: #000;
                            color: #fff;
                            border-radius: 8px;
                            font-weight: bold;
                        ">
                            {codigo}
                        </span>
                    </div>

                    <p style="color: #555; font-size: 14px;">
                        Ingresa este código en la plataforma para continuar con el cambio de contraseña.
                    </p>

                    <p style="color: #888; font-size: 12px; margin-top: 25px;">
                        ⚠️ Este código expirará en pocos minutos por seguridad.
                    </p>

                    <p style="color: #888; font-size: 12px;">
                        Si no solicitaste este cambio, puedes ignorar este correo.
                    </p>

                    <hr style="margin-top: 30px; border: none; border-top: 1px solid #eee;">

                    <p style="color: #777; font-size: 12px; text-align: center;">
                        © 2026 FESANCHO · Polla Mundialista
                    </p>

                </div>
            </body>
        </html>
        """,
        subtype="html"
    )

    # Envío del correo
    with smtplib.SMTP_SSL(SMTP_SERVER, SMTP_PORT) as server:
        server.login(EMAIL_FROM, EMAIL_PASSWORD)
        server.send_message(msg)


        # ENVIAR CORREO CONFIRMACIÓN DE CAMBIO DE CONTRASEÑA
def enviar_confirmacion_password_cambiada(correo, ip, user_agent):
    msg = EmailMessage()

    # Fecha y hora actual
    fecha_hora = datetime.now().strftime("%d/%m/%Y %H:%M:%S")

    # Asunto del correo
    msg["Subject"] = "Contraseña cambiada exitosamente | Polla Mundialista 2026 - FESANCHO"
    msg["From"] = EMAIL_FROM
    msg["To"] = correo

    # Versión texto plano
    msg.set_content(
        f"""
Hola,

Te confirmamos que tu contraseña fue cambiada exitosamente en la plataforma
Polla Mundialista 2026 - FESANCHO.

Detalles del cambio:
- Fecha y hora: {fecha_hora}
- Dirección IP: {ip}
- Navegador / Dispositivo: {user_agent}

Si tú no realizaste este cambio, comunícate inmediatamente con el administrador.

Atentamente,
Equipo FESANCHO
"""
    )

    # Versión HTML bonita
    msg.add_alternative(
        f"""
        <html>
            <body style="font-family: Arial, sans-serif; background-color: #f4f6f8; padding: 20px;">
                <div style="max-width: 520px; margin: auto; background-color: #ffffff; padding: 35px; border-radius: 10px; box-shadow: 0px 4px 12px rgba(0,0,0,0.08);">

                    <h2 style="color: #111; text-align: center; margin-bottom: 10px;">
                        Polla Mundialista 2026
                    </h2>

                    <p style="color: #777; text-align: center; margin-top: 0;">
                        Fondo de Empleados FESANCHO
                    </p>

                    <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">

                    <p style="color: #444; font-size: 15px;">
                        Hola,
                    </p>

                    <p style="color: #444; font-size: 15px;">
                        Te confirmamos que tu contraseña fue <strong>cambiada exitosamente</strong> en la plataforma 
                        <strong>Polla Mundialista 2026 - FESANCHO</strong>.
                    </p>

                    <div style="text-align: center; margin: 25px 0;">
                        <span style="
                            display: inline-block;
                            padding: 14px 30px;
                            font-size: 18px;
                            background-color: #000;
                            color: #fff;
                            border-radius: 8px;
                            font-weight: bold;
                        ">
                            ✅ Cambio realizado con éxito
                        </span>
                    </div>

                    <p style="color: #444; font-size: 14px; margin-top: 20px;">
                        <strong>Detalles del cambio:</strong>
                    </p>

                    <div style="
                        background-color: #f9fafb;
                        border: 1px solid #eee;
                        padding: 15px;
                        border-radius: 8px;
                        font-size: 14px;
                        color: #333;
                    ">
                        <p style="margin: 5px 0;"><strong>📅 Fecha y hora:</strong> {fecha_hora}</p>
                        <p style="margin: 5px 0;"><strong>🌍 Dirección IP:</strong> {ip}</p>
                        <p style="margin: 5px 0;"><strong>💻 Navegador / Dispositivo:</strong> {user_agent}</p>
                    </div>

                    <p style="color: #555; font-size: 14px; margin-top: 20px;">
                        Si tú no realizaste este cambio, te recomendamos comunicarte inmediatamente con el administrador.
                    </p>

                    <p style="color: #888; font-size: 12px; margin-top: 25px;">
                        ⚠️ Por seguridad, nunca compartas tu contraseña con nadie.
                    </p>

                    <hr style="margin-top: 30px; border: none; border-top: 1px solid #eee;">

                    <p style="color: #777; font-size: 12px; text-align: center;">
                        © 2026 FESANCHO · Polla Mundialista
                    </p>

                </div>
            </body>
        </html>
        """,
        subtype="html"
    )

    # Envío del correo
    with smtplib.SMTP_SSL(SMTP_SERVER, SMTP_PORT) as server:
        server.login(EMAIL_FROM, EMAIL_PASSWORD)
        server.send_message(msg)
