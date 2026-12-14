# Sazón Criolla

Proyecto académico de gestión ágil de TI de **Marco Antonio Miñano Huaranga y Raquel**. Restaurante peruano de demostración con login, carta criolla, mesas con disponibilidad, pedidos y seguimiento de cocina.

## Ejecutar en dos pasos

Requisito: **Node.js 24 o superior**. No necesita npm install, Docker ni PostgreSQL.

```bash
npm start
```

Abre http://127.0.0.1:4317. La base SQLite y las cuentas se crean automáticamente en `data/restaurant.sqlite`. Detén el servidor con Ctrl+C. Los datos se conservan al reiniciar y las sesiones requieren iniciar sesión de nuevo.

| Rol | Usuario | Contraseña de demostración |
| --- | --- | --- |
| Administración | marco | Sazon2026! |
| Atención en mesa | raquel | Sazon2026! |

Son cuentas locales de ejemplo, no contraseñas de sus cuentas personales. Este prototipo usa HTTP local, cookies HttpOnly y SameSite, hash scrypt y consultas parametrizadas. El servidor escucha únicamente en 127.0.0.1. Para producción faltan HTTPS, administración de usuarios, recuperación de acceso y sesiones persistentes.

El puerto predeterminado 4317 evita los puertos habituales de otros proyectos. Si estuviera ocupado, usa `PORT=4318 npm start` en Linux/macOS o `$env:PORT=4318; npm start` en PowerShell. No modifica contenedores ni volúmenes Docker.

## Funciones

- Login y cierre de sesión con roles de administración y atención.
- Carta peruana con 12 productos iniciales, filtros por categoría, alta y control de disponibilidad.
- Veinte mesas en cuadros: verde disponible y rojo ocupada. Cada cuadro incluye texto y pedidos activos. Una mesa se libera cuando todos sus pedidos llegan a Entregado. Al elegir una mesa libre se selecciona para el nuevo pedido.
- Pedidos con mesa, cantidades y precios en céntimos. El servidor calcula los totales y conserva el precio del momento del pedido.
- Cocina: Pendiente, En preparación, Listo y Entregado, con historial de usuario y fecha.
- Resumen de pedidos y total acumulado. Estos importes no representan pagos ni ventas facturadas.
- Evidencias SQL: consultas fijas de solo lectura ejecutadas contra SQLite, disponibles para administración.

## Validación

```bash
npm test
```

La prueba de integración usa una base en memoria y verifica autenticación, permisos, validación de precios, mesas y cantidades, cálculo de S/ 64.00, transiciones de estados, productos agotados, auditoría e integridad referencial. No altera la base de la aplicación.

## Entrega ágil y evidencias

- [Proyecto, historias y ocho indicaciones desarrolladas](docs/PROYECTO-AGIL.md).
- [Product Backlog](docs/product-backlog.csv) y [Sprint Backlog](docs/sprint-backlog.csv).
- [Guion para exponer](docs/GUION.md).
- [Capturas originales](docs/evidencias/) y [resultados SQL](docs/evidencias/resultados-sql.json).
- [Tablero Trello real](https://trello.com/b/SnKOI4p6). Es privado y requiere el acceso de Marco. No se enviaron invitaciones a terceros.
- [Repositorio GitHub](https://github.com/eG-Ox/sazon-criolla-agil).

Las capturas documentan una ejecución real del prototipo con datos ficticios de restaurante. La implementación y la documentación contaron con asistencia de IA. Las responsabilidades del equipo son propuestas para revisión y exposición, no afirmaciones de trabajo personal ya realizado por Raquel o Marco. El Sprint se ejecutó como ejercicio comprimido el 14/12/2026, sin simular reuniones ni jornadas anteriores.

## Estructura

`server.mjs`: API y autenticación. `schema.sql`: cinco tablas y restricciones SQL. `public/`: interfaz web. `test.mjs`: prueba de integración. `docs/`: planificación, seguimiento y evidencia. `data/`: base local excluida de Git.

La distribución nueva inicia con usuarios y carta, sin los pedidos de las capturas. Para repetir la demostración, crea pedidos desde Nuevo pedido y avanza sus estados desde Cocina. Las capturas y el JSON conservan el resultado real de esta sesión.

Para cargar los cuatro pedidos de las capturas, deja npm start abierto y ejecuta npm run demo en otra terminal. Solo actúa si todavía no existen pedidos. Usa exclusivamente las cuentas locales de demostración.
