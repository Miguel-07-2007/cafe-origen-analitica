const { isDeepStrictEqual } = require("node:util");
const { spawnSync } = require("node:child_process");
const { join } = require("node:path");
const { ventas, unaVenta, noVentas, ventasDiarias } = require("./datos");
const { catalogo } = require("./catalogo");
const { generarVentas, generarVentasDiarias } = require("./generador");
const {
    totalVendido,
    totalVendidoM,
    unidadesVendidas,
    unidadesVendidasM,
    tiquetPromedio,
    ventasPorCiudad,
    ventasPorCiudadM,
    ventasDelDia,
    totalPorCiudad,
    clientesRecurrentes,
    clientesRecurrentesSet,
    comprasPorCliente,
    clientesRecurrentesMap,
    comboRegaloFuerzaBruta,
    comboRegalo,
    productoEstrellaPorCiudad,
    primerClienteUnico,
    mejorSemanaBruta,
    mejorSemana,
    parMasCercano,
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
verificar("Clientes recurrentes del Día 1", clientesRecurrentes(ventas), ["C01", "C02", "C03"]);

const casosRecurrentes = [
    { nombre: "Día 1", lista: ventas, esperado: ["C01", "C02", "C03"] },
    { nombre: "Lista vacía", lista: noVentas, esperado: [] },
    { nombre: "Una venta", lista: unaVenta, esperado: [] },
    {
        nombre: "Clientes distintos",
        lista: ["A", "B", "C"].map(cliente => ({ cliente })),
        esperado: []
    },
    {
        nombre: "Un cliente con tres compras",
        lista: ["A", "A", "A"].map(cliente => ({ cliente })),
        esperado: ["A"]
    },
    {
        nombre: "Orden de repetición diferente al de primera compra",
        lista: ["A", "B", "B", "A", "C"].map(cliente => ({ cliente })),
        esperado: ["A", "B"]
    },
    { nombre: "5.000 ventas generadas", lista: generarVentas(5000) }
];

for (const caso of casosRecurrentes) {
    const entradaOriginal = structuredClone(caso.lista);
    const original = clientesRecurrentes(caso.lista).sort();
    const conSet = clientesRecurrentesSet(caso.lista).sort();
    const conMap = clientesRecurrentesMap(caso.lista).sort();

    if (caso.esperado) {
        verificar(`Recurrentes, ${caso.nombre}: clientes esperados`, original, caso.esperado);
    }
    verificar(`Recurrentes, ${caso.nombre}: Set / original`, conSet, original);
    verificar(`Recurrentes, ${caso.nombre}: Map / original`, conMap, original);
    verificar(`Recurrentes, ${caso.nombre}: sin clientes duplicados`, {
        Set: new Set(conSet).size,
        Map: new Set(conMap).size
    }, { Set: conSet.length, Map: conMap.length });
    verificar(`Recurrentes, ${caso.nombre}: conserva la entrada`, caso.lista, entradaOriginal);
}

verificar("Compras por cliente del Día 1", [...comprasPorCliente(ventas)], [
    ["C01", 3], ["C02", 2], ["C03", 2], ["C04", 1],
    ["C05", 1], ["C06", 1], ["C07", 1], ["C08", 1]
]);
verificar("Compras por cliente con lista vacía", [...comprasPorCliente(noVentas)], []);
const ventasGeneradasRecurrentes = casosRecurrentes[casosRecurrentes.length - 1].lista;
verificar("Compras por cliente: los conteos suman las 5.000 ventas",
    [...comprasPorCliente(ventasGeneradasRecurrentes).values()]
        .reduce((total, cantidad) => total + cantidad, 0), 5000);

const casosCombo = [
    { nombre: "Tarjeta de 87.000", lista: catalogo, valor: 87000, esperado: [catalogo[1], catalogo[2]] },
    { nombre: "Tarjeta de 61.000", lista: catalogo, valor: 61000, esperado: [catalogo[0], catalogo[4]] },
    { nombre: "Sin combinación para 90.000", lista: catalogo, valor: 90000, esperado: null },
    { nombre: "Catálogo vacío", lista: [], valor: 87000, esperado: null },
    { nombre: "Un producto no se usa dos veces", lista: [catalogo[1]], valor: 84000, esperado: null },
    {
        nombre: "Productos distintos con el mismo precio",
        lista: [{ producto: "A", precio: 30000 }, { producto: "B", precio: 30000 }],
        valor: 60000
    },
    {
        nombre: "Dos registros del mismo producto no forman un combo",
        lista: [{ producto: "A", precio: 30000 }, { producto: "A", precio: 30000 }],
        valor: 60000,
        esperado: null
    },
    {
        nombre: "Varias combinaciones válidas",
        lista: [10, 20, 30, 40].map((precio, indice) => ({ producto: `P${indice}`, precio })),
        valor: 50
    }
];

for (const caso of casosCombo) {
    const entradaOriginal = structuredClone(caso.lista);
    for (const [nombre, funcion] of [
        ["Fuerza bruta", comboRegaloFuerzaBruta], ["Map", comboRegalo]
    ]) {
        const resultado = funcion(caso.lista, caso.valor);
        if (Object.hasOwn(caso, "esperado")) {
            verificar(`Combo, ${caso.nombre}, ${nombre}: resultado esperado`, resultado, caso.esperado);
        } else {
            verificar(`Combo, ${caso.nombre}, ${nombre}: combinación válida`,
                resultado !== null && resultado.length === 2
                    && resultado[0] !== resultado[1]
                    && resultado[0].producto !== resultado[1].producto
                    && caso.lista.includes(resultado[0]) && caso.lista.includes(resultado[1])
                    && resultado[0].precio + resultado[1].precio === caso.valor, true);
        }
        verificar(`Combo, ${caso.nombre}, ${nombre}: conserva el catálogo`, caso.lista, entradaOriginal);
    }
}

const casosEstrella = [
    {
        nombre: "Día 1",
        lista: ventas,
        esperado: {
            "Medellín": "Origen Huila 500 g",
            "Bogotá": "Origen Nariño 250 g",
            "Cali": "Prensa francesa",
            "Pereira": "Origen Huila 500 g"
        }
    },
    { nombre: "Lista vacía", lista: noVentas, esperado: {} },
    { nombre: "Una venta", lista: unaVenta, esperado: { "Medellín": "Origen Huila 500 g" } },
    {
        nombre: "Empate final: gana la primera aparición",
        lista: ["A", "B", "B", "A"].map(producto => ({ ciudad: "Cali", producto })),
        esperado: { "Cali": "A" }
    },
    {
        nombre: "Cuenta apariciones y normaliza la ciudad",
        lista: [
            { ciudad: "  medellín ", producto: "A", cantidad: 100 },
            { ciudad: "MEDELLÍN", producto: "B", cantidad: 0 },
            { ciudad: "Medellín", producto: "B", cantidad: 1 }
        ],
        esperado: { "Medellín": "B" }
    }
];

for (const caso of casosEstrella) {
    const entradaOriginal = structuredClone(caso.lista);
    verificar(`Producto estrella, ${caso.nombre}`, productoEstrellaPorCiudad(caso.lista), caso.esperado);
    verificar(`Producto estrella, ${caso.nombre}: conserva la entrada`, caso.lista, entradaOriginal);
}

const casosClienteUnico = [
    { nombre: "Día 1", lista: ventas, esperado: "C04" },
    { nombre: "Lista vacía", lista: noVentas, esperado: null },
    { nombre: "Una venta", lista: unaVenta, esperado: "C01" },
    { nombre: "Todos repiten", clientes: ["A", "B", "A", "B"], esperado: null },
    { nombre: "El primero repite después", clientes: ["A", "B", "C", "A"], esperado: "B" },
    { nombre: "Todos son únicos: respeta el orden de las ventas", clientes: ["C", "A", "B"], esperado: "C" }
];

for (const caso of casosClienteUnico) {
    const lista = caso.lista ?? caso.clientes.map(cliente => ({ cliente }));
    const entradaOriginal = structuredClone(lista);
    verificar(`Primer cliente único, ${caso.nombre}`, primerClienteUnico(lista), caso.esperado);
    verificar(`Primer cliente único, ${caso.nombre}: conserva la entrada`, lista, entradaOriginal);
}

const casosSemana = [
    { nombre: "Septiembre", dias: ventasDiarias, k: 7, esperado: { total: 3670, diaInicio: 24 } },
    { nombre: "Primera ventana", dias: [9, 8, 1, 1], k: 2, esperado: { total: 17, diaInicio: 1 } },
    { nombre: "Última ventana", dias: [1, 2, 8, 9], k: 2, esperado: { total: 17, diaInicio: 3 } },
    { nombre: "Empate: inicio más temprano", dias: [2, 2, 2, 2], k: 2, esperado: { total: 4, diaInicio: 1 } },
    { nombre: "Totales negativos", dias: [-8, -3, -5, -1], k: 2, esperado: { total: -6, diaInicio: 3 } },
    { nombre: "Un día por ventana", dias: [2, 7, 7, 3], k: 1, esperado: { total: 7, diaInicio: 2 } },
    { nombre: "Todo el historial", dias: [1, 2, 3], k: 3, esperado: { total: 6, diaInicio: 1 } },
    { nombre: "Lista vacía", dias: [], k: 7, esperado: null },
    { nombre: "k mayor que los días", dias: [1, 2], k: 3, esperado: null },
    { nombre: "k cero", dias: [1, 2], k: 0, esperado: null },
    { nombre: "k negativo", dias: [1, 2], k: -1, esperado: null },
    { nombre: "k no entero", dias: [1, 2], k: 1.5, esperado: null }
];

for (const caso of casosSemana) {
    const entradaOriginal = [...caso.dias];
    verificar(`Mejor semana, ${caso.nombre}: bruta`, mejorSemanaBruta(caso.dias, caso.k), caso.esperado);
    verificar(`Mejor semana, ${caso.nombre}: ventana`, mejorSemana(caso.dias, caso.k), caso.esperado);
    verificar(`Mejor semana, ${caso.nombre}: conserva los días`, caso.dias, entradaOriginal);
}

const diasGenerados = generarVentasDiarias(100000);
const diasGeneradosOriginales = [...diasGenerados];
verificar("Mejor semana, 100.000 días generados: ventana / bruta",
    mejorSemana(diasGenerados, 7), mejorSemanaBruta(diasGenerados, 7));
verificar("Mejor semana, 100.000 días generados: conserva los días", diasGenerados, diasGeneradosOriginales);

const casosPresupuesto = [
    { nombre: "100.000", lista: catalogo, presupuesto: 100000, esperado: [catalogo[3], catalogo[5]] },
    { nombre: "140.000 exactos", lista: catalogo, presupuesto: 140000, esperado: [catalogo[2], catalogo[6]] },
    { nombre: "40.000 insuficientes", lista: catalogo, presupuesto: 40000, esperado: null },
    { nombre: "Catálogo vacío", lista: [], presupuesto: 100000, esperado: null },
    { nombre: "Un producto no se reutiliza", lista: [catalogo[3]], presupuesto: 36000, esperado: null },
    {
        nombre: "Productos distintos con el mismo precio",
        lista: [{ producto: "A", precio: 20000 }, { producto: "B", precio: 20000 }],
        presupuesto: 40000,
        sumaEsperada: 40000
    },
    {
        nombre: "Registros del mismo producto",
        lista: [{ producto: "A", precio: 20000 }, { producto: "A", precio: 20000 }],
        presupuesto: 40000,
        esperado: null
    },
    {
        nombre: "Orden numérico y solución exacta",
        lista: [2, 10, 3, 8].map((precio, indice) => ({ producto: `P${indice}`, precio })),
        presupuesto: 11,
        sumaEsperada: 11
    },
    {
        nombre: "Empate entre parejas óptimas",
        lista: [1, 2, 3, 4].map((precio, indice) => ({ producto: `P${indice}`, precio })),
        presupuesto: 5,
        sumaEsperada: 5
    }
];

for (const caso of casosPresupuesto) {
    const entradaOriginal = structuredClone(caso.lista);
    const resultado = parMasCercano(caso.lista, caso.presupuesto);
    if (Object.hasOwn(caso, "esperado")) {
        verificar(`Par más cercano, ${caso.nombre}`, resultado, caso.esperado);
    } else {
        verificar(`Par más cercano, ${caso.nombre}: pareja óptima válida`,
            resultado !== null && resultado.length === 2
                && resultado[0].producto !== resultado[1].producto
                && caso.lista.includes(resultado[0]) && caso.lista.includes(resultado[1])
                && resultado[0].precio + resultado[1].precio === caso.sumaEsperada
                && caso.sumaEsperada <= caso.presupuesto, true);
    }
    verificar(`Par más cercano, ${caso.nombre}: conserva el catálogo`, caso.lista, entradaOriginal);
}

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
// Reproducción controlada: la versión preliminar no está disponible.
// Agrupar por el texto original permite reproducir el síntoma de Bogotá duplicada.
const variantesBogota = [
    { ...ventas[1], ciudad: "Bogotá" },
    { ...ventas[5], ciudad: " BOGOTÁ " }
];
const variantesBogotaOriginales = structuredClone(variantesBogota);
const gruposSinNormalizar = variantesBogota.reduce((grupos, venta) => {
    grupos[venta.ciudad] = (grupos[venta.ciudad] ?? 0) + venta.cantidad * venta.precio;
    return grupos;
}, Object.create(null));
const gruposNormalizados = totalPorCiudad(variantesBogota);

console.log("\nDepuración de ciudades:", {
    entrada: variantesBogota.map(venta => venta.ciudad),
    clavesSinNormalizar: Object.keys(gruposSinNormalizar),
    resultadoV01: gruposNormalizados
});
verificar("Reproducción: Bogotá se divide en dos claves sin normalización",
    { ...gruposSinNormalizar }, { "Bogotá": 26000, " BOGOTÁ ": 52000 });
verificar("v0.1: Bogotá aparece una sola vez y conserva todos sus ingresos",
    gruposNormalizados, { "Bogotá": 78000 });
verificar("Agrupar las variantes de Bogotá conserva la entrada",
    variantesBogota, variantesBogotaOriginales);

const ventasPrimerDia = ventasDelDia(ventas, "2026-09-01");
verificar("Filtro por fecha: devuelve solo las dos ventas del 1 de septiembre",
    ventasPrimerDia, [ventas[0], ventas[1]]);
verificar("Día con ventas: total de ingresos", totalVendido(ventasPrimerDia), 110000);
verificar("Día con ventas: ticket promedio", tiquetPromedio(ventasPrimerDia), 55000);
verificar("Filtro por fecha con lista vacía", ventasDelDia(noVentas, "2026-09-01"), []);

const ventasDiaVacio = ventasDelDia(ventas, "2026-09-07");
// La división sin comprobar el denominador reproduce el segundo error: 0 / 0.
const promedioSinValidacion = totalVendido(ventasDiaVacio) / ventasDiaVacio.length;
console.log("\nDepuración del ticket promedio:", {
    fecha: "2026-09-07",
    registros: ventasDiaVacio.length,
    total: totalVendido(ventasDiaVacio),
    promedioSinValidacion,
    resultadoV01: tiquetPromedio(ventasDiaVacio)
});
verificar("Reproducción: dividir cero entre cero genera NaN",
    Number.isNaN(promedioSinValidacion), true);
verificar("Filtro por fecha sin coincidencias", ventasDiaVacio, []);
verificar("Día sin ventas: todos los indicadores son cero", {
    registros: ventasDiaVacio.length,
    unidades: unidadesVendidas(ventasDiaVacio),
    total: totalVendido(ventasDiaVacio),
    ticket: tiquetPromedio(ventasDiaVacio)
}, { registros: 0, unidades: 0, total: 0, ticket: 0 });
verificar("Ticket promedio con una venta de cantidad cero",
    tiquetPromedio(ventasDelDia([ventas[7]], "2026-09-04")), 0);

// Ejecutar el informe real también comprueba su salida, además de las funciones.
const ejecucionReporte = spawnSync(process.execPath, [join(__dirname, "reporte.js")], {
    encoding: "utf8"
});
const salidaReporte = ejecucionReporte.stdout ?? "";
verificar("Reporte v0.1: termina correctamente", ejecucionReporte.status, 0);
verificar("Reporte v0.1: sin errores en consola", ejecucionReporte.stderr, "");
verificar("Reporte v0.1: sin NaN ni undefined",
    /\b(?:NaN|undefined)\b/.test(salidaReporte), false);

const seccionesEsperadas = [
    "1. RESUMEN GENERAL",
    "2. VENTAS POR CIUDAD",
    "3. UNIDADES POR PRODUCTO",
    "4. TOP 3 DE PRODUCTOS POR VALOR",
    "5. RESÚMENES POR DÍA"
];
verificar("Reporte v0.1: incluye todas las secciones",
    seccionesEsperadas.filter(titulo => !salidaReporte.includes(titulo)), []);

const tablaCiudades = salidaReporte.split("2. VENTAS POR CIUDAD")[1]
    ?.split("3. UNIDADES POR PRODUCTO")[0] ?? "";
const aparicionesPorCiudad = Object.fromEntries(
    ["Medellín", "Bogotá", "Cali", "Pereira"].map(ciudad => [
        ciudad,
        (tablaCiudades.match(new RegExp(ciudad, "giu")) ?? []).length
    ])
);
verificar("Reporte v0.1: cada ciudad aparece una sola vez",
    aparicionesPorCiudad, { "Medellín": 1, "Bogotá": 1, "Cali": 1, "Pereira": 1 });

const resumenDiaVacio = salidaReporte.split("Fecha: 2026-09-07")[1] ?? "";
verificar("Reporte v0.1: día sin ventas con aviso y valores en cero", {
    aviso: resumenDiaVacio.includes("Sin ventas registradas para esta fecha."),
    registros: /Registros de venta\s+0\b/.test(resumenDiaVacio),
    unidades: /Unidades vendidas\s+0\b/.test(resumenDiaVacio),
    total: /Total vendido\s+\$ 0 COP/.test(resumenDiaVacio),
    ticket: /Ticket promedio\s+\$ 0 COP/.test(resumenDiaVacio)
}, { aviso: true, registros: true, unidades: true, total: true, ticket: true });

verificar("Orden y contenido de ventas después de todas las llamadas", ventas, ventasOriginales);

if (diferencias > 0) {
    console.log(`Fallaron ${diferencias} de ${comprobaciones} verificaciones.`);
    process.exitCode = 1;
} else {
    console.log(`${comprobaciones} verificaciones correctas.`);
}
