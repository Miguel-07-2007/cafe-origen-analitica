// Modulo de analitica del proyecto Cafe Origen Analitica.

function primerRegistro(ventas) {
    return ventas[0] ?? null;
}

function ultimoRegistro(ventas) {
    return ventas[ventas.length - 1] ?? null;
}

function productoEnPosicion(ventas, posicion) {
    const venta = ventas[posicion];
    if (!venta) {
        return null;
    }
    return venta.producto;
}

function valorVenta(venta) {
    return venta.cantidad*venta.precio;
}

function totalVendido(ventas) {
    let total = 0;
    for (const venta of ventas) {
        total += valorVenta(venta);
    }
    return total;
}

function totalVendidoInstrumentado(ventas, contador) {
    let total = 0;
    for (const venta of ventas) {
        contador.operaciones += 1;
        total += valorVenta(venta);
    }
    return total;
}

function unidadesVendidas(ventas) {
    let unidadesVendidas = 0;
    for (const venta of ventas) {
        unidadesVendidas += venta.cantidad
    }
    return unidadesVendidas;
}

function ventaMayor(ventas) {
    if (ventas.length === 0) {
        return null;
    }
    let ventaMayor = ventas[0];
    for (const venta of ventas) {
        if (valorVenta(venta) > valorVenta(ventaMayor)) {
            ventaMayor = venta;
        }
    }
    return ventaMayor;
}

function ventaMayorInstrumentada(ventas, contador) {
    if (ventas.length === 0) {
        return null;
    }

    let mayor = ventas[0];
    contador.operaciones += 1;
    for (let indice = 1; indice < ventas.length; indice += 1) {
        const venta = ventas[indice];
        contador.operaciones += 1;
        contador.operaciones += 1;
        if (valorVenta(venta) > valorVenta(mayor)) {
            mayor = venta;
        }
    }
    return mayor;
}

function tiquetPromedio(ventas) {
    const ventasValidas = [];
    for (const venta of ventas) {
        if (venta.cantidad > 0) {
            ventasValidas.push(venta);
        }
    }
    if (ventasValidas.length === 0) {
        return 0;
    }
    return Math.round(totalVendido(ventasValidas) / ventasValidas.length);
}

function ventasPorCiudad(ventas, ciudad) {
    return totalCiudadUnaPasada(ventas, ciudad);
}

function totalCiudadCadena(ventas, ciudad) {
    const ciudadNormalizada = ciudad.trim().toLowerCase();
    return ventas
        .map(venta => ({
            venta,
            ciudad: venta.ciudad.trim().toLowerCase()
        }))
        .filter(registro => registro.ciudad === ciudadNormalizada)
        .map(registro => valorVenta(registro.venta))
        .reduce((total, valor) => total + valor, 0);
}

function totalCiudadUnaPasada(ventas, ciudad) {
    let total = 0;
    const ciudadNormalizada = ciudad.trim().toLowerCase();
    for (const venta of ventas) {
        if (venta.ciudad.trim().toLowerCase() === ciudadNormalizada) {
            total += valorVenta(venta);
        }
    }
    return total;
}

function ventasDelDia(ventas, fecha) {
    return ventas.filter(venta => venta.fecha === fecha);
}

function totalVendidoM(ventas) {
    return ventas
        .map(valorVenta)
        .reduce((total, valor) => total + valor, 0);
}

function unidadesVendidasM(ventas) {
    return ventas.reduce((total, venta) => total + venta.cantidad, 0);
}

function ventasPorCiudadM(ventas, ciudad) {
    const ciudadNormalizada = ciudad.trim().toLowerCase();
    const ventasCiudad = ventas.filter(
        venta => venta.ciudad.trim().toLowerCase() === ciudadNormalizada
    );
    return totalVendidoM(ventasCiudad);
}

function normalizarCiudad(ciudad) {
    return ciudad.trim().toLowerCase().split(" ")
        .map(palabra => palabra.charAt(0).toUpperCase() + palabra.slice(1))
        .join(" ");
}

