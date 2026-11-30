# Informe técnico del sistema

## 1. Identificación y propósito

**Nombre funcional:** Visualizador de estructuras.

**Tipo de sistema:** aplicación web educativa de frontend.

**Propósito:** permitir que el usuario construya estructuras de datos, ejecute algoritmos de búsqueda y observe sus pasos de forma interactiva. El sistema también contiene un editor de grafos con operaciones y algoritmos de análisis.

La aplicación trabaja principalmente en el navegador. Las estructuras se crean y procesan en memoria; no se observa una API ni una capa de persistencia remota en la implementación actual.

El flujo general descrito en el README es:

1. El usuario define tamaños y opciones.
2. Crea una estructura vacía.
3. Inserta valores.
4. Observa visualmente cada inserción.
5. Introduce un valor objetivo.
6. Recorre la búsqueda manualmente o mediante reproducción automática.

## 2. Tecnologías y dependencias

### Dependencias de ejecución

- **React 19:** construcción de componentes y manejo del estado de la interfaz.
- **React DOM:** montaje de React en el documento HTML.
- **React Router DOM 7:** definición de rutas y navegación entre visualizadores.

### Dependencias de desarrollo

- **TypeScript:** tipado estático y compilación del código `.ts` y `.tsx`.
- **Vite:** servidor de desarrollo y empaquetado de producción.
- **Vitest:** ejecución de pruebas unitarias.
- **ESLint:** análisis estático y reglas de calidad.
- **TypeScript ESLint:** integración de ESLint con TypeScript.
- **Tipos de React, React DOM y Node:** soporte de tipos durante el desarrollo.
- **Plugin de React para Vite:** transformación de JSX y configuración de React.

Las versiones declaradas se encuentran en [`package.json`](../package.json).

### Comandos principales

```bash
npm install
npm run dev
npm run build
npm run lint
npm test
npm run build:portable
```

`build:portable` genera una versión que puede abrirse sin un servidor de aplicación, de acuerdo con la configuración del proyecto.

## 3. Sistema de carpetas

```text
src/
├── App.tsx
├── main.tsx
├── index.css
├── styles/
│   ├── components.css
│   └── legacy.css
├── assets/icons/
├── app/
│   └── router.tsx
├── components/
│   ├── layout/
│   ├── navigation/
│   └── ui/
├── pages/
├── features/
│   ├── internal-search/
│   │   ├── classic/
│   │   └── trees/
│   ├── external-search/
│   │   ├── binary-external/
│   │   ├── dynamic-blocks/
│   │   ├── dynamic-blocks-totals/
│   │   ├── indexed-sequential/
│   │   ├── multilevel-blocks/
│   │   └── secondary-index/
│   └── graphs/
│       └── algorithms/
└── INFORME_TECNICO.md
```

### Responsabilidad de cada zona

- [`main.tsx`](./main.tsx): punto de entrada; crea la raíz de React y habilita `StrictMode`.
- [`App.tsx`](./App.tsx): conecta la aplicación con `RouterProvider`.
- [`app/router.tsx`](./app/router.tsx): concentra las rutas públicas y redirecciones de compatibilidad.
- [`components/`](./components/): componentes compartidos de layout, navegación y controles visuales.
- [`pages/`](./pages/): páginas generales, inicio, catálogos y estados de ruta no encontrada o pendiente.
- [`features/internal-search/`](./features/internal-search/): algoritmos que trabajan con estructuras en memoria.
- [`features/external-search/`](./features/external-search/): simulaciones de búsquedas organizadas en bloques, índices y archivos lógicos.
- [`features/graphs/`](./features/graphs/): editor, visualización y algoritmos de grafos.
- [`assets/icons/`](./assets/icons/): iconos SVG usados por los catálogos y componentes.
- [`styles/`](./styles/): estilos globales y compatibilidad visual compartida.

Cada módulo de algoritmo intenta separar la lógica, los tipos, la página y el visualizador. Esta separación permite probar la lógica sin depender directamente del DOM.

## 4. Arquitectura de la aplicación

La arquitectura es una aplicación React de cliente organizada por funcionalidades.

