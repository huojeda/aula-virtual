# Contexto del Proyecto: Aula Virtual

## 📝 Descripción General
Este proyecto es una plataforma de gestión educativa personalizada ("Aula Virtual") diseñada para optimizar el aprendizaje en clases particulares. Permite a los profesores organizar material por unidades y a los alumnos realizar un seguimiento real de su progreso.

## 🛠️ Stack Tecnológico
- **Frontend:** React (Vite) con TypeScript.
- **Estilos:** Tailwind CSS (Diseño Mobile-First y Responsivo).
- **Iconografía:** Lucide React.
- **Backend/Base de Datos:** Supabase (PostgreSQL).
- **Enrutamiento:** React Router DOM v6.

## 🎨 Guía de Estilo y Diseño
- **Colores Principales:** - Primario: `#8b7355` (usado en botones, iconos destacados y estados activos).
  - Escala de Grises: Tonos `stone` de Tailwind (stone-50 a stone-900).
  - Fondo: `#fcf9f2` (crema claro) o imágenes con overlay `bg-stone-900/10`.
- **Componentes:** Se utilizan bordes redondeados grandes (`rounded-2xl`, `rounded-3xl`) y efectos de desenfoque (`backdrop-blur-md`) para un look moderno y limpio.

## 🔑 Lógica de Usuarios y Seguridad
El sistema maneja 3 tipos de acceso distintos:
1. **Profesor (Admin):** Utiliza el sistema de autenticación oficial de Supabase (Auth). Tiene control total (CRUD) sobre ramos, unidades, materiales y gestión de alumnos.
2. **Alumno Regular:** Ingresa a través de un portal dedicado (`/acceso-alumno`) con credenciales/sesión estable. Tiene un perfil persistente donde se guarda su avance en la tabla `progreso_alumnos`.
3. **Alumno Esporádico / Invitado:** Ingresa mediante la ruta `/ingresar-pin`. No requiere cuenta ni contraseña; se valida comparando un PIN único asociado a un ramo o material específico. Su acceso es limitado y temporal.

## 📁 Estructura de Archivos Clave
- `App.tsx`: Definición de todas las rutas (públicas y privadas).
- `LayoutPrincipal.tsx`: Shell de la aplicación que contiene la barra lateral (Sidebar) y la cabecera (Header). Utiliza `<Outlet />`.
- `pages/Perfil.tsx`: Pantalla de inicio post-login para ambos roles.
- `pages/RamosProfesor.tsx` y `pages/RamosAlumno.tsx`: Listado de cursos (antes llamados Dashboard).
- `pages/DetalleUnidadAlumno.tsx`: Vista de materiales con lógica de marcado de "visto".

## 📊 Lógica de Base de Datos (Supabase)
- **Tabla `progreso_alumnos`:** Almacena la relación entre `alumno_id` y `material_id` para persistir qué contenidos han sido completados.
- **Cálculo de Progreso:** Se realiza cruzando el total de materiales de una unidad/ramo contra los registros en `progreso_alumnos`.

## 📌 Reglas para la IA
- **Modularidad:** Antes de crear funciones masivas, sugerir la creación de componentes reutilizables o Custom Hooks.
- **Responsividad:** Todos los cambios visuales deben ser probados y compatibles con dispositivos móviles (uso de menús hamburguesa y layouts flex/grid adaptables).
- **Consistencia:** Mantener siempre la paleta de colores `#8b7355` y el tono de voz profesional pero cercano de la interfaz.
- **Consultas:** Siempre verificar si el usuario es Profesor o Alumno antes de sugerir cambios en la lógica de datos.