package co.sgipec.ui;

import co.sgipec.dao.ProveedorDAO;
import co.sgipec.model.Proveedor;
import co.sgipec.model.Proveedor.EstadoProveedor;

import javax.swing.*;
import javax.swing.border.EmptyBorder;
import javax.swing.table.DefaultTableModel;
import javax.swing.table.TableRowSorter;
import java.awt.*;
import java.awt.event.*;
import java.util.List;

/**
 * VentanaPrincipal - Interfaz gráfica principal del módulo de gestión de proveedores.
 * Permite realizar las operaciones CRUD completas sobre la tabla `proveedores`
 * a través del ProveedorDAO con conexión JDBC.
 *
 * Proyecto: SGIPEC - Sistema de Gestión de Ingresos de Proveedores
 * en Establecimiento Carcelario.
 *
 * @author Heydi Estupiñan Estupiñán
 * @version 1.0
 */
public class VentanaPrincipal extends JFrame {

    // ─── Paleta de colores institucional ─────────────────────────────────────────
    private static final Color COLOR_PRIMARIO    = new Color(20, 40, 80);      // Azul institucional oscuro
    private static final Color COLOR_SECUNDARIO  = new Color(30, 100, 200);    // Azul medio
    private static final Color COLOR_ACENTO      = new Color(0, 180, 150);     // Verde teal
    private static final Color COLOR_FONDO       = new Color(245, 247, 252);   // Gris muy claro
    private static final Color COLOR_TABLA       = Color.WHITE;
    private static final Color COLOR_PELIGRO     = new Color(200, 50, 50);
    private static final Color COLOR_TEXTO       = new Color(25, 30, 50);

    // ─── DAO ──────────────────────────────────────────────────────────────────────
    private final ProveedorDAO proveedorDAO = new ProveedorDAO();

    // ─── Componentes de formulario ────────────────────────────────────────────────
    private JTextField campoCedula;
    private JTextField campoNombre;
    private JTextField campoEmpresa;
    private JTextField campoEmail;
    private JTextField campoTelefono;
    private JComboBox<String> comboEstado;
    private JTextField campoBuscar;

    // ─── Tabla ────────────────────────────────────────────────────────────────────
    private JTable tablaProveedores;
    private DefaultTableModel modeloTabla;
    private TableRowSorter<DefaultTableModel> sorter;

    // ─── Estado de edición ────────────────────────────────────────────────────────
    private int idProveedorSeleccionado = -1;

    // ─── Constructor ──────────────────────────────────────────────────────────────

    public VentanaPrincipal() {
        configurarVentana();
        construirInterfaz();
        cargarTodosLosProveedores();
        setVisible(true);
    }

    // ─── Configuración inicial de la ventana ──────────────────────────────────────

    private void configurarVentana() {
        setTitle("SGIPEC — Sistema de Gestión de Ingresos de Proveedores en Establecimiento Carcelario");
        setSize(1100, 700);
        setMinimumSize(new Dimension(900, 580));
        setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        setLocationRelativeTo(null);
        getContentPane().setBackground(COLOR_FONDO);
        setLayout(new BorderLayout(0, 0));
    }

    // ─── Construcción de la interfaz ──────────────────────────────────────────────

    private void construirInterfaz() {
        add(crearEncabezado(), BorderLayout.NORTH);
        add(crearPanelCentral(), BorderLayout.CENTER);
        add(crearBarraEstado(), BorderLayout.SOUTH);
    }

