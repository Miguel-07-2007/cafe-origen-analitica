# Bitácora

Registro de decisiones, implementaciones y pruebas realizadas durante el
desarrollo del proyecto.

## Diccionario de datos

Cada venta contiene los siguientes campos:

- `id`: número entero; identifica la venta.
- `fecha`: texto (`YYYY-MM-DD`); fecha de la venta.
- `cliente`: texto; identifica al cliente.
- `producto`: texto; producto vendido.
- `ciudad`: texto; ciudad de la venta.
- `cantidad`: número entero; unidades vendidas.
- `precio`: número entero; precio unitario.

## Casos borde detectados

1. Se detectaron variantes del nombre de ciudad: `medellín` y `Medellín`. Para agrupar las ventas, se estableció su normalización a `Medellín`.
2. Se conservó el registro con cantidad cero (`id: 8`), que aporta cero unidades y cero ingresos. Se excluyó del cálculo del tiquet promedio, que cuenta solo ventas con cantidad mayor que cero.
3. Se utilizó el código de cliente como clave, porque no hay una tabla de referencia con nombres u otros datos.

## Comprobaciones iniciales

La comprobación de `ultimoRegistro(variasVentas)` devolvió el último registro:

```js
{
    id: 12,
    fecha: '2026-09-06',
    cliente: 'C08',
    producto: 'Origen Nariño 250 g',
    ciudad: 'Bogotá',
    cantidad: 3,
    precio: 26000
}
```

También se comprobó que `totalVendido(noVentas)` devuelve `0` cuando la lista está vacía.

## Métodos de arreglo y agrupaciones

Se incorporaron `map`, `filter` y `reduce`. Las versiones con ciclos se conservaron
como referencia para comprobar que los resultados fueran equivalentes.

- `map` transforma elementos.
- `filter` selecciona los que cumplen una condición.
- `reduce` acumula un resultado, con `0` como valor inicial para sumas y un
  diccionario vacío para agrupaciones.

Las versiones terminadas en `M` mantienen las reglas de las versiones con ciclos,
incluido el tratamiento de cantidades cero o negativas.

### Las cinco preguntas sobre colecciones

El análisis de las funciones se organizó a partir de estas preguntas:

1. **¿Qué se recorre?** Los elementos que consulta cada función.
2. **¿Qué se filtra?** La condición para seleccionar elementos, si existe.
3. **¿Qué se transforma?** El valor obtenido de cada elemento.
4. **¿Qué se acumula?** El resultado construido durante el recorrido.
5. **¿Cómo se agrupa?** La clave que reúne los elementos, si hay grupos.

#### Consultas directas

Estas funciones no recorren toda la colección, ni filtran, acumulan o agrupan:

- **`primerRegistro`:** consulta la primera posición. Devuelve la venta o `null`.
- **`ultimoRegistro`:** consulta la última posición. Devuelve la venta o `null`.
- **`productoEnPosicion`:** consulta la posición solicitada y extrae el nombre del
  producto. Devuelve `null` si no existe una venta allí.
- **`valorVenta`:** trabaja con una sola venta y calcula `cantidad * precio`.

#### Sumas, búsquedas y promedio

Estas funciones recorren ventas y no construyen grupos.

- **`totalVendido` / `totalVendidoM`:** convierten cada venta en su valor y suman
  los ingresos desde `0`, sin filtrar. La primera usa `for...of`; la segunda,
  `map(valorVenta)` y `reduce`.
- **`unidadesVendidas` / `unidadesVendidasM`:** suman las cantidades desde `0`,
  sin filtrar. La primera usa `for...of`; la segunda, `reduce`.
- **`ventasPorCiudad` / `ventasPorCiudadM`:** seleccionan las ventas de la ciudad
  solicitada y suman sus valores desde `0`. Comparan nombres con
  `trim().toLowerCase()`. La primera usa un ciclo; la segunda, `filter` y
  `totalVendidoM`. Devuelven el total de una ciudad.
- **`ventaMayor`:** compara el valor de cada venta y conserva la de mayor ingreso.
  Empieza con la primera venta y devuelve `null` si la lista está vacía.
- **`tiquetPromedio`:** selecciona ventas con cantidad mayor que cero, suma sus
  ingresos y divide por el número de ventas válidas. Redondea el resultado a un
  entero y devuelve `0` si no hay ventas válidas.

#### Normalización y agrupaciones

- **`normalizarCiudad`:** elimina espacios externos y pasa el nombre a minúsculas.
  Después recorre sus palabras con `map`, pone la primera letra de cada una en
  mayúscula y las une con `join`. Conserva las tildes y produce la clave para
  agrupar; no filtra registros ni acumula totales.
- **`totalPorCiudad`:** recorre todas las ventas con `reduce`, sin filtrar.
  Normaliza cada ciudad y acumula `cantidad * precio` bajo esa clave.
- **`unidadesPorProducto`:** recorre todas las ventas con `reduce`, sin filtrar.
  Acumula las cantidades bajo el nombre exacto de cada producto.

Los diccionarios internos empiezan con `Object.create(null)`: un objeto vacío sin
propiedades heredadas. Al terminar, `totalPorCiudad` y `unidadesPorProducto`
devuelven un objeto normal usando `{ ...diccionario }`.

#### Rankings de productos

**`rankingProductosPorUnidades(ventas)`**

1. Obtiene las unidades acumuladas por producto con `unidadesPorProducto`.
2. Convierte las entradas del diccionario en objetos `{ producto, unidades }`
   usando `Object.entries` y `map`.
3. Ordena una copia con `sort`, de mayor a menor cantidad, sin filtrar productos.

**`topProductosPorValor(ventas, k)`**

1. Recorre las ventas con `reduce` y acumula ingresos por nombre exacto de producto.
2. Convierte las entradas en objetos `{ producto, valor }` con `Object.entries`
   y `map`.
