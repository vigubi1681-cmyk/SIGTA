# SIGTA – Sistema web de solicitudes de la Municipalidad Distrital de Chorrillos

Proyecto académico del curso Soluciones Web y Aplicaciones Distribuidas.
No es un canal oficial de la Municipalidad.

## Requisitos
- Java 21, MySQL 8, Maven (incluido como `mvnw`)

## Cómo ejecutar
1. Base de datos: ejecutar `database/SIGTA_MySQL_8_simplificado.sql` y luego `database/SIGTA_procedimientos.sql`.
2. Backend: crear `sigta-backend/src/main/resources/application-local.properties` con la conexión y el secreto JWT, y ejecutar
   `.\mvnw.cmd spring-boot:run` (API en http://localhost:8080).
3. Frontend: en `sigta-frontend`, ejecutar `npm install` y `ng serve` (http://localhost:4200).

## Usuarios de pruebas
Ciudadano: ana@example.com / Clave12345
Evaluador: evaluador@sigta.local  /  Eval12345

## Integrantes Grupo 9
- Víctor Ernesto Gutiérrez Birot 
- Renzo Enrique Lara Condori 
- Karen Narciso Checasaca 
- Ana Gabriela Silva Yauyo