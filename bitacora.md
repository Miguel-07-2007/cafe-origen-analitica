# Bitacora

Registro de avances del proyecto.

## Diccionario de datos

- `id`: número entero; identifica la venta.
- `fecha`: texto (`YYYY-MM-DD`); fecha de la venta.
- `cliente`: texto; identifica al cliente.
- `producto`: texto; producto vendido.
- `ciudad`: texto; ciudad de la venta.
- `cantidad`: número entero; unidades vendidas.
- `precio`: número entero; precio unitario.

## Casos borde detectados

1. Ciudad inconsistente: `medellín` e `Medellín`. **Decisión:** normalizar a `Medellín`.
2. Cantidad cero en `id: 8`. **Decisión:** conservar el registro; aporta cero unidades y cero ingresos. Se excluye del cálculo del tiquet promedio porque este cuenta solo ventas con cantidad mayor que cero.
3. Clientes sin tabla de referencia ni nombres. **Decisión:** usar el código como clave sin inferir datos.

## Tabla de traza, casos borde

1. ultimoRegistro(variasVentas) debe devolver {
    id: 12,
    fecha: '2026-09-06',
    cliente: 'C08',
    producto: 'Origen Nariño 250 g',
    ciudad: 'Bogotá',
    cantidad: 3,
    precio: 26000
  }
  **CHECK**

  2. totalVendido(noVentas) debe devolver 0
  **CHECK**

### Métodos de arreglo y agrupaciones

Se incorporaron `map`, `filter` y `reduce`. Las versiones con ciclos se conservan
como referencia para comprobar que los resultados sean equivalentes.

- `map` transforma elementos.
- `filter` selecciona los que cumplen una condición.
- `reduce` acumula un resultado. Empieza en `0` para sumas y en un diccionario vacío
  para agrupaciones.

Las versiones terminadas en `M` mantienen las reglas de las versiones con ciclos,
incluido el tratamiento de cantidades cero o negativas.

### Las cinco preguntas sobre colecciones

La lectura de las funciones se guía por estas preguntas:

1. **¿Qué recorro?** Los elementos que necesito consultar.
2. **¿Qué filtro?** La condición para seleccionar elementos, si existe.
3. **¿Qué transformo?** El valor que obtengo de cada elemento.
4. **¿Qué acumulo?** El resultado que construyo durante el recorrido.
5. **¿Cómo agrupo?** La clave que reúne los elementos, si hay grupos.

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

Reglas compartidas y casos borde:

- Los empates se resuelven por nombre ascendente con `localeCompare` en español.
- `[...productos]` crea la copia que se ordena con `sort`.
- Una lista vacía produce `[]` en ambos rankings.
- En el top por valor, `k <= 0` produce `[]`. Si `k` supera el número de productos,
  se devuelven todos.

Las funciones conservan el orden y el contenido del arreglo de ventas recibido.
Las sumas de listas vacías devuelven `0` y las agrupaciones devuelven `{}`.

### Resultados comprobados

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

Se obtienen cuatro grupos, cuya suma coincide con el total general.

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

Para ejecutar las comprobaciones:

```sh
node src/verificar.js
```

**Resultado registrado: 68 verificaciones correctas, todas `OK`, código de salida `0`.**

La función `verificar` compara de forma profunda un resultado con su valor esperado.
Cuenta las comprobaciones y las diferencias, e identifica cada una por caso e
indicador. Los ciclos del script recorren los casos y las ciudades.

Se comprueba lo siguiente:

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

El caso artificial con cantidades negativas comprueba equivalencia; no establece
una nueva regla de validación.

Si encuentra una discrepancia, el script imprime `DIFERENTE` y termina con código `1`.

## Entrega v0.1 — 14 de diciembre de 2026

### Reporte de negocio por consola

Se agregó `src/reporte.js`, que integra datos y funciones con `require`.
Se ejecuta desde la carpeta del proyecto:

```sh
node src/reporte.js
```

El informe incluye resumen general, ventas por ciudad, unidades por producto y
top 3 por valor. Usa `console.log`, `console.table` y plantillas de texto, con los
importes en pesos colombianos mediante `toLocaleString("es-CO")`.

También muestra dos resúmenes diarios. La nueva función pura
`ventasDelDia(ventas, fecha)` usa `filter` para seleccionar una fecha exacta sin
modificar la entrada; devuelve `[]` si no encuentra ventas.

