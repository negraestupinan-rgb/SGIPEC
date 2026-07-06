package co.sgipec.dao;

import java.util.List;

/**
 * IBaseDAO - Interfaz genérica que define las operaciones CRUD estándar
 * para todos los DAOs del sistema SGIPEC.
 *
 * @param <T>  Tipo de entidad del modelo
 * @param <ID> Tipo del identificador primario
 *
 * @author Heydi Estupiñan Estupiñán
 * @version 1.0
 */
public interface IBaseDAO<T, ID> {

    /**
     * Inserta un nuevo registro en la base de datos.
     *
     * @param entidad Objeto a insertar
     * @return true si la inserción fue exitosa, false en caso contrario
     */
    boolean insertar(T entidad);

    /**
     * Consulta un registro por su identificador primario.
     *
     * @param id Identificador único del registro
     * @return Objeto encontrado o null si no existe
     */
    T consultarPorId(ID id);

    /**
     * Retorna todos los registros de la entidad.
     *
     * @return Lista de objetos (vacía si no hay registros)
     */
    List<T> consultarTodos();

    /**
     * Actualiza un registro existente en la base de datos.
     *
     * @param entidad Objeto con los datos actualizados
     * @return true si la actualización fue exitosa, false en caso contrario
     */
    boolean actualizar(T entidad);

    /**
     * Elimina un registro por su identificador primario.
     *
     * @param id Identificador único del registro a eliminar
     * @return true si la eliminación fue exitosa, false en caso contrario
     */
    boolean eliminar(ID id);
}
