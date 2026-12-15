const { ventas, unaVenta, noVentas } = require("./datos");
const {
    primerRegistro,
    ultimoRegistro,
    productoEnPosicion,
    totalVendido,
    unidadesVendidas,
    ventaMayor,
    tiquetPromedio,
    ventasPorCiudad,
    totalPorCiudad,
    unidadesPorProducto,
    rankingProductosPorUnidades,
    topProductosPorValor
} = require("./analitica");

const casos = [
    { nombre: "Varias ventas", lista: ventas },
    { nombre: "Una venta", lista: unaVenta },
    { nombre: "Sin ventas", lista: noVentas }
];

for (const caso of casos) {
    const lista = caso.lista;
    console.group(caso.nombre);

    console.log("Cantidad de registros:", lista.length);
    console.log("Primer registro:", primerRegistro(lista));
    console.log("Último registro:", ultimoRegistro(lista));
    console.log("Producto en la posición 4:", productoEnPosicion(lista, 4));

    console.table(lista);

    console.log("Total vendido:", totalVendido(lista));
    console.log("Unidades vendidas:", unidadesVendidas(lista));
    console.log("Venta mayor:", ventaMayor(lista));
    console.log("Tiquet promedio:", tiquetPromedio(lista));
    console.log("Ventas en Medellín:", ventasPorCiudad(lista, " MEDELLÍN "));
    console.log("Total por ciudad:", totalPorCiudad(lista));
    console.log("Unidades por producto:", unidadesPorProducto(lista));
    console.log("Ranking de productos por unidades:");
    console.table(rankingProductosPorUnidades(lista));
    console.log("Tres productos con mayor valor generado:");
    console.table(topProductosPorValor(lista, 3));

    console.groupEnd();
}

