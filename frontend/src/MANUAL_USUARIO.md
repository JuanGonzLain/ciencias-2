# Manual de usuario

## 1. Presentación

**Visualizador de estructuras** es una aplicación educativa para construir estructuras de datos, ejecutar algoritmos y observar su comportamiento paso a paso.

La aplicación está pensada para apoyar clases, demostraciones y ejercicios de algoritmos de búsqueda, organización de archivos y teoría de grafos. Los datos se procesan en el navegador y las operaciones se muestran mediante estados visuales, mensajes y controles de navegación.

> **[CAPTURA PENDIENTE: pantalla inicial de la aplicación]**
>
> Inserta aquí una captura de la página de inicio.

## 2. Inicio y navegación

### 2.1. Recorrer la aplicación

La navegación principal se organiza en tres áreas:

- **Búsquedas internas:** algoritmos que trabajan directamente sobre estructuras en memoria.
- **Búsquedas externas:** simulaciones de índices, bloques y archivos organizados.
- **Editor de grafos:** creación, edición y análisis de grafos.

Usa los enlaces de regreso, las migas de navegación y los enlaces de las tarjetas para cambiar de sección.

> **[CAPTURA PENDIENTE: menú principal y tarjetas de navegación]**
>
> Inserta aquí una captura donde se vean las áreas principales.

### 2.2. Convenciones de la interfaz

- Los botones deshabilitados indican que una acción todavía no está disponible o que se llegó al inicio o al final de una secuencia.
- Los mensajes de estado explican qué operación se está ejecutando.
- Las áreas resaltadas representan el elemento, bloque, nodo o comparación activa.

## 3. Flujo general de uso

La mayoría de los visualizadores sigue este procedimiento:

1. Selecciona un algoritmo.
2. Define los parámetros solicitados.
3. Crea la estructura.
4. Introduce valores o una clave objetivo.
5. Pulsa el botón de ejecución.
6. Usa **Anterior**, **Siguiente** o **Reproducir** para observar los pasos.
7. Cambia la velocidad o reinicia la secuencia cuando sea necesario.

> **[CAPTURA PENDIENTE: formulario, visualizador y controles de pasos]**
>
> Inserta aquí una captura que muestre el flujo completo de una búsqueda.

## 4. Búsquedas internas

Las búsquedas internas trabajan con listas, tablas o árboles cargados directamente en memoria.

### 4.1. Búsqueda lineal

**Ruta:** `/busquedas/internas/lineal`

La búsqueda lineal revisa los valores desde el primero hasta encontrar el objetivo o llegar al final.

#### Pasos de uso

1. Introduce la lista de valores.
2. Crea la estructura.
3. Escribe el valor que deseas buscar.
4. Inicia la búsqueda.
5. Avanza manualmente o reproduce la secuencia.

El visualizador muestra la posición que se está comparando, los valores ya revisados y el resultado final.

> **[CAPTURA PENDIENTE: búsqueda lineal en ejecución]**
>
> Inserta aquí una captura con una comparación activa.

### 4.2. Búsqueda binaria

**Ruta:** `/busquedas/internas/binaria`

La búsqueda binaria trabaja sobre una lista ordenada. En cada paso compara el objetivo con el elemento central y descarta una mitad del intervalo.

#### Pasos de uso

1. Introduce los valores.
2. Asegúrate de que la lista pueda organizarse en orden ascendente.
3. Introduce el objetivo.
4. Ejecuta la búsqueda.
5. Observa los límites inferior, superior y central.

El visualizador indica qué parte del arreglo permanece activa después de cada comparación.

> **[CAPTURA PENDIENTE: límites de la búsqueda binaria]**
>
> Inserta aquí una captura donde se vean `low`, `middle` y `high` representados visualmente.

### 4.3. Tabla hash

**Ruta:** `/busquedas/internas/hash`

Permite observar cómo una función hash transforma una clave en una posición de la tabla y cómo se resuelven las colisiones.

#### Pasos de uso

1. Define el tamaño de la tabla.
2. Selecciona la función hash disponible.
3. Elige la estrategia de colisión si la pantalla la solicita.
4. Introduce las claves.
5. Ejecuta la inserción o la búsqueda.
6. Observa el bucket calculado y las posiciones consultadas.

Según la configuración, pueden mostrarse funciones basadas en módulo, truncamiento, plegamiento o cuadrado medio, además de sondeo lineal o cuadrático.

> **[CAPTURA PENDIENTE: tabla hash con una colisión]**
>
> Inserta aquí una captura del bucket ocupado y la secuencia de sondeo.

### 4.4. Residuos y residuos múltiples

La aplicación dispone de rutas para variantes de transformación por residuos:

