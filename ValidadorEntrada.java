package co.sgipec.util;

import java.util.regex.Pattern;

/**
 * ValidadorEntrada - Clase utilitaria con métodos estáticos para validar
 * los datos de entrada antes de enviarlos a la capa DAO del sistema SGIPEC.
 *
 * @author Heydi Estupiñan Estupiñán
 * @version 1.0
 */
public final class ValidadorEntrada {

    // ─── Patrones de validación ────────────────────────────────────────────────────
    private static final Pattern PATRON_EMAIL    = Pattern.compile(
            "^[A-Za-z0-9._%+\\-]+@[A-Za-z0-9.\\-]+\\.[A-Za-z]{2,}$");
    private static final Pattern PATRON_CEDULA   = Pattern.compile("^\\d{6,12}$");
    private static final Pattern PATRON_TELEFONO = Pattern.compile("^[+\\d\\s\\-]{7,20}$");

    /** Constructor privado — clase utilitaria no instanciable */
    private ValidadorEntrada() {}

    /**
     * Valida que una cadena no sea nula ni esté vacía.
     *
     * @param valor Cadena a evaluar
     * @return true si tiene contenido
     */
    public static boolean esNoVacio(String valor) {
        return valor != null && !valor.trim().isEmpty();
    }

    /**
     * Valida el formato de un correo electrónico.
     *
     * @param email Correo a validar
     * @return true si el formato es válido
     */
    public static boolean esEmailValido(String email) {
        return email != null && PATRON_EMAIL.matcher(email.trim()).matches();
    }

    /**
     * Valida que la cédula tenga entre 6 y 12 dígitos numéricos.
     *
     * @param cedula Cédula a validar
     * @return true si el formato es correcto
     */
    public static boolean esCedulaValida(String cedula) {
        return cedula != null && PATRON_CEDULA.matcher(cedula.trim()).matches();
    }

    /**
     * Valida el formato de un número de teléfono.
     *
     * @param telefono Teléfono a validar
     * @return true si el formato es correcto
     */
    public static boolean esTelefonoValido(String telefono) {
        return telefono == null || telefono.trim().isEmpty()
                || PATRON_TELEFONO.matcher(telefono.trim()).matches();
    }

    /**
     * Valida que una cadena no supere la longitud máxima permitida.
     *
     * @param valor     Cadena a evaluar
     * @param maxLength Longitud máxima
     * @return true si la longitud es válida
     */
    public static boolean esLongitudValida(String valor, int maxLength) {
        return valor == null || valor.length() <= maxLength;
    }
}
