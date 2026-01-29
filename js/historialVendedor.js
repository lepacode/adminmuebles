// Lógica de Persistencia y Sincronización
let localData = localStorage.getItem('CLIENTES_DATA');
if (localData) {
    try {
        CLIENTES_DATA = JSON.parse(localData);
    } catch (e) {
        console.error("Error cargando datos locales:", e);
    }
}

// Si por alguna razón la memoria está vacía de los clientes de hoy, 
// forzamos una recarga desde data.js una única vez para las pruebas
if (CLIENTES_DATA.filter(c => {
    const status = getStatusInfo(c);
    return status && status.key === 'hoy';
}).length === 0 && !localStorage.getItem('force_synced_once')) {
    localStorage.removeItem('CLIENTES_DATA');
    localStorage.setItem('force_synced_once', 'true');
    location.reload();
}

const container = document.getElementById('clientsContainer');
const searchInput = document.getElementById('searchInput');
const modal = document.getElementById('actionModal');
const filters = document.querySelectorAll('.filter__btn');

let currentSearch = '';
let currentFilter = 'todos';

function getStatusInfo(cliente) {
    const diaCobro = parseInt(cliente.fecha_inicio.split('-')[2]);
    const hoy = FECHA_HOY.getDate();

    const tomorrowDate = new Date(FECHA_HOY);
    tomorrowDate.setDate(hoy + 1);
    const manana = tomorrowDate.getDate();

    const dayAfterDate = new Date(FECHA_HOY);
    dayAfterDate.setDate(hoy + 2);
    const pasado = dayAfterDate.getDate();

    if (diaCobro === hoy) return { label: 'Cobrar Hoy', key: 'hoy' };
    if (diaCobro === manana) return { label: 'Cobrar Mañana', key: 'manana' };
    if (diaCobro === pasado) return { label: 'Cobrar Pasado', key: 'pasado' };
    return null;
}

function renderClients() {
    container.innerHTML = '';
    const filtered = CLIENTES_DATA.filter(c => {
        const text = (c.nombre + c.mueble + c.direccion + (c.vendedor || '')).toLowerCase();
        const matchesSearch = text.includes(currentSearch.toLowerCase());

        if (currentFilter === 'todos') return matchesSearch;

        const status = getStatusInfo(c);
        return matchesSearch && status && status.key === currentFilter;
    });

    filtered.forEach(cliente => {
        const status = getStatusInfo(cliente);
        const badgeHtml = status ? `<span class="status-badge status-badge_${status.key}">${status.label}</span>` : '';
        const cardClass = status ? `card card_${status.key}` : 'card';

        // Generar botones de acción
        let buttonsHtml = '';

        // 1. REVISIÓN DE TODOS LOS PAGOS: Mostrar saldos pendientes de CUALQUIER cuota
        cliente.pagos.forEach((pago, index) => {
            if (pago.monto < cliente.valor_cuota) {
                const saldo = cliente.valor_cuota - pago.monto;
                buttonsHtml += `
                            <button class="card__btn-pagar card__btn-saldo" onclick="openPaymentForm(${cliente.id}, true, ${index})">
                                💸 Pagar Saldo Cuota ${index + 1} ($${saldo.toLocaleString()})
                            </button>
                        `;
            }
        });

        // 2. Botón para la siguiente cuota (siempre que no haya terminado el plan)
        if (cliente.pagos.length < cliente.cuotas_total) {
            buttonsHtml += `
                        <button class="card__btn-pagar" onclick="openPaymentForm(${cliente.id}, false)">
                            ➕ Cobrar Cuota ${cliente.pagos.length + 1} ($${cliente.valor_cuota.toLocaleString()})
                        </button>
                    `;
        }

        const card = document.createElement('div');
        card.className = cardClass;
        card.innerHTML = `
                    ${badgeHtml}
                    <div class="card__header">
                        <h3 class="card__name">${cliente.nombre}</h3>
                    </div>
                    <div class="card__info">
                        <div class="card__row"><span class="card__label">Iniciado:</span> <strong>${cliente.fecha_inicio}</strong></div>
                        <div class="card__row"><span class="card__label">Vendedor:</span> ${cliente.vendedor || 'S/V'}</div>
                        <div class="card__row"><span class="card__label">Mueble:</span> ${cliente.mueble}</div>
                        <div class="card__row"><span class="card__label">Monotrib.:</span> ${cliente.monotributista ? 'Sí' : 'No'}</div>
                        <div class="card__row"><span class="card__label">Dirección:</span> ${cliente.direccion}</div>
                        <div class="card__row"><span class="card__label">Localidad:</span> ${cliente.localidad}</div>
                    </div>
                    <div class="card__actions">
                        <a href="${cliente.ubicacion || '#'}" target="_blank" class="action-link action-link_map">📍 Ubicación</a>
                        <a href="https://wa.me/${cliente.whatsapp}" target="_blank" class="action-link action-link_wa">💬 WhatsApp</a>
                    </div>
                    <div class="card__footer" style="display: block; border-top: 1px solid #f1f5f9; padding-top: 1rem;">
                        <div class="card__cuotas">Plan Actual: ${cliente.pagos.length}/${cliente.cuotas_total}</div>
                        <div class="card__buttons-container">
                            ${buttonsHtml || '<div style="color: #10b981; font-weight: 700; margin-top: 0.5rem;">✅ Plan Finalizado</div>'}
                        </div>
                    </div>
                `;
        container.appendChild(card);
    });
}

