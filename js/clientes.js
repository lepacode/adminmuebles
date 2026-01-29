const app = (() => {
    let state = {
        clientes: [],
        busqueda: '',
        localidad: 'todas',
        clienteParaEliminar: null
    };

    const renderClientes = () => {
        const container = document.getElementById('listado_clientes_historial');
        container.innerHTML = '';

        const filtrados = state.clientes.filter(c => {
            const query = state.busqueda.toLowerCase();
            const matchTexto = c.nombre.toLowerCase().includes(query) || (c.dni && c.dni.includes(query));
            const matchLocalidad = state.localidad === 'todas' || c.localidad === state.localidad;
            return matchTexto && matchLocalidad;
        });

        filtrados.forEach(c => {
            const div = document.createElement('div');
            div.className = `cliente_historial ${c.monotributista ? 'cliente_historial_monotributista' : ''} fade_in`;
            div.innerHTML = `
                <div class="cliente_historial__header">
                    <strong style="font-size: 1.2rem; display: block;">${c.nombre}</strong>
                    <span style="color: #64748b; font-size: 0.85rem;">DNI: ${c.dni || '---'}</span>
                </div>
                <div class="cliente_historial__info">
                    <p><strong>Categoría:</strong> ${c.monotributista ? `Monotributista (${c.rubro || 'N/A'})` : 'Particular'}</p>
                    <p><strong>Localidad:</strong> ${c.localidad}</p>
                    <p><strong>Dirección:</strong> ${c.direccion || 'No registrada'}</p>
                </div>
                <div class="cliente_historial__acciones">
                    <button class="btn_fachada" onclick="app.verFachada('${c.foto_fachada}')">🖼️ Ver Fachada</button>
                    <a href="https://wa.me/${c.whatsapp}" target="_blank" class="nav_link" style="text-align: center; background: #22c55e;">WhatsApp</a>
                    <button class="btn_historial_del" onclick="app.abrirEliminar(${c.id})">Eliminar</button>
                    ${c.ubicacion ? `<a href="${c.ubicacion}" target="_blank" class="nav_link" style="grid-column: span 2; text-align: center; margin-top: 5px; background: #3b82f6;">📍 Ver Ubicación Maps</a>` : ''}
                </div>
            `;
            container.appendChild(div);
        });
    };

    const cargarLocalidades = () => {
        const select = document.getElementById('busqueda_localidad');
        const localidades = [...new Set(state.clientes.map(c => c.localidad))];
        localidades.sort().forEach(loc => {
            const opt = document.createElement('option');
            opt.value = loc;
            opt.innerText = loc;
            select.appendChild(opt);
        });
    };

    const verFachada = (src) => {
        if (!src || src === 'undefined') {
            alert("No hay foto de fachada registrada para este cliente.");
            return;
        }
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

    const confirmarEliminación = () => {
        if (document.getElementById('auth_pass').value === "mueblescm") {
            state.clientes = state.clientes.filter(c => c.id !== state.clienteParaEliminar);
            renderClientes();
            cerrarModalAuth();
        } else {
            alert("Clave incorrecta");
        }
    };

    const init = () => {
        state.clientes = CLIENTES_DATA;
        cargarLocalidades();
        renderClientes();

        document.getElementById('busqueda_nombre').addEventListener('input', (e) => {
            state.busqueda = e.target.value;
            renderClientes();
        });

        document.getElementById('busqueda_localidad').addEventListener('change', (e) => {
            state.localidad = e.target.value;
            renderClientes();
        });
    };

    return { init, verFachada, cerrarLightbox, abrirEliminar, cerrarModalAuth, confirmarEliminación };
})();

window.addEventListener('DOMContentLoaded', app.init);
