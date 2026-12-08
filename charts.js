// =========================================
// INICIO: CONFIGURACIÓN DE HIGHCHARTS
// =========================================
// Usamos un objeto global para no chocar con otras variables
window.ChartsApp = {
    pieChart: null,
    lineChart: null
};

function initCharts() {
    // Si los gráficos ya existen, los destruimos para evitar errores de duplicidad
    if (window.ChartsApp.pieChart) window.ChartsApp.pieChart.destroy();
    if (window.ChartsApp.lineChart) window.ChartsApp.lineChart.destroy();

    // 1. Gráfico de Pastel
    window.ChartsApp.pieChart = Highcharts.chart('chart-pie', {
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
    window.ChartsApp.lineChart = Highcharts.chart('chart-line', {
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
    // Si los gráficos no están inicializados, salimos
    if (!window.ChartsApp.pieChart || !window.ChartsApp.lineChart) return;

    const data = getTransacciones();
    
    // --- 1. POBLAR EL SELECTOR DE MESES ---
    const mesesUnicos = [...new Set(data.map(tx => tx.fecha.substring(0, 7)))].sort().reverse();
    const selector = document.getElementById('pie-month-selector');
    
    if (selector) {
        const valorActual = selector.value;
        selector.innerHTML = '<option value="todos">Todos los meses</option>';
        mesesUnicos.forEach(mes => {
            selector.innerHTML += `<option value="${mes}">${mes}</option>`;
        });

        if (mesesUnicos.includes(valorActual)) {
            selector.value = valorActual;
        } else {
            selector.value = 'todos';
        }

        if (!selector.dataset.listener) {
            selector.onchange = (e) => {
                actualizarGraficoPastel(e.target.value);
            };
            selector.dataset.listener = 'true';
        }
        actualizarGraficoPastel(selector.value);
    }

    // --- 2. ACTUALIZAR GRÁFICO DE LÍNEAS ---
    const flujoMensual = {};
    data.forEach(tx => {
        const mes = tx.fecha.substring(0, 7);
        if (!flujoMensual[mes]) flujoMensual[mes] = { ingresos: 0, gastos: 0 };
        if (tx.tipo === 'INGRESO') flujoMensual[mes].ingresos += tx.monto;
        if (tx.tipo === 'GASTO') flujoMensual[mes].gastos += tx.monto;
    });

    const meses = Object.keys(flujoMensual).sort();
    window.ChartsApp.lineChart.xAxis[0].setCategories(meses);
    window.ChartsApp.lineChart.series[0].setData(meses.map(m => flujoMensual[m].ingresos));
    window.ChartsApp.lineChart.series[1].setData(meses.map(m => flujoMensual[m].gastos));
}

function actualizarGraficoPastel(mesSeleccionado) {
    if (!window.ChartsApp.pieChart) return;
    
    const data = getTransacciones();
    const gastosPorCategoria = {};

    data.filter(tx => tx.tipo === 'GASTO').forEach(tx => {
        if (mesSeleccionado === 'todos' || tx.fecha.startsWith(mesSeleccionado)) {
            gastosPorCategoria[tx.categoria] = (gastosPorCategoria[tx.categoria] || 0) + tx.monto;
        }
    });
    
    const pieData = Object.keys(gastosPorCategoria).map(cat => ({
        name: cat,
        y: gastosPorCategoria[cat]
    }));
    
    window.ChartsApp.pieChart.series[0].setData(pieData);
}

document.addEventListener('DOMContentLoaded', initCharts);
// =========================================
// FIN: CONFIGURACIÓN DE HIGHCHARTS
// =========================================
