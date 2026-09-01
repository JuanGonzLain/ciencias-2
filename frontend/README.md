# Visualizador de estructuras

Aplicación educativa para construir estructuras de datos y observar, paso a
paso, cómo funcionan distintos algoritmos de búsqueda.

## Flujo de interacción

Todas las estructuras siguen el mismo recorrido:

1. El usuario define tamaños y opciones.
2. Crea una estructura vacía.
3. Inserta los valores uno por uno.
4. Observa cada inserción en el visualizador.
5. Introduce el valor que desea buscar.
6. Recorre la búsqueda manualmente o mediante la reproducción automática.

Los índices de los arreglos se muestran desde 1 para facilitar su lectura,
aunque internamente JavaScript continúa trabajando desde 0.

## Organización del código

- `src/components`: componentes visuales y de navegación compartidos.
- `src/features/internal-search`: algoritmos que trabajan en memoria.
- `src/features/external-search`: búsquedas organizadas por archivos y bloques.
- `src/app/router.tsx`: rutas disponibles en la aplicación.
- `src/styles`: estilos compartidos.

Cada algoritmo mantiene separados:

- La lógica y generación de pasos en un archivo `.ts`.
- Los tipos de datos en `.types.ts`.
- La página y su estado en `*Page.tsx`.
- La representación visual en `*Visualizer.tsx`.
- Los estilos específicos en su archivo `.css`.

Esta separación permite probar o modificar un algoritmo sin mezclarlo con la
interfaz de React.

## Comandos

```bash
npm install
npm run dev
npm run build
npm run lint
```

Para generar la versión que puede abrirse sin servidor:

```bash
npm run build:portable
```

## Criterios para comentarios

Los comentarios explican decisiones, reglas del algoritmo o motivos poco
evidentes. Se evita describir literalmente lo que ya expresa el código, para
que la lectura siga siendo natural y los comentarios no queden obsoletos.
