-- ============================================================
-- BASE DE DATOS: sistema_carcelario
-- PROYECTO: SGIPEC - Sistema de Gestión de Ingresos de
--           Proveedores en Establecimiento Carcelario
-- AUTOR: Heydi Estupiñan Estupiñán | SENA ADSO 3186650
-- VERSIÓN: 1.0 | Fecha: 2026-03-08
-- ============================================================

CREATE DATABASE IF NOT EXISTS sistema_carcelario
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE sistema_carcelario;

-- ─── TABLA: roles ────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS roles (
    id_rol      INT          NOT NULL AUTO_INCREMENT,
    nombre_rol  VARCHAR(50)  NOT NULL UNIQUE,
    descripcion VARCHAR(200),
    CONSTRAINT pk_roles PRIMARY KEY (id_rol)
);

-- ─── TABLA: usuarios ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS usuarios (
    id_usuario     INT          NOT NULL AUTO_INCREMENT,
    nombre         VARCHAR(100) NOT NULL,
    email          VARCHAR(100) NOT NULL UNIQUE,
    contrasena     VARCHAR(255) NOT NULL,
    id_rol         INT          NOT NULL,
    activo         TINYINT(1)   NOT NULL DEFAULT 1,
    fecha_creacion DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_usuarios  PRIMARY KEY (id_usuario),
    CONSTRAINT fk_usr_rol   FOREIGN KEY (id_rol)
        REFERENCES roles(id_rol)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

-- ─── TABLA: proveedores ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS proveedores (
    id_proveedor   INT          NOT NULL AUTO_INCREMENT,
    cedula         VARCHAR(20)  NOT NULL UNIQUE,
    nombre         VARCHAR(100) NOT NULL,
    empresa        VARCHAR(150),
    email          VARCHAR(100) NOT NULL UNIQUE,
    telefono       VARCHAR(20),
    estado         ENUM('Activo','Inactivo','Pendiente') NOT NULL DEFAULT 'Pendiente',
    fecha_registro DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_proveedores PRIMARY KEY (id_proveedor)
);

-- ─── TABLA: documentos ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS documentos (
    id_documento   INT          NOT NULL AUTO_INCREMENT,
    id_proveedor   INT          NOT NULL,
    tipo_doc       ENUM('Cedula','RUT','Certificacion','Otro') NOT NULL,
    nombre_archivo VARCHAR(255) NOT NULL,
    formato        ENUM('PDF','JPG','PNG') NOT NULL,
    tamano_kb      INT          NOT NULL,
    checksum       VARCHAR(64)  NOT NULL UNIQUE,
    verificado     TINYINT(1)   NOT NULL DEFAULT 0,
    fecha_carga    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_documentos     PRIMARY KEY (id_documento),
    CONSTRAINT fk_doc_proveedor  FOREIGN KEY (id_proveedor)
        REFERENCES proveedores(id_proveedor)
        ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT chk_tamano        CHECK (tamano_kb <= 10240)
);

-- ─── TABLA: permisos_ingreso ─────────────────────────────────
CREATE TABLE IF NOT EXISTS permisos_ingreso (
    id_permiso       INT         NOT NULL AUTO_INCREMENT,
    id_proveedor     INT         NOT NULL,
    id_usuario       INT         NOT NULL,
    codigo_permiso   VARCHAR(50) NOT NULL UNIQUE,
    fecha_visita     DATE        NOT NULL,
    hora_visita      TIME        NOT NULL,
    estado           ENUM('Generado','Usado','Anulado') NOT NULL DEFAULT 'Generado',
    fecha_generacion DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT pk_permisos      PRIMARY KEY (id_permiso),
    CONSTRAINT fk_per_proveedor FOREIGN KEY (id_proveedor)
        REFERENCES proveedores(id_proveedor)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_per_usuario   FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT uq_permiso_dia   UNIQUE (id_proveedor, fecha_visita)
);

-- ─── TABLA: solicitudes ──────────────────────────────────────
CREATE TABLE IF NOT EXISTS solicitudes (
    id_solicitud        INT       NOT NULL AUTO_INCREMENT,
    id_proveedor        INT       NOT NULL,
    id_usuario          INT       NOT NULL,
    estado              ENUM('Pendiente','En Revision','Aprobado','Rechazado') NOT NULL DEFAULT 'Pendiente',
    observaciones       TEXT,
    fecha_solicitud     DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,
    fecha_actualizacion DATETIME  ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT pk_solicitudes    PRIMARY KEY (id_solicitud),
    CONSTRAINT fk_sol_proveedor  FOREIGN KEY (id_proveedor)
        REFERENCES proveedores(id_proveedor)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_sol_usuario    FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

-- ─── TABLA: historial_ingresos ───────────────────────────────
CREATE TABLE IF NOT EXISTS historial_ingresos (
    id_historial        INT      NOT NULL AUTO_INCREMENT,
    id_permiso          INT      NOT NULL,
    id_usuario          INT      NOT NULL,
    fecha_ingreso       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    productos_ingresados TEXT,
    observaciones       TEXT,
    CONSTRAINT pk_historial      PRIMARY KEY (id_historial),
    CONSTRAINT fk_his_permiso    FOREIGN KEY (id_permiso)
        REFERENCES permisos_ingreso(id_permiso)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_his_usuario    FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario)
        ON UPDATE CASCADE ON DELETE RESTRICT
);

-- ─── TABLA: notificaciones ───────────────────────────────────
CREATE TABLE IF NOT EXISTS notificaciones (
    id_notificacion INT        NOT NULL AUTO_INCREMENT,
    id_usuario      INT        NOT NULL,
    id_solicitud    INT,
    tipo            ENUM('Email','SMS','Sistema') NOT NULL,
    mensaje         TEXT       NOT NULL,
    enviado         TINYINT(1) NOT NULL DEFAULT 0,
    fecha_envio     DATETIME,
    intentos        INT        NOT NULL DEFAULT 0,
    CONSTRAINT pk_notificaciones  PRIMARY KEY (id_notificacion),
    CONSTRAINT fk_not_usuario     FOREIGN KEY (id_usuario)
        REFERENCES usuarios(id_usuario)
        ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT fk_not_solicitud   FOREIGN KEY (id_solicitud)
        REFERENCES solicitudes(id_solicitud)
        ON UPDATE CASCADE ON DELETE SET NULL
);

-- ─── DATOS INICIALES ─────────────────────────────────────────
INSERT IGNORE INTO roles (nombre_rol, descripcion) VALUES
    ('Guardia',               'Guardia de seguridad encargado del control de ingreso'),
    ('Supervisor',            'Supervisa y aprueba solicitudes de ingreso'),
    ('Personal Administrativo','Gestiona el sistema y los usuarios'),
    ('Director',              'Máxima autoridad del establecimiento');

INSERT IGNORE INTO usuarios (nombre, email, contrasena, id_rol) VALUES
    ('Administrador SGIPEC', 'admin@sgipec.gov.co', 'Admin2024*', 3);

-- ─── FIN DEL SCRIPT ──────────────────────────────────────────