| Indicador | General | 2026-09-01 | 2026-09-07 |
| --- | ---: | ---: | ---: |
| Registros de venta | 12 | 2 | 0 |
| Unidades vendidas | 21 | 3 | 0 |
| Total vendido (COP) | 985.000 | 110.000 | 0 |
| Ticket promedio (COP) | 89.545 | 55.000 | 0 |

### Depuración de los errores reportados

La versión actual ya protege ambos casos. No se dispone del código preliminar del
compañero: las pruebas reproducen los síntomas de forma controlada al omitir esas
protecciones y los contrastan con las funciones de v0.1. Las causas descritas son
las comprobadas en estas reproducciones.

#### Error 1: Bogotá aparece dos veces

**Síntoma:** las ventas de una misma ciudad quedan repartidas en dos grupos.

**Entrada que lo produce:** dos ventas con variantes del nombre de Bogotá.
Se usan copias de los registros `id: 2` e `id: 6`, conservando sus cantidades y precios:

```js
const variantesBogota = [
    { ...ventas[1], ciudad: "Bogotá" },
    { ...ventas[5], ciudad: " BOGOTÁ " }
];
```

**Hipótesis:** se está usando el texto original como clave, sin eliminar espacios
externos ni unificar las mayúsculas.

**Prueba realizada:** en `src/verificar.js` se agrupa primero con
`grupos[venta.ciudad]` y después con `totalPorCiudad`. Un `console.log` estratégico
muestra la entrada, las claves sin normalizar y el resultado de v0.1.

- Sin normalizar: `"Bogotá"` acumula `26000` y `" BOGOTÁ "` acumula `52000`.
- Con la función actual: existe una sola clave, `"Bogotá"`, con `78000`.
- La comparación profunda confirma que los registros de entrada se conservan.

**Causa:** en la reproducción, las cadenas diferentes se convierten en claves
diferentes aunque representen la misma ciudad.

**Corrección:** se conserva la normalización existente en `totalPorCiudad`, que
usa `normalizarCiudad` antes de acumular. Se agregó una prueba de regresión que
exige exactamente `{ "Bogotá": 78000 }`. El reporte real también comprueba que
Medellín, Bogotá, Cali y Pereira aparezcan una sola vez cada una.

#### Error 2: ticket promedio inválido en un día sin ventas

**Síntoma:** el ticket promedio muestra `NaN` al consultar una fecha sin registros.

**Entrada que lo produce:** `ventasDelDia(ventas, "2026-09-07")` devuelve `[]`.
Una fórmula sin protección intenta dividir cero entre cero:

```js
const promedioSinValidacion = totalVendido(ventasDiaVacio) / ventasDiaVacio.length;
// 0 / 0 produce NaN.
```

**Hipótesis:** el promedio se calcula sin comprobar que el denominador sea mayor
que cero.

**Prueba realizada:** un `console.log` estratégico muestra la fecha, el número de
registros, el total y los resultados de las dos fórmulas. Se comprueba que
`Number.isNaN(promedioSinValidacion)` sea `true` y que el resumen actual devuelva
cero registros, unidades, ingresos y ticket promedio. También se prueba una lista
que contiene únicamente una venta con cantidad cero.

**Causa:** en la reproducción, la división `0 / 0` genera `NaN`.
Tener registros tampoco garantiza un denominador válido si ninguno tiene
cantidad mayor que cero.

**Corrección:** se conserva la protección de `tiquetPromedio`: selecciona ventas
con cantidad mayor que cero y devuelve `0` antes de dividir si no hay ninguna.
El reporte muestra además el mensaje «Sin ventas registradas para esta fecha».
Las pruebas nuevas verifican estos casos y los valores en cero de la salida real.

### Evidencia de ejecución

Se ejecutaron ambos comandos:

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

El `README.md` describe el proyecto, su ejecución, sus reglas y las preguntas que
responde. La entrega queda lista para crear el commit de este MiniReto con un
mensaje que identifique la versión v0.1 y después hacer push.

## Predicción de crecimiento de operaciones

Antes de ejecutar la medición, predigo que al multiplicar `n` por 10:

- `totalVendido` visitará 10 veces más ventas: crecimiento lineal, O(n).
- `ventaMayor` visitará 10 veces más ventas y hará 10 veces más comparaciones,
  aproximadamente: crecimiento lineal, O(n).
- `totalPorCiudad` visitará 10 veces más ventas: crecimiento lineal, O(n).
- `primeraVenta` consultará la primera posición una vez sin importar `n`:
  crecimiento constante, O(1).

### Comparación con los resultados

