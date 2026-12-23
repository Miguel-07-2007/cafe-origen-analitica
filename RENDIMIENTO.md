# Rendimiento del motor de analítica

Este informe clasifica todas las funciones de `src/analitica.js`. `n` es el
número de elementos de entrada (ventas, días o productos del catálogo), `c` las ciudades
distintas, `p` los productos distintos, `r` los clientes recurrentes, `u` los clientes
distintos, `q` las parejas distintas ciudad–producto y `m` la longitud máxima de
un nombre de ciudad. En las funciones de semanas, `k` es el tamaño de la ventana.

## Tabla de funciones

Los tiempos de v0.2 son promedios locales sobre el mismo conjunto aleatorio de 10.000
ventas, con la generación fuera del cronómetro, una ejecución de calentamiento
y cinco mediciones (tres para `clientesRecurrentes`). Los valores muy pequeños
quedan por debajo de la resolución útil del cronómetro. Los contadores del
MiniReto 5 son conteos de visitas/comparaciones, no milisegundos.

Las filas de `clientesRecurrentesSet`, `comprasPorCliente` y
`clientesRecurrentesMap` se incorporaron en el MiniReto 9. Sus tiempos son medianas
de cinco mediciones tras un calentamiento, con el mismo conjunto de 10.000 ventas.
La evidencia completa y el entorno están en la sección del MiniReto 9 de
`bitacora.md`; se reproducen con `node src/medir-recurrentes-lineales.js`.

Las filas del MiniReto 10 aportan cotas de operaciones calculadas a partir del
código, indicadas como tales en la última columna. La traza del complemento y
las verificaciones funcionales están en su sección de `bitacora.md`.

En el MiniReto 11 se midieron las funciones de semanas con k = 7: diez llamadas de
calentamiento y cinco lotes de diez llamadas para los conjuntos de 10.000 y
100.000 días. Se registra la mediana de los tiempos por llamada de cada lote.
La comparación se reproduce con `node src/medir-semanas.js`. Para
`parMasCercano` se indica una cota del recorrido posterior al ordenamiento.

