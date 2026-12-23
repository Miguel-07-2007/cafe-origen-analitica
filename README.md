# Café Origen Analítica — v0.1

Motor de análisis de ventas de Café Origen. Genera un informe de negocio en consola
con ingresos, unidades vendidas, ticket promedio, resultados por ciudad y productos
destacados. Usa los datos incluidos en `src/datos.js` y funciones puras integradas
con `require`.

## Ejecutar el reporte

Requiere Node.js y no necesita dependencias adicionales.

1. Abre una terminal en la carpeta del proyecto.
2. Ejecuta:

   ```sh
   node src/reporte.js
   ```

El informe muestra las siguientes secciones, con los importes en pesos colombianos
(COP), formateados con `toLocaleString("es-CO")`:

- Resumen general.
- Ventas por ciudad.
- Unidades por producto.
- Top 3 de productos por valor vendido.
- Resúmenes diarios de ejemplo: `2026-09-01` (con ventas) y `2026-09-07` (sin ventas).

Para ejecutarlo no hace falta abrir ni modificar el código. Un día sin ventas
muestra un aviso y todos sus indicadores en cero.

## Preguntas que responde

- ¿Cuánto se vendió y cuántas unidades salieron?
- ¿Cuántos registros de venta hay y cuál es el ticket promedio?
- ¿Cuánto ingreso generó cada ciudad?
- ¿Cuántas unidades se vendieron de cada producto?
- ¿Cuáles son los tres productos que generaron más ingresos?
- ¿Cómo cambian los indicadores al consultar un día con ventas o uno sin ventas?

## Reglas de cálculo

- El valor de una venta es `cantidad * precio`.
- El ticket promedio solo cuenta ventas con cantidad mayor que cero y se redondea
  al peso más cercano. Si no hay ventas válidas, devuelve `0`.
- Los nombres de ciudad se normalizan para reunir variantes de mayúsculas y
  espacios externos bajo una sola clave, conservando las tildes.
- Los productos se agrupan por su nombre exacto. En los rankings, los empates se
  resuelven por nombre ascendente en español.
- `ventasDelDia(ventas, fecha)` selecciona la fecha exacta en formato `YYYY-MM-DD`.
  Devuelve un arreglo vacío si no hay coincidencias y conserva los datos originales.

## Verificar y depurar

```sh
node src/verificar.js
```

Compara los indicadores con ciclos y métodos de arreglo, comprueba las agrupaciones,
los rankings, el filtro diario y la conservación de las entradas. También ejecuta
el reporte y verifica sus secciones, la ausencia de valores inválidos y de ciudades
duplicadas, y los ceros del día sin ventas.

Incluye reproducciones controladas de los dos errores reportados. Los mensajes de
depuración muestran las claves de ciudad antes y después de normalizar, y el
resultado de dividir `0 / 0` frente al ticket protegido. Ese `NaN` se muestra
intencionalmente en la prueba de la fórmula defectuosa; el reporte v0.1 devuelve `0`.

Cada comprobación imprime `OK` o `DIFERENTE`. Si alguna falla, el script termina
con código `1`. La evidencia y las causas reproducidas están en `bitacora.md`.

## Clientes recurrentes en tiempo lineal

El motor incluye `clientesRecurrentesSet(ventas)` y
`clientesRecurrentesMap(ventas)`, que devuelven los códigos de los clientes con
más de una compra, sin duplicados. `comprasPorCliente(ventas)` devuelve un `Map`
con el conteo de registros por cliente. Las versiones nuevas usan O(n) de tiempo
en promedio y O(u) de espacio, donde u es la cantidad de clientes distintos.

La función original `clientesRecurrentes` se conserva para comparar. Las
comprobaciones incluyen los datos del Día 1, 5.000 ventas generadas y casos borde;
los resultados se ordenan antes de compararlos porque su orden puede cambiar.

Para medir las tres versiones:

```sh
node src/medir-recurrentes-lineales.js
```

