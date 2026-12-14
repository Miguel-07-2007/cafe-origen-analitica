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
2. Cantidad cero en `id: 8`. **Decisión:** excluirla de unidades e ingresos hasta validarla.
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