3. Ordena una copia de mayor a menor ingreso y toma los primeros `k` con `slice`.

Se definieron las siguientes reglas compartidas y se comprobaron los casos borde:

- Los empates se resuelven por nombre ascendente con `localeCompare` en español.
- `[...productos]` crea la copia que se ordena con `sort`.
- Una lista vacía produce `[]` en ambos rankings.
- En el top por valor, `k <= 0` produce `[]`. Si `k` supera el número de productos,
  se devuelven todos.

Las pruebas confirmaron que las funciones conservan el orden y el contenido del
arreglo de ventas recibido. Con listas vacías, las sumas devuelven `0` y las
agrupaciones, `{}`.

### Resultados comprobados

Con los datos iniciales se obtuvieron los siguientes resultados:

**Total vendido: 985.000 · Unidades vendidas: 21**

Los valores monetarios se muestran con punto como separador de miles.

#### Ventas por ciudad

| Ciudad | Total vendido |
| --- | ---: |
| Medellín | 356.000 |
| Bogotá | 276.000 |
| Cali | 185.000 |
| Pereira | 168.000 |
| **Total** | **985.000** |

Se obtuvieron cuatro grupos y se comprobó que su suma coincide con el total general.

#### Ranking por unidades

| Posición | Producto | Unidades |
| --- | --- | ---: |
| 1 | Origen Huila 500 g | 7 |
| 2 | Origen Nariño 250 g | 6 |
| 3 | Origen Sierra 500 g | 5 |
| 4 | Prensa francesa | 2 |
| 5 | Molino manual | 1 |
| | **Total** | **21** |

#### Tres productos con mayor ingreso

| Posición | Producto | Valor vendido |
| --- | --- | ---: |
| 1 | Origen Huila 500 g | 294.000 |
| 2 | Origen Sierra 500 g | 225.000 |
| 3 | Prensa francesa | 190.000 |

### Verificación de equivalencia

Las comprobaciones de equivalencia se ejecutaron con:

```sh
node src/verificar.js
```

**Resultado de esta etapa: 68 verificaciones correctas, todas `OK`, con código de salida `0`.**

La función `verificar` compara de forma profunda un resultado con su valor esperado.
Cuenta las comprobaciones y las diferencias, e identifica cada una por caso e
indicador. Los ciclos del script recorren los casos y las ciudades.

Se verificaron los siguientes aspectos:

- **Equivalencia:** los tres pares de funciones con ciclos y métodos de arreglo
  devuelven los mismos resultados.
- **Datos de entrada:** varias ventas, una venta, lista vacía, ciudades con espacios
  y mayúsculas, y cantidades cero o negativas.
- **Búsqueda por ciudad:** las cuatro ciudades, variantes de escritura y una ciudad
  sin registros.
- **Agrupaciones y rankings:** resultados esperados explícitos, los tres productos
  de mayor ingreso, empates y valores de `k` de borde.
- **Conservación de datos:** cada entrada se compara con una copia profunda previa.
  Al final se comprueba de nuevo que `ventas` conserve su orden y todos sus campos.

El caso artificial con cantidades negativas se utilizó para comprobar equivalencia,
sin cambiar las reglas de validación.

Si encuentra una discrepancia, el script imprime `DIFERENTE` y termina con código `1`.

## Entrega v0.1 — 14 de diciembre de 2026

### Reporte de negocio por consola

Se agregó `src/reporte.js` para integrar los datos y las funciones con `require`.
La ejecución se realizó desde la carpeta del proyecto:

```sh
node src/reporte.js
```

El informe incluye un resumen general, ventas por ciudad, unidades por producto
y el top 3 por valor. La salida usa `console.log`, `console.table` y plantillas de
texto, con los importes en pesos colombianos mediante `toLocaleString("es-CO")`.

También se agregaron dos resúmenes diarios y se implementó la función pura
`ventasDelDia(ventas, fecha)`. Esta usa `filter` para seleccionar una fecha exacta
sin modificar la entrada y devuelve `[]` si no encuentra ventas.

| Indicador | General | 2026-09-01 | 2026-09-07 |
| --- | ---: | ---: | ---: |
| Registros de venta | 12 | 2 | 0 |
| Unidades vendidas | 21 | 3 | 0 |
| Total vendido (COP) | 985.000 | 110.000 | 0 |
| Ticket promedio (COP) | 89.545 | 55.000 | 0 |

### Depuración de los errores reportados

La revisión de los dos errores reportados confirmó que las funciones de v0.1 ya
tenían las protecciones necesarias. Al no contar con el código preliminar del
compañero, se reprodujeron los síntomas en pruebas controladas, omitiendo esas
protecciones y comparando los resultados con v0.1. Las causas registradas
corresponden a esas reproducciones.

#### Error 1: Bogotá aparece dos veces

**Síntoma:** las ventas de una misma ciudad quedan repartidas en dos grupos.

**Entrada que lo produce:** dos ventas con variantes del nombre de Bogotá.
Se usaron copias de los registros `id: 2` e `id: 6`, conservando sus cantidades y precios:

```js
const variantesBogota = [
    { ...ventas[1], ciudad: "Bogotá" },
    { ...ventas[5], ciudad: " BOGOTÁ " }
];
```

**Hipótesis:** el uso del texto original como clave, sin eliminar espacios externos
ni unificar las mayúsculas, podría separar las ventas de una misma ciudad.

**Prueba realizada:** en `src/verificar.js` se agrupó primero con
`grupos[venta.ciudad]` y después con `totalPorCiudad`. Mediante `console.log` se
compararon la entrada, las claves sin normalizar y el resultado de v0.1.

- Sin normalizar: `"Bogotá"` acumula `26000` y `" BOGOTÁ "` acumula `52000`.
- Con la función actual: existe una sola clave, `"Bogotá"`, con `78000`.
- La comparación profunda confirma que los registros de entrada se conservan.

