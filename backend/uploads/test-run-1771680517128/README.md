Movie Booking Fullstack Demo
--------------------------------
This archive contains a minimal demo full-stack application:
- backend: Spring Boot (Java) project (runs on port 8080)
- frontend: Vite + React app (default dev server port 5173)

Quick start (backend):
1. Install Java 17 and Maven.
2. Create a MySQL database named 'moviebooking' and update src/main/resources/application.properties with your DB password.
3. In backend directory: mvn spring-boot:run

Quick start (frontend):
1. In frontend directory: npm install
2. npm run dev
3. The frontend proxies requests to /api paths to backend (if both run on same host).
