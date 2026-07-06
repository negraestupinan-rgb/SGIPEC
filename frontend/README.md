# SGIPEC — Sistema de Gestión de Ingresos de Proveedores en Establecimiento Carcelario

## Información del Proyecto
- **Autora:** Heydi Estupiñán Estupiñán
- **Programa:** Análisis y Desarrollo de Software — ADSO
- **Ficha:** 3186650
- **Institución:** SENA Centro Industrial y de Desarrollo Empresarial de Soacha

---

## Módulo Desarrollado: Registro y Búsqueda de Proveedores

### Tecnologías utilizadas
| Capa | Tecnología |
|------|-----------|
| Backend | Java + Jakarta Servlets |
| Vistas | JSP + JSTL |
| Frontend | HTML5 + CSS3 |
| Base de datos | MySQL 8 |
| Build | Maven |
| Servidor | Apache Tomcat 10+ |
| Versionamiento | Git + GitHub |

---

## Estructura del Proyecto

```
SGIPEC/
├── src/
│   └── main/
│       ├── java/com/sgipec/
│       │   ├── modelo/
│       │   │   └── Proveedor.java          ← Modelo de datos
│       │   └── servlet/
│       │       ├── RegistroProveedorServlet.java  ← GET y POST
│       │       └── BuscarProveedorServlet.java    ← GET
│       └── webapp/
│           ├── WEB-INF/
│           │   └── web.xml                 ← Descriptor de despliegue
│           └── jsp/
│               ├── registroProveedor.jsp   ← Formulario POST + lista
│               └── buscarProveedor.jsp     ← Formulario GET + resultados
├── pom.xml
└── README.md
```

---

## Elementos JSP implementados

- **Directivas:** `<%@ page %>`, `<%@ taglib %>`
- **Scriptlets:** `<% ... %>` para lógica Java en JSP
- **Expresiones:** `<%= ... %>` para mostrar valores
- **Comentarios:** `<%-- ... --%>`
- **JSTL Core:** `c:if`, `c:choose`, `c:when`, `c:otherwise`, `c:forEach`

## Métodos HTTP implementados

- **GET** → `BuscarProveedorServlet.doGet()` — búsqueda de proveedores
- **POST** → `RegistroProveedorServlet.doPost()` — registro de proveedores
- **GET** → `RegistroProveedorServlet.doGet()` — mostrar formulario y lista

---

## Cómo ejecutar

1. Clonar el repositorio: `git clone https://github.com/negraestupinan-rgb/Programa-Git`
2. Importar en IntelliJ IDEA o Eclipse como proyecto Maven
3. Desplegar en Apache Tomcat 10+
4. Acceder a: `http://localhost:8080/sgipec/RegistroProveedor`