**Causa:** en la reproducción, las cadenas diferentes se convierten en claves
diferentes aunque representen la misma ciudad.

**Corrección:** se mantuvo la normalización existente en `totalPorCiudad`, que usa
`normalizarCiudad` antes de acumular. Se agregó una prueba de regresión que exige
exactamente `{ "Bogotá": 78000 }` y se comprobó en la salida del reporte que
Medellín, Bogotá, Cali y Pereira aparecieran una sola vez cada una.

#### Error 2: ticket promedio inválido en un día sin ventas

**Síntoma:** el ticket promedio muestra `NaN` al consultar una fecha sin registros.

**Entrada que lo produce:** `ventasDelDia(ventas, "2026-09-07")` devuelve `[]`.
Una fórmula sin protección intenta dividir cero entre cero:

```js
const promedioSinValidacion = totalVendido(ventasDiaVacio) / ventasDiaVacio.length;
// 0 / 0 produce NaN.
```

**Hipótesis:** calcular el promedio sin comprobar que el denominador sea mayor
que cero podría producir `NaN` en un día sin ventas.

**Prueba realizada:** se usó `console.log` para revisar la fecha, el número de
registros, el total y los resultados de las dos fórmulas. Se comprobó que
`Number.isNaN(promedioSinValidacion)` fuera `true` y que el resumen de v0.1
devolviera cero registros, unidades, ingresos y ticket promedio. También se probó
una lista con una única venta de cantidad cero.

**Causa:** en la reproducción, la división `0 / 0` genera `NaN`.
Tener registros tampoco garantiza un denominador válido si ninguno tiene
cantidad mayor que cero.

**Corrección:** se mantuvo la protección de `tiquetPromedio`, que selecciona ventas
con cantidad mayor que cero y devuelve `0` antes de dividir si no hay ninguna.
Se agregaron pruebas para estos casos y se comprobó que el reporte mostrara los
indicadores en cero y el mensaje «Sin ventas registradas para esta fecha».

### Evidencia de ejecución

Se ejecutaron ambos comandos y se revisaron sus resultados:

```sh
node src/reporte.js
node src/verificar.js
```

- **Reporte:** código de salida `0`, todas las secciones presentes, sin `NaN`,
  `undefined` ni ciudades duplicadas.
- **Días de ejemplo:** el 1 de septiembre muestra ingresos por `110000` y ticket
  de `55000`; el 7 de septiembre muestra el aviso y todos los indicadores en cero.
- **Verificador:** 85 comprobaciones correctas y código de salida `0`.

Los registros de depuración del verificador muestran `NaN` únicamente en la
reproducción intencional de la fórmula defectuosa. El informe de negocio no lo muestra.

El propósito del proyecto, su ejecución, sus reglas y las preguntas que responde
quedaron documentados en `README.md`. La entrega v0.1 quedó registrada en el
commit `7ea4fc4`.

## Predicción de crecimiento de operaciones

Antes de ejecutar la medición, se planteó la siguiente predicción al multiplicar
`n` por 10:

- `totalVendido` visitará 10 veces más ventas: crecimiento lineal, O(n).
- `ventaMayor` visitará 10 veces más ventas y hará 10 veces más comparaciones,
  aproximadamente: crecimiento lineal, O(n).
- `totalPorCiudad` visitará 10 veces más ventas: crecimiento lineal, O(n).
- `primeraVenta` consultará la primera posición una vez sin importar `n`:
  crecimiento constante, O(1).

### Comparación con los resultados

Se ejecutó `node src/medir.js` después de registrar la predicción. Los conteos fueron:

| n | `totalVendido` | `ventaMayor` | `totalPorCiudad` | `primeraVenta` |
|---:|---:|---:|---:|---:|
| 100 | 100 | 199 | 100 | 1 |
| 1.000 | 1.000 | 1.999 | 1.000 | 1 |
| 10.000 | 10.000 | 19.999 | 10.000 | 1 |
| 100.000 | 100.000 | 199.999 | 100.000 | 1 |

Al multiplicar `n` por 10, `totalVendido` y `totalPorCiudad` cuentan exactamente
10 veces más visitas. `ventaMayor` cuenta una visita inicial y, para cada venta
restante, una visita y una comparación (`2n - 1` operaciones); sus conteos son
aproximadamente 10 veces mayores. `primeraVenta` conserva una operación para
todos los tamaños.

### Clasificación Big O

- **`totalVendido`: O(n).** Su ciclo visita cada venta una sola vez; el contador
  aumenta una vez por visita.
- **`ventaMayor`: O(n).** Recorre las ventas desde la segunda, visitando cada una
  y comparando su valor con el mayor actual. Aunque cuenta dos operaciones por
  iteración, el conteo es `2n - 1`, que sigue siendo lineal, no O(n²).
- **`totalPorCiudad`: O(n).** Su ciclo procesa cada venta una vez para normalizar
  la ciudad y acumular el total.
- **`primeraVenta`: O(1).** Solo consulta la posición cero, sin recorrer el
  arreglo; por eso el contador es 1 aunque cambie `n`.

## Clientes recurrentes

Antes de medir, se planteó que al duplicar n el tiempo sería aproximadamente
cuatro veces mayor, por las comparaciones de todos los pares.

La traza se realizó con los clientes A, B, A, C, B:

- i=0: 4 comparaciones entre clientes; A se agrega.
- i=1: 3 comparaciones; B se agrega.
- i=2: 2 comparaciones; sin coincidencias.
- i=3: 1 comparación; sin coincidencias.
- i=4: 0 comparaciones.

Total: 10 comparaciones directas entre ventas, en general `n(n - 1) / 2`.
`includes` se invoca dos veces: primero sobre `[]` y después sobre `["A"]`.
Estas búsquedas añaden una comparación entre clientes, para un total de 11
en esta traza.

