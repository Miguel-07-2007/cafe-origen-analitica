const assert = require("node:assert/strict");
const { cpus } = require("node:os");
const { ventasDiarias } = require("./datos");
const { generarVentasDiarias } = require("./generador");
const { mejorSemanaBruta, mejorSemana } = require("./analitica");

const repeticiones = 5;
const casos = [
    { nombre: "Septiembre", dias: ventasDiarias, iteraciones: 1000 },
    { nombre: "10.000 días al azar", dias: generarVentasDiarias(10000), iteraciones: 10 },
    { nombre: "100.000 días al azar", dias: generarVentasDiarias(100000), iteraciones: 10 }
];

function medir(funcion, dias, k, nombre, iteraciones) {
    for (let vuelta = 0; vuelta < 10; vuelta += 1) {
        funcion(dias, k);
    }
    const tiempos = [];
    let resultado;

    for (let repeticion = 1; repeticion <= repeticiones; repeticion += 1) {
        const etiqueta = `${nombre}, n=${dias.length}, lote ${repeticion}`;
        console.time(etiqueta);
        const inicio = process.hrtime.bigint();
        for (let vuelta = 0; vuelta < iteraciones; vuelta += 1) {
            resultado = funcion(dias, k);
        }
        tiempos.push(Number(process.hrtime.bigint() - inicio) / 1e6 / iteraciones);
        console.timeEnd(etiqueta);
    }

    tiempos.sort((a, b) => a - b);
    return { mediana: tiempos[Math.floor(tiempos.length / 2)], resultado };
}

console.log(`Entorno: Node.js ${process.version}, ${process.platform} ${process.arch}`);
console.log(`Procesador: ${cpus()[0].model}`);
const resultados = [];

for (const caso of casos) {
    const k = 7;
    const bruta = medir(mejorSemanaBruta, caso.dias, k, "Bruta", caso.iteraciones);
    const ventana = medir(mejorSemana, caso.dias, k, "Ventana", caso.iteraciones);
    assert.deepStrictEqual(ventana.resultado, bruta.resultado);

    resultados.push({
        caso: caso.nombre,
        dias: caso.dias.length,
        k,
        "Bruta (ms)": Number(bruta.mediana.toFixed(6)),
        "Ventana (ms)": Number(ventana.mediana.toFixed(6)),
        total: ventana.resultado.total,
        diaInicio: ventana.resultado.diaInicio
    });
}

console.table(resultados);
console.log("Resultados iguales en cada conjunto; generación y comparación fuera del tiempo.");
console.log("La tabla muestra medianas de cinco lotes, en ms por llamada, tras diez calentamientos.");
console.log("Cada lote ejecuta 1.000 llamadas para septiembre y 10 para los conjuntos generados.");
console.log("Los días generados contienen enteros aleatorios de 0 a 1.000, en miles de pesos.");