    /** Panel de encabezado institucional */
    private JPanel crearEncabezado() {
        JPanel header = new JPanel(new BorderLayout());
        header.setBackground(COLOR_PRIMARIO);
        header.setBorder(new EmptyBorder(14, 20, 14, 20));

        JLabel lblTitulo = new JLabel("SGIPEC  |  Gestión de Proveedores");
        lblTitulo.setFont(new Font("Segoe UI", Font.BOLD, 18));
        lblTitulo.setForeground(Color.WHITE);

        JLabel lblSubtitulo = new JLabel("Módulo: Registro, Consulta, Actualización y Eliminación de Proveedores");
        lblSubtitulo.setFont(new Font("Segoe UI", Font.PLAIN, 11));
        lblSubtitulo.setForeground(new Color(160, 195, 240));

        JPanel textos = new JPanel(new GridLayout(2, 1));
        textos.setOpaque(false);
        textos.add(lblTitulo);
        textos.add(lblSubtitulo);

        header.add(textos, BorderLayout.WEST);
        return header;
    }

    /** Panel central con formulario a la izquierda y tabla a la derecha */
    private JSplitPane crearPanelCentral() {
        JSplitPane split = new JSplitPane(JSplitPane.HORIZONTAL_SPLIT,
                crearPanelFormulario(), crearPanelTabla());
        split.setDividerLocation(340);
        split.setDividerSize(4);
        split.setBorder(null);
        split.setBackground(COLOR_FONDO);
        return split;
    }

