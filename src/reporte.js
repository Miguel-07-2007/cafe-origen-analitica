const { ventas } = require("./datos");
const {
    totalVendido,
    unidadesVendidas,
    tiquetPromedio,
    totalPorCiudad,
    unidadesPorProducto,
    topProductosPorValor,
    ventasDelDia
} = require("./analitica");

function formatearPesos(valor) {
    return `$ ${valor.toLocaleString("es-CO")} COP`;
}

function mostrarSeccion(titulo) {
    console.log(`\n${"-".repeat(68)}`);
    console.log(titulo);
    console.log("-".repeat(68));
}

function mostrarResumen(lista) {
    const indicadores = [
        ["Registros de venta", lista.length.toLocaleString("es-CO")],
        ["Unidades vendidas", unidadesVendidas(lista).toLocaleString("es-CO")],
        ["Total vendido", formatearPesos(totalVendido(lista))],
        ["Ticket promedio", formatearPesos(tiquetPromedio(lista))]
    ];

    for (const [nombre, valor] of indicadores) {
        console.log(`  ${nombre.padEnd(24)} ${valor.padStart(18)}`);
    }
}

console.log("=".repeat(68));
console.log("CAFÉ ORIGEN | REPORTE DE VENTAS v0.1");
console.log("Moneda: pesos colombianos (COP)");
console.log("=".repeat(68));

mostrarSeccion("1. RESUMEN GENERAL");
mostrarResumen(ventas);
console.log("\n  El ticket promedio solo cuenta ventas con cantidad mayor que cero.");
console.log("  Se redondea al peso más cercano.");

mostrarSeccion("2. VENTAS POR CIUDAD");
console.table(Object.entries(totalPorCiudad(ventas))
    .map(([ciudad, total]) => ({
        Ciudad: ciudad,
        "Total vendido": formatearPesos(total)
    })));

mostrarSeccion("3. UNIDADES POR PRODUCTO");
console.table(Object.entries(unidadesPorProducto(ventas))
    .map(([producto, unidades]) => ({
        Producto: producto,
        Unidades: unidades
    })));

mostrarSeccion("4. TOP 3 DE PRODUCTOS POR VALOR");
console.table(topProductosPorValor(ventas, 3)
    .map(({ producto, valor }, indice) => ({
        Posición: indice + 1,
        Producto: producto,
        "Valor vendido": formatearPesos(valor)
    })));

mostrarSeccion("5. RESÚMENES POR DÍA");

for (const fecha of ["2026-09-01", "2026-09-07"]) {
    const ventasDia = ventasDelDia(ventas, fecha);
    console.log(`\n  Fecha: ${fecha}`);

    if (ventasDia.length === 0) {
        console.log("  Sin ventas registradas para esta fecha.");
    }

    mostrarResumen(ventasDia);
}

console.log(`\n${"=".repeat(68)}`);
console.log("FIN DEL REPORTE v0.1");
