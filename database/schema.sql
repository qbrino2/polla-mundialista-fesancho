-- =====================================================================
-- Polla Mundialista 2026 - Fondo de Empleados FESANCHO
-- Esquema de base de datos (MySQL 8.0 o superior)
--
-- Contenido:
--   1. Base de datos
--   2. Tablas
--   3. Datos iniciales (grupos, equipos y partidos de fase de grupos)
--   4. Datos de prueba
--   5. Procedimientos almacenados
--   6. Triggers de cálculo de puntos
--   7. Índices y vistas
--   8. Triggers de reglas de negocio (cierre de apuestas)
-- =====================================================================


-- =====================================================================
-- 1. BASE DE DATOS
-- =====================================================================

CREATE DATABASE IF NOT EXISTS polla_fesancho
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE polla_fesancho;


-- =====================================================================
-- 2. TABLAS
-- =====================================================================

-- Trabajadores habilitados para registrarse en la plataforma.
-- El registro se habilita para el correo institucional del trabajador.
CREATE TABLE trabajador (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre1 VARCHAR(50),
    apellido1 VARCHAR(50),
    correo VARCHAR(100)
);

-- Usuarios registrados (participantes y administradores).
-- En esta versión el participante ingresa su cédula de ciudadanía y su número
-- de teléfono en el formulario de registro.
CREATE TABLE usuarios_registrados (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre1 VARCHAR(50) NOT NULL,
    apellido1 VARCHAR(50) NOT NULL,
    correo VARCHAR(100) NOT NULL UNIQUE,
    cedula VARCHAR(20) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    telefono VARCHAR(20),
    rol ENUM('usuario', 'admin') DEFAULT 'usuario',
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Grupos de la fase de grupos (A - L).
CREATE TABLE grupos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    letra CHAR(1) NOT NULL UNIQUE,
    nombre VARCHAR(20) NOT NULL
);

-- Selecciones participantes.
CREATE TABLE equipos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL UNIQUE,
    bandera_url VARCHAR(255),
    grupo CHAR(1) NULL,
    FOREIGN KEY (grupo) REFERENCES grupos(letra)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);

-- Partidos de todas las fases del torneo.
CREATE TABLE partidos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    fase ENUM(
        'grupos',
        'dieciseisavos',
        'octavos',
        'cuartos',
        'semifinal',
        'tercer_puesto',
        'final'
    ) NOT NULL,
    grupo CHAR(1) NULL,
    equipo_a VARCHAR(100) NOT NULL,
    equipo_b VARCHAR(100) NOT NULL,
    goles_a INT NULL,
    goles_b INT NULL,
    fecha DATE NOT NULL,
    hora TIME NOT NULL,
    estado ENUM('pendiente', 'jugado') DEFAULT 'pendiente',
    FOREIGN KEY (grupo) REFERENCES grupos(letra)
        ON DELETE SET NULL
        ON UPDATE CASCADE
);