Ejecuté `node src/medir.js` después de anotar la predicción. Los conteos fueron:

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

Antes de medir, predigo que al duplicar n el tiempo será aproximadamente cuatro
veces mayor, por las comparaciones de todos los pares.

Traza para clientes A, B, A, C, B:

- i=0: 4 comparaciones entre clientes; A se agrega.
- i=1: 3 comparaciones; B se agrega.
- i=2: 2 comparaciones; A ya está agregado.
- i=3: 1 comparación.

Total: 10 comparaciones directas, en general `n(n - 1) / 2`. `includes` agrega
2 comparaciones más en esta traza.

La función devuelve C01, C02 y C03 con los 12 datos del Día 1. Al duplicar n,
los tiempos observados crecieron aproximadamente cuatro veces, como se espera
del trabajo cuadrático de comparar pares:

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

Con 16.000 ventas, la proyección cuadrática para 100.000 fue 35,9 s, menos de
dos minutos; ejecutarla tardó 48,2 s. Para un millón, usando el tiempo medido de
100.000: `48.238,026 ms * (1.000.000 / 100.000)² = 4.823.802,6 ms`, alrededor de
80,4 minutos. No ejecuté el millón.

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

Con 10.000 ventas generadas, `totalCiudadCadena` y `totalCiudadUnaPasada`
devolvieron ambas `121886000` para Medellín.

La versión encadenada normaliza con `map`, filtra con `filter`, calcula valores
con otro `map` y suma con `reduce`: hace hasta cuatro recorridos y crea tres
arreglos intermedios, además de un registro temporal por venta. Su tiempo es
O(4n), que se simplifica a O(n) porque se ignoran las constantes; su espacio
adicional es O(n). La versión de un ciclo
hace un recorrido, crea cero arreglos y usa O(1) espacio adicional. También es
O(n) en tiempo.

Para el motor, O(1) de espacio adicional: `primerRegistro`, `ultimoRegistro`,
`productoEnPosicion`, `valorVenta`, `totalVendido`,
`totalVendidoInstrumentado`, `unidadesVendidas`, `ventaMayor`,
`ventaMayorInstrumentada`, `unidadesVendidasM`, `ventasPorCiudad`,
`totalCiudadUnaPasada` y `primeraVenta`.

Usan O(n) en el peor caso: `tiquetPromedio`, `totalCiudadCadena`, `ventasDelDia`,
`totalVendidoM`, `ventasPorCiudadM`, `totalPorCiudad`,
`totalPorCiudadInstrumentado`, `clientesRecurrentes`, `unidadesPorProducto`,
`rankingProductosPorUnidades` y `topProductosPorValor`. Las primeras crean
arreglos; `totalPorCiudad` guarda un acumulador por ciudad distinta y
`unidadesPorProducto` uno por producto distinto. `topProductosPorValor` guarda
un valor por producto, crea arreglos para ordenar y devuelve hasta k resultados;
aunque k sea pequeño, primero procesa todos los productos. Si hay p productos
distintos, ambos rankings usan O(p), con p ≤ n.

`normalizarCiudad` usa O(m) espacio temporal por la cadena y las palabras que
separan, donde m es la longitud del nombre; es constante respecto al número de
ventas cuando los nombres tienen longitud acotada.

Para el servidor con memoria limitada dejo como opción de producción
`totalCiudadUnaPasada`: conserva O(n) de tiempo y reduce el espacio adicional a
O(1). Mantengo la versión encadenada para comparar y porque puede ser más fácil
de leer, pero no es la que usaría para procesar historiales grandes.

## Revisión del informe v0.2

Un agente de revisión independiente observó que la normalización de ciudad
depende de la longitud del nombre. Actualicé `RENDIMIENTO.md` para expresar
O(nm) cuando esa longitud varía y aclarar que, con los nombres acotados del
generador, se reduce a O(n).

La revisión también cuestionó O(n³) para `clientesRecurrentes`. Al revisar el
código, mantengo esa cota: `includes` se ejecuta en cada pareja coincidente,
incluso después de agregar ese cliente. Si primero se procesan muchos clientes
con dos compras y luego un cliente con muchas compras, los pares de este último
vuelven a escanear una lista larga: O(n²) pares por O(n) búsqueda. Para los
datos aleatorios del generador, la medición observada se acerca a O(n²).

El historial de Git conserva commits separados para los MiniRetos 5, 6 y 7:
`498dd99`, `13bc29f` y `c97e5f9`.
