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