    /** Formulario CRUD */
    private JPanel crearPanelFormulario() {
        JPanel panel = new JPanel();
        panel.setLayout(new BoxLayout(panel, BoxLayout.Y_AXIS));
        panel.setBackground(Color.WHITE);
        panel.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createMatteBorder(0, 0, 0, 1, new Color(220, 225, 235)),
                new EmptyBorder(20, 18, 20, 18)));

        // ── Título del formulario
        JLabel lblForm = new JLabel("Datos del Proveedor");
        lblForm.setFont(new Font("Segoe UI", Font.BOLD, 14));
        lblForm.setForeground(COLOR_PRIMARIO);
        lblForm.setAlignmentX(Component.LEFT_ALIGNMENT);
        panel.add(lblForm);
        panel.add(Box.createVerticalStrut(16));

        // ── Campos
        campoCedula  = agregarCampo(panel, "Cédula *");
        campoNombre  = agregarCampo(panel, "Nombre completo *");
        campoEmpresa = agregarCampo(panel, "Empresa");
        campoEmail   = agregarCampo(panel, "Correo electrónico *");
        campoTelefono = agregarCampo(panel, "Teléfono");

        // ── Estado (combo)
        panel.add(crearEtiqueta("Estado *"));
        panel.add(Box.createVerticalStrut(4));
        comboEstado = new JComboBox<>(new String[]{"Pendiente", "Activo", "Inactivo"});
        comboEstado.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        comboEstado.setAlignmentX(Component.LEFT_ALIGNMENT);
        comboEstado.setMaximumSize(new Dimension(Integer.MAX_VALUE, 32));
        panel.add(comboEstado);
        panel.add(Box.createVerticalStrut(20));

        // ── Botones CRUD
        panel.add(crearPanelBotones());
        panel.add(Box.createVerticalStrut(12));

        JButton btnLimpiar = crearBoton("Limpiar formulario", COLOR_PRIMARIO.brighter(), Color.WHITE);
        btnLimpiar.addActionListener(e -> limpiarFormulario());
        panel.add(btnLimpiar);

        return panel;
    }

    /** Crea un campo de texto con etiqueta y lo agrega al panel */
    private JTextField agregarCampo(JPanel panel, String etiqueta) {
        panel.add(crearEtiqueta(etiqueta));
        panel.add(Box.createVerticalStrut(4));
        JTextField campo = new JTextField();
        campo.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        campo.setAlignmentX(Component.LEFT_ALIGNMENT);
        campo.setMaximumSize(new Dimension(Integer.MAX_VALUE, 32));
        campo.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(new Color(200, 210, 230)),
                new EmptyBorder(4, 8, 4, 8)));
        panel.add(campo);
        panel.add(Box.createVerticalStrut(10));
        return campo;
    }

    private JLabel crearEtiqueta(String texto) {
        JLabel lbl = new JLabel(texto);
        lbl.setFont(new Font("Segoe UI", Font.PLAIN, 11));
        lbl.setForeground(new Color(90, 100, 130));
        lbl.setAlignmentX(Component.LEFT_ALIGNMENT);
        return lbl;
    }

    /** Panel con los cuatro botones CRUD */
    private JPanel crearPanelBotones() {
        JPanel panelBotones = new JPanel(new GridLayout(2, 2, 6, 6));
        panelBotones.setOpaque(false);
        panelBotones.setAlignmentX(Component.LEFT_ALIGNMENT);
        panelBotones.setMaximumSize(new Dimension(Integer.MAX_VALUE, 72));

        JButton btnInsertar   = crearBoton("+ Insertar",    COLOR_ACENTO,     Color.WHITE);
        JButton btnActualizar = crearBoton("✎ Actualizar",  COLOR_SECUNDARIO, Color.WHITE);
        JButton btnEliminar   = crearBoton("✕ Eliminar",    COLOR_PELIGRO,    Color.WHITE);
        JButton btnConsultar  = crearBoton("⌕ Consultar",   COLOR_PRIMARIO,   Color.WHITE);

        btnInsertar.addActionListener(e   -> accionInsertar());
        btnActualizar.addActionListener(e -> accionActualizar());
        btnEliminar.addActionListener(e   -> accionEliminar());
        btnConsultar.addActionListener(e  -> accionConsultarPorId());

        panelBotones.add(btnInsertar);
        panelBotones.add(btnActualizar);
        panelBotones.add(btnConsultar);
        panelBotones.add(btnEliminar);
        return panelBotones;
    }

    private JButton crearBoton(String texto, Color fondo, Color textoColor) {
        JButton btn = new JButton(texto);
        btn.setFont(new Font("Segoe UI", Font.BOLD, 11));
        btn.setBackground(fondo);
        btn.setForeground(textoColor);
        btn.setFocusPainted(false);
        btn.setBorderPainted(false);
        btn.setCursor(Cursor.getPredefinedCursor(Cursor.HAND_CURSOR));
        btn.setAlignmentX(Component.LEFT_ALIGNMENT);
        return btn;
    }

    /** Panel de tabla con buscador */
    private JPanel crearPanelTabla() {
        JPanel panel = new JPanel(new BorderLayout(0, 8));
        panel.setBackground(COLOR_FONDO);
        panel.setBorder(new EmptyBorder(16, 16, 16, 16));

        // ── Buscador
        JPanel panelBusqueda = new JPanel(new BorderLayout(8, 0));
        panelBusqueda.setOpaque(false);
        campoBuscar = new JTextField();
        campoBuscar.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        campoBuscar.setBorder(BorderFactory.createCompoundBorder(
                BorderFactory.createLineBorder(new Color(190, 200, 220)),
                new EmptyBorder(6, 10, 6, 10)));
        campoBuscar.setToolTipText("Buscar por nombre...");
        campoBuscar.addKeyListener(new KeyAdapter() {
            @Override public void keyReleased(KeyEvent e) { filtrarTabla(); }
        });

        JButton btnActualizar = crearBoton("↻ Recargar", COLOR_PRIMARIO, Color.WHITE);
        btnActualizar.setPreferredSize(new Dimension(100, 32));
        btnActualizar.addActionListener(e -> cargarTodosLosProveedores());

        panelBusqueda.add(new JLabel("Buscar: "), BorderLayout.WEST);
        panelBusqueda.add(campoBuscar, BorderLayout.CENTER);
        panelBusqueda.add(btnActualizar, BorderLayout.EAST);

        // ── Tabla
        String[] columnas = {"ID", "Cédula", "Nombre", "Empresa", "Email", "Teléfono", "Estado", "Registro"};
        modeloTabla = new DefaultTableModel(columnas, 0) {
            @Override public boolean isCellEditable(int row, int col) { return false; }
            @Override public Class<?> getColumnClass(int col) {
                return col == 0 ? Integer.class : String.class;
            }
        };

        tablaProveedores = new JTable(modeloTabla);
        tablaProveedores.setFont(new Font("Segoe UI", Font.PLAIN, 12));
        tablaProveedores.setRowHeight(26);
        tablaProveedores.setSelectionMode(ListSelectionModel.SINGLE_SELECTION);
        tablaProveedores.setBackground(COLOR_TABLA);
        tablaProveedores.setSelectionBackground(new Color(30, 100, 200, 40));
        tablaProveedores.getTableHeader().setFont(new Font("Segoe UI", Font.BOLD, 11));
        tablaProveedores.getTableHeader().setBackground(COLOR_PRIMARIO);
        tablaProveedores.getTableHeader().setForeground(Color.WHITE);
        tablaProveedores.setGridColor(new Color(230, 235, 245));
        tablaProveedores.setShowVerticalLines(false);

        // Ajustar anchos de columna
        int[] anchos = {40, 90, 150, 130, 170, 90, 80, 120};
        for (int i = 0; i < anchos.length; i++) {
            tablaProveedores.getColumnModel().getColumn(i).setPreferredWidth(anchos[i]);
        }

        sorter = new TableRowSorter<>(modeloTabla);
        tablaProveedores.setRowSorter(sorter);

        // Selección → carga en formulario
        tablaProveedores.getSelectionModel().addListSelectionListener(e -> {
            if (!e.getValueIsAdjusting()) cargarFilaSeleccionada();
        });

        JScrollPane scroll = new JScrollPane(tablaProveedores);
        scroll.setBorder(BorderFactory.createLineBorder(new Color(210, 220, 235)));
        scroll.getViewport().setBackground(COLOR_TABLA);

        panel.add(panelBusqueda, BorderLayout.NORTH);
        panel.add(scroll, BorderLayout.CENTER);
        return panel;
    }

    /** Barra de estado inferior */
    private JPanel crearBarraEstado() {
        JPanel barra = new JPanel(new FlowLayout(FlowLayout.LEFT, 14, 5));
        barra.setBackground(COLOR_PRIMARIO);
        JLabel lbl = new JLabel("SENA — ADSO 3186650 | Heydi Estupiñan Estupiñán | SGIPEC v1.0");
        lbl.setFont(new Font("Segoe UI", Font.PLAIN, 10));
        lbl.setForeground(new Color(160, 190, 240));
        barra.add(lbl);
        return barra;
    }

    // ─── Acciones CRUD ────────────────────────────────────────────────────────────

    /** C - Insertar nuevo proveedor */
    private void accionInsertar() {
        if (!validarCamposObligatorios()) return;

        Proveedor p = new Proveedor(
                campoCedula.getText().trim(),
                campoNombre.getText().trim(),
                campoEmpresa.getText().trim().isEmpty() ? null : campoEmpresa.getText().trim(),
                campoEmail.getText().trim(),
                campoTelefono.getText().trim().isEmpty() ? null : campoTelefono.getText().trim()
        );
        p.setEstado(EstadoProveedor.valueOf(comboEstado.getSelectedItem().toString()));

        if (proveedorDAO.insertar(p)) {
            mostrarMensaje("Proveedor registrado exitosamente. ID asignado: " + p.getIdProveedor(),
                    "Inserción exitosa", JOptionPane.INFORMATION_MESSAGE);
            limpiarFormulario();
            cargarTodosLosProveedores();
        } else {
            mostrarMensaje("No se pudo registrar el proveedor. Verifique que la cédula y el email sean únicos.",
                    "Error de inserción", JOptionPane.ERROR_MESSAGE);
        }
    }

    /** R - Consultar proveedor por ID */
    private void accionConsultarPorId() {
        String entrada = JOptionPane.showInputDialog(this,
                "Ingrese el ID del proveedor a consultar:", "Consultar por ID",
                JOptionPane.QUESTION_MESSAGE);
        if (entrada == null || entrada.trim().isEmpty()) return;

        try {
            int id = Integer.parseInt(entrada.trim());
            Proveedor p = proveedorDAO.consultarPorId(id);
            if (p != null) {
                cargarProveedorEnFormulario(p);
                mostrarMensaje("Proveedor encontrado: " + p.getNombre(),
                        "Consulta exitosa", JOptionPane.INFORMATION_MESSAGE);
            } else {
                mostrarMensaje("No se encontró ningún proveedor con ID=" + id,
                        "Sin resultados", JOptionPane.WARNING_MESSAGE);
            }
        } catch (NumberFormatException ex) {
            mostrarMensaje("El ID debe ser un número entero.", "Entrada inválida", JOptionPane.ERROR_MESSAGE);
        }
    }

    /** U - Actualizar proveedor seleccionado */
    private void accionActualizar() {
        if (idProveedorSeleccionado < 0) {
            mostrarMensaje("Seleccione un proveedor de la tabla para actualizar.",
                    "Sin selección", JOptionPane.WARNING_MESSAGE);
            return;
        }
        if (!validarCamposObligatorios()) return;

        Proveedor p = new Proveedor();
        p.setIdProveedor(idProveedorSeleccionado);
        p.setCedula(campoCedula.getText().trim());
        p.setNombre(campoNombre.getText().trim());
        p.setEmpresa(campoEmpresa.getText().trim());
        p.setEmail(campoEmail.getText().trim());
        p.setTelefono(campoTelefono.getText().trim());
        p.setEstado(EstadoProveedor.valueOf(comboEstado.getSelectedItem().toString()));

        if (proveedorDAO.actualizar(p)) {
            mostrarMensaje("Proveedor actualizado correctamente.",
                    "Actualización exitosa", JOptionPane.INFORMATION_MESSAGE);
            limpiarFormulario();
            cargarTodosLosProveedores();
        } else {
            mostrarMensaje("No se pudo actualizar el proveedor.",
                    "Error de actualización", JOptionPane.ERROR_MESSAGE);
        }
    }

    /** D - Eliminar proveedor seleccionado */
    private void accionEliminar() {
        if (idProveedorSeleccionado < 0) {
            mostrarMensaje("Seleccione un proveedor de la tabla para eliminar.",
                    "Sin selección", JOptionPane.WARNING_MESSAGE);
            return;
        }

        int confirmacion = JOptionPane.showConfirmDialog(this,
                "¿Está seguro de eliminar el proveedor con ID=" + idProveedorSeleccionado + "?\n"
              + "Esta acción también eliminará sus documentos asociados (CASCADE).",
                "Confirmar eliminación", JOptionPane.YES_NO_OPTION, JOptionPane.WARNING_MESSAGE);

        if (confirmacion == JOptionPane.YES_OPTION) {
            if (proveedorDAO.eliminar(idProveedorSeleccionado)) {
                mostrarMensaje("Proveedor eliminado correctamente.",
                        "Eliminación exitosa", JOptionPane.INFORMATION_MESSAGE);
                limpiarFormulario();
                cargarTodosLosProveedores();
            } else {
                mostrarMensaje("No se pudo eliminar el proveedor. Puede tener permisos o solicitudes activas.",
                        "Error de eliminación", JOptionPane.ERROR_MESSAGE);
            }
        }
    }

    // ─── Métodos auxiliares de UI ─────────────────────────────────────────────────

    /** Carga todos los proveedores en la tabla */
    private void cargarTodosLosProveedores() {
        modeloTabla.setRowCount(0);
        List<Proveedor> lista = proveedorDAO.consultarTodos();
        for (Proveedor p : lista) {
            modeloTabla.addRow(new Object[]{
                    p.getIdProveedor(),
                    p.getCedula(),
                    p.getNombre(),
                    p.getEmpresa() != null ? p.getEmpresa() : "—",
                    p.getEmail(),
                    p.getTelefono() != null ? p.getTelefono() : "—",
                    p.getEstado() != null ? p.getEstado().name() : "—",
                    p.getFechaRegistro() != null
                            ? p.getFechaRegistro().toLocalDate().toString() : "—"
            });
        }
    }

    /** Carga los datos de la fila seleccionada en la tabla al formulario */
    private void cargarFilaSeleccionada() {
        int filaVista = tablaProveedores.getSelectedRow();
        if (filaVista < 0) return;
        int filaModelo = tablaProveedores.convertRowIndexToModel(filaVista);

        idProveedorSeleccionado = (int) modeloTabla.getValueAt(filaModelo, 0);
        campoCedula.setText(modeloTabla.getValueAt(filaModelo, 1).toString());
        campoNombre.setText(modeloTabla.getValueAt(filaModelo, 2).toString());
        campoEmpresa.setText(modeloTabla.getValueAt(filaModelo, 3).toString().equals("—")
                ? "" : modeloTabla.getValueAt(filaModelo, 3).toString());
        campoEmail.setText(modeloTabla.getValueAt(filaModelo, 4).toString());
        campoTelefono.setText(modeloTabla.getValueAt(filaModelo, 5).toString().equals("—")
                ? "" : modeloTabla.getValueAt(filaModelo, 5).toString());

        String estadoStr = modeloTabla.getValueAt(filaModelo, 6).toString();
        comboEstado.setSelectedItem(estadoStr.equals("—") ? "Pendiente" : estadoStr);
    }

    /** Carga los datos de un Proveedor en el formulario */
    private void cargarProveedorEnFormulario(Proveedor p) {
        idProveedorSeleccionado = p.getIdProveedor();
        campoCedula.setText(p.getCedula());
        campoNombre.setText(p.getNombre());
        campoEmpresa.setText(p.getEmpresa() != null ? p.getEmpresa() : "");
        campoEmail.setText(p.getEmail());
        campoTelefono.setText(p.getTelefono() != null ? p.getTelefono() : "");
        comboEstado.setSelectedItem(p.getEstado() != null ? p.getEstado().name() : "Pendiente");
    }

    /** Filtra la tabla con el texto del campo de búsqueda */
    private void filtrarTabla() {
        String texto = campoBuscar.getText().trim();
        if (texto.isEmpty()) {
            sorter.setRowFilter(null);
        } else {
            sorter.setRowFilter(RowFilter.regexFilter("(?i)" + texto, 2)); // Columna 2: Nombre
        }
    }

    /** Limpia todos los campos del formulario y resetea la selección */
    private void limpiarFormulario() {
        idProveedorSeleccionado = -1;
        campoCedula.setText("");
        campoNombre.setText("");
        campoEmpresa.setText("");
        campoEmail.setText("");
        campoTelefono.setText("");
        comboEstado.setSelectedIndex(0);
        tablaProveedores.clearSelection();
    }

    /** Valida que los campos obligatorios estén completos */
    private boolean validarCamposObligatorios() {
        if (campoCedula.getText().trim().isEmpty()
                || campoNombre.getText().trim().isEmpty()
                || campoEmail.getText().trim().isEmpty()) {
            mostrarMensaje("Los campos marcados con * (Cédula, Nombre, Email) son obligatorios.",
                    "Campos incompletos", JOptionPane.WARNING_MESSAGE);
            return false;
        }
        if (!campoEmail.getText().trim().contains("@")) {
            mostrarMensaje("Ingrese un correo electrónico válido.", "Email inválido", JOptionPane.WARNING_MESSAGE);
            return false;
        }
        return true;
    }

    private void mostrarMensaje(String mensaje, String titulo, int tipo) {
        JOptionPane.showMessageDialog(this, mensaje, titulo, tipo);
    }

    // ─── Punto de entrada ─────────────────────────────────────────────────────────

    public static void main(String[] args) {
        try {
            UIManager.setLookAndFeel(UIManager.getSystemLookAndFeelClassName());
        } catch (Exception ignored) {}

        SwingUtilities.invokeLater(VentanaPrincipal::new);
    }
}
