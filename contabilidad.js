// =========================================
// INICIO: CONFIGURACIÓN Y VARIABLES GLOBALES
// =========================================
const GOOGLE_SHEETS_URL = '1GrcI-CystRDaOjw_FKwsbPIbYk-DN550SMwvxUs2zCc'; 

// Usamos un objeto global para evitar conflictos de nombres entre archivos
window.AppState = {
    isPrivacyMode: false
};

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
// FIN: CONFIGURACIÓN GLOBAL
// =========================================

// =========================================
// INICIO: CARGA DE DATOS DESDE GOOGLE SHEETS
// =========================================
async function cargarDatosDesdeGoogleSheets() {
    if (GOOGLE_SHEETS_URL === 'TU_URL_DE_APPS_SCRIPT') return;

    try {
        const response = await fetch(GOOGLE_SHEETS_URL);
        const data = await response.json();
        
        if (data && data.length > 0) {
            const transaccionesFormateadas = data.map((row, index) => ({
                id: Date.now() + index,
                fecha: row[0], 
                tipo: row[1].toUpperCase().trim(), 
                categoria: row[2], 
                descripcion: row[3], 
                monto: parseFloat(row[4]) || 0
            }));
            
            saveTransacciones(transaccionesFormateadas);
            renderTransactions();
            updateSummary();
            if (typeof updateCharts === 'function') updateCharts();
            showAlert('Éxito', 'Datos sincronizados desde Google Sheets.', 'success');
        }
    } catch (error) {
        console.error("Error cargando Google Sheets:", error);
    }
}
// =========================================
// FIN: CARGA DE DATOS DESDE GOOGLE SHEETS
// =========================================

