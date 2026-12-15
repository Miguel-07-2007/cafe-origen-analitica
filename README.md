# Cafe Origen Analitica

Proyecto inicial de analitica.

## Ejecutar los indicadores

Requiere Node.js. No necesita dependencias adicionales.

```sh
node src/explorar.js
```

Muestra los indicadores, los totales por ciudad, las unidades por producto y los rankings
con varias ventas, una venta y una lista vacía.

## Verificar equivalencia y casos borde

```sh
node src/verificar.js
```

Compara los indicadores con ciclos y con métodos de arreglo, verifica las agrupaciones,
los rankings y que las entradas conserven su orden y contenido. Imprime `OK` o
`DIFERENTE` en cada comprobación y termina con código `1` si encuentra diferencias.