- `/busquedas/internas/residuos`
- `/busquedas/internas/residuos-multiples`

Estas vistas permiten comparar posiciones generadas a partir de residuos y, en el caso de residuos múltiples, estrategias como doble hashing o partición de la tabla.

#### Pasos de uso

1. Define el tamaño de la tabla y los parámetros solicitados.
2. Introduce las claves.
3. Selecciona el modo de búsqueda.
4. Ejecuta la operación.
5. Sigue las posiciones revisadas hasta encontrar la clave o agotar las alternativas.

> **[CAPTURA PENDIENTE: búsqueda por residuos múltiples]**
>
> Inserta aquí una captura de las posiciones visitadas.

### 4.5. Trie binario

**Ruta:** `/busquedas/internas/trie-binario`

El trie binario representa cada clave mediante una secuencia de bits. Cada nivel corresponde a un bit y cada rama representa `0` o `1`.

#### Pasos de uso

1. Define el ancho de bits.
2. Introduce las claves enteras permitidas.
3. Construye el trie.
4. Introduce el valor objetivo.
5. Recorre la ruta binaria indicada por el visualizador.

El sistema marca los nodos visitados y comunica si la rama necesaria existe.

> **[CAPTURA PENDIENTE: trie binario con una ruta resaltada]**
>
> Inserta aquí una captura del árbol y de la búsqueda activa.

### 4.6. Codificación Huffman

**Ruta:** `/busquedas/internas/huffman`

La vista de Huffman construye un árbol a partir de las frecuencias de los caracteres de un texto y muestra los códigos binarios resultantes.

#### Pasos de uso

1. Escribe un texto de entre 1 y 80 caracteres.
2. Pulsa **Construir árbol**.
3. Revisa las frecuencias, códigos y secuencia comprimida.
4. Usa **Anterior** y **Siguiente** para observar las combinaciones de nodos.

La pantalla muestra el tamaño original, el tamaño codificado y una reducción teórica calculada para la demostración.

> **[CAPTURA PENDIENTE: árbol de Huffman y tabla de códigos]**
>
> Inserta aquí una captura donde se vean el árbol, las frecuencias y el código de cada carácter.

## 5. Búsquedas externas

Las búsquedas externas representan un archivo dividido en bloques y muestran las estructuras auxiliares utilizadas para localizar registros.

### 5.1. Búsqueda secuencial indexada

**Ruta:** `/busquedas/externas/indices/primario` o `/busquedas/externas/bloques/estaticos/secuencial`

La aplicación organiza los valores, los divide en bloques y crea un índice disperso con referencias a los bloques.

#### Pasos de uso

1. Define los valores y el tamaño del bloque.
2. Crea u organiza el archivo.
3. Introduce el valor buscado.
4. Ejecuta la búsqueda.
5. Observa primero la consulta del índice y después el recorrido secuencial del bloque.

> **[CAPTURA PENDIENTE: índice disperso y bloque activo]**
>
> Inserta aquí una captura del archivo organizado.

### 5.2. Índice secundario

**Ruta:** `/busquedas/externas/indices/secundario`

Permite consultar una clave secundaria que puede apuntar a uno o varios registros del archivo.

#### Pasos de uso

1. Introduce las claves secundarias o registros solicitados.
2. Construye el índice.
3. Introduce la clave que deseas consultar.
4. Pulsa **Buscar referencias**.
5. Observa las entradas del índice y los registros relacionados.

> **[CAPTURA PENDIENTE: índice secundario y registros relacionados]**
>
> Inserta aquí una captura donde se vea una clave con varias referencias.

### 5.3. Índice multinivel

**Ruta:** `/busquedas/externas/indices/multinivel`

Construye varios niveles de índice a partir de bloques ordenados. Cada nivel resume al nivel inferior hasta llegar a los bloques de datos.

#### Pasos de uso

1. Define el tamaño de los bloques y el número de entradas por nivel.
2. Pulsa **Crear estructura vacía**.
3. Inserta registros uno por uno.
4. Observa cómo se actualizan los bloques y los niveles.
5. Introduce un valor buscado.
6. Pulsa **Iniciar búsqueda** y avanza con los controles.

El botón **Cambiar tamaños** permite volver a la configuración inicial.

> **[CAPTURA PENDIENTE: estructura de índice multinivel]**
>
> Inserta aquí una captura donde se distingan los niveles, bloques y registros.

### 5.4. Búsqueda binaria externa

**Ruta:** `/busquedas/externas/bloques/estaticos/binaria`

Realiza una búsqueda binaria en dos etapas: primero sobre el índice y después sobre el bloque seleccionado.

#### Pasos de uso

