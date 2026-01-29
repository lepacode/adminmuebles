document.addEventListener('DOMContentLoaded', () => {
    renderCarrito();
});

const container = document.getElementById('carritoContainer');
const totalSection = document.getElementById('totalSection');
const carritoVacio = document.getElementById('carritoVacio');
const totalMonto = document.getElementById('totalMonto');
const modal = document.getElementById('modalClientes');

let carrito = JSON.parse(localStorage.getItem('carrito') || '[]');

function renderCarrito() {
    container.innerHTML = '';
    if (carrito.length === 0) {
        totalSection.style.display = 'none';
        carritoVacio.style.display = 'block';
        return;
    }

    totalSection.style.display = 'block';
    carritoVacio.style.display = 'none';

    let totalGeneral = 0;

    carrito.forEach((item, index) => {
        totalGeneral += item.total;
        const div = document.createElement('div');
        div.className = 'item-carrito';
        div.innerHTML = `
            <div class="item-header">
                <span class="item-name">${item.nombre}</span>
                <button onclick="eliminarDelCarrito(${index})" style="background:none; border:none; cursor:pointer;">🗑️</button>
            </div>
            <div class="item-info">
                <div class="item-row">
                    <span>${item.cuotas} cuotas de:</span>
                    <span class="item-price">$${item.valor_cuota.toLocaleString()}</span>
                </div>
                <div class="item-row" style="font-size: 0.8rem; border-top: 1px solid #e2e8f0; padding-top: 5px; margin-top: 5px">
                    <span>Subtotal con interés:</span>
                    <span>$${item.total.toLocaleString()}</span>
                </div>
            </div>
        `;
        container.appendChild(div);
    });

    totalMonto.textContent = `$${totalGeneral.toLocaleString()}`;
}

window.eliminarDelCarrito = (index) => {
    carrito.splice(index, 1);
    localStorage.setItem('carrito', JSON.stringify(carrito));
    renderCarrito();
};

window.abrirModalClientes = () => {
    modal.classList.add('modal-open');
    mostrarBusqueda(); // Por defecto
};

window.closeModal = () => {
    modal.classList.remove('modal-open');
};

// -- Lógica de navegación del modal --
window.mostrarBusqueda = () => {
    document.getElementById('sectionBusqueda').style.display = 'block';
    document.getElementById('sectionNuevo').style.display = 'none';
};

window.mostrarNuevo = () => {
    document.getElementById('sectionBusqueda').style.display = 'none';
    document.getElementById('sectionNuevo').style.display = 'block';
};

window.toggleRubro = () => {
    const esMono = document.getElementById('esMonotributista').value;
    document.getElementById('nuevoRubro').style.display = (esMono === 'si') ? 'block' : 'none';
};

// -- Stubs de funciones multimedia --
window.abrirCamara = () => {
    alert("Iniciando cámara... (Simulado)");
    // Aquí iría la lógica de navigator.mediaDevices.getUserMedia
};

window.registrarUbicacion = () => {
    alert("Obteniendo ubicación GPS... (Simulado)");
    // Aquí iría la lógica de navigator.geolocation.getCurrentPosition
};

// -- Búsqueda de clientes existentes --
const inputBuscar = document.getElementById('inputBuscarCliente');
const listaResultados = document.getElementById('listaClientes');

inputBuscar.oninput = () => {
    const search = inputBuscar.value.toLowerCase();
    listaResultados.innerHTML = '';

    if (search.length < 2) return;

    const filtrados = CLIENTES_DATA.filter(c =>
        c.nombre.toLowerCase().includes(search) ||
        c.dni.includes(search)
    );

    filtrados.forEach(c => {
        const div = document.createElement('div');
        div.className = 'cliente-card';
        div.innerHTML = `<strong>${c.nombre}</strong><br><small>DNI: ${c.dni}</small>`;
        div.onclick = () => completarPedidoExistente(c);
        listaResultados.appendChild(div);
    });
};

function completarPedidoExistente(cliente) {
    alert(`Pedido finalizado para ${cliente.nombre}. Se agregará a su historial.`);
    // Aquí iría la lógica para enviar el pedido al array de pagos del cliente en CLIENTES_DATA
    finalizarTodo();
}

window.completarPedidoNuevo = () => {
    const nombre = document.getElementById('nuevoNombre').value;
    if (!nombre) { alert("Completa el nombre"); return; }

    alert(`Nuevo cliente ${nombre} registrado. Pedido finalizado.`);
    finalizarTodo();
};

function finalizarTodo() {
    localStorage.removeItem('carrito');
    window.location.href = 'vendedor.html'; // El vendedor vuelve a su catálogo
}
