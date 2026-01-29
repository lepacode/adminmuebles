const app = (() => {
    // Configuración de comisiones
    const PORCENTAJE_COMISION = 0.30;

    const calcularComisiones = () => {
        const desde = document.getElementById('fecha_desde').value;
        const hasta = document.getElementById('fecha_hasta').value;

        if (!desde || !hasta) {
            alert("Por favor selecciona ambas fechas");
            return;
        }

        const dateDesde = new Date(desde);
        const dateHasta = new Date(hasta);

        // Objeto para agrupar por vendedor
        let liquidacion = {};

        // Obtener TODOS los vendedores únicos primero
        const listaVendedores = [...new Set(CLIENTES_DATA.map(c => c.vendedor))];
        listaVendedores.forEach(v => {
            liquidacion[v] = { totalCobrado: 0 };
        });

        CLIENTES_DATA.forEach(cliente => {
            const vendedor = cliente.vendedor;

            // Filtrar pagos dentro del rango
            cliente.pagos.forEach(pago => {
                const fechaPago = new Date(pago.fecha);

                if (fechaPago >= dateDesde && fechaPago <= dateHasta) {
                    liquidacion[vendedor].totalCobrado += pago.monto;
                }
            });
        });

        renderResultados(liquidacion);
    };

    const renderResultados = (datos) => {
        const container = document.getElementById('resultado_comisiones');
        container.innerHTML = '';

        let totalLiquidacionGeneral = 0;
        let huboResultados = false;

        for (const vendedor in datos) {
            huboResultados = true; // Siempre hay resultados ahora
            const cobrado = datos[vendedor].totalCobrado;
            const comision = cobrado * PORCENTAJE_COMISION;
            totalLiquidacionGeneral += comision;

            const div = document.createElement('div');
            div.className = "tarjeta_vendedor fade_in";
            div.innerHTML = `
                <span class="tarjeta_vendedor__nombre">${vendedor}</span>
                <div class="tarjeta_vendedor__stats">
                    <div class="stat_grupo">
                        <span class="stat_label">Total Cobrado</span>
                        <span class="stat_valor">$${cobrado.toLocaleString()}</span>
                    </div>
                    <div class="stat_grupo">
                        <span class="stat_label">Comisión (${PORCENTAJE_COMISION * 100}%)</span>
                        <span class="stat_valor valor_resaltado">$${comision.toLocaleString()}</span>
                    </div>
                </div>
            `;
            container.appendChild(div);
        }

        if (huboResultados) {
            const totalDiv = document.createElement('div');
            totalDiv.className = "total_general fade_in";
            totalDiv.style.gridColumn = "1 / -1";
            totalDiv.innerHTML = `
                <span class="stat_label" style="color: #94a3b8">Total de Comisiones a Pagar</span>
                <strong class="total_general__monto">$${totalLiquidacionGeneral.toLocaleString()}</strong>
            `;
            container.appendChild(totalDiv);
        } else {
            container.innerHTML = `<div style="text-align: center; grid-column: 1/-1; padding: 2rem; color: #64748b;">No se encontraron cobros en este periodo.</div>`;
        }
    };

    const init = () => {
        // Poner fechas por defecto (mes actual)
        const hoy = new Date();
        const primero = new Date(hoy.getFullYear(), hoy.getMonth(), 1);

        document.getElementById('fecha_desde').value = primero.toISOString().split('T')[0];
        document.getElementById('fecha_hasta').value = hoy.toISOString().split('T')[0];

        // Calcular al cargar
        calcularComisiones();
    };

    return { init, calcularComisiones };
})();

window.addEventListener('DOMContentLoaded', app.init);