function openPaymentForm(clientId, esSaldo = false, indexPago = -1) {
    const c = CLIENTES_DATA.find(x => x.id === clientId);
    const modalContent = document.getElementById('modalContent');

    let montoDeuda = 0;
    if (esSaldo) {
        montoDeuda = c.valor_cuota - c.pagos[indexPago].monto;
    }

    const tituloAccion = esSaldo ? "Cobrar Saldo Pendiente" : "Registrar Nueva Cuota";
    const cuotaTexto = esSaldo ? `(Saldo Cuota ${indexPago + 1})` : `(Cuota ${c.pagos.length + 1})`;
    const montoSugerido = esSaldo ? montoDeuda : c.valor_cuota;

    modalContent.innerHTML = `
                <button class="modal__close" onclick="closeModal()">✕</button>
                <div style="text-align:center; margin-bottom: 1.5rem">
                    <h2 style="font-size: 1.1rem; color: #1e293b">${tituloAccion}</h2>
                    <p style="font-size: 0.85rem; color: #64748b">${c.nombre}</p>
                </div>
                
                <div class="register">
                    <label class="register__label">Mueble</label>
                    <div style="font-weight: 700; color: #1e293b; margin-bottom: 1rem; font-size: 1rem">${c.mueble} <span style="font-weight: 400; color: #2563eb;">${cuotaTexto}</span></div>
                    
                    <label class="register__label">${esSaldo ? 'Saldo a Completar' : 'Monto de la Cuota'}</label>
                    <input type="number" class="register__input" id="paymentAmount" value="${montoSugerido}">
                    
                    <button class="btn btn_success" onclick="confirmarPago(${c.id}, ${esSaldo}, ${indexPago})">Confirmar Cobro ✅</button>
                    <button class="btn" style="margin-top: 0.5rem; color: #64748b; background: none" onclick="closeModal()">Cancelar</button>
                </div>
            `;
    modal.classList.add('modal_open');
}

function confirmarPago(id, esSaldo = false, indexPago = -1) {
    const clienteIndex = CLIENTES_DATA.findIndex(c => c.id === id);
    const c = CLIENTES_DATA[clienteIndex];
    const monto = parseFloat(document.getElementById('paymentAmount').value);

    if (esSaldo) {
        // Actualizar la cuota específica sumando el nuevo monto
        c.pagos[indexPago].monto += monto;
    } else {
        // Es una cuota nueva básica
        c.pagos.push({
            fecha: new Date().toISOString().split('T')[0],
            monto: monto
        });
    }

    localStorage.setItem('CLIENTES_DATA', JSON.stringify(CLIENTES_DATA));
    renderClients();
    closeModal();
}

function closeModal() { modal.classList.remove('modal_open'); }

searchInput.oninput = (e) => { currentSearch = e.target.value; renderClients(); };

filters.forEach(btn => {
    btn.onclick = () => {
        filters.forEach(b => b.classList.remove('filter__btn_active'));
        btn.classList.add('filter__btn_active');
        currentFilter = btn.dataset.filter;
        renderClients();
    };
});

window.onclick = (event) => { if (event.target == modal) closeModal(); };

renderClients();