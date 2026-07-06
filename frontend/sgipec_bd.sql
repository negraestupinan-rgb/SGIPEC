-- ======================================================================
-- SGIPEC — Script de creación de base de datos MySQL
-- ======================================================================
-- Proyecto  : Sistema de Gestión de Ingresos de Proveedores
--             en Establecimiento Carcelario (SGIPEC)
-- Autora    : Heydi Estupiñan Estupiñán — SENA ADSO Ficha 3186650
-- Motor BD  : MySQL 8.0+
-- Versión   : 1.0.0
-- Fecha     : 2026
--
-- Tablas del sistema (8):
--   1. roles
--   2. usuarios
--   3. proveedores
--   4. documentos
--   5. permisos_ingreso
--   6. solicitudes
--   7. historial_ingresos
--   8. notificaciones
-- ======================================================================

-- Crear y seleccionar la base de datos
CREATE DATABASE IF NOT EXISTS sgipec
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_spanish_ci;

USE sgipec;

-- ─────────────────────────────────────────────────────────────────────
-- TABLA 1: roles
-- Catálogo de roles del sistema (Admin, Guardia, Operador)
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS roles (
  id_rol      INT           NOT NULL AUTO_INCREMENT,
  nombre      VARCHAR(50)   NOT NULL,
  descripcion VARCHAR(200)  DEFAULT NULL,
  activo      TINYINT(1)    NOT NULL DEFAULT 1,
  CONSTRAINT pk_roles PRIMARY KEY (id_rol),
  CONSTRAINT uq_roles_nombre UNIQUE (nombre)
) ENGINE=InnoDB COMMENT='Catálogo de roles del sistema SGIPEC';

-- Datos iniciales de roles
INSERT INTO roles (nombre, descripcion) VALUES
  ('Administrador',       'Acceso total al sistema'),
  ('Guardia de Control',  'Gestión de ingresos y validación en puerta'),
  ('Operador de Ingresos','Registro y seguimiento de solicitudes');