```text
Entrada del navegador
        │
        ▼
main.tsx
        │
        ▼
App.tsx ── RouterProvider ── app/router.tsx
                                │
              ┌─────────────────┼─────────────────┐
              ▼                 ▼                 ▼
       páginas generales   búsqueda interna   búsqueda externa
                                                    │
                                                    ▼
                                             editor de grafos
```

La página activa administra el estado de su visualizador. Los algoritmos reciben datos simples, calculan una estructura o una secuencia de pasos y devuelven resultados que React representa.

### Patrón de un módulo educativo

La mayoría de los módulos sigue este patrón:

```text
*Page.tsx
  ├── estado del formulario y del paso actual
  ├── validación de entradas
  ├── uso de la función del algoritmo
  └── composición de componentes visuales

algoritmo.ts
  └── construcción de la estructura y generación de pasos

algoritmo.types.ts
  └── contratos de entrada, salida y estados

*Visualizer.tsx
  └── representación visual de la estructura y del paso activo

algoritmo.css
  └── presentación específica de la funcionalidad
```

## 5. Flujo de datos

### Flujo general de una búsqueda interna

```text
Entrada del usuario
      │
      ▼
Page.tsx valida y normaliza los datos
      │
      ▼
función del algoritmo crea pasos inmutables
      │
      ▼
estado currentStep selecciona el paso visible
      │
      ▼
Visualizer.tsx pinta estados, índices y mensajes
      │
      ▼
controles Anterior/Siguiente o reproducción automática
```

Los módulos lineal, binario, tabla hash, residuos múltiples, trie binario y Huffman siguen variaciones de este flujo.

### Flujo de una búsqueda externa

Las búsquedas externas simulan archivos y bloques, aunque los datos siguen viviendo en memoria del navegador.

```text
Valores y configuración
      │
      ▼
Construcción de bloques, índices o niveles
      │
      ▼
Estructura tipada
      │
      ▼
Pasos de carga, comparación, expansión o recorrido
      │
      ▼
Visualizador de archivo, índice y bloque activo
```

Los principales módulos son:

- **Secuencial indexado:** organiza valores por bloques y construye un índice disperso.
- **Binaria externa:** realiza una búsqueda binaria sobre el índice y después sobre el bloque seleccionado.
- **Índice secundario:** relaciona una clave secundaria con uno o varios registros.
- **Índice multinivel:** construye niveles cada vez más pequeños a partir de las primeras claves de los bloques.
- **Bloques dinámicos:** simula inserciones y encadenamiento de bloques.
- **Bloques dinámicos con totales:** usa totales acumulados para guiar el acceso a las hojas.

### Flujo del editor de grafos

```text
Interacción con el lienzo SVG
      │
      ▼
GraphEditor.tsx actualiza vértices, aristas y selección
      │
      ├── operaciones de edición
      ├── importación/exportación JSON
      └── llamada a un algoritmo de Graphs/algorithms
                    │
                    ▼
             ResultOverlay
                    │
                    ▼
       resaltado, tabla y mensaje en la vista
```

El editor puede mantener un segundo grafo para operaciones binarias y conserva snapshots para deshacer cambios.

La interfaz está en [`editor/GraphEditor.tsx`](./features/graphs/editor/GraphEditor.tsx), que conecta las acciones con las funciones de algoritmos. Las pestañas y sus controles están en [`editor/GraphToolsPanel.tsx`](./features/graphs/editor/GraphToolsPanel.tsx). La lógica pura se agrupa por tema:

| Categoría | Lógica implementada | Archivo |
|---|---|---|
| Pesos y distancias | Kruskal mínimo/máximo, Dijkstra, Bellman-Ford, excentricidades, Floyd-Warshall y sus secuencias paso a paso. | [`weightsDistances.ts`](./features/graphs/algorithms/weightsDistances.ts) |
| Árboles y ciclos | Bosques generadores y aleatorios, circuitos y cortes fundamentales, sus matrices y distancia entre árboles. | [`treesCycles.ts`](./features/graphs/algorithms/treesCycles.ts) |
| Conjuntos y coloreado | Conjuntos independientes maximal y máximo, coloración exacta y paso a paso, polinomio cromático y conjunto dominante mínimo. | [`setsColoring.ts`](./features/graphs/algorithms/setsColoring.ts) |
| Emparejamientos | Emparejamiento máximo con caminos aumentantes para grafos bipartitos y programación dinámica para grafos generales; incluye las comprobaciones de cubrimientos y teoremas asociados. | [`matching.ts`](./features/graphs/algorithms/matching.ts) |
| Operaciones y matrices | Complemento, grafo lineal, eliminación y contracción, operaciones binarias, matrices de adyacencia e incidencia. | [`operationsMatrices.ts`](./features/graphs/algorithms/operationsMatrices.ts) |
| Utilidades compartidas | Estructura de conjuntos disjuntos usada por algoritmos de árboles y utilidades de dirección, ciclos y validación de datos del grafo. | [`algorithmUtils.ts`](./features/graphs/algorithms/algorithmUtils.ts), [`editor/graphUtils.ts`](./features/graphs/editor/graphUtils.ts) |

## 6. Módulos principales de lógica

### Búsquedas internas

- [`classic/linear/linearSearch.ts`](./features/internal-search/classic/linear/linearSearch.ts): recorre los valores desde el inicio y genera un paso por comparación.
- [`classic/binary/binarySearch.ts`](./features/internal-search/classic/binary/binarySearch.ts): mantiene los límites inferior y superior del intervalo activo y reduce el intervalo en cada comparación.
- [`classic/hash-map/hashMap.ts`](./features/internal-search/classic/hash-map/hashMap.ts): implementa funciones hash, inserción y estrategias de resolución de colisiones.
- [`classic/multiple-residue/multipleResidue.ts`](./features/internal-search/classic/multiple-residue/multipleResidue.ts): calcula secuencias de posiciones con residuos y doble hashing.
- [`classic/shared/numberArrayInput.ts`](./features/internal-search/classic/shared/numberArrayInput.ts): convierte y valida listas numéricas introducidas por el usuario.
- [`trees/binary-trie/binaryTrie.ts`](./features/internal-search/trees/binary-trie/binaryTrie.ts): construye un trie binario a partir de los bits de cada clave y genera su recorrido.
- [`trees/huffman/huffman.ts`](./features/internal-search/trees/huffman/huffman.ts): calcula frecuencias, construye el árbol de Huffman y produce códigos binarios.

### Búsquedas externas

- [`indexed-sequential/indexedSequential.ts`](./features/external-search/indexed-sequential/indexedSequential.ts): crea bloques ordenados e índice disperso.
- [`binary-external/externalBinary.ts`](./features/external-search/binary-external/externalBinary.ts): genera los pasos de búsqueda binaria sobre dos niveles.
- [`secondary-index/secondaryIndex.ts`](./features/external-search/secondary-index/secondaryIndex.ts): construye y consulta un índice secundario.
- [`multilevel-blocks/multilevelBlock.ts`](./features/external-search/multilevel-blocks/multilevelBlock.ts): crea bloques y niveles de índice cada vez más pequeños.
- [`dynamic-blocks/dynamicBlocks.ts`](./features/external-search/dynamic-blocks/dynamicBlocks.ts): simula bloques dinámicos, inserciones y búsqueda encadenada.
- [`dynamic-blocks-totals/dynamicBlocksTotals.ts`](./features/external-search/dynamic-blocks-totals/dynamicBlocksTotals.ts): modela un índice dinámico guiado por totales.

### Grafos

