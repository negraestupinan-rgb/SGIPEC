package co.sgipec.dao;

import co.sgipec.db.ConexionDB;
import co.sgipec.model.Proveedor;
import co.sgipec.model.Proveedor.EstadoProveedor;

import java.sql.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * ProveedorDAO - Clase de acceso a datos para la entidad Proveedor.
 * Implementa las operaciones CRUD sobre la tabla `proveedores`
 * de la base de datos sistema_carcelario mediante JDBC.
 *
 * @author Heydi Estupiñan Estupiñán
 * @version 1.0
 */
public class ProveedorDAO implements IBaseDAO<Proveedor, Integer> {

    // ─── Referencia a la conexión JDBC ────────────────────────────────────────────
    private final Connection conexion;

    // ─── Sentencias SQL ───────────────────────────────────────────────────────────
    private static final String SQL_INSERTAR =
            "INSERT INTO proveedores (cedula, nombre, empresa, email, telefono, estado) "
          + "VALUES (?, ?, ?, ?, ?, ?)";

    private static final String SQL_CONSULTAR_POR_ID =
            "SELECT id_proveedor, cedula, nombre, empresa, email, telefono, estado, fecha_registro "
          + "FROM proveedores WHERE id_proveedor = ?";

    private static final String SQL_CONSULTAR_POR_CEDULA =
            "SELECT id_proveedor, cedula, nombre, empresa, email, telefono, estado, fecha_registro "
          + "FROM proveedores WHERE cedula = ?";

    private static final String SQL_CONSULTAR_TODOS =
            "SELECT id_proveedor, cedula, nombre, empresa, email, telefono, estado, fecha_registro "
          + "FROM proveedores ORDER BY nombre ASC";

    private static final String SQL_ACTUALIZAR =
            "UPDATE proveedores SET cedula = ?, nombre = ?, empresa = ?, "
          + "email = ?, telefono = ?, estado = ? WHERE id_proveedor = ?";

    private static final String SQL_ELIMINAR =
            "DELETE FROM proveedores WHERE id_proveedor = ?";

    private static final String SQL_BUSCAR_POR_NOMBRE =
            "SELECT id_proveedor, cedula, nombre, empresa, email, telefono, estado, fecha_registro "
          + "FROM proveedores WHERE nombre LIKE ? ORDER BY nombre ASC";

    // ─── Constructor ──────────────────────────────────────────────────────────────

    public ProveedorDAO() {
        this.conexion = ConexionDB.getInstancia().getConexion();
    }

    // ─── CRUD ─────────────────────────────────────────────────────────────────────

    /**
     * Inserta un nuevo proveedor en la base de datos.
     *
     * @param proveedor Objeto Proveedor a registrar
     * @return true si se insertó correctamente
     */
    @Override
    public boolean insertar(Proveedor proveedor) {
        try (PreparedStatement ps = conexion.prepareStatement(
                SQL_INSERTAR, Statement.RETURN_GENERATED_KEYS)) {

            ps.setString(1, proveedor.getCedula());
            ps.setString(2, proveedor.getNombre());
            ps.setString(3, proveedor.getEmpresa());
            ps.setString(4, proveedor.getEmail());
            ps.setString(5, proveedor.getTelefono());
            ps.setString(6, proveedor.getEstado() != null
                    ? proveedor.getEstado().name()
                    : EstadoProveedor.Pendiente.name());

            int filasAfectadas = ps.executeUpdate();

            if (filasAfectadas > 0) {
                try (ResultSet keys = ps.getGeneratedKeys()) {
                    if (keys.next()) {
                        proveedor.setIdProveedor(keys.getInt(1));
                    }
                }
                System.out.println("[ProveedorDAO] Proveedor insertado: " + proveedor.getNombre());
                return true;
            }

        } catch (SQLException e) {
            System.err.println("[ProveedorDAO] Error al insertar proveedor: " + e.getMessage());
        }
        return false;
    }

