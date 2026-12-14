# Gestionando nuestro proyecto ágil de TI

**Proyecto:** Sazón Criolla, sistema web para un restaurante peruano.
**Equipo:** Marco Antonio Miñano Huaranga y Raquel.
**Fecha de ejecución documentada:** 14 de diciembre de 2026, Lima.

## 1. Identificar el problema y establecer el objetivo

Situación propuesta: un restaurante registra pedidos en papel. El personal necesita consultar la carta, saber qué mesas están ocupadas y comunicar a cocina cada pedido. La información dispersa puede causar confusiones sobre platos, cantidades o entregas. Este es un caso académico, no un diagnóstico levantado en un negocio real.

Objetivo: implementar un sistema local que permita iniciar sesión por rol, consultar y administrar la carta, registrar pedidos por mesa y seguir su atención hasta la entrega, con persistencia SQL y evidencias reproducibles.

Alcance: login, 12 productos peruanos iniciales, 20 mesas, pedidos, cocina y resumen. Quedan fuera pagos, facturación SUNAT, delivery, reservas, inventario e integración con aplicaciones externas. Verde indica mesa sin pedidos activos. Rojo indica al menos un pedido pendiente de entrega. La disponibilidad depende del estado de entrega, no del pago ni de una reserva.

## 2. Elaborar cinco historias de usuario

**HU01.** Como colaborador quiero iniciar sesión para acceder a las funciones de mi rol.
Aceptación: un usuario válido entra, un acceso inválido devuelve un mensaje, el mesero no puede modificar la carta ni consultar SQL, cerrar sesión impide continuar.

**HU02.** Como administrador quiero gestionar platos y disponibilidad para mantener actualizada la carta criolla.
Aceptación: filtrar categorías, añadir nombre y precio válido, rechazar precios no positivos y marcar platos como agotados. Los platos agotados no se pueden pedir.

**HU03.** Como mesero quiero elegir una mesa y registrar su pedido para enviarlo a cocina.
Aceptación: mostrar mesas verdes y rojas con estado textual, seleccionar una mesa libre, admitir mesas 1 a 20 y cantidades enteras 1 a 20, calcular el total desde precios del servidor, guardar pedido y detalle en una transacción y registrar autor.

**HU04.** Como personal de cocina quiero actualizar estados de pedidos para coordinar su entrega.
Aceptación: avanzar de Pendiente a En preparación, luego Listo y Entregado, impedir saltos, guardar usuario y fecha de cada avance y liberar la mesa al entregar todos sus pedidos.

**HU05.** Como administrador quiero consultar pedidos y totales para revisar la operación del restaurante.
Aceptación: contar pedidos, identificar pendientes de entrega y sumar cantidades por precio, mostrar soles y distinguir importes de pedidos de pagos reales.

## 3. Construir el Product Backlog y establecer prioridades

| Orden | Historia | Prioridad | Puntos | Dependencia | Motivo |
| --- | --- | --- | --- | --- | --- |
| 1 | HU01 Login | Crítica | 3 | Ninguna | Protege operaciones y define permisos |
| 2 | HU02 Carta | Alta | 5 | HU01 | Proporciona productos válidos a los pedidos |
| 3 | HU03 Mesas y pedidos | Alta | 5 | HU01, HU02 | Entrega el flujo central de atención |
| 4 | HU04 Cocina | Media | 3 | HU03 | Coordina la preparación y entrega |
| 5 | HU05 Resumen | Media | 2 | HU03 | Facilita revisar resultados de la operación |

Total: 18 puntos. Los puntos expresan complejidad relativa, no horas. El orden considera valor y dependencias. Las cinco tarjetas existen en Trello y se distribuyen entre las listas según su avance.

## 4. Seleccionar tres historias para el primer Sprint

Sprint 1: HU01, HU02 y HU03, 13 puntos. Objetivo: que una persona autorizada registre un pedido de una mesa utilizando la carta vigente.

Plan orientativo para un equipo de dos: cinco días de trabajo académico. La ejecución que se evidencia aquí ocurrió de forma comprimida el 14/12/2026 con asistencia de IA. No se presenta ese plan como cinco días ya transcurridos.

Distribución propuesta: Marco coordina backend, SQL y login. Raquel coordina interfaz y carta, y revisa el flujo de atención. Ambos revisan pruebas y exponen. La cuenta de Raquel en el prototipo permite demostrar el rol de mesero. No se afirma que Raquel haya accedido al tablero o realizado cambios personales durante esta sesión.

## 5. Elaborar Sprint Backlog con tareas

