document.addEventListener('DOMContentLoaded', () => {
    const carritoBtn = document.querySelector('.carrito');
    const section = document.querySelector('.categorias');
    const categoryButtons = document.querySelectorAll('.categorias__item');
    const items = document.querySelectorAll('.muebles__item');

    // Elementos del Modal
    const modal = document.getElementById('modalCuotas');
    const modalTitle = document.getElementById('modalTitle');
    const modalContado = document.getElementById('modalContado');
    const cuotaDetalle = document.getElementById('cuotaDetalle');
    const btnConfirmar = document.getElementById('btnConfirmarPedido');
    const inputCuotas = document.getElementById('inputCuotas');
    const toast = document.getElementById('toast');

    let productoActual = null;
    let modoModal = 'agregar'; // 'agregar' o 'simular'

    // Sticky Carrito
    window.addEventListener('scroll', () => {
        if (!section || !carritoBtn) return;
        const rect = section.getBoundingClientRect();
        if (rect.top <= 30) carritoBtn.classList.add('carrito-sticky');
        else carritoBtn.classList.remove('carrito-sticky');
    });

    // Cerrar modal al tocar afuera
    window.onclick = (event) => {
        if (event.target == modal) closeModal();
    };

    // Redirección al carrito
    if (carritoBtn) {
        carritoBtn.addEventListener('click', (e) => {
            e.preventDefault();
            window.location.href = 'carrito.html';
        });
    }

    // Lógica de Filtrado
    categoryButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const categoryId = btn.id;
            items.forEach(item => {
                const name = item.querySelector('.muebles__name').textContent.toLowerCase();
                if (categoryId === 'todo') item.style.display = 'block';
                else {
                    const searchTerms = { 'placares': 'placard', 'mesas': 'mesa', 'camas': ['somier', 'cama'] };
                    const term = searchTerms[categoryId];
                    const matches = Array.isArray(term) ? term.some(t => name.includes(t)) : name.includes(term);
                    item.style.display = matches ? 'block' : 'none';
                }
            });
            window.scrollTo({ top: document.querySelector('.muebles').offsetTop - 100, behavior: 'smooth' });
        });
    });

    // Lógica de Botones (Simular y Agregar)
    document.querySelectorAll('.muebles__button').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.muebles__item');
            const nombre = card.querySelector('.muebles__name').textContent;
            const precioText = card.querySelector('.muebles__precio span').textContent;
            const precio = parseFloat(precioText.replace('$', '').replace('.', '').trim());

            productoActual = { nombre, precio };
            modoModal = e.target.textContent.includes('Simular') ? 'simular' : 'agregar';
            openModal();
        });
    });

    function openModal() {
        if (!modal) return;
        modalTitle.textContent = productoActual.nombre;
        modalContado.textContent = `Precio Contado: $${productoActual.precio.toLocaleString()}`;
        cuotaDetalle.innerHTML = '';
        inputCuotas.value = '';

        // Ajustar botón según el modo
        if (modoModal === 'simular') {
            btnConfirmar.textContent = 'Cerrar';
            btnConfirmar.style.backgroundColor = '#718096'; // Gris
        } else {
            btnConfirmar.textContent = 'Confirmar y Agregar';
            btnConfirmar.style.backgroundColor = '#48bb78'; // Verde
        }

        btnConfirmar.style.display = 'none';
        modal.classList.add('modal-open');
    }

    window.closeModal = () => {
        modal.classList.remove('modal-open');
        productoActual = null;
    };

    // Escuchar cambios manuales en el input de cuotas
    if (inputCuotas) {
        inputCuotas.addEventListener('input', () => {
            const num = parseInt(inputCuotas.value);

            if (isNaN(num) || num <= 0) {
                cuotaDetalle.innerHTML = '';
                btnConfirmar.style.display = 'none';
                return;
            }

            const interes = num > 1 ? 1.30 : 1.0;
            const total = productoActual.precio * interes;
            const valorCuota = total / num;

            cuotaDetalle.innerHTML = `
                <div style="font-size: 1.1rem; font-weight: 700; color: #3182ce">${num} cuota${num > 1 ? 's' : ''} de $${Math.round(valorCuota).toLocaleString()}</div>
                <div style="font-size: 0.9rem; color: #718096; margin-top: 5px">Total con interés: $${Math.round(total).toLocaleString()}</div>
            `;
            btnConfirmar.style.display = 'block';
        });
    }

    if (btnConfirmar) {
        btnConfirmar.onclick = () => {
            if (modoModal === 'simular') {
                closeModal();
                return;
            }

            const num = parseInt(inputCuotas.value);
            const interes = num > 1 ? 1.30 : 1.0;
            const total = productoActual.precio * interes;

            const pedido = {
                id: Date.now(),
                nombre: productoActual.nombre,
                cuotas: num,
                valor_cuota: Math.round(total / num),
                total: Math.round(total)
            };

            let carrito = JSON.parse(localStorage.getItem('carrito') || '[]');
            carrito.push(pedido);
            localStorage.setItem('carrito', JSON.stringify(carrito));

            closeModal();
            showToast();
        };
    }

    function showToast() {
        if (!toast) return;
        toast.classList.add('toast-show');
        setTimeout(() => toast.classList.remove('toast-show'), 3000);
    }
});