Se comprobó que la función devuelve C01, C02 y C03 con los 12 datos del Día 1.
Al duplicar n, se observó una tendencia de crecimiento cercana a cuatro veces el
tiempo anterior, coherente con el trabajo cuadrático de comparar pares:

| n | Tiempo |
|---:|---:|
| 1.000 | 7,339 ms |
| 2.000 | 21,069 ms |
| 4.000 | 69,872 ms |
| 8.000 | 293,459 ms |
| 16.000 | 918,973 ms |

Los factores entre tamaños consecutivos fueron 2,9; 3,3; 4,2 y 3,1. Varían por
el ruido de ejecución y la generación aleatoria de clientes, pero muestran la
tendencia cuadrática.

Con el tiempo de 16.000 ventas, se proyectaron 35,9 s para 100.000 siguiendo el
crecimiento cuadrático. La ejecución con 100.000 ventas tardó 48,2 s. A partir
de esa medición se estimó el tiempo para un millón:
`48.238,026 ms * (1.000.000 / 100.000)² = 4.823.802,6 ms`, alrededor de
80,4 minutos. La prueba con un millón de ventas no se ejecutó.

`includes` también busca en una lista y puede tomar O(n). En el peor caso, hay
muchas coincidencias mientras la lista de recurrentes ya es grande, lo que
puede elevar el costo total a O(n³), aunque los pares del ciclo anidado por sí
solos hacen O(n²). El generador reparte compras entre muchos clientes, por eso
la medición se acerca al crecimiento cuadrático.

**Conclusión para la gerente:** al aumentar el historial, el reporte tiene que
comparar muchas más parejas de compras. En la prueba, 100.000 ventas tardaron
casi un minuto, y un millón podría tardar alrededor de 80 minutos; por eso el
reporte parece quedarse pensando con historiales grandes.

## Complejidad espacial del reporte por ciudad

La comparación de `totalCiudadCadena` y `totalCiudadUnaPasada` se realizó con
10.000 ventas generadas. Ambas devolvieron `121886000` para Medellín.

La versión encadenada normaliza con `map`, filtra con `filter`, calcula valores
con otro `map` y suma con `reduce`: hace hasta cuatro recorridos y crea tres
arreglos intermedios, además de un registro temporal por venta. Su tiempo es
O(4n), que se simplifica a O(n) porque se ignoran las constantes; su espacio
adicional es O(n). La versión de un ciclo hace un recorrido, no crea arreglos
intermedios y usa O(1) espacio adicional. También es O(n) en tiempo. En esta
comparación se consideró acotada la longitud de los nombres de ciudad.

En la revisión del motor se identificaron estas funciones con O(1) de espacio adicional:
`primerRegistro`, `ultimoRegistro`, `productoEnPosicion`, `valorVenta`, `totalVendido`,
`totalVendidoInstrumentado`, `unidadesVendidas`, `ventaMayor`,
`ventaMayorInstrumentada`, `unidadesVendidasM`, `ventasPorCiudad`,
`totalCiudadUnaPasada` y `primeraVenta`.

Se registró O(n) de espacio adicional en el peor caso para las siguientes funciones:
`tiquetPromedio`, `totalCiudadCadena`, `ventasDelDia`,
`totalVendidoM`, `ventasPorCiudadM`, `totalPorCiudad`,
`totalPorCiudadInstrumentado`, `clientesRecurrentes`, `unidadesPorProducto`,
`rankingProductosPorUnidades` y `topProductosPorValor`. Las primeras crean
arreglos; `totalPorCiudad` guarda un acumulador por ciudad distinta y
`unidadesPorProducto` uno por producto distinto. `topProductosPorValor` guarda
un valor por producto, crea arreglos para ordenar y devuelve hasta k resultados;
aunque k sea pequeño, primero procesa todos los productos. Si hay p productos
distintos, ambos rankings usan O(p), con p ≤ n.

`normalizarCiudad` usa O(m) espacio temporal por la cadena y las palabras que
separa, donde m es la longitud del nombre; es constante respecto al número de
ventas cuando los nombres tienen longitud acotada.

Para el servidor con memoria limitada, se seleccionó como opción de producción
`totalCiudadUnaPasada`: conserva O(n) de tiempo y reduce el espacio adicional a
O(1). La versión encadenada se conservó como referencia para comparar los
recorridos y el uso de memoria.

## Revisión del informe v0.2

La revisión del informe precisó el costo de normalizar los nombres de ciudad:
depende de la longitud de cada nombre. Se actualizó `RENDIMIENTO.md` para expresar
O(nm) cuando esa longitud varía y aclarar que, con los nombres acotados del
generador, se reduce a O(n).

También se revisó y se mantuvo la cota O(n³) de `clientesRecurrentes` porque
`includes` se ejecuta en cada pareja coincidente, incluso después de agregar ese
cliente. Si primero se procesan muchos clientes
con dos compras y luego un cliente con muchas compras, los pares de este último
vuelven a escanear una lista larga: O(n²) pares por O(n) búsqueda. Para los
datos aleatorios del generador, la medición observada se acerca a O(n²).

Los MiniRetos 5, 6 y 7 quedaron registrados en commits separados:
`498dd99`, `13bc29f` y `c97e5f9`.

## MiniReto 9 — Clientes recurrentes en tiempo lineal — 20 de diciembre de 2026

### 1. Entender

- **Entrada:** un arreglo de ventas con el código de cliente en `cliente`.
- **Salida:** los códigos de los clientes con más de un registro de compra, sin
  duplicados. `comprasPorCliente` devuelve un `Map` con el conteo de cada cliente.
- **Restricciones:** conservar los registros y su orden, mantener la función
  original para comparar y procesar 100.000 ventas en menos de un segundo con las
  versiones optimizadas. El orden de los clientes devueltos puede cambiar.
