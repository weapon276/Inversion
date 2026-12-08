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
                <
