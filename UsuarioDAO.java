package co.sgipec.dao;

import co.sgipec.db.ConexionDB;
import co.sgipec.model.Usuario;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

/**
 * UsuarioDAO - Clase de acceso a datos para la entidad Usuario.
 * Implementa las operaciones CRUD sobre la tabla `usuarios`
 * de la base de datos sistema_carcelario mediante JDBC.
 *
 * @author Heydi Estupiñan Estupiñán
 * @version 1.0
 */
public class UsuarioDAO implements IBaseDAO<Usuario, Integer> {

    // ─── Referencia a la conexión JDBC ────────────────────────────────────────────
    private final Connection conexion;

    // ─── Sentencias SQL ───────────────────────────────────────────────────────────
    private static final String SQL_INSERTAR =
            "INSERT INTO usuarios (nombre, email, contrasena, id_rol, activo) VALUES (?, ?, ?, ?, ?)";

    private static final String SQL_CONSULTAR_POR_ID =
            "SELECT u.id_usuario, u.nombre, u.email, u.contrasena, u.id_rol, "
          + "u.activo, u.fecha_creacion, r.nombre_rol "
          + "FROM usuarios u JOIN roles r ON u.id_rol = r.id_rol "
          + "WHERE u.id_usuario = ?";

    private static final String SQL_CONSULTAR_TODOS =
            "SELECT u.id_usuario, u.nombre, u.email, u.contrasena, u.id_rol, "
          + "u.activo, u.fecha_creacion, r.nombre_rol "
          + "FROM usuarios u JOIN roles r ON u.id_rol = r.id_rol "
          + "ORDER BY u.nombre ASC";

    private static final String SQL_CONSULTAR_POR_EMAIL =
            "SELECT u.id_usuario, u.nombre, u.email, u.contrasena, u.id_rol, "
          + "u.activo, u.fecha_creacion, r.nombre_rol "
          + "FROM usuarios u JOIN roles r ON u.id_rol = r.id_rol "
          + "WHERE u.email = ?";

    private static final String SQL_AUTENTICAR =
            "SELECT id_usuario, nombre, email, id_rol, activo "
          + "FROM usuarios WHERE email = ? AND contrasena = ? AND activo = 1";

    private static final String SQL_ACTUALIZAR =
            "UPDATE usuarios SET nombre = ?, email = ?, contrasena = ?, id_rol = ?, activo = ? "
          + "WHERE id_usuario = ?";

    private static final String SQL_ELIMINAR =
            "DELETE FROM usuarios WHERE id_usuario = ?";

    private static final String SQL_CAMBIAR_ESTADO =
            "UPDATE usuarios SET activo = ? WHERE id_usuario = ?";

    // ─── Constructor ──────────────────────────────────────────────────────────────

    public UsuarioDAO() {
        this.conexion = ConexionDB.getInstancia().getConexion();
    }

    // ─── CRUD ─────────────────────────────────────────────────────────────────────

    /**
     * Inserta un nuevo usuario en la base de datos.
     *
     * @param usuario Objeto Usuario a registrar
     * @return true si la inserción fue exitosa
     */
    @Override
    public boolean insertar(Usuario usuario) {
        try (PreparedStatement ps = conexion.prepareStatement(
                SQL_INSERTAR, Statement.RETURN_GENERATED_KEYS)) {

            ps.setString(1, usuario.getNombre());
            ps.setString(2, usuario.getEmail());
            ps.setString(3, usuario.getContrasena());
            ps.setInt(4, usuario.getIdRol());
            ps.setBoolean(5, usuario.isActivo());

            int filasAfectadas = ps.executeUpdate();

            if (filasAfectadas > 0) {
                try (ResultSet keys = ps.getGeneratedKeys()) {
                    if (keys.next()) {
                        usuario.setIdUsuario(keys.getInt(1));
                    }
                }
                System.out.println("[UsuarioDAO] Usuario insertado: " + usuario.getEmail());
                return true;
            }

        } catch (SQLException e) {
            System.err.println("[UsuarioDAO] Error al insertar usuario: " + e.getMessage());
        }
        return false;
    }