function totalPorCiudad(ventas) {
    const totales = ventas.reduce((diccionario, venta) => {
        const ciudad = normalizarCiudad(venta.ciudad);
        diccionario[ciudad] = (diccionario[ciudad] ?? 0) + valorVenta(venta);
        return diccionario;
    }, Object.create(null));

    return { ...totales };
}

function totalPorCiudadInstrumentado(ventas, contador) {
    const totales = Object.create(null);
    for (const venta of ventas) {
        contador.operaciones += 1;
        const ciudad = normalizarCiudad(venta.ciudad);
        totales[ciudad] = (totales[ciudad] ?? 0) + valorVenta(venta);
    }
    return { ...totales };
}

function primeraVenta(ventas, contador) {
    contador.operaciones += 1;
    return ventas[0] ?? null;
}

function clientesRecurrentes(ventas) {
    const recurrentes = [];
    for (let i = 0; i < ventas.length; i += 1) {
        for (let j = i + 1; j < ventas.length; j += 1) {
            if (ventas[i].cliente === ventas[j].cliente
                && !recurrentes.includes(ventas[i].cliente)) {
                recurrentes.push(ventas[i].cliente);
            }
        }
    }
    return recurrentes;
}

function clientesRecurrentesSet(ventas) {
    const vistos = new Set();
    const recurrentes = new Set();

    for (const venta of ventas) {
        if (vistos.has(venta.cliente)) {
            recurrentes.add(venta.cliente);
        } else {
            vistos.add(venta.cliente);
        }
    }

    return [...recurrentes];
}

function comprasPorCliente(ventas) {
    const compras = new Map();

    for (const venta of ventas) {
        if (compras.has(venta.cliente)) {
            compras.set(venta.cliente, compras.get(venta.cliente) + 1);
        } else {
            compras.set(venta.cliente, 1);
        }
    }

    return compras;
}

function clientesRecurrentesMap(ventas) {
    const compras = comprasPorCliente(ventas);
    const recurrentes = [];

    for (const [cliente, cantidad] of compras) {
        if (cantidad > 1) {
            recurrentes.push(cliente);
        }
    }

    return recurrentes;
}

function comboRegaloFuerzaBruta(catalogo, valor) {
    for (let i = 0; i < catalogo.length; i += 1) {
        for (let j = i + 1; j < catalogo.length; j += 1) {
            if (catalogo[i].producto !== catalogo[j].producto
                && catalogo[i].precio + catalogo[j].precio === valor) {
                return [catalogo[i], catalogo[j]];
            }
        }
    }

    return null;
}

function comboRegalo(catalogo, valor) {
    const preciosVistos = new Map();

    for (const producto of catalogo) {
        const complemento = valor - producto.precio;
        if (preciosVistos.has(complemento)) {
            const anterior = preciosVistos.get(complemento);
            if (anterior.producto !== producto.producto) {
                return [anterior, producto];
            }
        }
        preciosVistos.set(producto.precio, producto);
    }

    return null;
}

function productoEstrellaPorCiudad(ventas) {
    const frecuenciasPorCiudad = new Map();

    for (const venta of ventas) {
        const ciudad = normalizarCiudad(venta.ciudad);
        if (!frecuenciasPorCiudad.has(ciudad)) {
            frecuenciasPorCiudad.set(ciudad, new Map());
        }
        const frecuencias = frecuenciasPorCiudad.get(ciudad);
        frecuencias.set(venta.producto, (frecuencias.get(venta.producto) ?? 0) + 1);
    }

    const estrellas = new Map();
    for (const [ciudad, frecuencias] of frecuenciasPorCiudad) {
        let estrella = null;
        let frecuenciaMayor = 0;
        // El orden de inserción conserva el primer producto en los empates finales.
        for (const [producto, frecuencia] of frecuencias) {
            if (frecuencia > frecuenciaMayor) {
                estrella = producto;
                frecuenciaMayor = frecuencia;
            }
        }
        estrellas.set(ciudad, estrella);
    }

    return Object.fromEntries(estrellas);
}