| Tarea | HU | Entregable | Responsable propuesto | Horas estimadas | Estado verificado |
| --- | --- | --- | --- | --- | --- |
| T01 | HU01 | Tabla users y hash scrypt | Marco | 2 | Hecho |
| T02 | HU01 | Login y sesión HttpOnly | Marco | 2 | Hecho |
| T03 | HU01 | Permisos y cierre de sesión | Marco, revisión Raquel | 1 | Hecho |
| T04 | HU02 | Tabla dishes y semilla peruana | Raquel | 1 | Hecho |
| T05 | HU02 | Carta, categorías y alta de plato | Raquel | 2 | Hecho |
| T06 | HU02 | Disponibilidad y validaciones | Raquel, revisión Marco | 2 | Hecho |
| T07 | HU03 | Orders, detalle y transacción SQL | Marco | 2 | Hecho |
| T08 | HU03 | Mesas por color, selección y formulario | Marco, revisión Raquel | 2 | Hecho |
| T09 | HU03 | Pruebas de total, persistencia y evidencia | Ambos | 2 | Hecho |

Total estimado: 16 horas. Estas son estimaciones para planificación, no horas efectivamente trabajadas. Las descripciones de HU01 a HU03 en Trello contienen sus tareas y criterios.

Definición de Hecho: código ejecutable, validaciones del servidor, datos persistentes, prueba de integración aprobada y evidencia disponible. La aceptación académica del docente y la revisión personal de los integrantes quedan a cargo del equipo.

## 6. Crear tablero digital real en Trello

Tablero: https://trello.com/b/SnKOI4p6, creado en el perfil de Marco. Listas: Product Backlog, Sprint 1 · Por hacer, En proceso y Hecho. Cada tarjeta incluye identificador, prioridad, puntos e historia. HU01 a HU03 tienen tareas y aceptación en sus descripciones. Las tarjetas seleccionadas avanzaron por Por hacer, En proceso y Hecho. El historial de Trello registra los movimientos reales de esta sesión.

El tablero permanece privado. La entrega incluye capturas para quien no tenga acceso. No se invitó a Raquel ni a otras personas sin una dirección y una indicación expresa de contacto.

## 7. Actualizar estados y registrar avances

Registro real del 14/12/2026:

1. Se creó la estructura SQL y el login con roles.
2. Se implementaron carta, pedidos y auditoría de estados.
3. Se ejecutó npm test correctamente, con base en memoria independiente.
4. Se crearon cinco historias en Trello y se seleccionaron tres para Sprint 1.
5. Se añadieron tareas y criterios a HU01, HU02 y HU03. Se movieron las tres a En proceso y luego Hecho.
6. A solicitud del usuario se ampliaron productos peruanos y se implementaron cuadros de mesas verdes y rojos. Las pruebas volvieron a pasar.
7. Se capturaron aplicación y consultas SQL reales con cuatro pedidos de prueba por S/ 179.00. Las mesas 2, 5 y 7 estaban ocupadas. La mesa 3 estaba libre porque su pedido ya llegó a Entregado.

Estado académico: 3 de 3 historias del Sprint 1 implementadas y verificadas, 13 de 13 puntos del Sprint. HU04 y HU05 tienen una implementación de apoyo en el prototipo, pero siguen en Product Backlog para validación ampliada del próximo Sprint. Por ello no se contabilizan como historias aceptadas del primer Sprint.

Próximas tareas propuestas: revisión de usabilidad con Raquel, pruebas de concurrencia, filtros por fecha y despliegue con HTTPS. La vista se actualiza al entrar en cada sección o pulsar Actualizar. No utiliza notificaciones en tiempo real.

Retrospectiva propuesta para discusión: mantener el arranque sin dependencias, dividir backend e interfaz y revisar criterios antes de mover historias. Estas son preguntas para la reunión del equipo, no actas de una reunión que haya ocurrido.

## 8. Presentar capturas y documentos como evidencia

Las imágenes PNG en `docs/evidencias` son capturas originales del navegador. No son maquetas generadas. Los platos y pedidos son datos ficticios que el sistema almacenó y consultó realmente. El motor usado es SQLite, no PostgreSQL. El JSON contiene las sentencias y resultados SQL para contrastar las capturas. Los precios se guardan en céntimos: 6400 equivale a S/ 64.00.

Evidencias: planificación inicial de Trello, En proceso, Hecho, login, carta, resumen, mesas, selección de mesa, cocina, consultas SQL y repositorio. La presentación final resume las ocho indicaciones y contiene las capturas seleccionadas. Los CSV permiten abrir los backlogs en Excel.

## Modelo de datos

users 1:N orders, orders 1:N order_items, dishes 1:N order_items, orders 1:N order_events y users 1:N order_events. Cinco tablas con claves foráneas, restricciones CHECK y un índice por estado. Las contraseñas se almacenan como hash con sal. El importe histórico se conserva en order_items para que un cambio futuro en la carta no altere pedidos previos.

Consulta de control:

```sql
SELECT o.id, o.table_number, o.status,
       SUM(i.quantity * i.unit_price_cents) AS total_cents
FROM orders o
JOIN order_items i ON i.order_id = o.id
GROUP BY o.id;
```

Caso reproducible: dos lomos saltados de S/ 28 y una chicha de S/ 8 suman S/ 64. El total de los cuatro pedidos capturados es 64 + 29 + 40 + 46 = S/ 179.00.