| Función | Qué hace | Tiempo | Espacio adicional | Justificación | Evidencia con 10.000 entradas |
|---|---|---|---|---|---|
| `primerRegistro` | Devuelve la primera venta. | O(1) | O(1) | Lee un índice. | <0,001 ms |
| `ultimoRegistro` | Devuelve la última venta. | O(1) | O(1) | Lee un índice calculado desde `length`. | <0,001 ms |
| `productoEnPosicion` | Lee el producto de una posición. | O(1) | O(1) | Acceso y lectura de una propiedad. | <0,001 ms |
| `valorVenta` | Multiplica cantidad por precio. | O(1) | O(1) | Dos lecturas y una multiplicación. | <0,001 ms |
| `totalVendido` | Suma el valor de todas las ventas. | O(n) | O(1) | Un ciclo y un acumulador. | 0,964 ms; 10.000 visitas |
| `totalVendidoInstrumentado` | Suma valores y cuenta visitas. | O(n) | O(1) | Un ciclo; el contador es recibido. | 0,262 ms; 10.000 operaciones |
| `unidadesVendidas` | Suma las unidades. | O(n) | O(1) | Un ciclo y un acumulador. | 0,204 ms |
| `ventaMayor` | Busca la venta de mayor valor. | O(n) | O(1) | Compara cada venta con el máximo actual. | 0,255 ms |
| `ventaMayorInstrumentada` | Busca el máximo y cuenta visitas/comparaciones. | O(n) | O(1) | Un recorrido; el contador aumenta `2n - 1`. | 0,176 ms; 19.999 operaciones |
| `tiquetPromedio` | Filtra ventas válidas y calcula el promedio. | O(n) | O(n) | Crea `ventasValidas` y vuelve a recorrerlas al sumar. | 0,418 ms |
| `ventasPorCiudad` | Suma ventas de una ciudad. | O(nm) | O(m) | Delega al ciclo único; normaliza cada nombre comparado. | 0,386 ms |
| `totalCiudadCadena` | Normaliza, filtra y suma ventas de una ciudad. | O(nm) | O(nm) | Cuatro etapas; crea tres arreglos y registros/ciudades normalizadas temporales. | 0,648 ms |
| `totalCiudadUnaPasada` | Suma ventas de una ciudad en un ciclo. | O(nm) | O(m) | Un ciclo y un acumulador, sin arreglos intermedios; normaliza cada ciudad. | 0,395 ms; 10.000 visitas |
| `ventasDelDia` | Devuelve ventas de una fecha. | O(n) | O(n) | `filter` revisa todas las ventas y crea un arreglo resultado. | 0,260 ms |
| `totalVendidoM` | Suma valores usando `map` y `reduce`. | O(n) | O(n) | `map` crea un arreglo de valores. | 0,241 ms |
| `unidadesVendidasM` | Suma unidades con `reduce`. | O(n) | O(1) | `reduce` mantiene solo el acumulador. | 0,101 ms |
| `ventasPorCiudadM` | Filtra una ciudad y suma sus ventas. | O(nm) | O(n + m) | `filter` normaliza nombres y crea ventas coincidentes; `totalVendidoM` crea otro arreglo. | 0,396 ms |
| `normalizarCiudad` | Recorta, cambia mayúsculas y separa palabras. | O(m) | O(m) | `split` y `map` crean arreglos según el nombre. | No se mide aparte; se invoca por ciudad procesada. |
| `totalPorCiudad` | Agrupa ingresos por ciudad. | O(nm) | O(c·m), peor caso O(nm) | Recorre ventas, normaliza cada nombre y guarda un acumulador por ciudad distinta. | 2,500 ms |
| `totalPorCiudadInstrumentado` | Agrupa ingresos y cuenta visitas. | O(nm) | O(c·m), peor caso O(nm) | Igual que la agrupación; el contador es externo. | 2,413 ms; 10.000 operaciones |
| `primeraVenta` | Devuelve la primera venta y cuenta la operación. | O(1) | O(1) | Lee un índice. | 0,002 ms; 1 operación |
| `clientesRecurrentes` | Devuelve clientes que aparecen más de una vez. | O(n³) peor caso; patrón medido cercano a O(n²) | O(r), peor caso O(n) | Cada par coincidente vuelve a llamar `includes`; puede haber O(n²) pares y cada búsqueda recorrer O(r). | 300,365 ms; 49.995.000 comparaciones de pares más búsquedas |
| `clientesRecurrentesSet` | Detecta clientes con más de una compra. | O(n) en promedio | O(u), peor caso O(n) | Recorre las ventas una vez; guarda clientes vistos y recurrentes en dos Set, con búsqueda e inserción O(1) en promedio. | 0,614 ms; un recorrido de 10.000 ventas |
| `comprasPorCliente` | Cuenta compras por cliente en un Map. | O(n) en promedio | O(u), peor caso O(n) | Actualiza un contador por venta mediante `has`, `get` y `set`, sin volver a buscar compras anteriores. | 0,254 ms; un recorrido de 10.000 ventas |
| `clientesRecurrentesMap` | Selecciona los clientes con conteo mayor que uno. | O(n + u), equivalente a O(n), en promedio | O(u), peor caso O(n) | Construye el Map de conteos y recorre sus u entradas para obtener los recurrentes. | 0,722 ms; incluye conteo y selección |
| `comboRegaloFuerzaBruta` | Busca dos productos distintos que sumen el valor de una tarjeta. | O(n²) en el peor caso | O(1) | Prueba parejas con índices distintos hasta encontrar una solución o agotar el catálogo. | Cota: hasta 49.995.000 parejas |
| `comboRegalo` | Busca el complemento de cada precio en un Map. | O(n) en promedio | O(n) | Consulta el complemento antes de guardar el producto actual; un único recorrido. | Cota: hasta 10.000 búsquedas de complemento |
| `productoEstrellaPorCiudad` | Devuelve el producto más frecuente de cada ciudad; empates por primera aparición. | O(nm + q) en promedio; O(n) con nombres acotados | O(q + cm), peor caso O(nm) | Cuenta cada venta en un Map por ciudad y recorre cada frecuencia una vez; q ≤ n. | Cota: 10.000 conteos y hasta 10.000 frecuencias examinadas |
| `primerClienteUnico` | Devuelve el primer cliente con una sola compra, o `null`. | O(n) en promedio | O(u), peor caso O(n) | Construye el Map de compras y recorre las ventas en su orden hasta encontrar un conteo de uno. | Cota: hasta 20.000 visitas entre los dos recorridos |
| `mejorSemanaBruta` | Busca el bloque de k días con mayor total. | O((n - k + 1)k), acotado por O(nk); O(n) con k fijo | O(1) | Suma cada bloque válido desde cero. | 0,035170 ms con k = 7 |
| `mejorSemana` | Busca el mejor bloque mediante ventana deslizante. | O(n) | O(1) | Suma k días al inicio y luego resta el que sale y agrega el que entra en cada desplazamiento. | 0,010530 ms con k = 7 |
| `parMasCercano` | Devuelve los dos productos con mayor suma admisible dentro del presupuesto. | O(n log n) | O(n) | Copia y ordena numéricamente el catálogo; después mueve dos punteros en O(n). | Cota: hasta 9.999 movimientos después de ordenar |
| `unidadesPorProducto` | Acumula unidades por producto. | O(n) | O(p), peor caso O(n) | Un ciclo/reducción y un acumulador por producto. | 0,279 ms |
| `rankingProductosPorUnidades` | Ordena productos por unidades. | O(n + p log p) | O(p) | Agrupa ventas, crea arreglos de productos y los ordena. | 0,214 ms |
| `topProductosPorValor` | Ordena productos por valor y devuelve hasta k. | O(n + p log p) | O(p) | Agrupa, crea arreglos, ordena y recorta el resultado. | 0,235 ms |

