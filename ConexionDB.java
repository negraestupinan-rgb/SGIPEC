package co.sgipec.db;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

/**
 * ConexionDB - Clase Singleton para gestionar la conexión JDBC con MySQL.
 * Proyecto: SGIPEC - Sistema de Gestión de Ingresos de Proveedores en Establecimiento Carcelario.
 *
 * @author Heydi Estupiñan Estupiñán
 * @version 1.0
 */
public class ConexionDB {

    // ─── Constantes de configuración ────────────────────────────────────────────
    private static final String URL      = "jdbc:mysql://localhost:3306/sistema_carcelario"
                                         + "?useSSL=false&serverTimezone=America/Bogota"
                                         + "&allowPublicKeyRetrieval=true";
    private static final String USUARIO  = "root";
    private static final String PASSWORD = "root";
    private static final String DRIVER   = "com.mysql.cj.jdbc.Driver";

    // ─── Instancia Singleton ─────────────────────────────────────────────────────
    private static ConexionDB instancia;
    private Connection conexion;

    // ─── Constructor privado ─────────────────────────────────────────────────────
    private ConexionDB() {
        try {
            Class.forName(DRIVER);
            this.conexion = DriverManager.getConnection(URL, USUARIO, PASSWORD);
            System.out.println("[SGIPEC] ✔ Conexión establecida con sistema_carcelario.");
        } catch (ClassNotFoundException e) {
            throw new RuntimeException("[SGIPEC] ERROR: Driver MySQL no encontrado. " + e.getMessage());
        } catch (SQLException e) {
            throw new RuntimeException("[SGIPEC] ERROR: No se pudo conectar a la base de datos. " + e.getMessage());
        }
    }

    /**
     * Retorna la única instancia de ConexionDB (Singleton thread-safe).
     *
     * @return instancia de ConexionDB
     */
    public static synchronized ConexionDB getInstancia() {
        if (instancia == null || estaDesconectado()) {
            instancia = new ConexionDB();
        }
        return instancia;
    }

    /**
     * Retorna el objeto Connection activo.
     *
     * @return java.sql.Connection
     */
    public Connection getConexion() {
        return conexion;
    }

    /**
     * Verifica si la conexión actual está cerrada o es nula.
     */
    private static boolean estaDesconectado() {
        try {
            return instancia.conexion == null || instancia.conexion.isClosed();
        } catch (SQLException e) {
            return true;
        }
    }

    /**
     * Cierra la conexión activa con la base de datos.
     */
    public void cerrarConexion() {
        try {
            if (conexion != null && !conexion.isClosed()) {
                conexion.close();
                System.out.println("[SGIPEC] Conexión cerrada.");
            }
        } catch (SQLException e) {
            System.err.println("[SGIPEC] Error al cerrar la conexión: " + e.getMessage());
        }
    }
}