- **Regla conservada:** cada registro cuenta como una compra, incluida una venta
  con cantidad cero. La recurrencia depende del código de cliente, no de las unidades.

### 2. Ejemplos y casos borde

Los ejemplos muestran la secuencia de clientes de las ventas. La salida esperada
está ordenada para facilitar la comparación.

| Clientes de entrada | Recurrentes esperados | Caso |
| --- | --- | --- |
| `[]` | `[]` | Sin ventas |
| `A` | `[]` | Una venta |
| `A, B, C` | `[]` | Ningún cliente repite |
| `A, A, A` | `["A"]` | Varias compras del mismo cliente, sin duplicar la salida |
| `A, B, B, A, C` | `["A", "B"]` | Distinto orden de primera compra y de repetición |
| 12 ventas del Día 1 | `["C01", "C02", "C03"]` | Datos del proyecto |

También se compararon las tres versiones con un mismo conjunto de 5.000 ventas
generadas con `generarVentas` del MiniReto 5.

### 3. Fuerza bruta

La función original `clientesRecurrentes` compara todas las parejas de ventas:
`n(n - 1) / 2` comparaciones directas. Con 1.000 ventas son 499.500 comparaciones;
con 10.000 son 49.995.000. Este trabajo es O(n²).

Cada pareja coincidente vuelve a ejecutar `recurrentes.includes`, que busca en
la lista de resultados incluso si el cliente ya fue agregado. Este costo puede
elevar el peor caso a O(n³). En los datos aleatorios del generador se observó un
patrón cercano al cuadrático. La memoria de la original es O(r), donde r es la
cantidad de clientes recurrentes.

### 4. Optimizar

Se reemplazó la comparación de parejas por el almacenamiento de información
obtenida durante un recorrido:

- **Set:** `vistos` guarda los clientes encontrados. Si `vistos.has(cliente)` es
  verdadero, se agrega el código a `recurrentes`; ambos conjuntos usan `add`.
  El segundo conjunto evita duplicados sin recorrer una lista.
- **Map:** se guarda un conteo por cliente con `has`, `get` y `set`. Después se
  recorren los conteos una sola vez y se seleccionan los mayores que uno.

Con operaciones de búsqueda e inserción O(1) en promedio, la versión Set toma
O(n) y la versión Map O(n + u), que se simplifica a O(n), donde u es el número
de clientes distintos y u ≤ n. No hay ordenamiento dentro de estas funciones.

### 5. Implementar

Se agregaron y exportaron tres funciones en `src/analitica.js`:

- `clientesRecurrentesSet(ventas)`: devuelve un arreglo a partir de los dos Set.
- `comprasPorCliente(ventas)`: devuelve el Map de conteos.
- `clientesRecurrentesMap(ventas)`: usa ese Map para devolver los clientes con
  más de una compra. Su tiempo incluye el conteo y la selección.

Con los datos del Día 1, el Map contiene `C01: 3`, `C02: 2`, `C03: 2` y una
compra para cada cliente de `C04` a `C08`.

La versión Set devuelve los clientes en el orden de su segunda aparición; la
versión Map, en el orden de su primera aparición. En el caso `A, B, B, A, C`,
el Set devuelve `["B", "A"]` y el Map `["A", "B"]`: ambos representan los mismos
clientes. El orden se ajusta únicamente en las comprobaciones.

### 6. Probar y medir

Se ejecutaron los siguientes comandos:

```sh
node src/verificar.js
node src/medir-recurrentes-lineales.js
```

**Resultado del verificador: 123 comprobaciones correctas, código de salida `0`.**

Las tres versiones coincidieron con los datos del Día 1, los casos borde y las
5.000 ventas generadas. Las comparaciones usan resultados ordenados con `sort`.
La comprobación de duplicados compara `new Set(resultado).size` con la longitud
del resultado. También se verificaron los conteos del Map, la suma de las 5.000
compras y la conservación del contenido y del orden de las entradas.

La medición se realizó con Node.js v26.13.1, Windows x64 y un procesador AMD Ryzen
9 270 con Radeon 780M Graphics. Para cada tamaño se generó un único conjunto de
ventas compartido por las versiones. Se realizó un calentamiento y cinco
mediciones por función. Se usaron `console.time` y `console.timeEnd`, junto con
`process.hrtime.bigint` para registrar los valores de la tabla. La generación,
el ordenamiento de resultados, las comparaciones y la salida por consola quedaron
fuera del intervalo registrado con `hrtime`.

| Ventas | Original (ms) | Set (ms) | Map completo (ms) |
| ---: | ---: | ---: | ---: |
| 1.000 | 2,289 | 0,095 | 0,097 |
| 10.000 | 188,909 | 0,614 | 0,722 |
| 100.000 | Omitida | 5,861 | 6,843 |

La tabla contiene medianas de cinco ejecuciones. La original se limitó a 10.000
ventas por su costo; no se presentó una estimación como si fuera una medición.
El conteo aislado `comprasPorCliente` tuvo una mediana de 0,254 ms con 10.000 ventas.

Al multiplicar la entrada por diez, el tiempo de la original se multiplicó por
82,5 en el primer salto. Los factores de Set fueron 6,5 y 9,5; los de Map, 7,4
y 9,5. Los tiempos varían por el calentamiento, las optimizaciones del motor de
JavaScript y la distribución aleatoria de clientes. El crecimiento observado
de las nuevas versiones es compatible con sus recorridos lineales, frente a
las comparaciones de parejas de la original.

Con 100.000 ventas, los máximos de las cinco mediciones fueron **7,684 ms para
Set** y **10,200 ms para Map**. Ambas versiones cumplieron el límite de 1.000 ms
en todas las mediciones locales. El script también confirmó la igualdad de sus
resultados con 100.000 ventas.

### Intercambio entre tiempo y memoria

