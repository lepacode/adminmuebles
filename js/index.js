const app = (() => {
    let state = {
        clientes: [],
        filtros: { estado: 'todos', vendedor: 'todos', busqueda: '' },
        clienteParaEliminar: null,
        calcActivo: null
    };

    // Lógica de cálculo de estado
    const getInfoEstado = (c) => {
        const pagadas = c.pagos.length;
        if (pagadas >= c.cuotas_total) return { label: "Finalizado", clase: "finalizado", deudaNum: 0 };

        const inicio = new Date(c.fecha_inicio);
        let debidas = 0;
        let aux = new Date(inicio);

        // Calculamos cuántas cuotas deberían haberse pagado hasta hoy
        while (true) {
            aux.setMonth(aux.getMonth() + 1);
            if (aux > FECHA_HOY) break;
            debidas++;
            if (debidas >= c.cuotas_total) break;
        }

        const deuda = debidas - pagadas;
        if (deuda <= 0) return { label: "Al día", clase: "al_dia", deudaNum: 0 };
        if (deuda < 3) return { label: `Atrasado (${deuda})`, clase: "atrasado", deudaNum: deuda };
        return { label: `Moroso (${deuda})`, clase: "moroso", deudaNum: deuda };
    };

    const renderListado = () => {
        const container = document.getElementById('listado_clientes');
        container.innerHTML = '';

        const filtrados = state.clientes.filter(c => {
            const info = getInfoEstado(c);

            // Filtro por Búsqueda (Nombre o DNI)
            const query = state.filtros.busqueda.toLowerCase();
            const matchBusqueda = c.nombre.toLowerCase().includes(query) || (c.dni && c.dni.includes(query));

            let matchEstado = false;
            if (state.filtros.estado === 'todos') {
                matchEstado = true;
            } else if (state.filtros.estado === 'monotributista') {
                matchEstado = c.monotributista === true;
            } else {
                matchEstado = state.filtros.estado === info.clase;
            }

            const matchVendedor = state.filtros.vendedor === 'todos' || state.filtros.vendedor === c.vendedor;

            return matchBusqueda && matchEstado && matchVendedor;
        });

        filtrados.forEach(c => {
            const info = getInfoEstado(c);
            const div = document.createElement('div');
            div.className = "cliente fade_in";
            div.innerHTML = `
                        <div class="cliente__estado_linea linea_${info.clase}"></div>
                        <button class="cliente__boton_eliminar" onclick="app.abrirEliminar(${c.id})">×</button>
                        <div class="cliente__contenido">
                            <span class="cliente__mueble">${c.mueble}</span>
                            <strong class="cliente__nombre">${c.nombre}${c.monotributista ? ' <small style="font-weight: normal; color: #64748b; font-size: 0.8rem;">(Monotributista)</small>' : ''}</strong>
                            <div class="cliente__grid">
                                <div><span class="cliente__dato_etiqueta">Cuotas</span><span class="cliente__dato_valor">${c.pagos.length}/${c.cuotas_total}</span></div>
                                <div><span class="cliente__dato_etiqueta">Valor</span><span class="cliente__dato_valor">$${c.valor_cuota.toLocaleString()}</span></div>
                                <div style="grid-column: span 2; display: flex; align-items: center; justify-content: space-between; background: #eff6ff; padding: 10px; border-radius: 10px; margin-top: 8px; border: 1px dashed #bfdbfe;">
                                    <div><span class="cliente__dato_etiqueta" style="color: #3b82f6;">Estado</span><span class="cliente__badge badge_${info.clase}">${info.label}</span></div>
                                    <div style="text-align: right;"><span class="cliente__dato_etiqueta" style="color: #3b82f6;">Vendedor</span><span class="cliente__dato_valor" style="color: #1e40af; font-size: 0.95rem; display: block;">${c.vendedor}</span></div>
                                </div>
                            </div>
                            <div class="cliente__acciones">
                                <button class="cliente__boton_primario" onclick="app.navegar('detalle', ${c.id})">Administrar Cliente</button>
                            </div>
                        </div>
                    `;
            container.appendChild(div);
        });
    };

    const navegar = (vista, id = null) => {
        if (vista === 'detalle') {
            window.location.href = `ventas.html?id=${id}`;
        }
    };

    // CALCULO DE PROYECCIONES
    const calcularProyeccion = (dias) => {
        const idCalc = `proy_${dias}`;
        if (state.calcActivo === idCalc) {
            ocultarResultado();
            return;
        }

        const limite = new Date(FECHA_HOY);
        limite.setDate(FECHA_HOY.getDate() + dias);

        let total = 0;
        state.clientes.forEach(c => {
            const info = getInfoEstado(c);
            if (info.clase === 'finalizado') return;

            const inicio = new Date(c.fecha_inicio);
            for (let n = 1; n < c.cuotas_total; n++) {
                let vencimiento = new Date(inicio);
                vencimiento.setMonth(vencimiento.getMonth() + n);

                if (vencimiento > FECHA_HOY && vencimiento <= limite && n >= c.pagos.length) {
                    total += c.valor_cuota;
                }
            }
        });

        mostrarResultado(`A cobrar en los próximos ${dias} días:`, total, false, idCalc);
    };

    // CALCULO DE DEUDAS
    const calcularDeudas = () => {
        const idCalc = 'deudas_total';
        if (state.calcActivo === idCalc) {
            ocultarResultado();
            return;
        }

        let totalDeuda = 0;
        state.clientes.forEach(c => {
            const info = getInfoEstado(c);
            if (info.deudaNum > 0) {
                totalDeuda += (info.deudaNum * c.valor_cuota);
            }
        });
        mostrarResultado("Total Deudas Acumuladas (Vencidas):", totalDeuda, true, idCalc);
    };

    const mostrarResultado = (titulo, monto, esAlerta, idCalc) => {
        const res = document.getElementById('proyeccion_resultado');
        const montoEl = document.getElementById('proyeccion_monto');
        document.getElementById('proyeccion_texto').innerText = titulo;
        montoEl.innerText = `$ ${monto.toLocaleString()}`;
        montoEl.className = "proyeccion__monto" + (esAlerta ? " monto_alerta" : "");
        res.classList.add('proyeccion__resultado_visible');
        state.calcActivo = idCalc;
    };

    const ocultarResultado = () => {
        const res = document.getElementById('proyeccion_resultado');
        res.classList.remove('proyeccion__resultado_visible');
        state.calcActivo = null;
    };

    // Lightbox logic
    const abrirLightbox = (src) => {
        const lb = document.getElementById('modal_lightbox');
        document.getElementById('lightbox_img').src = src;
        lb.classList.add('modal_visible');
    };

    const cerrarLightbox = () => {
        document.getElementById('modal_lightbox').classList.remove('modal_visible');
    };

    const abrirEliminar = (id) => {
        state.clienteParaEliminar = id;
        document.getElementById('modal_auth').classList.add('modal_visible');
    };

    const cerrarModalAuth = () => {
        document.getElementById('modal_auth').classList.remove('modal_visible');
        document.getElementById('auth_pass').value = '';
    };

    const confirmarEliminacion = () => {
        if (document.getElementById('auth_pass').value === "mueblescm") {
            state.clientes = state.clientes.filter(c => c.id !== state.clienteParaEliminar);
            renderListado();
            cerrarModalAuth();
        } else {
            alert("Clave incorrecta");
        }
    };

    const init = () => {
        state.clientes = CLIENTES_DATA;
        renderListado();

        document.getElementById('busqueda_cliente').addEventListener('input', (e) => {
            state.filtros.busqueda = e.target.value;
            renderListado();
        });

        document.getElementById('filtro_estado').addEventListener('change', (e) => {
            state.filtros.estado = e.target.value;
            renderListado();
        });
        document.getElementById('filtro_vendedor').addEventListener('change', (e) => {
            state.filtros.vendedor = e.target.value;
            renderListado();
        });
    };

    return { init, calcularProyeccion, calcularDeudas, navegar, abrirLightbox, cerrarLightbox, abrirEliminar, cerrarModalAuth, confirmarEliminacion };
})();

window.addEventListener('DOMContentLoaded', app.init);