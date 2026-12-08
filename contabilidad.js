// =========================================
// INICIO: CONFIGURACIÓN Y VARIABLES GLOBALES
// =========================================
// Reemplaza esta URL con la de tu implementación de Google Apps Script
const GOOGLE_SHEETS_URL = '1GrcI-CystRDaOjw_FKwsbPIbYk-DN550SMwvxUs2zCc'; 

// Variable global para el estado de privacidad (se usa también en app.js)
let isPrivacyMode = false;

// Funciones de utilidad para manejo de dinero y almacenamiento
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
    // Si no has puesto la URL, no intentes cargar
    if (GOOGLE_SHEETS_URL === 'TU_URL_DE_APPS_SCRIPT') {
        console.warn("Google Sheets URL no configurada. Usando datos locales.");
        return;
    }

    try {
        const response = await fetch(GOOGLE_SHEETS_URL);
        const data = await response.json();
        
        if (data && data.length > 0) {
            // Estructura esperada de tu Google Sheet:
            // [0] Fecha (YYYY-MM-DD), [1] Tipo (INGRESO/GASTO), [2] Categoría, [3] Descripción, [4] Monto
            const transaccionesFormateadas = data.map((row, index) => ({
                id: Date.now() + index, // ID único basado en tiempo e índice
                fecha: row[0], 
                tipo: row[1].toUpperCase().trim(), 
                categoria: row[2], 
                descripcion: row[3], 
                monto: parseFloat(row[4]) || 0
            }));
            
            // Guardar en localStorage para persistencia offline
            saveTransacciones(transaccionesFormateadas);
            
            // Refrescar la interfaz
            renderTransactions();
            updateSummary();
            if (typeof updateCharts === 'function') updateCharts();
            
            showAlert('Éxito', 'Datos sincronizados desde Google Sheets.', 'success');
        }
    } catch (error) {
        console.error("Error cargando Google Sheets:", error);
        showAlert('Error', 'No se pudo conectar a Google Sheets. Verifica tu URL.', 'error');
    }
}
// =========================================
// FIN: CARGA DE DATOS DESDE GOOGLE SHEETS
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
    
    // Re-aplicar modo privacidad si está activo al renderizar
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
// INICIO: ACTUALIZAR TARJETAS DE RESUMEN Y LÓGICA DE SUPERÁVIT
// =========================================
function updateSummary() {
    const data = getTransacciones();
    let totalIngresos = 0;
    let totalGastos = 0;
    let totalGastosVariables = 0;
    let gastosEsenciales = 0;
    let gastosPrescindibles = 0;

    // Categorías que consideramos esenciales para el cálculo del semáforo
    const catEsenciales = ['Vivienda', 'Alimentación', 'Transporte', 'Salud', 'Educación', 'Servicios (luz, agua, etc.)', 'Pago de deudas'];

    data.forEach(tx => {
        if (tx.tipo === 'INGRESO') {
            totalIngresos += tx.monto;
        } else if (tx.tipo === 'GASTO') {
            totalGastos += tx.monto;
            
            // Clasificación
            if (catEsenciales.includes(tx.categoria)) {
                gastosEsenciales += tx.monto;
            } else {
                gastosPrescindibles += tx.monto;
            }

            if (tx.categoria === 'Gastos variables' || tx.categoria === 'Entretenimiento') {
                totalGastosVariables += tx.monto;
            }
        }
    });

    const balanceNeto = totalIngresos - totalGastos;

    // 1. Actualizar Tarjetas Superiores
    const cards = document.querySelectorAll('.summary-cards .money-value');
    cards[0].innerText = formatMoney(totalIngresos);
    cards[1].innerText = formatMoney(totalGastos);
    cards[2].innerText = formatMoney(totalGastosVariables);
    cards[3].innerText = formatMoney(0); // Deuda Total (se actualizará luego)
    cards[4].innerText = formatMoney(balanceNeto); // Efectivo disponible
    cards[5].innerText = formatMoney(balanceNeto); // Balance Neto

    // 2. Actualizar Sección Déficit/Superávit
    const superavitElements = document.querySelectorAll('.superavit-section .money-value');
    if(superavitElements.length >= 6) {
        superavitElements[0].innerText = formatMoney(balanceNeto); // Superávit Mensual
        superavitElements[1].innerText = formatMoney(0); // Saldo anterior (simplificado)
        superavitElements[2].innerText = formatMoney(totalIngresos);
        superavitElements[3].innerText = formatMoney(totalGastos);
        superavitElements[4].innerText = formatMoney(gastosEsenciales);
        superavitElements[5].innerText = formatMoney(gastosPrescindibles);
    }

    // 3. Lógica de Estado y Alerta (CORREGIDA)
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
        // Si el balance es negativo o cero, cambiamos a estado de déficit
        badgeStatus.innerText = '⚠️ EN DÉFICIT';
        badgeStatus.className = 'badge';
        badgeStatus.style.background = '#fee2e2';
        badgeStatus.style.color = '#b91c1c';
        
        alertMsg.className = 'alert-box';
        alertMsg.style.background = '#fee2e2';
        alertMsg.style.borderLeft = '4px solid var(--danger-red)';
        alertMsg.innerHTML = `<p>⚠️ Alerta. Tienes un déficit de <span class="money-value">${formatMoney(Math.abs(balanceNeto))}</span> este mes.</p>`;
    }

    // 4. Re-aplicar privacidad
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
    if (typeof updateCharts === 'function') updateCharts(); // Actualiza gráficos
    
    closeModal('modal-ingreso');
    showAlert('Éxito', 'Ingreso registrado correctamente.', 'success');
    e.target.reset(); // Limpiar formulario
    // Restaurar fecha de hoy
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
// INICIO: ELIMINAR Y EDITAR TRANSACCIÓN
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
// FIN: ELIMINAR Y EDITAR TRANSACCIÓN
// =========================================

// =========================================
// INICIO: INICIALIZACIÓN Y FECHAS POR DEFECTO
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    // Poner fecha de hoy en los modales
    const today = new Date().toISOString().split('T')[0];
    const inputIngresoFecha = document.getElementById('ingreso-fecha');
    const inputGastoFecha = document.getElementById('gasto-fecha');
    const inputDeudaFecha = document.getElementById('deuda-fecha');

    if(inputIngresoFecha) inputIngresoFecha.value = today;
    if(inputGastoFecha) inputGastoFecha.value = today;
    if(inputDeudaFecha) inputDeudaFecha.value = today;

    // Renderizar datos iniciales (locales)
    renderTransactions();
    updateSummary();
    
    // Intentar sincronizar con Google Sheets en segundo plano
    cargarDatosDesdeGoogleSheets();
});
// =========================================
// FIN: INICIALIZACIÓN
// =========================================
