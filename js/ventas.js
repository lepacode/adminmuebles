const app = (() => {

    const getInfoEstado = (c) => {
        const pagadas = c.pagos.length;
        if (pagadas >= c.cuotas_total) return { label: "Finalizado", clase: "finalizado", deudaNum: 0 };

        const inicio = new Date(c.fecha_inicio);
        let debidas = 0;
        let aux = new Date(inicio);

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

    const renderDetalle = (id) => {
        const c = CLIENTES_DATA.find(x => x.id === parseInt(id));
        if (!c) {
            document.getElementById('detalle_nombre_titulo').innerText = "Cliente no encontrado";
            return;
        }

        document.getElementById('detalle_nombre_titulo').innerText = c.nombre;
        const info = getInfoEstado(c);
        const container = document.getElementById('detalle_contenedor');

        const placeholderImg = `https://placehold.co/800x600/1a2a3a/ffffff?text=${encodeURIComponent(c.mueble)}`;

        container.innerHTML = `
                    <div class="detalle__card fade_in">
                        <div class="detalle__seccion">
                            <span class="detalle__subtitulo">Información del Crédito</span>
                            <p><strong>DNI:</strong> ${c.dni || 'No registrado'}</p>
                            <p><strong>Fecha Inicio:</strong> ${c.fecha_inicio}</p>
                            <p><strong>Localidad:</strong> ${c.localidad}</p>
                            <p><strong>Monotributista:</strong> ${c.monotributista ? 'Sí' : 'No'}</p>
                            ${c.monotributista && c.rubro ? `<p><strong>Rubro:</strong> ${c.rubro}</p>` : ''}
                            <p><strong>Mueble:</strong> ${c.mueble}</p>
                            <p><strong>Vendedor:</strong> <span style="color: #1e40af; font-weight: 700;">${c.vendedor}</span></p>
                            <p><strong>Plan:</strong> ${c.cuotas_total} de $${c.valor_cuota.toLocaleString()}</p>
                            <p><strong>Pago de cuotas:</strong> ${c.pagos.length}/${c.cuotas_total}</p>
                            <p><strong>Estado Actual:</strong> <span class="cliente__badge badge_${info.clase}">${info.label}</span></p>
                        </div>

                        ${c.ubicacion ? `
                        <div class="detalle__seccion">
                            <span class="detalle__subtitulo">Ubicación</span>
                            <div class="detalle__ubicacion_contenedor">
                                <a href="${c.ubicacion}" target="_blank" class="btn_ubicacion">📍 Ver en Google Maps</a>
                                <button onclick="app.copiarUbicacion('${c.ubicacion}')" class="btn_copiar">📋 Copiar Link</button>
                            </div>
                        </div>
                        ` : ''}

                        <a href="https://wa.me/${c.whatsapp}" target="_blank" class="detalle__whatsapp">Contactar por WhatsApp</a>
                        
                        <div class="detalle__seccion">
                            <span class="detalle__subtitulo">Pagos Realizados</span>
                            <table class="tabla_pagos">
                                <thead><tr><th>Cuota</th><th>Fecha</th><th>Monto</th></tr></thead>
                                <tbody>
                                    ${c.pagos.map((p, i) => `<tr><td>${i + 1}</td><td>${new Date(p.fecha).toLocaleDateString()}</td><td>$${p.monto.toLocaleString()}</td></tr>`).join('')}
                                </tbody>
                            </table>
                        </div>
                        
                        <div class="detalle__seccion">
                            <span class="detalle__subtitulo">Fachada de Casa (Tocar para ampliar)</span>
                            <img src="assets/imagenes/foto1.webp" alt="Fachada de Casa" class="detalle__imagen_mueble" onclick="app.abrirLightbox('assets/imagenes/foto1.webp')">
                        </div>
                    </div>
                `;
    };

    const copiarUbicacion = (url) => {
        navigator.clipboard.writeText(url).then(() => {
            alert("¡Link de ubicación copiado!");
        }).catch(err => {
            console.error('Error al copiar: ', err);
        });
    };

    const volver = () => {
        window.location.href = 'index.html';
    };

    const abrirLightbox = (src) => {
        const lb = document.getElementById('modal_lightbox');
        document.getElementById('lightbox_img').src = src;
        lb.classList.add('modal_visible');
    };

    const cerrarLightbox = () => {
        document.getElementById('modal_lightbox').classList.remove('modal_visible');
    };

    const init = () => {
        const urlParams = new URLSearchParams(window.location.search);
        const id = urlParams.get('id');
        if (id) {
            renderDetalle(id);
        } else {
            window.location.href = 'index.html';
        }
    };

    return { init, volver, abrirLightbox, cerrarLightbox, copiarUbicacion };
})();

window.addEventListener('DOMContentLoaded', app.init);
