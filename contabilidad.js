// =========================================
// INICIO: CONFIGURACIÓN Y VARIABLES GLOBALES
// =========================================
const SHEET_API_URL = 'TU_URL_DE_GOOGLE_APPS_SCRIPT_AQUI'; // Reemplaza con tu URL publicada de Google Sheets
let transactionsData = []; // Almacén local de transacciones

// Datos de prueba (Simulación para que veas la UI funcionando mientras conectas Google Sheets)
const mockData = [
    { fecha: '2025-06-02', tipo: 'INGRESO', categoria: 'Salario', descripcion: '-', monto: 25000 },
    { fecha: '2025-06-03', tipo: 'GASTO', categoria: 'Deudas', descripcion: '-', monto: 1500 },
    { fecha: '2025-06-08', tipo: 'INGRESO', categoria: 'Otros', descripcion: '-', monto: 3000 },
    { fecha: '2025-07-05', tipo: 'GASTO', categoria: 'Servicios', descripcion: 'Plan de Weex', monto: 500 },
    { fecha: '2025-07-07', tipo: 'GASTO', categoria: 'Otros', descripcion: 'Ropa Shein pago con tarjeta BBVA', monto: 1200 },
    { fecha: '2025-07-07', tipo: 'GASTO', categoria: 'Transporte', descripcion: 'Gasolina', monto: 800 },
    { fecha: '2025-07-07', tipo: 'GASTO', categoria: 'Alimentación', descripcion: 'Dq', monto: 150 },
    { fecha: '2025-07-07', tipo: 'GASTO', categoria: 'Otros', descripcion: 'Anualidad tarjeta de credito', monto: 2000 },
    { fecha: '2025-06-16', tipo: 'INGRESO', categoria: 'Otros', descripcion: '-', monto: 4500 },
    { fecha: '2025-06-23', tipo: 'INGRESO', categoria: 'Otros', descripcion: '-', monto: 2000 },
];
// =========================================
// FIN: CONFIGURACIÓN Y VARIABLES GLOBALES
// =========================================

// =========================================
// INICIO: FUNCIÓN PARA CONECTAR CON GOOGLE SHEETS
// =========================================
async function fetchGoogleSheetData() {
    try {
        // Si tienes la URL, descomenta y usa esto:
        // const response = await fetch(SHEET_API_URL);
        // const data = await response.json();
        // transactionsData = data;
        
        // Mientras tanto, usamos los datos mock para que la UI se vea llena:
        transactionsData = mockData;
        
        renderTransactions();
        updateSummaryCards();
    } catch (error) {
        console.error("Error cargando datos de Google Sheets:", error);
    }
}
// =========================================
// FIN: FUNCIÓN PARA CONECTAR CON GOOGLE SHEETS
// =========================================

// =========================================
// INICIO: RENDERIZAR LA TABLA DE TRANSACCIONES
// =========================================
function renderTransactions() {
    const tbody = document.getElementById('transactions-body');
    tbody.innerHTML = ''; // Limpiar tabla

    transactionsData.forEach((tx, index) => {
        const tr = document.createElement('tr');
        
        // Formatear monto
        const formattedAmount = tx.monto.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
        
        // Determinar clase del badge
        const badgeClass = tx.tipo === 'INGRESO' ? 'badge-ingreso' : 'badge-gasto';
        const icon = tx.tipo === 'INGRESO' ? '<i class="fas fa-arrow-up"></i>' : '<i class="fas fa-arrow-down"></i>';

        tr.innerHTML = `
            <td>${tx.fecha}</td>
            <td><span class="${badgeClass}">${icon} ${tx.tipo}</span></td>
            <td>${tx.categoria}</td>
            <td>${tx.descripcion}</td>
            <td>${formattedAmount}</td>
            <td>
                <button class="action-icon btn-edit" onclick="editTransaction(${index})"><i class="fas fa-pencil-alt"></i></button>
                <button class="action-icon btn-delete" onclick="deleteTransaction(${index})"><i class="fas fa-trash"></i></button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}
// =========================================
// FIN: RENDERIZAR LA TABLA DE TRANSACCIONES
// =========================================

// =========================================
// INICIO: ACTUALIZAR TARJETAS DE RESUMEN (SUPERIOR)
// =========================================
function updateSummaryCards() {
    let totalIngresos = 0;
    let totalGastos = 0;
    
    transactionsData.forEach(tx => {
        if (tx.tipo === 'INGRESO') totalIngresos += tx.monto;
        if (tx.tipo === 'GASTO') totalGastos += tx.monto;
    });

    const balanceNeto = totalIngresos - totalGastos;
    
    // Actualizar DOM
    document.getElementById('total-ingresos').innerText = totalIngresos.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
    document.getElementById('total-gastos').innerText = totalGastos.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
    document.getElementById('balance-neto').innerText = balanceNeto.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
    
    // Placeholders para deudas y gastos variables (requiere más lógica)
    document.getElementById('total-deuda').innerText = "$0.00";
    document.getElementById('total-gastos-var').innerText = "$0.00";
    document.getElementById('efectivo-disponible').innerText = balanceNeto.toLocaleString('es-MX', { style: 'currency', currency: 'MXN' });
}
// =========================================
// FIN: ACTUALIZAR TARJETAS DE RESUMEN
// =========================================

// =========================================
// INICIO: ACCIONES CRUD (Editar/Eliminar)
// =========================================
function deleteTransaction(index) {
    if (confirm('¿Estás seguro de eliminar esta transacción?')) {
        transactionsData.splice(index, 1);
        renderTransactions();
        updateSummaryCards();
        // Aquí deberías hacer un fetch POST a tu Google Apps Script para borrar en la hoja real
    }
}

function editTransaction(index) {
    // Lógica para abrir un modal de edición
    console.log("Editar transacción en índice:", index);
}
// =========================================
// FIN: ACCIONES CRUD
// =========================================

// Iniciar la carga al cargar la página
document.addEventListener('DOMContentLoaded', () => {
    fetchGoogleSheetData();
});
