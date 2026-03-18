# BTG Funds - Proyecto Frontend

Aplicacion web desarrollada en Angular para la gestion de fondos de inversion, que permite suscribirse, cancelar participaciones, consultar historial y gestionar el saldo del usuario.

---

## Tecnologias utilizadas

- Angular (standalone components)
- TypeScript
- Bootstrap 5
- RxJS (Flujos asíncronos y estado)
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

##  Manejo de estado

La aplicación utiliza RxJS para el manejo de estado con una separación de responsabilidades:

- **Store** (`BehaviorSubject`) como fuente única de verdad  
- **Query** para acceso reactivo a los datos (`Observable`)  
- **Facade** para lógica de negocio y mutaciones  

Este enfoque mantiene los componentes desacoplados, permite una UI reactiva mediante `async` pipe y mejora la escalabilidad y testabilidad.

## Testing

La suite de pruebas usa **Vitest** como runner y assertions, junto con **Angular Testing Library** para los componentes y paginas de la interfaz.

### Cobertura actual

Se implementaron pruebas para:

- `app.spec.ts`
- `application/facades/portfolio.facade.spec.ts`
- `application/queries/portfolio.query.spec.ts`
- `application/store/portfolio.store.spec.ts`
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
git clone https://github.com/eliandv1911/btg-funds-app.git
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
##  Decisiones técnicas

###  Standalone Components

Se utilizó el enfoque moderno de Angular basado en componentes standalone, lo que permite:

* reducir la complejidad estructural (sin módulos)
* mejorar la modularidad
* facilitar la reutilización de componentes
* simplificar la configuración del proyecto

---

### Manejo de estado con RxJS

Se implementó un manejo de estado reactivo utilizando **RxJS**, con una separación clara de responsabilidades:

* **Store (BehaviorSubject)** como fuente única de verdad
* **Query** para acceso reactivo a los datos mediante `Observable`
* **Facade** para encapsular la lógica de negocio y las mutaciones

---

### Bootstrap

Se utilizó Bootstrap para acelerar el desarrollo de la interfaz:

* diseño responsive
* consistencia visual
* rápida implementación de layouts y componentes
* enfoque limpio y funcional

---

###  Mock API

Se simuló un backend mediante servicios locales utilizando RxJS (`of`, `delay`) para:

* desacoplar la UI de dependencias externas
* facilitar pruebas y desarrollo
* simular comportamiento asíncrono real

---

###  Persistencia con localStorage

Se implementó persistencia utilizando `localStorage`:

* mantiene el estado del usuario (saldo, suscripciones, historial)
* no requiere backend
* permite continuidad entre recargas

La persistencia se maneja de forma centralizada desde la capa de aplicación.


---

## Autor

Desarrollado por Elián Díaz  
Software Developer