En las funciones instrumentadas, los contadores de visitas de MiniReto 5 fueron
10.000 para `totalVendidoInstrumentado` y `totalPorCiudadInstrumentado`, 19.999
para `ventaMayorInstrumentada` y 1 para `primeraVenta`. En la generación actual
hay cinco ciudades y cinco productos, así que `m`, `c` y `p` permanecen acotados;
por eso `O(nm)` se comporta como O(n), y los diccionarios ocupan O(1) respecto
a `n`. Las cotas más generales de la tabla cubren entradas no acotadas.

El peor caso cúbico de `clientesRecurrentes` se alcanza, por ejemplo, poniendo
primero n/3 clientes con dos ventas cada uno y después n/3 ventas de otro
cliente. La primera parte llena `recurrentes`; cada par coincidente del último
grupo vuelve a buscar en una lista de tamaño O(n).

## Proyección a 1.000.000 de entradas

Para las funciones de v0.2 que procesan ventas, se proyecta el promedio de 10.000 ventas
multiplicado por 100 cuando el generador mantiene acotadas las ciudades y
productos. Para las de acceso constante no cambia el tiempo. Estas estimaciones
suponen el generador actual y el mismo entorno; no son garantías de producción.

Para las versiones Set y Map del MiniReto 9 se utiliza la mediana medida con
100.000 ventas, multiplicada por diez: 5,861 ms × 10 y 6,843 ms × 10. Para
`comprasPorCliente`, medida por separado con 10.000 ventas, se usa 0,254 ms × 100.

Para las funciones de semanas se mantiene k = 7 y se multiplican por diez las
mediciones con 100.000 días: 0,332500 ms para la bruta y 0,098460 ms para la ventana.
Con k fijo ambas tienen crecimiento lineal; el factor no se aplica a ventanas
cuyo tamaño crezca con n en la versión bruta.