    /**
     * Consulta un usuario por su identificador primario.
     *
     * @param id ID del usuario
     * @return Usuario encontrado o null
     */
    @Override
    public Usuario consultarPorId(Integer id) {
        try (PreparedStatement ps = conexion.prepareStatement(SQL_CONSULTAR_POR_ID)) {
            ps.setInt(1, id);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapearUsuario(rs);
                }
            }
        } catch (SQLException e) {
            System.err.println("[UsuarioDAO] Error al consultar por ID: " + e.getMessage());
        }
        return null;
    }

    /**
     * Retorna la lista completa de usuarios con su rol.
     *
     * @return Lista de usuarios
     */
    @Override
    public List<Usuario> consultarTodos() {
        List<Usuario> lista = new ArrayList<>();
        try (PreparedStatement ps = conexion.prepareStatement(SQL_CONSULTAR_TODOS);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) {
                lista.add(mapearUsuario(rs));
            }
        } catch (SQLException e) {
            System.err.println("[UsuarioDAO] Error al consultar todos: " + e.getMessage());
        }
        return lista;
    }

    /**
     * Busca un usuario por su correo electrónico.
     *
     * @param email Correo a buscar
     * @return Usuario encontrado o null
     */
    public Usuario consultarPorEmail(String email) {
        try (PreparedStatement ps = conexion.prepareStatement(SQL_CONSULTAR_POR_EMAIL)) {
            ps.setString(1, email);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapearUsuario(rs);
                }
            }
        } catch (SQLException e) {
            System.err.println("[UsuarioDAO] Error al consultar por email: " + e.getMessage());
        }
        return null;
    }

    /**
     * Verifica las credenciales de un usuario para autenticación.
     *
     * @param email     Correo electrónico
     * @param contrasena Contraseña (debería estar hasheada en producción)
     * @return Usuario autenticado o null si las credenciales son inválidas
     */
    public Usuario autenticar(String email, String contrasena) {
        try (PreparedStatement ps = conexion.prepareStatement(SQL_AUTENTICAR)) {
            ps.setString(1, email);
            ps.setString(2, contrasena);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    Usuario u = new Usuario();
                    u.setIdUsuario(rs.getInt("id_usuario"));
                    u.setNombre(rs.getString("nombre"));
                    u.setEmail(rs.getString("email"));
                    u.setIdRol(rs.getInt("id_rol"));
                    u.setActivo(rs.getBoolean("activo"));
                    return u;
                }
            }
        } catch (SQLException e) {
            System.err.println("[UsuarioDAO] Error de autenticación: " + e.getMessage());
        }
        return null;
    }

    /**
     * Actualiza los datos de un usuario existente.
     *
     * @param usuario Usuario con datos actualizados
     * @return true si la actualización fue exitosa
     */
    @Override
    public boolean actualizar(Usuario usuario) {
        try (PreparedStatement ps = conexion.prepareStatement(SQL_ACTUALIZAR)) {
            ps.setString(1, usuario.getNombre());
            ps.setString(2, usuario.getEmail());
            ps.setString(3, usuario.getContrasena());
            ps.setInt(4, usuario.getIdRol());
            ps.setBoolean(5, usuario.isActivo());
            ps.setInt(6, usuario.getIdUsuario());

            int filasAfectadas = ps.executeUpdate();
            if (filasAfectadas > 0) {
                System.out.println("[UsuarioDAO] Usuario actualizado: ID=" + usuario.getIdUsuario());
                return true;
            }
        } catch (SQLException e) {
            System.err.println("[UsuarioDAO] Error al actualizar usuario: " + e.getMessage());
        }
        return false;
    }

    /**
     * Activa o desactiva un usuario sin eliminarlo físicamente.
     *
     * @param id     ID del usuario
     * @param activo true para activar, false para desactivar
     * @return true si el cambio fue exitoso
     */
    public boolean cambiarEstado(int id, boolean activo) {
        try (PreparedStatement ps = conexion.prepareStatement(SQL_CAMBIAR_ESTADO)) {
            ps.setBoolean(1, activo);
            ps.setInt(2, id);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            System.err.println("[UsuarioDAO] Error al cambiar estado: " + e.getMessage());
        }
        return false;
    }

    /**
     * Elimina físicamente un usuario por su ID.
     * Se recomienda usar cambiarEstado(id, false) para desactivarlo.
     *
     * @param id ID del usuario
     * @return true si fue eliminado
     */
    @Override
    public boolean eliminar(Integer id) {
        try (PreparedStatement ps = conexion.prepareStatement(SQL_ELIMINAR)) {
            ps.setInt(1, id);
            int filasAfectadas = ps.executeUpdate();
            if (filasAfectadas > 0) {
                System.out.println("[UsuarioDAO] Usuario eliminado: ID=" + id);
                return true;
            }
        } catch (SQLException e) {
            System.err.println("[UsuarioDAO] Error al eliminar usuario: " + e.getMessage());
        }
        return false;
    }

    // ─── Métodos auxiliares ───────────────────────────────────────────────────────

    /**
     * Mapea una fila del ResultSet a un objeto Usuario.
     */
    private Usuario mapearUsuario(ResultSet rs) throws SQLException {
        Usuario u = new Usuario();
        u.setIdUsuario(rs.getInt("id_usuario"));
        u.setNombre(rs.getString("nombre"));
        u.setEmail(rs.getString("email"));
        u.setContrasena(rs.getString("contrasena"));
        u.setIdRol(rs.getInt("id_rol"));
        u.setActivo(rs.getBoolean("activo"));

        Timestamp ts = rs.getTimestamp("fecha_creacion");
        if (ts != null) {
            u.setFechaCreacion(ts.toLocalDateTime());
        }
        return u;
    }
}
