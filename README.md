# academia-frontend

Interfaz web del sistema de gestión de una academia deportiva con tres sedes. Consume la API de [academia-erp](https://github.com/SAULABP/academia-erp).

## Pantallas

| Pantalla | Para qué sirve |
|---|---|
| Dashboard | Ingresos, egresos y balance del mes, monto por cobrar, alumnos por sede y cuotas por vencer |
| Alumnos | Registro, búsqueda, foto, historial de pagos y credencial imprimible |
| Cobranza | Generación de mensualidades, registro de pagos y recordatorios por WhatsApp |
| Tienda | Punto de venta con carrito y control de stock |
| Categorías | Alumnos inscritos por categoría y exportación de la lista de asistencia a Excel |
| Sedes, Deportes | Mantenimiento de datos base |
| Egresos, Reportes | Gastos y resumen financiero con gráficos |
| Usuarios, Configuración | Cuentas de administrador y cajero, nombre y logo de la academia |

El cajero solo ve Alumnos, Cobranza y Tienda. El resto de rutas está protegido para el administrador.

## Algunos detalles

- **Recordatorios de pago.** Desde una cuota pendiente se abre WhatsApp con el mensaje ya escrito para el apoderado (`wa.me`). Si el número no tiene código de país, se asume +51.
- **Credencial del alumno.** Se genera en el navegador y se imprime con `window.print()`; no hace falta generar un PDF en el servidor.
- **Sesión.** Un interceptor de Axios agrega el token a cada petición y, si el backend responde 401 o 403, limpia la sesión y redirige al login.
- **Configuración global.** El nombre y el logo de la academia se cargan una vez en un contexto de React y se reflejan en toda la interfaz, incluido el login.
- Tema claro y oscuro, y menú lateral adaptable a celular.

## Stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · shadcn/ui · React Router 7 · Axios · Recharts · SheetJS

## Estructura

```
src/
├── components/   diálogos, credencial y componentes de shadcn/ui
├── context/      sesión, configuración y tema
├── lib/          cliente HTTP y utilidades (WhatsApp)
├── pages/        una página por módulo
├── services/     llamadas a la API por recurso
└── types/        tipos de TypeScript de cada entidad
```

## Correrlo en local

Requisitos: Node.js y el backend corriendo.

```bash
cp .env.example .env    # ajustar VITE_API_URL si hace falta
npm install
npm run dev
```

Queda en `http://localhost:5173`.

| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL base de la API. En local: `http://localhost:8080/api/v1` |

El despliegue está pensado para Vercel; `vercel.json` redirige todas las rutas a `index.html` para que React Router funcione al recargar la página.
