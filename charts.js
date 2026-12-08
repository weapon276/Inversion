// =========================================
// INICIO: CONFIGURACIÓN DE HIGHCHARTS
// =========================================
let pieChart, lineChart;

function initCharts() {
    // Gráfico de Pastel
    pieChart = Highcharts.chart('chart-pie', {
        chart: { type: 'pie', backgroundColor: 'transparent' },
        title: { text: 'Distribución de Gastos' },
        tooltip: { pointFormat: '{series.name}: <b>{point.percentage:.1f}%</b>' },
        plotOptions: {
            pie: {
                allowPointSelect: true,
                cursor: 'pointer',
                dataLabels: { enabled: true, format: '<b>{point.name}</b>: ${point.y}' }
            }
        },
        series: [{ name: 'Gastos', colorByPoint: true, data: [] }]
    });

    // Gráfico de Líneas
    lineChart = Highcharts.chart('chart-line', {
        chart: { type: 'line', backgroundColor: 'transparent' },
        title: { text: 'Flujo Mensual' },
        xAxis: { categories: [] },
        yAxis: { title: { text: 'Monto ($)' } },
        series: [
            { name: 'Ingresos', data: [], color: '#06b6d4' },
            { name: 'Gastos', data: [], color: '#ef4444' }
        ]
    });

    updateCharts();
}

function updateCharts() {
    const data = getTransacciones();
    
    // --- Actualizar Gráfico de Pastel (Gastos por Categoría) ---
    const gastosPorCategoria = {};
    data.filter(tx => tx.tipo === 'GASTO').forEach(tx => {
        gastosPorCategoria[tx.categoria] = (gastosPorCategoria[tx.categoria] || 0) + tx.monto;
    });
    
    const pieData = Object.keys(gastosPorCategoria).map(cat => ({
        name: cat,
        y: gastosPorCategoria[cat]
    }));
    
    pieChart.series[0].setData(pieData);

    // --- Actualizar Gráfico de Líneas (Flujo por Mes) ---
    const flujoMensual = {};
    data.forEach(tx => {
        const mes = tx.fecha.substring(0, 7); // YYYY-MM
        if (!flujoMensual[mes]) flujoMensual[mes] = { ingresos: 0, gastos: 0 };
        
        if (tx.tipo === 'INGRESO') flujoMensual[mes].ingresos += tx.monto;
        if (tx.tipo === 'GASTO') flujoMensual[mes].gastos += tx.monto;
    });

    const meses = Object.keys(flujoMensual).sort();
    const ingresosData = meses.map(m => flujoMensual[m].ingresos);
    const gastosData = meses.map(m => flujoMensual[m].gastos);

    lineChart.xAxis[0].setCategories(meses);
    lineChart.series[0].setData(ingresosData);
    lineChart.series[1].setData(gastosData);
}

document.addEventListener('DOMContentLoaded', initCharts);
// =========================================
// FIN: CONFIGURACIÓN DE HIGHCHARTS
// =========================================
// =========================================
// INICIO: CONFIGURACIÓN DE HIGHCHARTS
// =========================================
let pieChart, lineChart;

function initCharts() {
    // 1. Gráfico de Pastel
    pieChart = Highcharts.chart('chart-pie', {
        chart: { type: 'pie', backgroundColor: 'transparent' },
        title: { text: 'Distribución de Gastos' },
        tooltip: { pointFormat: '{series.name}: <b>{point.percentage:.1f}%</b>' },
        plotOptions: {
            pie: {
                allowPointSelect: true,
                cursor: 'pointer',
                dataLabels: { enabled: true, format: '<b>{point.name}</b>: {point.y}' }
            }
        },
        series: [{ name: 'Gastos', colorByPoint: true, data: [] }]
    });

    // 2. Gráfico de Líneas
    lineChart = Highcharts.chart('chart-line', {
        chart: { type: 'line', backgroundColor: 'transparent' },
        title: { text: 'Flujo Mensual Histórico' },
        xAxis: { categories: [] },
        yAxis: { title: { text: 'Monto ($)' } },
        series: [
            { name: 'Ingresos', data: [], color: '#06b6d4' },
            { name: 'Gastos', data: [], color: '#ef4444' }
        ]
    });

    updateCharts();
}

function updateCharts() {
    const data = getTransacciones();
    
    // --- 1. POBLAR EL SELECTOR DE MESES PARA LA GRÁFICA DE PASTEL ---
    const mesesUnicos = [...new Set(data.map(tx => tx.fecha.substring(0, 7)))].sort().reverse();
    const selector = document.getElementById('pie-month-selector');
    
    // Solo poblar si está vacío para no perder la selección actual
    if (selector.options.length === 0) {
        selector.innerHTML = '<option value="todos">Todos los meses</option>';
        mesesUnicos.forEach(mes => {
            selector.innerHTML += `<option value="${mes}">${mes}</option>`;
        });
    }

    // Escuchar el cambio del selector
    selector.onchange = (e) => {
        actualizarGraficoPastel(e.target.value);
    };

    // Inicializar pastel con el valor seleccionado (o todos)
    actualizarGraficoPastel(selector.value);

    // --- 2. ACTUALIZAR GRÁFICO DE LÍNEAS (Histórico) ---
    const flujoMensual = {};
    data.forEach(tx => {
        const mes = tx.fecha.substring(0, 7);
        if (!flujoMensual[mes]) flujoMensual[mes] = { ingresos: 0, gastos: 0 };
        if (tx.tipo === 'INGRESO') flujoMensual[mes].ingresos += tx.monto;
        if (tx.tipo === 'GASTO') flujoMensual[mes].gastos += tx.monto;
    });

    const meses = Object.keys(flujoMensual).sort();
    lineChart.xAxis[0].setCategories(meses);
    lineChart.series[0].setData(meses.map(m => flujoMensual[m].ingresos));
    lineChart.series[1].setData(meses.map(m => flujoMensual[m].gastos));
}

// Función auxiliar para actualizar solo el pastel según el mes elegido
function actualizarGraficoPastel(mesSeleccionado) {
    const data = getTransacciones();
    const gastosPorCategoria = {};

    data.filter(tx => tx.tipo === 'GASTO').forEach(tx => {
        // Filtrar por mes si no es "todos"
        if (mesSeleccionado === 'todos' || tx.fecha.startsWith(mesSeleccionado)) {
            gastosPorCategoria[tx.categoria] = (gastosPorCategoria[tx.categoria] || 0) + tx.monto;
        }
    });
    
    const pieData = Object.keys(gastosPorCategoria).map(cat => ({
        name: cat,
        y: gastosPorCategoria[cat]
    }));
    
    pieChart.series[0].setData(pieData);
}

document.addEventListener('DOMContentLoaded', initCharts);
// =========================================
// FIN: CONFIGURACIÓN DE HIGHCHARTS
// =========================================