1. Introduce el valor buscado.
2. Pulsa **Organizar y buscar**.
3. Observa el intervalo del índice y su punto medio.
4. Observa el intervalo del bloque y su punto medio.
5. Utiliza **Anterior**, **Siguiente**, **Reproducir** o **Reiniciar**.
6. Selecciona la velocidad **Lenta**, **Normal** o **Rápida**.

> **[CAPTURA PENDIENTE: búsqueda binaria en índice y bloque]**
>
> Inserta aquí una captura de la etapa activa.

### 5.5. Bloques dinámicos

**Ruta:** `/busquedas/externas/bloques/dinamicos/encadenamiento`

Distribuye claves mediante una función hash y reserva bloques de desbordamiento cuando una cadena alcanza su capacidad.

#### Pasos de uso

1. Selecciona la función hash disponible.
2. Introduce la clave buscada o la operación solicitada.
3. Pulsa **Agregar y buscar**.
4. Observa el bloque primario y los bloques de desbordamiento.
5. Controla la secuencia con **Anterior**, **Siguiente**, **Reproducir** y **Reiniciar**.

> **[CAPTURA PENDIENTE: bloques dinámicos y cadena de desbordamiento]**
>
> Inserta aquí una captura de una cadena con más de un bloque.

### 5.6. Bloques dinámicos con totales

**Ruta:** `/busquedas/externas/bloques/dinamicos/totales`

Esta vista utiliza un índice de bloques con totales acumulados y permite observar la expansión de la estructura.

#### Pasos de uso

1. Define las columnas `n`, filas `r` y porcentaje de expansión.
2. Pulsa **Crear estructura**.
3. Usa **Insertar dato** para agregar valores.
4. Usa **Buscar clave** para iniciar una consulta.
5. Observa la carga del índice, la selección de cubeta y el acceso al bloque hoja.
6. Controla la animación con los botones de paso y velocidad.

> **[CAPTURA PENDIENTE: índice dinámico de totales]**
>
> Inserta aquí una captura de la estructura antes y después de una expansión.

### 5.7. Secciones en construcción

Algunas rutas muestran una pantalla informativa mientras se completa su visualizador:

- Bloques dinámicos parciales.
- Algunos métodos de transformación de claves.
- Estrategias de expansión dinámica no implementadas en la vista actual.

## 6. Editor de grafos

**Ruta:** `/grafos`

El editor permite crear un grafo, modificarlo directamente sobre un lienzo, cargar o guardar JSON y aplicar algoritmos de análisis.

### 6.1. Crear un grafo

1. Indica la cantidad inicial de vértices.
2. Pulsa **Crear vértices**.
3. Revisa la distribución inicial de los vértices en el lienzo.
4. Usa **Agregar vértice** si necesitas ampliar el grafo.

El editor admite entre 1 y 30 vértices.

> **[CAPTURA PENDIENTE: creación de un grafo con vértices]**
>
> Inserta aquí una captura del lienzo inicial.

### 6.2. Opciones de edición

En el grupo **Opciones** puedes configurar:

- grafo dirigido o no dirigido;
- permitir o restringir aristas paralelas;
- activar etiquetas de aristas;
- editar la etiqueta de una arista seleccionada.

Para mover un vértice, arrástralo dentro del lienzo. Las aristas se recalculan visualmente a partir de las posiciones actuales.

### 6.3. Crear y seleccionar aristas

La interacción del lienzo permite seleccionar vértices y aristas para ejecutar acciones. Según el modo activo, una selección puede representar:

- el primer o segundo extremo de una arista;
- el origen y destino de una ruta;
- una cuerda para un circuito fundamental;
- una rama para un conjunto de corte;
- una arista que se eliminará o contraerá.

Lee el mensaje de estado antes de seleccionar elementos: indica qué tipo de selección espera la herramienta activa.

### 6.4. Acciones generales

- **Agregar vértice:** incorpora un nuevo vértice.
- **Deshacer:** restaura el snapshot anterior disponible.
- **Importar JSON:** carga un grafo desde un archivo compatible.
- **Exportar JSON:** descarga el grafo actual como `grafo.json`.
- **Limpiar:** elimina el contenido actual del lienzo.

El importador valida identificadores, coordenadas, aristas, etiquetas, límites y compatibilidad entre grafos dirigidos y acíclicos.

> **[CAPTURA PENDIENTE: acciones de importación, exportación y deshacer]**
>
> Inserta aquí una captura del grupo de acciones.

### 6.5. Operaciones y matrices

En la pestaña **Operaciones y matrices** se encuentran:

- complemento;
- grafo lineal;
- eliminar vértice;
- eliminar arista;
- contraer arista;
- cargar un grafo B;
- unión, intersección, suma anillo, join y producto cartesiano;
- matriz de adyacencia;
- matriz de incidencia.

