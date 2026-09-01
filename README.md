# Visualizador de Estructuras

Aplicación educativa desarrollada con React y TypeScript para visualizar estructuras de datos y algoritmos de búsqueda paso a paso. La interfaz permite crear estructuras, insertar valores y seguir manual o automáticamente el proceso de búsqueda mientras se observa cómo funciona cada algoritmo.

## Propósito del proyecto

Este proyecto está pensado para que estudiantes y desarrolladores comprendan el funcionamiento práctico de distintas estrategias de búsqueda e indexación. Se enfoca en la visualización interactiva en lugar de en una API o persistencia del lado del servidor.

## Stack tecnológico

- React 19
- TypeScript
- Vite 8
- React Router DOM
- ESLint
- Node.js + npm

Se trata de una aplicación frontend pura. No requiere backend, base de datos ni runtime del lado del servidor para desarrollarse normalmente.

## Requisitos previos

Usa un entorno moderno de Node.js antes de ejecutar la app.

- Node.js 20 LTS o superior
- npm 10 o superior

Comprueba tus versiones con:

```bash
node -v
npm -v
```

## Ejecutar el proyecto en otra terminal

Desde la raíz del proyecto, entra a la carpeta frontend e instala las dependencias:

```bash
cd frontend
npm install
```

Inicia el servidor de desarrollo:

```bash
npm run dev
```

La aplicación suele abrirse en:

```text
http://localhost:5173
```

Si necesitas exponerla en una red local o en otra máquina, usa:

```bash
npm run dev -- --host 0.0.0.0
```

## Comandos útiles

```bash
# instalar dependencias
npm install

# iniciar servidor de desarrollo
npm run dev

# crear build de producción
npm run build

# ejecutar lint
npm run lint

# crear build portable (bundle estático)
npm run build:portable

# previsualizar la build de producción localmente
npm run preview
```

## Estructura del proyecto

```text
visualizador-estructuras/
├── frontend/
│   ├── public/
│   ├── scripts/
│   ├── src/
│   ├── index.html
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── README.md
├── portable-test.png
├── .gitignore
└── README.md
```

### Carpetas principales

- src/app: configuración de la app y rutas
- src/components: componentes reutilizables y de layout
- src/features/internal-search: algoritmos de búsqueda en memoria y visualizadores
- src/features/external-search: implementaciones de búsqueda externa e indexada
- src/pages: páginas principales
- src/styles: estilos compartidos
- scripts: utilidades de build, incluido el script portable

## Patrón de arquitectura usado por la app

Cada algoritmo suele organizarse con este mismo patrón:

- archivo .ts: lógica y generación de pasos
- archivo .types.ts: tipos de datos e interfaces
- *Page.tsx: estado de la página y flujo de interacción del usuario
- *Visualizer.tsx: renderizado visual del estado del algoritmo
- archivo .css: estilos específicos del algoritmo

Esta separación mantiene la lógica del algoritmo independiente de la interfaz React y facilita su modificación o depuración.

## Notas para herramientas de IA y automatización

### Información del proyecto para IA

- Tipo de proyecto: aplicación frontend React
- Framework principal: React 19 con TypeScript
- Herramienta de build: Vite
- Enrutamiento: React Router DOM
- Punto de entrada: frontend/src/main.tsx
- Raíz de la app: frontend/src/App.tsx
- Definición de rutas: frontend/src/app/router.tsx
- Carpetas principales de lógica visual: frontend/src/features/internal-search y frontend/src/features/external-search
- Comando de build: npm run build
- Comando de desarrollo: npm run dev
- Comando de lint: npm run lint
- Comando de exportación portable: npm run build:portable

### Contexto recomendado para IA

Al trabajar en este proyecto, considera que:

- la app está orientada a la interfaz y a la interacción, no a servicios backend;
- cada algoritmo está implementado como una funcionalidad modular dentro de src/features;
- los estados visuales suelen derivarse de estructuras paso a paso en lugar de depender de un backend persistente;
- los cambios deben respetar la estructura existente y mantener la separación entre lógica y UI;
- si agregas nuevos algoritmos o estructuras, sigue el mismo patrón de carpetas ya usado en las funcionalidades actuales.

## Guía de desarrollo

- Prefiere editar la carpeta del feature relevante antes que crear lógica ad hoc en componentes compartidos.
- Mantén la lógica del algoritmo en módulos TypeScript y la renderización en componentes visualizadores.
- Conserva la consistencia del naming del proyecto: carpeta del feature, componente de página, visualizador y archivo CSS.
- Usa npm run lint antes de terminar el trabajo cuando sea posible.

## Licencia

Este proyecto no declara actualmente un archivo de licencia formal en el workspace, por lo que los términos de uso deben confirmarse con el propietario del repositorio antes de una distribución pública o reutilización.