-- ─────────────────────────────────────────────────────────────────────
-- TABLA 2: usuarios
-- Usuarios del sistema con su rol asignado
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS usuarios (
  id_usuario  INT           NOT NULL AUTO_INCREMENT,
  nombre      VARCHAR(100)  NOT NULL,
  email       VARCHAR(150)  NOT NULL,
  password    VARCHAR(255)  NOT NULL COMMENT 'Hash bcrypt',
  id_rol      INT           NOT NULL,
  activo      TINYINT(1)    NOT NULL DEFAULT 1,
  fecha_crea  TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_mod   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
                                       ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT pk_usuarios PRIMARY KEY (id_usuario),
  CONSTRAINT uq_usuarios_email UNIQUE (email),
  CONSTRAINT fk_usuarios_rol
    FOREIGN KEY (id_rol) REFERENCES roles(id_rol)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB COMMENT='Usuarios del sistema SGIPEC';

-- ─────────────────────────────────────────────────────────────────────
-- TABLA 3: proveedores
-- Empresas externas autorizadas para ingresar al establecimiento
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS proveedores (
  id_proveedor INT          NOT NULL AUTO_INCREMENT,
  nit          VARCHAR(20)  NOT NULL COMMENT 'NIT con dígito verificador',
  razon_social VARCHAR(150) NOT NULL,
  tipo_servicio VARCHAR(60) NOT NULL,
  contacto     VARCHAR(100) DEFAULT NULL,
  telefono     VARCHAR(20)  DEFAULT NULL,
  email        VARCHAR(150) DEFAULT NULL,
  activo       TINYINT(1)   NOT NULL DEFAULT 1,
  fecha_crea   TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_proveedores PRIMARY KEY (id_proveedor),
  CONSTRAINT uq_proveedores_nit UNIQUE (nit)
) ENGINE=InnoDB COMMENT='Proveedores registrados en el SGIPEC';

-- Datos de muestra
INSERT INTO proveedores (nit, razon_social, tipo_servicio, contacto, telefono, activo) VALUES
  ('900123456-1', 'AlimentosCorp S.A.S',    'Alimentación',  'Luis Mora',   '3201234567', 1),
  ('800987654-3', 'MantenimientoPro Ltda.', 'Mantenimiento', 'Ana Torres',  '3119876543', 1),
  ('901555333-2', 'SaludIntegral S.A.',     'Salud',         'Pedro Ríos',  '3004561234', 1),
  ('700111222-5', 'SuministrosTech Ltda.',  'Suministros',   'Carla López', '3175559876', 0);

-- ─────────────────────────────────────────────────────────────────────
-- TABLA 4: documentos
-- Documentos de identidad de los visitantes
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS documentos (
  id_documento  INT          NOT NULL AUTO_INCREMENT,
  tipo_doc      ENUM(
    'Cédula de Ciudadanía',
    'Pasaporte',
    'Cédula de Extranjería'
  )                          NOT NULL,
  numero_doc    VARCHAR(30)  NOT NULL,
  nombre_titular VARCHAR(120) NOT NULL,
  fecha_exp     DATE         DEFAULT NULL COMMENT 'Fecha de expedición',
  CONSTRAINT pk_documentos PRIMARY KEY (id_documento),
  CONSTRAINT uq_documentos UNIQUE (tipo_doc, numero_doc)
) ENGINE=InnoDB COMMENT='Documentos de identidad de visitantes';

-- ─────────────────────────────────────────────────────────────────────
-- TABLA 5: permisos_ingreso
-- Permisos otorgados o denegados para cada solicitud
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS permisos_ingreso (
  id_permiso    INT          NOT NULL AUTO_INCREMENT,
  id_solicit    INT          NOT NULL,
  estado        ENUM('pendiente','aprobado','rechazado','vencido')
                             NOT NULL DEFAULT 'pendiente',
  aprobado_por  VARCHAR(100) DEFAULT NULL,
  fecha_aprob   TIMESTAMP    DEFAULT NULL,
  observaciones TEXT         DEFAULT NULL,
  CONSTRAINT pk_permisos PRIMARY KEY (id_permiso),
  CONSTRAINT uq_permisos_solicit UNIQUE (id_solicit)
) ENGINE=InnoDB COMMENT='Permisos de ingreso — resultado de cada solicitud';

-- ─────────────────────────────────────────────────────────────────────
-- TABLA 6: solicitudes
-- Solicitudes de ingreso presentadas por los proveedores
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS solicitudes (
  id_solicit    INT          NOT NULL AUTO_INCREMENT,
  id_proveedor  INT          NOT NULL,
  id_documento  INT          NOT NULL,
  motivo        VARCHAR(255) NOT NULL,
  fecha_solicit DATE         NOT NULL DEFAULT (CURRENT_DATE),
  fecha_ingreso DATE         NOT NULL,
  hora_ingreso  TIME         DEFAULT NULL,
  CONSTRAINT pk_solicitudes PRIMARY KEY (id_solicit),
  CONSTRAINT fk_sol_proveedor
    FOREIGN KEY (id_proveedor) REFERENCES proveedores(id_proveedor)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_sol_documento
    FOREIGN KEY (id_documento) REFERENCES documentos(id_documento)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB COMMENT='Solicitudes de ingreso de proveedores al establecimiento';

-- Agregar FK de permisos → solicitudes
ALTER TABLE permisos_ingreso
  ADD CONSTRAINT fk_permisos_solicit
    FOREIGN KEY (id_solicit) REFERENCES solicitudes(id_solicit)
    ON UPDATE CASCADE ON DELETE CASCADE;

-- ─────────────────────────────────────────────────────────────────────
-- TABLA 7: historial_ingresos
-- Registro efectivo de cada entrada y salida de visitantes
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS historial_ingresos (
  id_historial  INT          NOT NULL AUTO_INCREMENT,
  id_solicit    INT          NOT NULL,
  id_guardia    INT          NOT NULL COMMENT 'Usuario guardia que registró',
  hora_entrada  TIME         NOT NULL,
  hora_salida   TIME         DEFAULT NULL,
  fecha_ingreso DATE         NOT NULL DEFAULT (CURRENT_DATE),
  observaciones TEXT         DEFAULT NULL,
  CONSTRAINT pk_historial PRIMARY KEY (id_historial),
  CONSTRAINT fk_hist_solicit
    FOREIGN KEY (id_solicit) REFERENCES solicitudes(id_solicit)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_hist_guardia
    FOREIGN KEY (id_guardia) REFERENCES usuarios(id_usuario)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB COMMENT='Historial de ingresos efectivos al establecimiento';

-- ─────────────────────────────────────────────────────────────────────
-- TABLA 8: notificaciones
-- Alertas automáticas generadas por el sistema
-- ─────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS notificaciones (
  id_notif      INT          NOT NULL AUTO_INCREMENT,
  tipo          ENUM('pend','apro','rech','info')
                             NOT NULL DEFAULT 'info',
  mensaje       VARCHAR(300) NOT NULL,
  id_usuario    INT          DEFAULT NULL COMMENT 'Usuario destinatario (NULL = todos)',
  leida         TINYINT(1)   NOT NULL DEFAULT 0,
  fecha_crea    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT pk_notificaciones PRIMARY KEY (id_notif),
  CONSTRAINT fk_notif_usuario
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id_usuario)
    ON UPDATE CASCADE ON DELETE SET NULL
) ENGINE=InnoDB COMMENT='Notificaciones automáticas del sistema SGIPEC';

-- ─────────────────────────────────────────────────────────────────────
-- VISTA: resumen_solicitudes
-- Facilita reportes sin joins repetitivos en el frontend
-- ─────────────────────────────────────────────────────────────────────
CREATE OR REPLACE VIEW resumen_solicitudes AS
  SELECT
    s.id_solicit,
    p.razon_social    AS proveedor,
    p.tipo_servicio,
    d.nombre_titular  AS visitante,
    d.tipo_doc,
    d.numero_doc,
    s.motivo,
    s.fecha_ingreso,
    s.hora_ingreso,
    pi.estado,
    pi.aprobado_por,
    pi.observaciones
  FROM solicitudes s
  JOIN proveedores     p  ON s.id_proveedor = p.id_proveedor
  JOIN documentos      d  ON s.id_documento = d.id_documento
  JOIN permisos_ingreso pi ON pi.id_solicit  = s.id_solicit;

-- ======================================================================
-- Fin del script SGIPEC — base de datos lista
-- ======================================================================
