const { generarVentas } = require("./generador");
const {
    totalVendidoInstrumentado,
    ventaMayorInstrumentada,
    totalPorCiudadInstrumentado,
    primeraVenta
} = require("./analitica");

const tamanos = [100, 1000, 10000, 100000];
const resultados = [];

for (const n of tamanos) {
    const ventas = generarVentas(n);
    const operaciones = { operaciones: 0 };
    totalVendidoInstrumentado(ventas, operaciones);

    const comparaciones = { operaciones: 0 };
    ventaMayorInstrumentada(ventas, comparaciones);

    const agrupaciones = { operaciones: 0 };
    totalPorCiudadInstrumentado(ventas, agrupaciones);

    const constante = { operaciones: 0 };
    primeraVenta(ventas, constante);

    resultados.push({
        n,
        totalVendido: operaciones.operaciones,
        ventaMayor: comparaciones.operaciones,
        totalPorCiudad: agrupaciones.operaciones,
        primeraVenta: constante.operaciones
    });
}

console.table(resultados);