Las operaciones que requieren selección muestran una instrucción en el estado del editor. Las operaciones binarias primero solicitan cargar el grafo B y luego habilitan sus botones.

> **[CAPTURA PENDIENTE: pestaña de operaciones y matriz de resultados]**
>
> Inserta aquí una captura con una tabla generada.

### 6.6. Árboles y ciclos

En la pestaña **Árboles y ciclos** puedes calcular o visualizar:

- bosque de expansión;
- bosque de expansión mínimo o máximo cuando existen pesos;
- circuito fundamental;
- conjunto de corte fundamental;
- matriz de circuitos fundamentales;
- matriz de cortes fundamentales;
- comparación o distancia entre árboles guardados.

Algunas operaciones requieren seleccionar una rama o una cuerda. Sigue la indicación que aparece sobre el lienzo.

### 6.7. Pesos y distancias

En la pestaña **Pesos y distancias** se encuentran:

- Dijkstra;
- Bellman-Ford;
- excentricidades;
- todas las distancias mediante Floyd-Warshall;
- rutas y bosques ponderados.

Para Dijkstra y Bellman-Ford se seleccionan origen y destino. Los algoritmos paso a paso muestran el avance de las relajaciones y la ruta encontrada.

### 6.8. Conjuntos, coloreado y emparejamientos

Las pestañas correspondientes permiten calcular:

- conjunto independiente maximal;
- conjunto independiente máximo;
- coloración;
- polinomio cromático;
- conjunto dominante mínimo;
- emparejamiento máximo.

Los resultados se representan con colores, etiquetas en los vértices, resaltado de aristas y tablas cuando corresponde.

> **[CAPTURA PENDIENTE: resultado coloreado de un algoritmo de grafos]**
>
> Inserta aquí una captura con vértices o aristas resaltados.

### 6.9. Secuencias paso a paso

Cuando un algoritmo dispone de una secuencia didáctica, el panel muestra controles para:

- avanzar al siguiente paso;
- volver al paso anterior;
- cancelar la secuencia;
- observar el progreso actual.

El botón para limpiar el resultado elimina el resaltado y devuelve la vista a su estado normal.

## 7. Importación y formatos

### 7.1. Archivo JSON de grafos

Un archivo compatible puede contener, como mínimo, las listas `vertices` y `edges`. También puede incluir `directed` y `labelsEnabled`.

Ejemplo mínimo:

```json
{
  "vertices": [
    { "id": 1, "x": 150, "y": 150 },
    { "id": 2, "x": 350, "y": 150 }
  ],
  "edges": [
    { "source": 1, "target": 2, "label": "A" }
  ],
  "directed": false,
  "labelsEnabled": true
}
```

Los identificadores deben ser enteros únicos. Cada arista debe conectar dos vértices existentes y diferentes.

### 7.2. Grafo B para operaciones binarias

El grafo B se carga desde otro JSON sin reemplazar el grafo actual. Después de cargarlo, puedes ejecutar las operaciones binarias desde la pestaña **Operaciones y matrices**.

## 8. Controles de reproducción

Los visualizadores animados comparten varios controles:

| Control | Función |
|---|---|
| **Anterior** | Regresa un paso. |
| **Siguiente** | Avanza un paso. |
| **Reproducir** | Inicia la reproducción automática. |
| **Pausar** | Detiene temporalmente la reproducción. |
| **Reiniciar** | Regresa al primer paso. |
| **Velocidad** | Cambia el intervalo entre pasos. |

Si un botón aparece deshabilitado, la secuencia no puede avanzar en esa dirección o todavía no se ha creado la estructura.

## 9. Recomendaciones para actividades educativas

- Comienza con pocos valores o vértices para que cada paso sea fácil de seguir.
- Repite la misma entrada con dos algoritmos y compara la cantidad de pasos.
- Detén la reproducción antes de explicar una comparación o una colisión.
- Usa nombres de archivos y capturas que identifiquen el algoritmo y el caso probado.
- En grafos, prueba primero operaciones simples y después algoritmos que requieren seleccionar elementos.
- Exporta un grafo antes de realizar cambios importantes.

## 10. Glosario breve

- **Paso:** estado intermedio de un algoritmo que puede observarse en el visualizador.
- **Índice:** estructura auxiliar que ayuda a localizar registros o bloques.
- **Bloque:** grupo de registros representado como una unidad de almacenamiento.
- **Colisión:** coincidencia de dos claves en una misma posición hash.
- **Vértice:** elemento de un grafo.
- **Arista:** conexión entre dos vértices.
- **Snapshot:** copia temporal del estado del grafo usada para deshacer.
- **Visualizador:** componente que representa la estructura y el paso activo.