El script usa el mismo conjunto de datos para cada versión, un calentamiento y
cinco mediciones por tamaño, y muestra las medianas. Las versiones Set y Map
procesan 1.000, 10.000 y 100.000 ventas; la original se limita a 10.000.
También comprueba que Set y Map completen las cinco mediciones de 100.000 ventas
en menos de un segundo. La tabla y las seis fases de resolución están registradas
en `bitacora.md`, en la sección del MiniReto 9.

## Combos de regalo y frecuencias

El catálogo de la campaña está en `src/catalogo.js`, exportado como `catalogo`,
con los ocho productos y sus precios enteros en pesos colombianos.

El motor incorpora:

- `comboRegalo(catalogo, valor)`: busca con un Map dos productos distintos cuyos
  precios sumen el valor solicitado. Devuelve los dos objetos o `null`. La versión
  `comboRegaloFuerzaBruta` se conserva como referencia de O(n²).
- `productoEstrellaPorCiudad(ventas)`: devuelve un objeto de ciudad normalizada a
  producto más frecuente. Cada registro cuenta una aparición. En los empates gana
  el producto que apareció primero en las ventas de esa ciudad. Con `[]` devuelve `{}`.
- `primerClienteUnico(ventas)`: devuelve el primer código con una sola compra en
  todo el historial, respetando el orden del arreglo. Si no existe, devuelve `null`.

El combo de 87.000 reúne Huila 500 g y Sierra 500 g; el de 61.000, Nariño 250 g
y Taza de cerámica. Con los datos del Día 1, el primer cliente único es `C04`.
Las tres funciones finales tienen tiempo O(n) en promedio, con nombres acotados,
y espacio O(n) en el peor caso. La traza para 87.000, la regla de desempate y las
justificaciones están en la sección del MiniReto 10 de `bitacora.md`.

Las comprobaciones se ejecutan con `node src/verificar.js` e incluyen ausencia de
solución, arreglos vacíos, empates y conservación de las entradas.

## Mejor semana y presupuesto más cercano

`src/datos.js` exporta `ventasDiarias`, con los 30 totales de septiembre en miles
de pesos. El motor incluye `mejorSemanaBruta(dias, k)` y `mejorSemana(dias, k)`.
Ambas devuelven `{ total, diaInicio }`, con días contados desde 1 y el total en la
misma unidad de entrada. Devuelven `null` si k no es un entero positivo o supera
los días disponibles. En empates gana el inicio más temprano.

Con `mejorSemana(ventasDiarias, 7)`, el resultado es `{ total: 3670, diaInicio: 24 }`:
del 24 al 30 de septiembre, con **$3.670.000 COP**. La versión bruta cuesta O(nk);
la ventana deslizante usa O(n) tiempo y O(1) espacio. Con k = 7 fijo, ambas son
lineales, y la ventana reutiliza la suma anterior.

`parMasCercano(catalogo, presupuesto)` recibe objetos `{ producto, precio }`.
Ordena una copia por precio con un comparador numérico y usa dos punteros para
devolver los dos productos distintos cuya suma sea la mayor posible sin superar
el presupuesto, o `null`. Cuesta O(n log n) tiempo y O(n) espacio adicional.
Con los presupuestos de 100.000, 140.000 y 40.000, los totales obtenidos son
97.000, 140.000 y ninguna solución, respectivamente.

Para comparar la ventana y la versión bruta con septiembre y días generados:

```sh
node src/medir-semanas.js
```

El script usa los mismos días para ambas versiones y comprueba que coincidan.
Las trazas de las tres primeras ventanas, los movimientos de punteros y la tabla
de tiempos están en la sección del MiniReto 11 de `bitacora.md`.

## Medir operaciones

```sh
node src/medir.js
node src/medir-recurrentes.js
```

Muestra el conteo instrumentado de operaciones y mide los tiempos de clientes
recurrentes en varios tamaños de ventas.

## Explorar los indicadores individuales

```sh
node src/explorar.js
```

Muestra los indicadores y los datos de varias ventas, una venta y una lista vacía.
