# BTG Funds - Proyecto Frontend

Aplicacion web desarrollada en Angular para la gestion de fondos de inversion, que permite suscribirse, cancelar participaciones, consultar historial y gestionar el saldo del usuario.

---

## Tecnologias utilizadas

- Angular (standalone components)
- TypeScript
- Bootstrap 5
- RxJS
- Angular Signals (manejo de estado)
- Reactive Forms
- Vitest + Angular Testing Library (testing)

---

## Arquitectura

Se implemento una arquitectura por capas siguiendo buenas practicas:

```text
domain/          -> modelos, constantes, utilidades
infrastructure/  -> servicios (mock API, localStorage)
application/     -> facade (logica de negocio)
presentation/    -> UI (Atomic Design)
```

### Atomic Design

La UI esta estructurada en:

- **Atoms** -> botones, badges, alerts
- **Molecules** -> balance-card, transaction-item
- **Organisms** -> fund-card, subscribe-modal, transaction-list
- **Pages** -> funds-page, history-page

Esto permite:

- reutilizacion
- escalabilidad
- mantenimiento sencillo

---

## Funcionalidades

### Fondos

- Visualizacion de fondos disponibles
- Categorias: FPV / FIC
- Monto minimo por fondo

### Suscripcion

- Seleccion de monto
- Validacion de monto minimo
- Seleccion de metodo de notificacion (Email / SMS)
- Validacion de saldo disponible

### Cancelacion

- Confirmacion previa (modal)
- Devolucion automatica del saldo

### Historial

- Registro de suscripciones y cancelaciones
- Fecha, monto, tipo y mensaje
- Visualizacion clara por tipo de transaccion

### Notificaciones (simuladas)

- Mensajes de confirmacion en UI
- Diferenciacion por Email / SMS

### Persistencia

- Uso de `localStorage`
- Mantiene:
  - saldo
  - suscripciones
  - historial

---

## Manejo de estado

Se utilizo un **Facade (`PortfolioFacade`) con Angular Signals** como unica fuente de verdad.

Responsabilidades:

- manejar saldo
- gestionar suscripciones
- registrar transacciones
- validar reglas de negocio
- persistir estado

Esto evita logica en los componentes y mejora testabilidad.

---

## Testing

La suite de pruebas usa **Vitest** como runner y assertions, junto con **Angular Testing Library** para los componentes y paginas de la interfaz.

### Cobertura actual

Se implementaron pruebas para:

- `app.spec.ts`
- `application/facades/portfolio.facade.spec.ts`
- `domain/utils`
  - `currency.util.spec.ts`
  - `id.util.spec.ts`
- `infrastructure/services`
  - `funds-api.service.spec.ts`
  - `portfolio-storage.service.spec.ts`
- `presentation`
  - atoms
  - molecules
  - organisms
  - templates
  - pages

### Enfoque de pruebas

- **UI y paginas**: Angular Testing Library (`render`, `screen`, `fireEvent`)
- **Servicios, facade y utilidades**: pruebas unitarias directas con `TestBed` y `Vitest`

### Ejecutar pruebas

Correr toda la suite:

```bash
ng test
```

Correr todos los tests bajo `src/app`:

```bash
npx ng test --watch=false --include='src/app/**/*.spec.ts'
```

Correr solo la capa de presentacion:

```bash
npx ng test --watch=false --include='src/app/presentation/**/*.spec.ts'
```

---

## Instalacion y ejecucion

### 1. Clonar el repositorio

```bash
git clone <repo-url>
cd btg-funds-app
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Ejecutar aplicacion

```bash
ng serve
```

Abrir en:

```text
http://localhost:4200
```

---

## Decisiones tecnicas

### Standalone Components

Se utilizo el enfoque moderno de Angular para reducir complejidad y mejorar modularidad.

### Signals en lugar de NgRx

Para esta prueba se eligio Signals por:

- menor complejidad
- suficiente para el alcance
- mejor legibilidad

### Bootstrap

Para acelerar desarrollo UI:

- responsive
- consistente
- limpio

### Mock API

Se simulo backend con servicios locales para simplificar la solucion.

### localStorage

Persistencia simple sin necesidad de backend.

---

## Autor

Desarrollado por Elian Diaz  
Software Developer
