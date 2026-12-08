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
