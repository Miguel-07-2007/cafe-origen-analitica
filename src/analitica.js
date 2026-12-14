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

module.exports = {
    primerRegistro,
    ultimoRegistro,
    productoEnPosicion,
    valorVenta,
    totalVendido,
    unidadesVendidas,
    ventaMayor,
    tiquetPromedio,
    ventasPorCiudad
};

//