| Versión | Tiempo | Espacio adicional |
| --- | --- | --- |
| Original | O(n³) en el peor caso; patrón medido cercano a O(n²) | O(r) |
| Set | O(n) en promedio | O(u + r), equivalente a O(u) |
| Map con selección de recurrentes | O(n + u) en promedio, equivalente a O(n) | O(u + r), equivalente a O(u) |

Las nuevas versiones almacenan información de todos los clientes distintos,
incluidos los que solo compraron una vez. Esto evita volver a buscar compras
anteriores. Como u ≤ n, el costo de memoria es O(n) en el peor caso. La original
solo guarda los recurrentes: ambas soluciones pueden usar memoria lineal en el
peor caso, pero Set y Map retienen más información cuando hay muchos clientes
que no repiten.

Set resulta suficiente para obtener solo los recurrentes; Map permite reutilizar
la cantidad de compras de cada cliente en otros indicadores.

**Conclusión de negocio:** con 100.000 ventas, las nuevas versiones identificaron
los clientes recurrentes en menos de 11 milisegundos en todas las mediciones.
El historial se revisa una vez y se conserva un registro por cliente, lo que
evita comparar cada compra con todas las demás.

## MiniReto 10 — Combos de regalo y frecuencias — 22 de diciembre de 2026

### Catálogo y reglas

Se agregó `src/catalogo.js` con los ocho productos de la campaña. Cada objeto
contiene `producto` y `precio`, expresado como un entero en pesos colombianos.
El catálogo representa un precio por producto.

Las funciones de combos devuelven un arreglo con dos objetos del catálogo cuyos
nombres sean distintos, o `null` si no existe una combinación. Se conserva el
catálogo recibido, incluidos su contenido y su orden. Si hay varias soluciones,
cada versión devuelve la primera pareja válida que encuentra durante su búsqueda.

### Fuerza bruta y búsqueda del complemento

Se implementó primero `comboRegaloFuerzaBruta(catalogo, valor)`, que prueba los
pares con índices `i` y `j`, comenzando `j` en `i + 1`. En el peor caso realiza
`n(n - 1) / 2` pruebas de parejas: O(n²) de tiempo y O(1) de espacio adicional.

La versión final `comboRegalo(catalogo, valor)` usa un `Map` de precio a producto
ya visitado. Para cada producto calcula `valor - precio` y consulta si ese
complemento ya apareció. Si existe y corresponde a otro producto, devuelve la
pareja. Si no, guarda el producto actual y continúa.

La consulta ocurre antes de guardar el producto actual, lo que evita usar una
misma entrada dos veces. Se realiza un único recorrido del catálogo, con búsqueda
e inserción O(1) en promedio por producto. El tiempo esperado es O(n) y la memoria
adicional es O(n).

### Traza de `comboRegalo(catalogo, 87000)`

| Paso | Producto actual | Precio | Complemento | Precios en el Map antes de consultar | Acción |
| ---: | --- | ---: | ---: | --- | --- |
| 1 | Origen Nariño 250 g | 26.000 | 61.000 | Ninguno | Se guarda `26000 → Nariño` |
| 2 | Origen Huila 500 g | 42.000 | 45.000 | 26.000 | Se guarda `42000 → Huila` |
| 3 | Origen Sierra 500 g | 45.000 | 42.000 | 26.000; 42.000 | Se encuentra Huila y se devuelve la pareja |

El Map guarda los objetos completos. La búsqueda termina en el tercer producto:
**Origen Huila 500 g + Origen Sierra 500 g = 42.000 + 45.000 = 87.000**.

También se comprobaron estos valores en ambas versiones:

| Valor de la tarjeta | Resultado |
| ---: | --- |
| 87.000 | Origen Huila 500 g y Origen Sierra 500 g |
| 61.000 | Origen Nariño 250 g y Taza de cerámica |
| 90.000 | `null`; no hay dos productos distintos que sumen ese valor |

El caso de 90.000 también comprueba que la única entrada de Sierra, cuyo precio
es 45.000, no se reutilice para completar el valor.

### Producto estrella por ciudad

Se implementó `productoEstrellaPorCiudad(ventas)` con un Map de ciudades, cada
una asociada a otro Map de producto y frecuencia. Los nombres de ciudad pasan por
`normalizarCiudad`, por lo que `medellín`, `Medellín` y sus variantes con espacios
externos quedan agrupados bajo `Medellín`.

Cada registro aumenta la frecuencia en uno, incluidas las ventas con cantidad
cero. Después del conteo, se recorren las frecuencias de cada ciudad para elegir
la mayor y se devuelve un objeto `{ ciudad: producto }`.

**Desempate:** gana el producto que aparece primero en las ventas de esa ciudad.
El Map conserva ese orden de inserción, y el producto elegido solo se reemplaza
cuando aparece una frecuencia estrictamente mayor. La selección usa los conteos
finales: con `A, B, B, A`, ambos terminan con dos apariciones y gana `A`.

Resultados con los datos del Día 1:

| Ciudad | Producto estrella | Apariciones |
| --- | --- | ---: |
| Medellín | Origen Huila 500 g | 2 |
| Bogotá | Origen Nariño 250 g | 3 |
| Cali | Prensa francesa | 1 |
| Pereira | Origen Huila 500 g | 1 |

En Cali, los tres productos tienen una aparición cada uno; Prensa francesa gana
por aparecer primero. Con una lista vacía, la función devuelve `{}`.

### Primer cliente único

Se implementó `primerClienteUnico(ventas)` con dos recorridos. El primero reutiliza
`comprasPorCliente` para contar los registros de cada cliente en un Map. El segundo
recorre las ventas en su orden original y devuelve el primer código cuyo conteo
total sea uno. Si no hay ninguno, devuelve `null`.