| Reporte/función | Estimación para 1.000.000 |
|---|---:|
| `totalVendido` | 96,4 ms |
| `totalVendidoInstrumentado` | 26,2 ms |
| `unidadesVendidas` | 20,4 ms |
| `ventaMayor` | 25,5 ms |
| `ventaMayorInstrumentada` | 17,6 ms |
| `tiquetPromedio` | 41,8 ms |
| `ventasPorCiudad` | 38,6 ms |
| `totalCiudadCadena` | 64,8 ms |
| `totalCiudadUnaPasada` | 39,5 ms |
| `ventasDelDia` | 26,0 ms |
| `totalVendidoM` | 24,1 ms |
| `unidadesVendidasM` | 10,1 ms |
| `ventasPorCiudadM` | 39,6 ms |
| `totalPorCiudad` | 250 ms |
| `totalPorCiudadInstrumentado` | 241,3 ms |
| `unidadesPorProducto` | 27,9 ms |
| `rankingProductosPorUnidades` | 21,4 ms |
| `topProductosPorValor` | 23,5 ms |
| `primerRegistro`, `ultimoRegistro`, `productoEnPosicion`, `valorVenta` | Menos de 0,001 ms; O(1) |
| `primeraVenta` | 0,002 ms; O(1) |
| `clientesRecurrentes` | Aproximadamente 80,4 minutos según la medición de 100.000 ventas (48,238 s × 100). La medición promedio de 10.000 ventas proyecta unos 50 minutos. |
| `clientesRecurrentesSet` | 58,61 ms; O(n) en promedio |
| `comprasPorCliente` | 25,4 ms; O(n) en promedio |
| `clientesRecurrentesMap` | 68,43 ms; O(n) en promedio; incluye conteo y selección |
| `mejorSemanaBruta` | 3,325 ms con k = 7 fijo |
| `mejorSemana` | 0,9846 ms con k = 7 |

La proyección de clientes recurrentes usa la tendencia cuadrática del generador:
en MiniReto 6, 16.000 ventas tardaron 918,973 ms; se estimaron 35,9 s para
100.000 y se midieron 48,238 s. En el patrón adverso que activa el peor caso
O(n³), multiplicar 100.000 por 10 podría multiplicar el tiempo hasta por 1.000;
eso equivaldría aproximadamente a 13,4 horas desde la medición de 100.000.
Esta última cifra es una extrapolación de orden de crecimiento, no una prueba
ejecutada.

Para `rankingProductosPorUnidades` y `topProductosPorValor`, la estimación usa
el catálogo fijo de cinco productos. Con productos no acotados, el costo de
ordenar puede crecer hasta O(n log n).

Para el MiniReto 10, la proyección se expresa en operaciones: con 1.000.000 de
productos, `comboRegalo` hace hasta 1.000.000 de búsquedas de complemento, frente
a las 499.999.500.000 parejas de fuerza bruta. Con 1.000.000 de ventas,
`productoEstrellaPorCiudad` hace 1.000.000 de conteos y examina hasta otras
1.000.000 de frecuencias; `primerClienteUnico` visita hasta 2.000.000 de registros
entre sus dos recorridos. Son cotas obtenidas del código, con nombres acotados
y operaciones de Map O(1) en promedio.

Para `parMasCercano`, con 1.000.000 de productos se copia y ordena el catálogo
en O(n log n), y después se realizan hasta 999.999 movimientos de punteros.
Su cota corresponde al ordenamiento y al recorrido del código, con O(n) memoria
adicional. En `mejorSemanaBruta`, elegir k cerca de n/2 puede llevar a O(n²);
`mejorSemana` conserva O(n) para cualquier k válido.

## Riesgos

1. **`clientesRecurrentes` — muy alto.** Hace comparación de pares y llama a
   `includes` dentro del ciclo. El peor caso es O(n³); con los datos aleatorios
   del generador ya tardó 48,238 s con 100.000 ventas. `includes` se ejecuta en
   cada par coincidente, incluso si ese cliente ya está en la lista.
2. **Versiones brutas de combos y semanas — alto.** `comboRegaloFuerzaBruta`
   puede comparar todas las parejas del catálogo, O(n²). `mejorSemanaBruta`
   recalcula cada bloque; con k cercano a n/2 puede hacer trabajo O(n²), aunque
   con k = 7 fijo sigue siendo lineal. Se conservan como referencia frente a
   `comboRegalo` y `mejorSemana`, que reutilizan información entre pasos.
3. **Ordenamiento de catálogo y rankings — alto.** `parMasCercano` ordena una
   copia del catálogo en O(n log n), con O(n) memoria. `rankingProductosPorUnidades` y
   `topProductosPorValor` ordenan los productos; con p no acotado pueden llegar
   a O(n log n). En el generador actual p=5 y el costo observado es lineal.