function primerClienteUnico(ventas) {
    const compras = comprasPorCliente(ventas);

    for (const venta of ventas) {
        if (compras.get(venta.cliente) === 1) {
            return venta.cliente;
        }
    }

    return null;
}

function mejorSemanaBruta(dias, k) {
    if (!Number.isInteger(k) || k <= 0 || k > dias.length) {
        return null;
    }

    let totalMaximo = -Infinity;
    let diaInicio = 1;
    for (let inicio = 0; inicio <= dias.length - k; inicio += 1) {
        let total = 0;
        for (let indice = inicio; indice < inicio + k; indice += 1) {
            total += dias[indice];
        }
        if (total > totalMaximo) {
            totalMaximo = total;
            diaInicio = inicio + 1;
        }
    }

    return { total: totalMaximo, diaInicio };
}

function mejorSemana(dias, k) {
    if (!Number.isInteger(k) || k <= 0 || k > dias.length) {
        return null;
    }

    let total = 0;
    for (let indice = 0; indice < k; indice += 1) {
        total += dias[indice];
    }
    let totalMaximo = total;
    let diaInicio = 1;

    for (let indice = k; indice < dias.length; indice += 1) {
        total += dias[indice] - dias[indice - k];
        if (total > totalMaximo) {
            totalMaximo = total;
            diaInicio = indice - k + 2;
        }
    }

    return { total: totalMaximo, diaInicio };
}

function parMasCercano(precios, presupuesto) {
    const ordenados = [...precios].sort((a, b) => a.precio - b.precio);
    let izquierda = 0;
    let derecha = ordenados.length - 1;
    let mejorPar = null;
    let mejorSuma = -Infinity;

    while (izquierda < derecha) {
        const menor = ordenados[izquierda];
        const mayor = ordenados[derecha];
        if (menor.producto === mayor.producto) {
            izquierda += 1;
            continue;
        }

        const suma = menor.precio + mayor.precio;
        if (suma > presupuesto) {
            derecha -= 1;
        } else {
            if (suma > mejorSuma) {
                mejorSuma = suma;
                mejorPar = [menor, mayor];
            }
            if (suma === presupuesto) {
                return mejorPar;
            }
            izquierda += 1;
        }
    }

    return mejorPar;
}

function unidadesPorProducto(ventas) {
    const unidades = ventas.reduce((diccionario, venta) => {
        diccionario[venta.producto] = (diccionario[venta.producto] ?? 0) + venta.cantidad;
        return diccionario;
    }, Object.create(null));

    return { ...unidades };
}

function rankingProductosPorUnidades(ventas) {
    const productos = Object.entries(unidadesPorProducto(ventas))
        .map(([producto, unidades]) => ({ producto, unidades }));

    return [...productos].sort(
        (a, b) => b.unidades - a.unidades || a.producto.localeCompare(b.producto, "es")
    );
}

function topProductosPorValor(ventas, k) {
    if (k <= 0) {
        return [];
    }

    const valores = ventas.reduce((diccionario, venta) => {
        diccionario[venta.producto] = (diccionario[venta.producto] ?? 0) + valorVenta(venta);
        return diccionario;
    }, Object.create(null));

    const productos = Object.entries(valores)
        .map(([producto, valor]) => ({ producto, valor }));

    return [...productos]
        .sort((a, b) => b.valor - a.valor || a.producto.localeCompare(b.producto, "es"))
        .slice(0, k);
}

module.exports = {
    primerRegistro,
    ultimoRegistro,
    productoEnPosicion,
    valorVenta,
    totalVendido,
    totalVendidoInstrumentado,
    unidadesVendidas,
    ventaMayor,
    ventaMayorInstrumentada,
    tiquetPromedio,
    ventasPorCiudad,
    totalCiudadCadena,
    totalCiudadUnaPasada,
    ventasDelDia,
    totalVendidoM,
    unidadesVendidasM,
    ventasPorCiudadM,
    totalPorCiudad,
    totalPorCiudadInstrumentado,
    primeraVenta,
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
};