- [`editor/GraphEditor.tsx`](./features/graphs/editor/GraphEditor.tsx): coordina el estado, la interacción SVG, las importaciones, las operaciones y el resultado visual.
- [`editor/graphUtils.ts`](./features/graphs/editor/graphUtils.ts): crea vértices, valida grafos, detecta ciclos dirigidos y controla límites.
- [`algorithmUtils.ts`](./features/graphs/algorithms/algorithmUtils.ts): contiene utilidades compartidas, como estructuras para componentes disjuntos.
- [`weightsDistances.ts`](./features/graphs/algorithms/weightsDistances.ts): rutas mínimas, distancias, excentricidades y bosques ponderados.
- [`treesCycles.ts`](./features/graphs/algorithms/treesCycles.ts): bosques de expansión, circuitos, cortes y matrices asociadas.
- [`setsColoring.ts`](./features/graphs/algorithms/setsColoring.ts): conjuntos independientes, dominación, coloreado y polinomio cromático.
- [`matching.ts`](./features/graphs/algorithms/matching.ts): emparejamientos máximos y cubiertas relacionadas.
- [`operationsMatrices.ts`](./features/graphs/algorithms/operationsMatrices.ts): complemento, grafo lineal, operaciones binarias y matrices.

## 7. Módulos visuales

### Componentes compartidos

- `layout/`: encabezado, layout general y contenedor de páginas.
- `navigation/`: enlaces de regreso, breadcrumbs y contexto de navegación.
- `ui/`: badges, tarjetas, iconos, steppers, construcción de listas y encabezados visuales.

Estos componentes reducen la duplicación entre las páginas y mantienen una presentación coherente.

### Páginas y visualizadores

Las páginas `*Page.tsx` son responsables de la interacción y el estado. Los componentes `*Visualizer.tsx` reciben estructuras y pasos ya calculados, y se concentran en producir HTML, SVG o listas visuales.

En el editor de grafos, el lienzo se construye directamente en [`editor/GraphEditor.tsx`](./features/graphs/editor/GraphEditor.tsx), mientras que el panel de operaciones está separado en [`editor/GraphToolsPanel.tsx`](./features/graphs/editor/GraphToolsPanel.tsx).

### Estilos

- Los estilos globales se encuentran en [`index.css`](./index.css), [`styles/components.css`](./styles/components.css) y [`styles/legacy.css`](./styles/legacy.css).
- Cada visualizador externo suele tener su propio CSS dentro de su carpeta.
- Los iconos se mantienen como recursos SVG en [`assets/icons/`](./assets/icons/).

## 8. Tipado, validación y pruebas

Los archivos `.types.ts` definen contratos explícitos para estructuras, configuraciones, estados y pasos. Esto permite que las páginas y visualizadores compartan datos con una forma conocida.

La validación se realiza principalmente en las funciones de construcción y en los formularios de cada página. En grafos, [`editor/graphUtils.ts`](./features/graphs/editor/graphUtils.ts) valida además identificadores, coordenadas, aristas, límites y opciones de dirección.

Las pruebas unitarias disponibles se concentran en los algoritmos de grafos:

- `matching.test.ts`
- `operationsMatrices.test.ts`
- `setsColoring.test.ts`
- `treesCycles.test.ts`
- `weightsDistances.test.ts`
- `graphUtils.test.ts`

## 9. Detalles matemáticos — pendiente

> **Placeholder:** completar esta sección con la fundamentación matemática de cada algoritmo.

Debe incluir, como mínimo:

- complejidad temporal y espacial de las búsquedas internas;
- funciones hash, módulo, truncamiento, plegamiento, cuadrado medio y sondeo;
- representación binaria y profundidad del trie;
- frecuencias, propiedad voraz y longitud esperada de Huffman;
- organización de índices, bloques, fan-out y costos de acceso externo;
- grafos: caminos mínimos, árboles de expansión, matrices, coloración, emparejamientos y conjuntos;
- condiciones de validez, límites implementados y diferencias entre el modelo educativo y una implementación de almacenamiento real.

## 10. Observaciones técnicas

- La aplicación es principalmente **monolítica en el cliente**, pero está modularizada por funcionalidad.
- No se detecta una capa backend ni persistencia de datos de usuario.
- El estado se conserva mientras la página está montada; la exportación JSON del editor de grafos permite sacar una copia explícita del grafo.
- La navegación utiliza hash routing, lo que facilita abrir la versión portable sin depender de reglas de reescritura del servidor.
- El README describe una convención de separación entre lógica, tipos, página, visualizador y estilos que coincide con la organización observada, aunque algunos módulos —como grafos— concentran más responsabilidades en el editor principal.