    /**
     * Consulta un proveedor por su ID primario.
     *
     * @param id Identificador del proveedor
     * @return Proveedor encontrado o null
     */
    @Override
    public Proveedor consultarPorId(Integer id) {
        try (PreparedStatement ps = conexion.prepareStatement(SQL_CONSULTAR_POR_ID)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapearProveedor(rs);
                }
            }
        } catch (SQLException e) {
            System.err.println("[ProveedorDAO] Error al consultar por ID: " + e.getMessage());
        }
        return null;
    }

    /**
     * Consulta un proveedor por su número de cédula.
     *
     * @param cedula Cédula única del proveedor
     * @return Proveedor encontrado o null
     */
    public Proveedor consultarPorCedula(String cedula) {
        try (PreparedStatement ps = conexion.prepareStatement(SQL_CONSULTAR_POR_CEDULA)) {
            ps.setString(1, cedula);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapearProveedor(rs);
                }
            }
        } catch (SQLException e) {
            System.err.println("[ProveedorDAO] Error al consultar por cédula: " + e.getMessage());
        }
        return null;
    }

    /**
     * Retorna la lista completa de proveedores registrados.
     *
     * @return Lista de proveedores ordenada por nombre
     */
    @Override
    public List<Proveedor> consultarTodos() {
        List<Proveedor> lista = new ArrayList<>();
        try (PreparedStatement ps = conexion.prepareStatement(SQL_CONSULTAR_TODOS);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                lista.add(mapearProveedor(rs));
            }
        } catch (SQLException e) {
            System.err.println("[ProveedorDAO] Error al consultar todos: " + e.getMessage());
        }
        return lista;
    }

    /**
     * Busca proveedores cuyo nombre contenga el texto indicado (búsqueda parcial).
     *
     * @param nombre Fragmento del nombre a buscar
     * @return Lista de proveedores que coinciden
     */
    public List<Proveedor> buscarPorNombre(String nombre) {
        List<Proveedor> lista = new ArrayList<>();
        try (PreparedStatement ps = conexion.prepareStatement(SQL_BUSCAR_POR_NOMBRE)) {
            ps.setString(1, "%" + nombre + "%");
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    lista.add(mapearProveedor(rs));
                }
            }
        } catch (SQLException e) {
            System.err.println("[ProveedorDAO] Error en búsqueda por nombre: " + e.getMessage());
        }
        return lista;
    }

    /**
     * Actualiza los datos de un proveedor existente.
     *
     * @param proveedor Proveedor con datos actualizados (debe tener idProveedor válido)
     * @return true si la actualización fue exitosa
     */
    @Override
    public boolean actualizar(Proveedor proveedor) {
        try (PreparedStatement ps = conexion.prepareStatement(SQL_ACTUALIZAR)) {
            ps.setString(1, proveedor.getCedula());
            ps.setString(2, proveedor.getNombre());
            ps.setString(3, proveedor.getEmpresa());
            ps.setString(4, proveedor.getEmail());
            ps.setString(5, proveedor.getTelefono());
            ps.setString(6, proveedor.getEstado().name());
            ps.setInt(7, proveedor.getIdProveedor());

            int filasAfectadas = ps.executeUpdate();
            if (filasAfectadas > 0) {
                System.out.println("[ProveedorDAO] Proveedor actualizado: ID=" + proveedor.getIdProveedor());
                return true;
            }

        } catch (SQLException e) {
            System.err.println("[ProveedorDAO] Error al actualizar proveedor: " + e.getMessage());
        }
        return false;
    }

    /**
     * Elimina un proveedor por su identificador primario.
     * (Documentos relacionados se eliminan en cascada por ON DELETE CASCADE)
     *
     * @param id ID del proveedor a eliminar
     * @return true si fue eliminado correctamente
     */
    @Override
    public boolean eliminar(Integer id) {
        try (PreparedStatement ps = conexion.prepareStatement(SQL_ELIMINAR)) {
            ps.setInt(1, id);
            int filasAfectadas = ps.executeUpdate();
            if (filasAfectadas > 0) {
                System.out.println("[ProveedorDAO] Proveedor eliminado: ID=" + id);
                return true;
            }
        } catch (SQLException e) {
            System.err.println("[ProveedorDAO] Error al eliminar proveedor: " + e.getMessage());
        }
        return false;
    }

    // ─── Métodos auxiliares ───────────────────────────────────────────────────────

    /**
     * Mapea una fila del ResultSet a un objeto Proveedor.
     *
     * @param rs ResultSet posicionado en la fila a mapear
     * @return Proveedor con los datos del ResultSet
     * @throws SQLException si ocurre un error al leer el ResultSet
     */
    private Proveedor mapearProveedor(ResultSet rs) throws SQLException {
        Proveedor p = new Proveedor();
        p.setIdProveedor(rs.getInt("id_proveedor"));
        p.setCedula(rs.getString("cedula"));
        p.setNombre(rs.getString("nombre"));
        p.setEmpresa(rs.getString("empresa"));
        p.setEmail(rs.getString("email"));
        p.setTelefono(rs.getString("telefono"));

        String estadoStr = rs.getString("estado");
        if (estadoStr != null) {
            p.setEstado(EstadoProveedor.valueOf(estadoStr));
        }

        Timestamp ts = rs.getTimestamp("fecha_registro");
        if (ts != null) {
            p.setFechaRegistro(ts.toLocalDateTime());
        }

        return p;
    }
}
