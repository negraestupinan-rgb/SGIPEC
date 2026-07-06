package co.sgipec.model;

import java.time.LocalDateTime;

/**
 * Usuario - Entidad que representa a un usuario del sistema SGIPEC.
 * Corresponde a la tabla `usuarios` de la base de datos sistema_carcelario.
 *
 * @author Heydi Estupiñan Estupiñán
 * @version 1.0
 */
public class Usuario {

    // ─── Atributos ───────────────────────────────────────────────────────────────
    private int           idUsuario;
    private String        nombre;
    private String        email;
    private String        contrasena;
    private int           idRol;
    private boolean       activo;
    private LocalDateTime fechaCreacion;

    // ─── Constructores ────────────────────────────────────────────────────────────

    public Usuario() {}

    /**
     * Constructor para registro de nuevo usuario.
     *
     * @param nombre     Nombre completo
     * @param email      Correo electrónico único
     * @param contrasena Contraseña cifrada
     * @param idRol      ID del rol asignado
     */
    public Usuario(String nombre, String email, String contrasena, int idRol) {
        this.nombre     = nombre;
        this.email      = email;
        this.contrasena = contrasena;
        this.idRol      = idRol;
        this.activo     = true;
    }

    // ─── Getters y Setters ────────────────────────────────────────────────────────

    public int getIdUsuario()                  { return idUsuario; }
    public void setIdUsuario(int id)           { this.idUsuario = id; }

    public String getNombre()                  { return nombre; }
    public void setNombre(String nombre)       { this.nombre = nombre; }

    public String getEmail()                   { return email; }
    public void setEmail(String email)         { this.email = email; }

    public String getContrasena()              { return contrasena; }
    public void setContrasena(String pass)     { this.contrasena = pass; }

    public int getIdRol()                      { return idRol; }
    public void setIdRol(int idRol)            { this.idRol = idRol; }

    public boolean isActivo()                  { return activo; }
    public void setActivo(boolean activo)      { this.activo = activo; }

    public LocalDateTime getFechaCreacion()              { return fechaCreacion; }
    public void setFechaCreacion(LocalDateTime fecha)    { this.fechaCreacion = fecha; }

    @Override
    public String toString() {
        return String.format("Usuario{id=%d, nombre='%s', email='%s', idRol=%d, activo=%b}",
                idUsuario, nombre, email, idRol, activo);
    }
}
