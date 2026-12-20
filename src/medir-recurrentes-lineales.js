const assert = require("node:assert/strict");
const { cpus } = require("node:os");
const { generarVentas } = require("./generador");
const {
    clientesRecurrentes,
    clientesRecurrentesSet,
    comprasPorCliente,
    clientesRecurrentesMap
} = require("./analitica");

const tamanos = [1000, 10000, 100000];
const repeticiones = 5;
const limiteOriginal = 10000;
const resultados = [];

function medir(funcion, ventas, nombre) {
    // Una ejecución de calentamiento; generación, ordenamiento y salida fuera del tiempo.
    funcion(ventas);
    const tiempos = [];
    let resultado;

    for (let repeticion = 1; repeticion <= repeticiones; repeticion += 1) {
        const etiqueta = `${nombre}, n=${ventas.length}, medición ${repeticion}`;
        console.time(etiqueta);
        const inicio = process.hrtime.bigint();
        resultado = funcion(ventas);
        tiempos.push(Number(process.hrtime.bigint() - inicio) / 1e6);
        console.timeEnd(etiqueta);
    }

    tiempos.sort((a, b) => a - b);
    return {
        mediana: tiempos[Math.floor(tiempos.length / 2)],
        maximo: tiempos[tiempos.length - 1],
        resultado
    };
}

console.log(`Entorno: Node.js ${process.version}, ${process.platform} ${process.arch}`);
console.log(`Procesador: ${cpus()[0].model}`);
console.log(`Una ejecución de calentamiento y ${repeticiones} mediciones por función y tamaño.`);

for (const n of tamanos) {
    // Las versiones reciben el mismo conjunto, generado una sola vez por tamaño.
    const ventas = generarVentas(n);
    const original = n <= limiteOriginal ? medir(clientesRecurrentes, ventas, "Original") : null;
    const conSet = medir(clientesRecurrentesSet, ventas, "Set");
    const conMap = medir(clientesRecurrentesMap, ventas, "Map (conteo y selección)");

    assert.deepStrictEqual([...conSet.resultado].sort(), [...conMap.resultado].sort());
    if (original) {
        assert.deepStrictEqual([...conSet.resultado].sort(), [...original.resultado].sort());
    }

    resultados.push({
        n,
        "Original (ms)": original ? Number(original.mediana.toFixed(3)) : "Omitida",
        "Set (ms)": Number(conSet.mediana.toFixed(3)),
        "Map (ms)": Number(conMap.mediana.toFixed(3)),
        recurrentes: conSet.resultado.length
    });

    if (n === 10000) {
        const conteos = medir(comprasPorCliente, ventas, "Solo comprasPorCliente");
        console.log(`comprasPorCliente con 10.000 ventas: mediana ${conteos.mediana.toFixed(3)} ms`);
    }

    if (n === 100000) {
        console.log(`Máximo Set con 100.000 ventas: ${conSet.maximo.toFixed(3)} ms`);
        console.log(`Máximo Map con 100.000 ventas: ${conMap.maximo.toFixed(3)} ms`);
        const cumple = conSet.maximo < 1000 && conMap.maximo < 1000;
        console.log(`Ambas versiones por debajo de un segundo en las cinco mediciones: ${cumple}`);
        if (!cumple) {
            process.exitCode = 1;
        }
    }
}

console.table(resultados);
console.log("La tabla usa medianas. La versión Map incluye el conteo y la selección de recurrentes.");
console.log(`La original se limita a ${limiteOriginal.toLocaleString("es-CO")} ventas por su costo.`);