Con los datos del Día 1, `C01`, `C02` y `C03` tienen varias compras; el primer
cliente que aparece una sola vez es **`C04`**. El orden corresponde al arreglo
recibido y se conserva sin ordenar las fechas.

### Complejidad

En la tabla, n es la cantidad de elementos de entrada de cada función; q es el
número de parejas distintas ciudad–producto y u la cantidad de clientes distintos.
Las operaciones de Map se consideran O(1) en promedio, con identificadores y
nombres de longitud acotada.

| Función | Tiempo | Espacio adicional | Justificación |
| --- | --- | --- | --- |
| `comboRegaloFuerzaBruta` | O(n²) en el peor caso | O(1) | Prueba hasta `n(n - 1) / 2` parejas |
| `comboRegalo` | O(n) en promedio | O(n) | Un recorrido y hasta un producto almacenado por precio distinto |
| `productoEstrellaPorCiudad` | O(n + q), equivalente a O(n), en promedio | O(q + c), peor caso O(n) | Cuenta n ventas y selecciona entre q frecuencias; q ≤ n y c es la cantidad de ciudades |
| `primerClienteUnico` | O(n) en promedio | O(u), peor caso O(n) | Un recorrido de conteo y hasta otro de búsqueda, con hasta n clientes distintos |

Los ciclos de selección de `productoEstrellaPorCiudad` recorren cada pareja
ciudad–producto una sola vez entre todas las ciudades; no vuelven a recorrer las
ventas por cada ciudad. Así, las tres funciones finales mantienen tiempo lineal.

Si la longitud de los nombres de ciudad varía, normalizarlos cuesta O(m) por
venta: la cota general de `productoEstrellaPorCiudad` es O(nm + q) de tiempo y
O(q + cm) de espacio. Con nombres acotados se simplifican a O(n) de tiempo y
O(n) de espacio en el peor caso, como en los análisis anteriores del motor.

### Verificación

Se ejecutó:

```sh
node src/verificar.js
```

**Resultado: 177 comprobaciones correctas, código de salida `0`.**

Se agregaron 54 comprobaciones a las 123 existentes. Cubren los valores 87.000,
61.000 y 90.000, catálogos vacíos, un solo producto, productos distintos con igual
precio, registros repetidos del mismo producto y varias combinaciones válidas.
Cuando hay varias soluciones, se comprueban la suma, la pertenencia al catálogo y
la diferencia entre productos, porque las dos versiones pueden encontrar parejas
distintas.

También se verificaron los productos estrella del Día 1, la normalización de
ciudades, los empates finales, el conteo por apariciones y los casos de cliente
único con lista vacía, todos repetidos o todos distintos. Las pruebas confirmaron
que las nuevas funciones conservan los datos y su orden.

## MiniReto 11 — Mejor semana y presupuestos — 22 de diciembre de 2026

### Datos y decisiones

Se agregaron los 30 totales de septiembre a `src/datos.js` como `ventasDiarias`.
Los valores están expresados en miles de pesos colombianos. Las funciones
`mejorSemanaBruta(dias, k)` y `mejorSemana(dias, k)` devuelven
`{ total, diaInicio }`, con el total en la misma unidad y el día inicial contado
desde 1. La posición 0 del arreglo corresponde al día 1.

Se definieron estas reglas:

- Si hay varias ventanas con el mismo total máximo, gana la que empieza primero.
- Si k no es un entero positivo, supera la cantidad de días o el arreglo está
  vacío, ambas versiones devuelven `null`.
- Los arreglos de días y de productos conservan su contenido y su orden.
- `parMasCercano(precios, presupuesto)` recibe objetos del catálogo con los campos
  `producto` y `precio`, expresado en pesos. Devuelve los dos objetos de productos
  distintos que forman la mejor suma admisible, o `null` si no existe pareja.
- En empates de suma entre parejas, se conserva la primera encontrada durante el
  recorrido sobre la copia ordenada. El catálogo mantiene un precio por producto.

### Fuerza bruta y ventana deslizante

`mejorSemanaBruta` recorre los `n - k + 1` bloques válidos y calcula cada suma
desde cero. Su trabajo es `(n - k + 1)k` sumas, O(nk) como cota general.

`mejorSemana` suma una sola vez los primeros k días. Al avanzar, agrega el día
que entra y resta el que sale. Cada desplazamiento requiere una suma y una resta,
independientemente de k. El mejor total se inicializa con la primera ventana,
lo que también permite trabajar con valores negativos.

### Tres primeras posiciones de la ventana

Cada bloque entre corchetes contiene siete días; los valores están en miles de pesos.

```text
Día de inicio 1:
[320 | 410 | 280 | 390 | 510 | 620 | 700]  300   290   → total 3.230

Día de inicio 2:
 320  [410 | 280 | 390 | 510 | 620 | 700 | 300]  290   → total 3.210

Día de inicio 3:
 320   410  [280 | 390 | 510 | 620 | 700 | 300 | 290]  → total 3.090
```

La segunda suma se obtiene como `3230 - 320 + 300 = 3210`; la tercera,
como `3210 - 410 + 290 = 3090`.

Ambas funciones devolvieron **`{ total: 3670, diaInicio: 24 }`** para septiembre.
La mejor semana va del **24 al 30 de septiembre**, con los valores
`440 + 500 + 590 + 650 + 720 + 400 + 370 = 3670`: **$3.670.000 COP**.

### Comparación de tiempos

Se agregó `generarVentasDiarias(n)` en `src/generador.js`. Produce enteros
aleatorios de 0 a 1.000, en miles de pesos, y permitió comprobar ambas funciones
con 100.000 días del mismo conjunto. También se agregó `src/medir-semanas.js`
para repetir la comparación:

```sh
node src/medir-semanas.js
```