-- Pronósticos de marcador por partido (uno por usuario y partido).
CREATE TABLE apuestas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    partido_id INT NOT NULL,
    prediccion_goles_a INT NOT NULL,
    prediccion_goles_b INT NOT NULL,
    puntos INT DEFAULT 0,
    fecha_apuesta TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios_registrados(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    FOREIGN KEY (partido_id) REFERENCES partidos(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    UNIQUE (usuario_id, partido_id)
);

-- Podio oficial del torneo, registrado por el administrador.
CREATE TABLE podio_real (
    id INT AUTO_INCREMENT PRIMARY KEY,
    campeon VARCHAR(100) NOT NULL,
    subcampeon VARCHAR(100) NOT NULL,
    tercer_puesto VARCHAR(100) NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Predicción del podio de cada usuario (una por usuario).
CREATE TABLE apuestas_podio (
    id INT AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT NOT NULL,
    campeon VARCHAR(100) NOT NULL,
    subcampeon VARCHAR(100) NOT NULL,
    tercer_puesto VARCHAR(100) NOT NULL,
    puntos INT DEFAULT 0,
    fecha_apuesta TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (usuario_id) REFERENCES usuarios_registrados(id)
        ON DELETE CASCADE
        ON UPDATE CASCADE,
    UNIQUE (usuario_id)
);


-- =====================================================================
-- 3. DATOS INICIALES
-- =====================================================================

INSERT INTO grupos (letra, nombre) VALUES
('A', 'GRUPO A'),
('B', 'GRUPO B'),
('C', 'GRUPO C'),
('D', 'GRUPO D'),
('E', 'GRUPO E'),
('F', 'GRUPO F'),
('G', 'GRUPO G'),
('H', 'GRUPO H'),
('I', 'GRUPO I'),
('J', 'GRUPO J'),
('K', 'GRUPO K'),
('L', 'GRUPO L');

-- Partidos de fase de grupos (fecha y hora de Colombia).
INSERT INTO partidos (fase, grupo, equipo_a, equipo_b, goles_a, goles_b, fecha, hora, estado) VALUES

-- Grupo A
('grupos','A','MÉXICO','SUDÁFRICA',NULL,NULL,'2026-06-11','14:00:00','pendiente'),
('grupos','A','COREA DEL SUR','REPUBLICA CHECA',NULL,NULL,'2026-06-11','21:00:00','pendiente'),
('grupos','A','REPUBLICA CHECA','SUDÁFRICA',NULL,NULL,'2026-06-18','11:00:00','pendiente'),
('grupos','A','MÉXICO','COREA DEL SUR',NULL,NULL,'2026-06-18','20:00:00','pendiente'),
('grupos','A','SUDÁFRICA','COREA DEL SUR',NULL,NULL,'2026-06-24','20:00:00','pendiente'),
('grupos','A','REPUBLICA CHECA','MÉXICO',NULL,NULL,'2026-06-24','20:00:00','pendiente'),

-- Grupo B
('grupos','B','CANADÁ','BOSNIA-HERZEGOVINA',NULL,NULL,'2026-06-12','14:00:00','pendiente'),
('grupos','B','QATAR','SUIZA',NULL,NULL,'2026-06-13','14:00:00','pendiente'),
('grupos','B','SUIZA','BOSNIA-HERZEGOVINA',NULL,NULL,'2026-06-18','14:00:00','pendiente'),
('grupos','B','CANADÁ','QATAR',NULL,NULL,'2026-06-18','17:00:00','pendiente'),
('grupos','B','SUIZA','CANADÁ',NULL,NULL,'2026-06-24','14:00:00','pendiente'),
('grupos','B','BOSNIA-HERZEGOVINA','QATAR',NULL,NULL,'2026-06-24','14:00:00','pendiente'),

-- Grupo C
('grupos','C','BRASIL','MARRUECOS',NULL,NULL,'2026-06-13','17:00:00','pendiente'),
('grupos','C','HAITÍ','ESCOCIA',NULL,NULL,'2026-06-13','20:00:00','pendiente'),
('grupos','C','ESCOCIA','MARRUECOS',NULL,NULL,'2026-06-19','17:00:00','pendiente'),
('grupos','C','BRASIL','HAITÍ',NULL,NULL,'2026-06-19','19:30:00','pendiente'),
('grupos','C','MARRUECOS','HAITÍ',NULL,NULL,'2026-06-24','17:00:00','pendiente'),
('grupos','C','ESCOCIA','BRASIL',NULL,NULL,'2026-06-24','17:00:00','pendiente'),

-- Grupo D
('grupos','D','EE.UU.','PARAGUAY',NULL,NULL,'2026-06-12','20:00:00','pendiente'),
('grupos','D','AUSTRALIA','TURQUÍA',NULL,NULL,'2026-06-13','23:00:00','pendiente'),
('grupos','D','EE.UU.','AUSTRALIA',NULL,NULL,'2026-06-19','14:00:00','pendiente'),
('grupos','D','TURQUÍA','PARAGUAY',NULL,NULL,'2026-06-19','22:00:00','pendiente'),
('grupos','D','TURQUÍA','EE.UU.',NULL,NULL,'2026-06-25','21:00:00','pendiente'),
('grupos','D','PARAGUAY','AUSTRALIA',NULL,NULL,'2026-06-25','21:00:00','pendiente'),

-- Grupo E
('grupos','E','ALEMANIA','CURAZAO',NULL,NULL,'2026-06-14','12:00:00','pendiente'),
('grupos','E','COSTA DE MARFIL','ECUADOR',NULL,NULL,'2026-06-14','18:00:00','pendiente'),
('grupos','E','ALEMANIA','COSTA DE MARFIL',NULL,NULL,'2026-06-20','15:00:00','pendiente'),
('grupos','E','ECUADOR','CURAZAO',NULL,NULL,'2026-06-20','19:00:00','pendiente'),
('grupos','E','CURAZAO','COSTA DE MARFIL',NULL,NULL,'2026-06-25','15:00:00','pendiente'),
('grupos','E','ECUADOR','ALEMANIA',NULL,NULL,'2026-06-25','15:00:00','pendiente'),

-- Grupo F
('grupos','F','PAÍSES BAJOS','JAPÓN',NULL,NULL,'2026-06-14','15:00:00','pendiente'),
('grupos','F','SUECIA','TÚNEZ',NULL,NULL,'2026-06-14','21:00:00','pendiente'),
('grupos','F','PAÍSES BAJOS','SUECIA',NULL,NULL,'2026-06-20','12:00:00','pendiente'),
('grupos','F','TÚNEZ','JAPÓN',NULL,NULL,'2026-06-20','23:00:00','pendiente'),
('grupos','F','TÚNEZ','PAÍSES BAJOS',NULL,NULL,'2026-06-25','18:00:00','pendiente'),
('grupos','F','JAPÓN','SUECIA',NULL,NULL,'2026-06-25','18:00:00','pendiente'),

-- Grupo G
('grupos','G','BÉLGICA','EGIPTO',NULL,NULL,'2026-06-15','14:00:00','pendiente'),
('grupos','G','IRÁN','NUEVA ZELANDA',NULL,NULL,'2026-06-15','20:00:00','pendiente'),
('grupos','G','BÉLGICA','IRÁN',NULL,NULL,'2026-06-21','14:00:00','pendiente'),
('grupos','G','NUEVA ZELANDA','EGIPTO',NULL,NULL,'2026-06-21','20:00:00','pendiente'),
('grupos','G','NUEVA ZELANDA','BÉLGICA',NULL,NULL,'2026-06-26','22:00:00','pendiente'),
('grupos','G','EGIPTO','IRÁN',NULL,NULL,'2026-06-26','22:00:00','pendiente'),

-- Grupo H
('grupos','H','ESPAÑA','CABO VERDE',NULL,NULL,'2026-06-15','11:00:00','pendiente'),
('grupos','H','ARABIA SAUDITA','URUGUAY',NULL,NULL,'2026-06-15','17:00:00','pendiente'),
('grupos','H','ESPAÑA','ARABIA SAUDITA',NULL,NULL,'2026-06-21','11:00:00','pendiente'),
('grupos','H','URUGUAY','CABO VERDE',NULL,NULL,'2026-06-21','17:00:00','pendiente'),
('grupos','H','CABO VERDE','ARABIA SAUDITA',NULL,NULL,'2026-06-26','19:00:00','pendiente'),
('grupos','H','URUGUAY','ESPAÑA',NULL,NULL,'2026-06-26','19:00:00','pendiente'),

-- Grupo I
('grupos','I','FRANCIA','SENEGAL',NULL,NULL,'2026-06-16','14:00:00','pendiente'),
('grupos','I','IRAK','NORUEGA',NULL,NULL,'2026-06-16','17:00:00','pendiente'),
('grupos','I','FRANCIA','IRAK',NULL,NULL,'2026-06-22','16:00:00','pendiente'),
('grupos','I','NORUEGA','SENEGAL',NULL,NULL,'2026-06-22','19:00:00','pendiente'),
('grupos','I','NORUEGA','FRANCIA',NULL,NULL,'2026-06-26','14:00:00','pendiente'),
('grupos','I','SENEGAL','IRAK',NULL,NULL,'2026-06-26','14:00:00','pendiente'),

-- Grupo J
('grupos','J','ARGENTINA','ARGELIA',NULL,NULL,'2026-06-16','20:00:00','pendiente'),
('grupos','J','AUSTRIA','JORDANIA',NULL,NULL,'2026-06-16','23:00:00','pendiente'),
('grupos','J','ARGENTINA','AUSTRIA',NULL,NULL,'2026-06-22','12:00:00','pendiente'),
('grupos','J','JORDANIA','ARGELIA',NULL,NULL,'2026-06-22','22:00:00','pendiente'),
('grupos','J','ARGELIA','AUSTRIA',NULL,NULL,'2026-06-27','21:00:00','pendiente'),
('grupos','J','JORDANIA','ARGENTINA',NULL,NULL,'2026-06-27','21:00:00','pendiente'),

-- Grupo K
('grupos','K','PORTUGAL','RD CONGO',NULL,NULL,'2026-06-17','12:00:00','pendiente'),
('grupos','K','UZBEKISTÁN','COLOMBIA',NULL,NULL,'2026-06-17','21:00:00','pendiente'),
('grupos','K','PORTUGAL','UZBEKISTÁN',NULL,NULL,'2026-06-23','12:00:00','pendiente'),
('grupos','K','COLOMBIA','RD CONGO',NULL,NULL,'2026-06-23','21:00:00','pendiente'),
('grupos','K','COLOMBIA','PORTUGAL',NULL,NULL,'2026-06-27','18:30:00','pendiente'),
('grupos','K','RD CONGO','UZBEKISTÁN',NULL,NULL,'2026-06-27','18:30:00','pendiente'),

-- Grupo L
('grupos','L','INGLATERRA','CROACIA',NULL,NULL,'2026-06-17','15:00:00','pendiente'),
('grupos','L','GHANA','PANAMÁ',NULL,NULL,'2026-06-17','18:00:00','pendiente'),
('grupos','L','INGLATERRA','GHANA',NULL,NULL,'2026-06-23','15:00:00','pendiente'),
('grupos','L','PANAMÁ','CROACIA',NULL,NULL,'2026-06-23','18:00:00','pendiente'),
('grupos','L','PANAMÁ','INGLATERRA',NULL,NULL,'2026-06-27','16:00:00','pendiente'),
('grupos','L','CROACIA','GHANA',NULL,NULL,'2026-06-27','16:00:00','pendiente');

-- Selecciones con su bandera (flagcdn.com) y grupo.
INSERT INTO equipos (nombre, bandera_url, grupo) VALUES

-- Grupo A
('MÉXICO', 'https://flagcdn.com/w80/mx.png', 'A'),
('SUDÁFRICA', 'https://flagcdn.com/w80/za.png', 'A'),
('COREA DEL SUR', 'https://flagcdn.com/w80/kr.png', 'A'),
('REPUBLICA CHECA', 'https://flagcdn.com/w80/cz.png', 'A'),

-- Grupo B
('CANADÁ', 'https://flagcdn.com/w80/ca.png', 'B'),
('QATAR', 'https://flagcdn.com/w80/qa.png', 'B'),
('SUIZA', 'https://flagcdn.com/w80/ch.png', 'B'),
('BOSNIA-HERZEGOVINA', 'https://flagcdn.com/w80/ba.png', 'B'),

-- Grupo C
('BRASIL', 'https://flagcdn.com/w80/br.png', 'C'),
('MARRUECOS', 'https://flagcdn.com/w80/ma.png', 'C'),
('HAITÍ', 'https://flagcdn.com/w80/ht.png', 'C'),
('ESCOCIA', 'https://flagcdn.com/w80/gb-sct.png', 'C'),

-- Grupo D
('EE.UU.', 'https://flagcdn.com/w80/us.png', 'D'),
('PARAGUAY', 'https://flagcdn.com/w80/py.png', 'D'),
('AUSTRALIA', 'https://flagcdn.com/w80/au.png', 'D'),
('TURQUÍA', 'https://flagcdn.com/w80/tr.png', 'D'),

-- Grupo E
('ALEMANIA', 'https://flagcdn.com/w80/de.png', 'E'),
('CURAZAO', 'https://flagcdn.com/w80/cw.png', 'E'),
('COSTA DE MARFIL', 'https://flagcdn.com/w80/ci.png', 'E'),
('ECUADOR', 'https://flagcdn.com/w80/ec.png', 'E'),

-- Grupo F
('PAÍSES BAJOS', 'https://flagcdn.com/w80/nl.png', 'F'),
('JAPÓN', 'https://flagcdn.com/w80/jp.png', 'F'),
('TÚNEZ', 'https://flagcdn.com/w80/tn.png', 'F'),
('SUECIA', 'https://flagcdn.com/w80/se.png', 'F'),

-- Grupo G
('BÉLGICA', 'https://flagcdn.com/w80/be.png', 'G'),
('EGIPTO', 'https://flagcdn.com/w80/eg.png', 'G'),
('IRÁN', 'https://flagcdn.com/w80/ir.png', 'G'),
('NUEVA ZELANDA', 'https://flagcdn.com/w80/nz.png', 'G'),

-- Grupo H
('ESPAÑA', 'https://flagcdn.com/w80/es.png', 'H'),
('CABO VERDE', 'https://flagcdn.com/w80/cv.png', 'H'),
('ARABIA SAUDITA', 'https://flagcdn.com/w80/sa.png', 'H'),
('URUGUAY', 'https://flagcdn.com/w80/uy.png', 'H'),

-- Grupo I
('FRANCIA', 'https://flagcdn.com/w80/fr.png', 'I'),
('SENEGAL', 'https://flagcdn.com/w80/sn.png', 'I'),
('NORUEGA', 'https://flagcdn.com/w80/no.png', 'I'),
('IRAK', 'https://flagcdn.com/w80/iq.png', 'I'),

-- Grupo J
('ARGENTINA', 'https://flagcdn.com/w80/ar.png', 'J'),
('ARGELIA', 'https://flagcdn.com/w80/dz.png', 'J'),
('AUSTRIA', 'https://flagcdn.com/w80/at.png', 'J'),
('JORDANIA', 'https://flagcdn.com/w80/jo.png', 'J'),

-- Grupo K
('PORTUGAL', 'https://flagcdn.com/w80/pt.png', 'K'),
('UZBEKISTÁN', 'https://flagcdn.com/w80/uz.png', 'K'),
('COLOMBIA', 'https://flagcdn.com/w80/co.png', 'K'),
('RD CONGO', 'https://flagcdn.com/w80/cd.png', 'K'),

-- Grupo L
('INGLATERRA', 'https://flagcdn.com/w80/gb-eng.png', 'L'),
('CROACIA', 'https://flagcdn.com/w80/hr.png', 'L'),
('GHANA', 'https://flagcdn.com/w80/gh.png', 'L'),
('PANAMÁ', 'https://flagcdn.com/w80/pa.png', 'L');


-- =====================================================================
-- 4. DATOS DE PRUEBA (solo para entornos locales)
-- =====================================================================

-- Trabajador de ejemplo habilitado para registrarse.
INSERT INTO trabajador (nombre1, apellido1, correo) VALUES
('Usuario', 'Prueba', 'usuario.prueba@fesancho.example.com');

-- Usuario administrador.
-- La aplicación valida las contraseñas con werkzeug.security, por lo que
-- el campo "password" debe contener un hash, nunca texto plano. Para generarlo:
--
--   python -c "from werkzeug.security import generate_password_hash; print(generate_password_hash('TuContraseña'))"
--
-- Reemplace <HASH_GENERADO> por el resultado y descomente la sentencia:
--
-- INSERT INTO usuarios_registrados (nombre1, apellido1, correo, cedula, password, telefono, rol)
-- VALUES ('Admin', 'Sistema', 'admin@fesancho.example.com', '1000000000', '<HASH_GENERADO>', '3000000000', 'admin');


-- =====================================================================
-- 5. PROCEDIMIENTOS ALMACENADOS
-- =====================================================================

DELIMITER $$

-- Calcula los puntos de todas las apuestas de un partido jugado:
-- 3 puntos por marcador exacto, 1 por acertar ganador o empate, 0 en otro caso.
DROP PROCEDURE IF EXISTS calcular_puntos_apuestas$$
CREATE PROCEDURE calcular_puntos_apuestas(IN p_partido_id INT)
BEGIN
    UPDATE apuestas a
    INNER JOIN partidos p ON a.partido_id = p.id
    SET a.puntos =
        CASE
            WHEN a.prediccion_goles_a = p.goles_a
             AND a.prediccion_goles_b = p.goles_b
            THEN 3
            WHEN (a.prediccion_goles_a > a.prediccion_goles_b AND p.goles_a > p.goles_b)
              OR (a.prediccion_goles_a < a.prediccion_goles_b AND p.goles_a < p.goles_b)
              OR (a.prediccion_goles_a = a.prediccion_goles_b AND p.goles_a = p.goles_b)
            THEN 1
            ELSE 0
        END
    WHERE a.partido_id = p_partido_id
      AND p.estado = 'jugado'
      AND p.goles_a IS NOT NULL
      AND p.goles_b IS NOT NULL;
END$$

-- Calcula los puntos del podio con base en el último podio oficial registrado:
-- campeón 30, subcampeón 20, tercer puesto 10 y bonificación de 20 por acertar los tres.
DROP PROCEDURE IF EXISTS calcular_puntos_podio$$
CREATE PROCEDURE calcular_puntos_podio()
BEGIN
    DECLARE ultimo_podio INT;

    SELECT id INTO ultimo_podio
    FROM podio_real
    ORDER BY id DESC
    LIMIT 1;

    UPDATE apuestas_podio ap
    JOIN podio_real pr ON pr.id = ultimo_podio
    SET ap.puntos =
          (CASE WHEN ap.campeon = pr.campeon THEN 30 ELSE 0 END
         + CASE WHEN ap.subcampeon = pr.subcampeon THEN 20 ELSE 0 END
         + CASE WHEN ap.tercer_puesto = pr.tercer_puesto THEN 10 ELSE 0 END
         + CASE
              WHEN ap.campeon = pr.campeon
               AND ap.subcampeon = pr.subcampeon
               AND ap.tercer_puesto = pr.tercer_puesto
              THEN 20 ELSE 0 END)
    WHERE ap.id > 0;  -- Compatible con el modo seguro de actualización de MySQL
END$$

-- Devuelve la clasificación general de los usuarios.
DROP PROCEDURE IF EXISTS obtener_ranking_usuarios$$
CREATE PROCEDURE obtener_ranking_usuarios()
BEGIN
    SELECT
        ROW_NUMBER() OVER (ORDER BY total_puntos DESC) AS posicion,
        u.id,
        CONCAT(u.nombre1, ' ', u.apellido1) AS nombre_completo,
        u.correo,
        COALESCE(SUM(a.puntos), 0) AS puntos_partidos,
        COALESCE(MAX(ap.puntos), 0) AS puntos_podio,
        COALESCE(SUM(a.puntos), 0) + COALESCE(MAX(ap.puntos), 0) AS total_puntos
    FROM usuarios_registrados u
    LEFT JOIN apuestas a ON a.usuario_id = u.id
    LEFT JOIN apuestas_podio ap ON ap.usuario_id = u.id
    GROUP BY u.id
    ORDER BY total_puntos DESC;
END$$


-- =====================================================================
-- 6. TRIGGERS DE CÁLCULO DE PUNTOS
-- =====================================================================

-- Recalcula los puntos de un partido cuando se registra su resultado.
DROP TRIGGER IF EXISTS trigger_calcular_apuestas$$
CREATE TRIGGER trigger_calcular_apuestas
AFTER UPDATE ON partidos
FOR EACH ROW
BEGIN
    IF NEW.estado = 'jugado'
       AND NEW.goles_a IS NOT NULL
       AND NEW.goles_b IS NOT NULL
    THEN
        CALL calcular_puntos_apuestas(NEW.id);
    END IF;
END$$

-- Recalcula los puntos del podio al registrar el podio oficial.
DROP TRIGGER IF EXISTS trigger_calcular_podio_insert$$
CREATE TRIGGER trigger_calcular_podio_insert
AFTER INSERT ON podio_real
FOR EACH ROW
BEGIN
    CALL calcular_puntos_podio();
END$$

-- Recalcula los puntos del podio al corregir el podio oficial.
DROP TRIGGER IF EXISTS trigger_calcular_podio_update$$
CREATE TRIGGER trigger_calcular_podio_update
AFTER UPDATE ON podio_real
FOR EACH ROW
BEGIN
    CALL calcular_puntos_podio();
END$$

DELIMITER ;


-- =====================================================================
-- 7. ÍNDICES Y VISTAS
-- =====================================================================

CREATE INDEX idx_apuestas_usuario ON apuestas(usuario_id);
CREATE INDEX idx_apuestas_partido ON apuestas(partido_id);
CREATE INDEX idx_partidos_estado ON partidos(estado);
CREATE INDEX idx_apuestas_podio_usuario ON apuestas_podio(usuario_id);

-- Puntaje consolidado por usuario (partidos + podio).
CREATE OR REPLACE VIEW vista_puntos_usuario AS
SELECT
    u.id,
    CONCAT(u.nombre1, ' ', u.apellido1) AS nombre_completo,
    u.correo,
    COALESCE(pp.puntos_partidos, 0) AS puntos_partidos,
    COALESCE(pod.puntos_podio, 0) AS puntos_podio,
    COALESCE(pp.puntos_partidos, 0) + COALESCE(pod.puntos_podio, 0) AS total_puntos
FROM usuarios_registrados u
LEFT JOIN (
    SELECT usuario_id, SUM(puntos) AS puntos_partidos
    FROM apuestas
    GROUP BY usuario_id
) pp ON u.id = pp.usuario_id
LEFT JOIN (
    SELECT usuario_id, puntos AS puntos_podio
    FROM apuestas_podio
) pod ON u.id = pod.usuario_id;


-- =====================================================================
-- 8. TRIGGERS DE REGLAS DE NEGOCIO
-- =====================================================================

DELIMITER $$

-- Cierra la predicción del podio el 11 de junio de 2026 a las 06:00 (hora Colombia).
DROP TRIGGER IF EXISTS bloquear_apuestas_podio_fecha$$
CREATE TRIGGER bloquear_apuestas_podio_fecha
BEFORE INSERT ON apuestas_podio
FOR EACH ROW
BEGIN
    IF NOW() >= '2026-06-11 06:00:00' THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Las apuestas de podio están cerradas desde el 11 de junio a las 06:00 AM (hora Colombia)';
    END IF;
END$$

-- Impide registrar pronósticos a partir de una hora antes del partido.
DROP TRIGGER IF EXISTS bloquear_apuestas_1h$$
CREATE TRIGGER bloquear_apuestas_1h
BEFORE INSERT ON apuestas
FOR EACH ROW
BEGIN
    DECLARE fechaPartido DATETIME;

    SELECT TIMESTAMP(fecha, hora)
    INTO fechaPartido
    FROM partidos
    WHERE id = NEW.partido_id;

    IF NOW() >= DATE_SUB(fechaPartido, INTERVAL 1 HOUR) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Las predicciones se cerraron 1 hora antes del inicio del partido';
    END IF;
END$$

-- Impide modificar pronósticos a partir de una hora antes del partido.
-- Solo se valida cuando cambia el marcador pronosticado, de modo que el
-- cálculo automático de puntos (que actualiza la columna "puntos") no se bloquee.
DROP TRIGGER IF EXISTS bloquear_update_apuestas_1h$$
CREATE TRIGGER bloquear_update_apuestas_1h
BEFORE UPDATE ON apuestas
FOR EACH ROW
BEGIN
    DECLARE fechaPartido DATETIME;

    SELECT TIMESTAMP(fecha, hora)
    INTO fechaPartido
    FROM partidos
    WHERE id = NEW.partido_id;

    IF (NEW.prediccion_goles_a <> OLD.prediccion_goles_a
        OR NEW.prediccion_goles_b <> OLD.prediccion_goles_b)
       AND NOW() >= DATE_SUB(fechaPartido, INTERVAL 1 HOUR) THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'No se pueden modificar predicciones 1 hora antes del partido';
    END IF;
END$$

DELIMITER ;