4. **Métodos que crean arreglos lineales — medio.** `totalCiudadCadena`,
   `ventasPorCiudadM`, `tiquetPromedio`, `totalVendidoM` y `ventasDelDia`
   recorren varias veces o retienen datos intermedios de tamaño O(n).
5. **Agrupaciones — medio-bajo.** `totalPorCiudad` y `unidadesPorProducto`
   mantienen acumuladores por clave distinta; su memoria es O(c) u O(p), y en
   entradas no acotadas puede crecer hasta O(n). Las versiones
   `clientesRecurrentesSet`, `comprasPorCliente` y `clientesRecurrentesMap`
   también tienen tiempo lineal en promedio y guardan O(u) información; su memoria
   crece con los clientes distintos, incluso si no repiten. Las funciones finales
   del MiniReto 10 guardan precios, frecuencias por ciudad o conteos por cliente;
   conservan tiempo lineal con nombres acotados y hasta O(n) espacio adicional.
6. **Recorridos lineales de una pasada — bajo.** Suman o comparan en O(n) con
   nombres acotados y usan espacio constante respecto a ventas, por lo que su
   crecimiento es predecible. `mejorSemana` también tiene O(n) tiempo y O(1)
   espacio adicional, independientemente del tamaño válido de la ventana.
7. **Accesos directos — muy bajo.** `primerRegistro`, `ultimoRegistro`,
   `productoEnPosicion`, `valorVenta` y `primeraVenta` son O(1).

El orden prioriza el crecimiento temporal de peor caso y luego el espacio
adicional que puede retenerse simultáneamente; los tiempos de una máquina no
cambian las clases Big O.

## Plan de optimización

La mejora propuesta en v0.2 para `clientesRecurrentes` se implementó en el
MiniReto 9. El trabajo repetido era comparar parejas de ventas y buscar el mismo
cliente en `recurrentes` mediante `includes` en cada coincidencia.

Se agregaron dos alternativas: guardar los clientes vistos y recurrentes en Set,
o mantener un Map de conteos por cliente y seleccionar los que tengan más de una
compra. Ambas conservan información para evitar búsquedas repetidas y usan O(n)
tiempo en promedio y O(u) memoria. Set basta para obtener los códigos; Map también
conserva la cantidad de compras para otros indicadores.

La función original se conserva para comparar. Las versiones nuevas coincidieron
con ella para los datos del Día 1, los casos borde y 5.000 ventas generadas.
Con 100.000 ventas, los máximos medidos fueron 7,684 ms para Set y 10,200 ms para
Map, por debajo del límite de un segundo en las cinco mediciones de cada versión.
La comprobación se realiza sobre la función completa; Map incluye conteo y selección.

## Fuentes de evidencia

- MiniReto 5: conteos instrumentados a 100, 1.000, 10.000 y 100.000 ventas.
- MiniReto 6: tiempos con 1.000, 2.000, 4.000, 8.000, 16.000 y 100.000 ventas;
  la bitácora guarda la traza, predicción y comparación.
- MiniReto 7: ambas versiones de `totalCiudad` devolvieron 121.886.000 con
  10.000 ventas generadas; la bitácora describe los recorridos y arreglos.
- MiniReto 9: comparación de original, Set y Map con 1.000 y 10.000 ventas,
  y de Set y Map con 100.000. Se registraron medianas de cinco mediciones,
  máximos para el límite de un segundo y 123 comprobaciones correctas.
- MiniReto 10: traza de la búsqueda del complemento para 87.000, resultados para
  61.000 y 90.000, frecuencias por ciudad y primer cliente único. El verificador
  pasó 177 comprobaciones. Las cotas nuevas cuentan operaciones a partir del código.
- MiniReto 11: trazas de las tres primeras ventanas y de los punteros para 100.000;
  mejor semana del 24 al 30 de septiembre por 3.670.000 COP. Comparación de ambas
  versiones con 30, 10.000 y 100.000 días, y 233 comprobaciones correctas.