La medición se realizó con Node.js v26.13.1, Windows x64 y AMD Ryzen 9 270 con
Radeon 780M Graphics. Cada función recibió diez ejecuciones de calentamiento y
cinco lotes medidos con `console.time`, `console.timeEnd` y `process.hrtime.bigint`.
Cada lote realizó 1.000 llamadas para septiembre y 10 para los conjuntos generados.
Los tiempos de la tabla son las medianas de esos cinco promedios por llamada.
La generación, la comparación de resultados y la impresión quedaron fuera del
intervalo registrado con `hrtime`. Se usó k = 7 en todos los casos.

| Conjunto | Días | Bruta (ms por llamada) | Ventana (ms por llamada) |
| --- | ---: | ---: | ---: |
| Septiembre | 30 | 0,000265 | 0,000146 |
| Generado al azar | 10.000 | 0,035170 | 0,010530 |
| Generado al azar | 100.000 | 0,332500 | 0,098460 |

El script comprobó la igualdad de los resultados en los tres conjuntos. En la
muestra de 100.000 días, ambas versiones devolvieron total `6275` e inicio `4074`.
Los datos aleatorios se generan de nuevo en cada ejecución, por lo que sus
resultados y tiempos pueden variar.

Con k = 7 y 100.000 días, la bruta realiza `99.994 × 7 = 699.958` sumas; la
ventana hace 7 sumas iniciales y 99.993 actualizaciones de suma y resta. En esta
medición, la ventana tardó aproximadamente 3,4 veces menos. Con k fijo ambas
versiones son O(n); la ventana evita repetir las sumas de los días compartidos.

### Dos punteros para acercarse al presupuesto

Se implementó `parMasCercano` sobre una copia del catálogo, ordenada mediante
`sort((a, b) => a.precio - b.precio)`. Los punteros comienzan en los extremos y
se mantienen en posiciones distintas.

- Si la suma supera el presupuesto, se mueve el puntero derecho hacia un precio
  menor. El precio derecho actual ya excede el límite incluso al combinarlo con
  el menor precio disponible, por lo que puede descartarse.
- Si la suma cabe, se guarda cuando mejora la mejor suma y se mueve el puntero
  izquierdo hacia un precio mayor. Combinar ese mismo precio izquierdo con otro
  precio más pequeño no mejoraría la suma que acaba de comprobarse.
- Una suma exacta termina la búsqueda, porque alcanza el máximo permitido.

### Traza de los punteros para $100.000

El orden de la copia, con posiciones contadas desde 0, es:

| Posición | Producto | Precio (COP) |
| ---: | --- | ---: |
| 0 | Filtros de papel x100 | 18.000 |
| 1 | Origen Nariño 250 g | 26.000 |
| 2 | Taza de cerámica | 35.000 |
| 3 | Origen Huila 500 g | 42.000 |
| 4 | Origen Sierra 500 g | 45.000 |
| 5 | Origen Huila 1 kg | 79.000 |
| 6 | Prensa francesa | 95.000 |
| 7 | Molino manual | 120.000 |

| Paso | Izquierda | Derecha | Suma (COP) | Mejor suma | Movimiento y motivo |
| ---: | ---: | ---: | ---: | ---: | --- |
| 1 | 0 | 7 | 138.000 | — | Derecha a 6: supera 100.000 |
| 2 | 0 | 6 | 113.000 | — | Derecha a 5: supera 100.000 |
| 3 | 0 | 5 | 97.000 | 97.000 | Se guarda Filtros + Huila 1 kg; izquierda a 1 para aumentar la suma |
| 4 | 1 | 5 | 105.000 | 97.000 | Derecha a 4: supera 100.000 |
| 5 | 1 | 4 | 71.000 | 97.000 | Izquierda a 2: cabe; se busca una suma mayor |
| 6 | 2 | 4 | 80.000 | 97.000 | Izquierda a 3: cabe; se busca una suma mayor |
| 7 | 3 | 4 | 87.000 | 97.000 | Izquierda a 4: los punteros se encuentran y termina la búsqueda |

La mejor pareja es **Filtros de papel x100 + Origen Huila 1 kg**, por **$97.000**,
con $3.000 de presupuesto disponible.

| Presupuesto (COP) | Pareja devuelta | Total (COP) |
| ---: | --- | ---: |
| 100.000 | Filtros de papel x100 + Origen Huila 1 kg | 97.000 |
| 140.000 | Origen Sierra 500 g + Prensa francesa | 140.000 |
| 40.000 | `null` | — |

Los dos productos más baratos suman 44.000, por lo que el presupuesto de 40.000
no alcanza para una pareja.

### Complejidades y verificación

| Función | Tiempo | Espacio adicional | Justificación |
| --- | --- | --- | --- |
| `mejorSemanaBruta` | O((n - k + 1)k), acotado por O(nk) | O(1) | Recalcula cada bloque completo; con k fijo, el tiempo es O(n) |
| `mejorSemana` | O(n) | O(1) | Suma k días una vez y actualiza las n - k ventanas restantes con trabajo constante |
| `parMasCercano` | O(n log n) | O(n) | Copia el catálogo, lo ordena numéricamente y recorre la copia con dos punteros en O(n) |

Si k crece cerca de n/2, el trabajo de la bruta es cuadrático. La ventana mantiene
O(n) para cualquier k válido. En `parMasCercano`, cada paso acerca los punteros y
hay como máximo n - 1 movimientos; el ordenamiento domina el costo total.
La copia y el espacio auxiliar del ordenamiento hacen que su memoria sea O(n).

Se ejecutó `node src/verificar.js`: **233 comprobaciones correctas, código de
salida `0`**. Las 56 comprobaciones nuevas cubren septiembre, 100.000 días al azar,
primera y última ventana, empates, totales negativos, k = 1, k igual a n,
k inválido, arreglos vacíos, los tres presupuestos, precios iguales, productos
repetidos y ordenamiento numérico. También se comprobó que las entradas conservan
su contenido y su orden.
