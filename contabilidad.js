// =========================================
// INICIO: FUNCIONES DE UTILIDAD Y FORMATO
// =========================================
function formatMoney(amount) {
    return amount.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
}

function getTransacciones() {
    return JSON.parse(localStorage.getItem('transacciones')) || [];
}

function saveTransacciones(data) {
    localStorage.setItem('transacciones', JSON.stringify(data));
}
// =========================================
// FIN: FUNCIONES DE UTILIDAD
// =========================================

// =========================================
// INICIO: RENDERIZAR TABLA DE TRANSACCIONES
// =========================================
function renderTransactions() {
    const tbody = document.getElementById('transactions-body');
    const data = getTransacciones();
    tbody.innerHTML = ''; 

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No hay transacciones registradas.</td></tr>';
        return;
    }

    // Ordenar por fecha descendente (más reciente primero)
    data.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    data.forEach((tx, index) => {
        const tr = document.createElement('tr');
        const isIngreso = tx.tipo === 'INGRESO';
        const badgeClass = isIngreso ? 'badge-ingreso' : 'badge-gasto';
        const icon = isIngreso ? '<i class="fas fa-arrow-up"></i>' : '<i class="fas fa-arrow-down"></i>';
        
        tr.innerHTML = `
            <td>${tx.fecha}</td>
            <td><span class="${badgeClass}">${icon} ${tx.tipo}</span></td>
            <td>${tx.categoria}</td>
            <td>${tx.descripcion || '-'}</td>
            <td class="money-value">${formatMoney(tx.monto)}</td>
            <td>
                <button class="action-icon btn-edit" onclick="editTransaction(${tx.id})"><i class="fas fa-pencil-alt"></i></button>
                <button class="action-icon btn-delete" onclick="deleteTransaction(${tx.id})"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
    
    // Re-aplicar modo privacidad si está activo
    if (isPrivacyMode) {
        document.querySelectorAll('.money-value').forEach(el => {
            if (!el.dataset.realValue) el.dataset.realValue = el.innerText;
            el.innerText = '***';
        });
    }
}
// =========================================
// FIN: RENDERIZAR TABLA
// =========================================

// =========================================
// INICIO: ACTUALIZAR TARJETAS DE RESUMEN Y SUPERÁVIT
// =========================================
function updateSummary() {
    const data = getTransacciones();
    let totalIngresos = 0;
    let totalGastos = 0;
    let totalGastosVariables = 0;

    data.forEach(tx => {
        if (tx.tipo === 'INGRESO') totalIngresos += tx.monto;
        if (tx.tipo === 'GASTO') {
            totalGastos += tx.monto;
            // Si la categoría es "Gastos variables" o "Gastos Prescindibles"
            if (tx.categoria === 'Gastos variables' || tx.categoria === 'Gastos Prescindibles' || tx.categoria === 'Entretenimiento') {
                totalGastosVariables += tx.monto;
            }
        }
    });

    const balanceNeto = totalIngresos - totalGastos;

    // Actualizar Tarjetas
    const cards = document.querySelectorAll('.summary-cards .money-value');
    cards[0].innerText = formatMoney(totalIngresos);
    cards[1].innerText = formatMoney(totalGastos);
    cards[2].innerText = formatMoney(totalGastosVariables);
    cards[3].innerText = formatMoney(0); // Deuda total se actualizará en otra función
    cards[4].innerText = formatMoney(balanceNeto); // Efectivo disponible (simplificado)
    cards[5].innerText = formatMoney(balanceNeto); // Balance Neto

    // Actualizar sección superávit (simplificado al mes actual)
    const superavitElements = document.querySelectorAll('.superavit-section .money-value');
    superavitElements[0].innerText = formatMoney(balanceNeto); // Superávit mensual
    superavitElements[1].innerText = formatMoney(0); // Saldo anterior
    superavitElements[2].innerText = formatMoney(totalIngresos);
    superavitElements[3].innerText = formatMoney(totalGastos);
    
    // Alerta verde
    const alertMsg = document.getElementById('alert-msg');
    if (balanceNeto > 0) {
        alertMsg.innerHTML = `<p>🔥 Buen trabajo. Tienes un superávit de <span class="money-value">${formatMoney(balanceNeto)}</span> este mes.</p>`;
    } else {
        alertMsg.className = 'alert-box';
        alertMsg.style.background = '#fee2e2';
        alertMsg.style.borderLeft = '4px solid var(--danger-red)';
        alertMsg.innerHTML = `<p>⚠️ Alerta. Tienes un déficit de <span class="money-value">${formatMoney(Math.abs(balanceNeto))}</span> este mes.</p>`;
    }

    // Re-aplicar privacidad
    if (isPrivacyMode) {
        document.querySelectorAll('.money-value').forEach(el => {
            if (!el.dataset.realValue) el.dataset.realValue = el.innerText;
            el.innerText = '***';
        });
    }
}
// =========================================
// FIN: ACTUALIZAR TARJETAS
// =========================================

// =========================================
// INICIO: MANEJO DE FORMULARIOS (INGRESO Y GASTO)
// =========================================
document.getElementById('form-ingreso').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const fecha = document.getElementById('ingreso-fecha').value;
    const categoria = document.getElementById('ingreso-categoria').value;
    const descripcion = document.getElementById('ingreso-desc').value;
    const monto = parseFloat(document.getElementById('ingreso-monto').value);

    if (!fecha || !categoria || isNaN(monto) || monto <= 0) {
        showAlert('Error', 'Por favor, completa todos los campos correctamente.', 'error');
        return;
    }

    // Lógica especial para Nómina
    if (categoria === 'Nómina') {
        // Aquí podrías agregar lógica extra, como dividir en quincenas, etc.
        console.log("Ingreso de Nómina registrado.");
    }

    const nuevaTx = {
        id: Date.now(),
        fecha: fecha,
        tipo: 'INGRESO',
        categoria: categoria,
        descripcion: descripcion,
        monto: monto
    };

    const data = getTransacciones();
    data.push(nuevaTx);
    saveTransacciones(data);
    
    renderTransactions();
    updateSummary();
    updateCharts(); // Llamar a la función de gráficos
    
    closeModal('modal-ingreso');
    showAlert('Éxito', 'Ingreso registrado correctamente.', 'success');
    e.target.reset(); // Limpiar formulario
});

document.getElementById('form-gasto').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const fecha = document.getElementById('gasto-fecha').value;
    const categoria = document.getElementById('gasto-categoria').value;
    const descripcion = document.getElementById('gasto-desc').value;
    const monto = parseFloat(document.getElementById('gasto-monto').value);

    if (!fecha || !categoria || isNaN(monto) || monto <= 0) {
        showAlert('Error', 'Por favor, completa todos los campos correctamente.', 'error');
        return;
    }

    const nuevaTx = {
        id: Date.now(),
        fecha: fecha,
        tipo: 'GASTO',
        categoria: categoria,
        descripcion: descripcion,
        monto: monto
    };

    const data = getTransacciones();
    data.push(nuevaTx);
    saveTransacciones(data);
    
    renderTransactions();
    updateSummary();
    updateCharts();
    
    closeModal('modal-gasto');
    showAlert('Éxito', 'Gasto registrado correctamente.', 'success');
    e.target.reset();
});
// =========================================
// FIN: MANEJO DE FORMULARIOS
// =========================================

// =========================================
// INICIO: ELIMINAR TRANSACCIÓN
// =========================================
function deleteTransaction(id) {
    if (confirm('¿Estás seguro de eliminar esta transacción?')) {
        let data = getTransacciones();
        data = data.filter(tx => tx.id !== id);
        saveTransacciones(data);
        renderTransactions();
        updateSummary();
        updateCharts();
        showAlert('Eliminado', 'La transacción ha sido eliminada.', 'success');
    }
}

function editTransaction(id) {
    showAlert('Info', 'La función de edición estará disponible próximamente.', 'success');
}
// =========================================
// FIN: ELIMINAR TRANSACCIÓN
// =========================================

// =========================================
// INICIO: INICIALIZACIÓN Y FECHAS POR DEFECTO
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    // Poner fecha de hoy en los modales
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('ingreso-fecha').value = today;
    document.getElementById('gasto-fecha').value = today;
    document.getElementById('deuda-fecha').value = today;

    // Renderizar datos iniciales
    renderTransactions();
    updateSummary();
});
// =========================================
// FIN: INICIALIZACIÓN
// =========================================
