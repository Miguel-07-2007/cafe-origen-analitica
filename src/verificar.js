const { isDeepStrictEqual } = require("node:util");
const { ventas, unaVenta, noVentas } = require("./datos");
const {
    totalVendido,
    totalVendidoM,
    unidadesVendidas,
    unidadesVendidasM,
    ventasPorCiudad,
    ventasPorCiudadM,
    totalPorCiudad,
    unidadesPorProducto,
    rankingProductosPorUnidades,
    topProductosPorValor
} = require("./analitica");

let comprobaciones = 0;
let diferencias = 0;

function verificar(nombre, resultado, esperado) {
    comprobaciones++;
    if (isDeepStrictEqual(resultado, esperado)) {
        console.log(`OK: ${nombre}`);
    } else {
        diferencias++;
        console.log(`DIFERENTE: ${nombre}`);
        console.log("  Esperado:", esperado);
        console.log("  Recibido:", resultado);
    }
}

const ventasOriginales = structuredClone(ventas);
const variantesCiudad = [
    { ...ventas[0], ciudad: "  MEDELLÍN " },
    { ...ventas[4], ciudad: "medellín  " },
    { ...ventas[1], ciudad: "Bogotá " },
    { ...ventas[5], ciudad: "  BOGOTÁ  " }
];
const cantidadesEspeciales = [
    { producto: "A", ciudad: "Cali", cantidad: 0, precio: 10000 },
    { producto: "B", ciudad: "Cali", cantidad: -1, precio: 50000 },
    { producto: "C", ciudad: "Bogotá", cantidad: 2, precio: 120000 }
];
const casos = [
    { nombre: "Varias ventas", lista: ventas },
    { nombre: "Una venta", lista: unaVenta },
    { nombre: "Sin ventas", lista: noVentas },
    { nombre: "Ciudades normalizadas", lista: variantesCiudad },
    { nombre: "Cantidades cero, negativas y precios decimales", lista: cantidadesEspeciales }
];
const ciudades = ["Medellín", "Bogotá", "Cali", "Pereira", " MEDELLÍN ", " bOgOtÁ ", "No registrada"];

for (const caso of casos) {
    const original = structuredClone(caso.lista);
    verificar(`${caso.nombre}: totalVendido / totalVendidoM`,
        totalVendidoM(caso.lista), totalVendido(caso.lista));
    verificar(`${caso.nombre}: unidadesVendidas / unidadesVendidasM`,
        unidadesVendidasM(caso.lista), unidadesVendidas(caso.lista));

    for (const ciudad of ciudades) {
        verificar(`${caso.nombre}: ventasPorCiudad / ventasPorCiudadM (${ciudad})`,
            ventasPorCiudadM(caso.lista, ciudad), ventasPorCiudad(caso.lista, ciudad));
    }

    totalPorCiudad(caso.lista);
    unidadesPorProducto(caso.lista);
    rankingProductosPorUnidades(caso.lista);
    topProductosPorValor(caso.lista, 3);
    verificar(`${caso.nombre}: conserva el orden y el contenido original`, caso.lista, original);
}

verificar("Total vendido esperado", totalVendidoM(ventas), 985000);
verificar("Unidades vendidas esperadas", unidadesVendidasM(ventas), 21);
verificar("Total por ciudad: exactamente cuatro grupos sin duplicados", totalPorCiudad(ventas), {
    "Medellín": 356000,
    "Bogotá": 276000,
    "Cali": 185000,
    "Pereira": 168000
});
verificar("Agrupa ciudades con espacios y mayúsculas", totalPorCiudad(variantesCiudad), {
    "Medellín": 219000,
    "Bogotá": 78000
});
verificar("Total por ciudad con lista vacía", totalPorCiudad(noVentas), {});
verificar("Unidades por producto", unidadesPorProducto(ventas), {
    "Origen Huila 500 g": 7,
    "Origen Nariño 250 g": 6,
    "Prensa francesa": 2,
    "Origen Sierra 500 g": 5,
    "Molino manual": 1
});
verificar("Unidades por producto con lista vacía", unidadesPorProducto(noVentas), {});
verificar("Ranking de productos por unidades", rankingProductosPorUnidades(ventas), [
    { producto: "Origen Huila 500 g", unidades: 7 },
    { producto: "Origen Nariño 250 g", unidades: 6 },
    { producto: "Origen Sierra 500 g", unidades: 5 },
    { producto: "Prensa francesa", unidades: 2 },
    { producto: "Molino manual", unidades: 1 }
]);
verificar("Ranking de unidades con lista vacía", rankingProductosPorUnidades(noVentas), []);
verificar("Top 3 productos por valor, de mayor a menor", topProductosPorValor(ventas, 3), [
    { producto: "Origen Huila 500 g", valor: 294000 },
    { producto: "Origen Sierra 500 g", valor: 225000 },
    { producto: "Prensa francesa", valor: 190000 }
]);
verificar("Top por valor con una venta", topProductosPorValor(unaVenta, 3), [
    { producto: "Origen Huila 500 g", valor: 84000 }
]);
verificar("Top por valor con lista vacía", topProductosPorValor(noVentas, 3), []);
verificar("Top con k cero", topProductosPorValor(ventas, 0), []);
verificar("Top con k negativo", topProductosPorValor(ventas, -1), []);
verificar("Top con k mayor que el número de productos", topProductosPorValor(ventas, 10), [
    { producto: "Origen Huila 500 g", valor: 294000 },
    { producto: "Origen Sierra 500 g", valor: 225000 },
    { producto: "Prensa francesa", valor: 190000 },
    { producto: "Origen Nariño 250 g", valor: 156000 },
    { producto: "Molino manual", valor: 120000 }
]);

const empate = [
    { producto: "B", ciudad: "Cali", cantidad: 1, precio: 100 },
    { producto: "A", ciudad: "Cali", cantidad: 1, precio: 100 }
];
verificar("Empate de valor: nombre ascendente", topProductosPorValor(empate, 2), [
    { producto: "A", valor: 100 },
    { producto: "B", valor: 100 }
]);
verificar("Empate de unidades: nombre ascendente", rankingProductosPorUnidades(empate), [
    { producto: "A", unidades: 1 },
    { producto: "B", unidades: 1 }
]);
verificar("Orden y contenido de ventas después de todas las llamadas", ventas, ventasOriginales);

if (diferencias > 0) {
    console.log(`Fallaron ${diferencias} de ${comprobaciones} verificaciones.`);
    process.exitCode = 1;
} else {
    console.log(`${comprobaciones} verificaciones correctas.`);
}