// =========================================
// INICIO: RENDERIZAR TABLA
// =========================================
function renderTransactions() {
    const tbody = document.getElementById('transactions-body');
    const data = getTransacciones();
    tbody.innerHTML = ''; 

    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No hay transacciones registradas.</td></tr>';
        return;
    }

    data.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));

    data.forEach((tx) => {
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
    
    if (window.AppState.isPrivacyMode) {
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
// INICIO: ACTUALIZAR RESUMEN Y SUPERÁVIT
// =========================================
function updateSummary() {
    const data = getTransacciones();
    let totalIngresos = 0;
    let totalGastos = 0;
    let totalGastosVariables = 0;
    let gastosEsenciales = 0;
    let gastosPrescindibles = 0;

    const catEsenciales = ['Vivienda', 'Alimentación', 'Transporte', 'Salud', 'Educación', 'Servicios (luz, agua, etc.)', 'Pago de deudas'];

    data.forEach(tx => {
        if (tx.tipo === 'INGRESO') {
            totalIngresos += tx.monto;
        } else if (tx.tipo === 'GASTO') {
            totalGastos += tx.monto;
            if (catEsenciales.includes(tx.categoria)) gastosEsenciales += tx.monto;
            else gastosPrescindibles += tx.monto;

            if (tx.categoria === 'Gastos variables' || tx.categoria === 'Entretenimiento') totalGastosVariables += tx.monto;
        }
    });

    const balanceNeto = totalIngresos - totalGastos;

    const cards = document.querySelectorAll('.summary-cards .money-value');
    cards[0].innerText = formatMoney(totalIngresos);
    cards[1].innerText = formatMoney(totalGastos);
    cards[2].innerText = formatMoney(totalGastosVariables);
    cards[3].innerText = formatMoney(0); 
    cards[4].innerText = formatMoney(balanceNeto); 
    cards[5].innerText = formatMoney(balanceNeto); 

    const superavitElements = document.querySelectorAll('.superavit-section .money-value');
    if(superavitElements.length >= 6) {
        superavitElements[0].innerText = formatMoney(balanceNeto); 
        superavitElements[1].innerText = formatMoney(0); 
        superavitElements[2].innerText = formatMoney(totalIngresos);
        superavitElements[3].innerText = formatMoney(totalGastos);
        superavitElements[4].innerText = formatMoney(gastosEsenciales);
        superavitElements[5].innerText = formatMoney(gastosPrescindibles);
    }

    const badgeStatus = document.getElementById('badge-status');
    const alertMsg = document.getElementById('alert-msg');

    if (balanceNeto > 0) {
        badgeStatus.innerText = '✅ SALUDABLE';
        badgeStatus.className = 'badge badge-green';
        alertMsg.className = 'alert-box bg-light-green';
        alertMsg.style.background = '#ecfdf5';
        alertMsg.style.borderLeft = '4px solid var(--success-green)';
        alertMsg.innerHTML = `<p>🔥 Buen trabajo. Tienes un superávit de <span class="money-value">${formatMoney(balanceNeto)}</span> este mes.</p>`;
    } else {
        badgeStatus.innerText = '⚠️ EN DÉFICIT';
        badgeStatus.className = 'badge';
        badgeStatus.style.background = '#fee2e2';
        badgeStatus.style.color = '#b91c1c';
        
        alertMsg.className = 'alert-box';
        alertMsg.style.background = '#fee2e2';
        alertMsg.style.borderLeft = '4px solid var(--danger-red)';
        alertMsg.innerHTML = `<p>⚠️ Alerta. Tienes un déficit de <span class="money-value">${formatMoney(Math.abs(balanceNeto))}</span> este mes.</p>`;
    }

    if (window.AppState.isPrivacyMode) {
        document.querySelectorAll('.money-value').forEach(el => {
            if (!el.dataset.realValue) el.dataset.realValue = el.innerText;
            el.innerText = '***';
        });
    }
}
// =========================================
// FIN: ACTUALIZAR RESUMEN
// =========================================

// =========================================
// INICIO: MANEJO DE FORMULARIOS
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

    const nuevaTx = { id: Date.now(), fecha, tipo: 'INGRESO', categoria, descripcion, monto };
    const data = getTransacciones();
    data.push(nuevaTx);
    saveTransacciones(data);
    
    renderTransactions();
    updateSummary();
    if (typeof updateCharts === 'function') updateCharts();
    
    closeModal('modal-ingreso');
    showAlert('Éxito', 'Ingreso registrado correctamente.', 'success');
    e.target.reset();
    document.getElementById('ingreso-fecha').value = new Date().toISOString().split('T')[0];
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

    const nuevaTx = { id: Date.now(), fecha, tipo: 'GASTO', categoria, descripcion, monto };
    const data = getTransacciones();
    data.push(nuevaTx);
    saveTransacciones(data);
    
    renderTransactions();
    updateSummary();
    if (typeof updateCharts === 'function') updateCharts();
    
    closeModal('modal-gasto');
    showAlert('Éxito', 'Gasto registrado correctamente.', 'success');
    e.target.reset();
    document.getElementById('gasto-fecha').value = new Date().toISOString().split('T')[0];
});
// =========================================
// FIN: MANEJO DE FORMULARIOS
// =========================================

// =========================================
// INICIO: ELIMINAR
// =========================================
function deleteTransaction(id) {
    if (confirm('¿Estás seguro de eliminar esta transacción?')) {
        let data = getTransacciones();
        data = data.filter(tx => tx.id !== id);
        saveTransacciones(data);
        
        renderTransactions();
        updateSummary();
        if (typeof updateCharts === 'function') updateCharts();
        
        showAlert('Eliminado', 'La transacción ha sido eliminada.', 'success');
    }
}

function editTransaction(id) {
    showAlert('Info', 'La función de edición estará disponible próximamente.', 'success');
}
// =========================================
// FIN: ELIMINAR
// =========================================

// =========================================
// INICIO: INICIALIZACIÓN
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    const today = new Date().toISOString().split('T')[0];
    if(document.getElementById('ingreso-fecha')) document.getElementById('ingreso-fecha').value = today;
    if(document.getElementById('gasto-fecha')) document.getElementById('gasto-fecha').value = today;
    if(document.getElementById('deuda-fecha')) document.getElementById('deuda-fecha').value = today;

    renderTransactions();
    updateSummary();
    cargarDatosDesdeGoogleSheets();
});
// =========================================
// FIN: INICIALIZACIÓN
// =========================================
