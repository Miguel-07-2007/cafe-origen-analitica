const productos = [{"Taza Logo Café": 25000}, {"Granizado de Café": 17000 }, {"Granizado de Café con Proteína" : 25000}, {"Endulzante de Stevia": 2000}, {"Llavero Grano de Café": 30000}];
const ciudades = ["Medellín", "Cali", "Bogotá", "Pereira", "Barranquilla"];

function generarVentas(n) {
    const cantidadClientes = Math.max(1, Math.floor(n / 3));
    const ventas = [];

    for (let indice = 0; indice < n; indice += 1) {
        const [producto, precio] = Object.entries(
            productos[Math.floor(Math.random() * productos.length)]
        )[0];

        ventas.push({
            id: indice + 1,
            fecha: "2026-09-01",
            cliente: `C${String(Math.floor(Math.random() * cantidadClientes) + 1).padStart(2, "0")}`,
            producto,
            ciudad: ciudades[Math.floor(Math.random() * ciudades.length)],
            cantidad: Math.floor(Math.random() * 5) + 1,
            precio
        });
    }

    return ventas;
}

function generarVentasDiarias(n) {
    const dias = [];
    for (let indice = 0; indice < n; indice += 1) {
        dias.push(Math.floor(Math.random() * 1001));
    }
    return dias;
}

module.exports = { generarVentas, generarVentasDiarias };
