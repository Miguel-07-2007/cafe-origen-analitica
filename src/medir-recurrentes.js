const { generarVentas } = require("./generador");
const { clientesRecurrentes } = require("./analitica");

const tamanos = [1000, 2000, 4000, 8000, 16000];
const resultados = [];

for (const n of tamanos) {
    const ventas = generarVentas(n);
    const etiqueta = `clientesRecurrentes n=${n}`;
    console.time(etiqueta);
    const inicio = process.hrtime.bigint();
    clientesRecurrentes(ventas);
    const milisegundos = Number(process.hrtime.bigint() - inicio) / 1e6;
    console.timeEnd(etiqueta);
    resultados.push({ n, milisegundos: Number(milisegundos.toFixed(3)) });
}

const ultimaMedicion = resultados[resultados.length - 1];
const estimacion100000 = ultimaMedicion.milisegundos * (100000 / ultimaMedicion.n) ** 2;
console.log(`Estimación para 100.000 ventas: ${estimacion100000.toFixed(3)} ms`);

if (estimacion100000 < 120000) {
    const n = 100000;
    const ventas = generarVentas(n);
    const etiqueta = `clientesRecurrentes n=${n}`;
    console.time(etiqueta);
    const inicio = process.hrtime.bigint();
    clientesRecurrentes(ventas);
    const milisegundos = Number(process.hrtime.bigint() - inicio) / 1e6;
    console.timeEnd(etiqueta);
    resultados.push({ n, milisegundos: Number(milisegundos.toFixed(3)) });
}

console.table(resultados);

const mayorMedicion = resultados[resultados.length - 1];
const estimacion1000000 = mayorMedicion.milisegundos
    * (1000000 / mayorMedicion.n) ** 2;
console.log(`Estimación para 1.000.000 de ventas: ${estimacion1000000.toFixed(3)} ms`);
