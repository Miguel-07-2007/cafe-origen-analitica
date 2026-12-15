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
    unidadesVendidas,
    ventaMayor,
    tiquetPromedio,
    ventasPorCiudad,
    ventasDelDia,
    totalVendidoM,
    unidadesVendidasM,
    ventasPorCiudadM,
    totalPorCiudad,
    unidadesPorProducto,
    rankingProductosPorUnidades,
    topProductosPorValor
};
