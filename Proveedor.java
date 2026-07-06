package co.sgipec.model;

import java.time.LocalDateTime;

/**
 * Proveedor - Entidad que representa a un proveedor externo del establecimiento carcelario.
 * Corresponde a la tabla `proveedores` de la base de datos sistema_carcelario.
 *
 * @author Heydi Estupiñan Estupiñán
 * @version 1.0
 */
public class Proveedor {

    // ─── Atributos ───────────────────────────────────────────────────────────────
    private int          idProveedor;
    private String       cedula;
    private String       nombre;
    private String       empresa;
    private String       email;
    private String       telefono;
    private EstadoProveedor estado;
    private LocalDateTime fechaRegistro;

    // ─── Enumeración de estados ───────────────────────────────────────────────────
    public enum EstadoProveedor {
        Activo, Inactivo, Pendiente
    }

    // ─── Constructores ────────────────────────────────────────────────────────────

    /** Constructor vacío requerido para instanciación desde DAO. */
    public Proveedor() {}

    /**
     * Constructor completo para registro de nuevo proveedor.
     *
     * @param cedula   Cédula única del proveedor (10 dígitos)
     * @param nombre   Nombre completo del proveedor
     * @param empresa  Empresa a la que pertenece (puede ser null)
     * @param email    Correo electrónico único
     * @param telefono Número de teléfono (puede ser null)
     */
    public Proveedor(String cedula, String nombre, String empresa,
                     String email, String telefono) {
        this.cedula    = cedula;
        this.nombre    = nombre;
        this.empresa   = empresa;
        this.email     = email;
        this.telefono  = telefono;
        this.estado    = EstadoProveedor.Pendiente;
    }

    // ─── Getters y Setters ────────────────────────────────────────────────────────

    public int getIdProveedor()              { return idProveedor; }
    public void setIdProveedor(int id)       { this.idProveedor = id; }

    public String getCedula()                { return cedula; }
    public void setCedula(String cedula)     { this.cedula = cedula; }

    public String getNombre()                { return nombre; }
    public void setNombre(String nombre)     { this.nombre = nombre; }

    public String getEmpresa()               { return empresa; }
    public void setEmpresa(String empresa)   { this.empresa = empresa; }

    public String getEmail()                 { return email; }
    public void setEmail(String email)       { this.email = email; }

    public String getTelefono()              { return telefono; }
    public void setTelefono(String tel)      { this.telefono = tel; }

    public EstadoProveedor getEstado()            { return estado; }
    public void setEstado(EstadoProveedor estado) { this.estado = estado; }

    public LocalDateTime getFechaRegistro()           { return fechaRegistro; }
    public void setFechaRegistro(LocalDateTime fecha) { this.fechaRegistro = fecha; }

    // ─── toString ─────────────────────────────────────────────────────────────────

    @Override
    public String toString() {
        return String.format("Proveedor{id=%d, cedula='%s', nombre='%s', empresa='%s', "
                           + "email='%s', estado=%s}",
                idProveedor, cedula, nombre, empresa, email, estado);
    }
}
