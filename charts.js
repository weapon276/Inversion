// =========================================
// INICIO: CONFIGURACIÓN DE HIGHCHARTS - TEMA OSCURO
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Gráfico de Distribución de Gastos (Pastel)
    Highcharts.chart('chart-pie', {
        chart: {
            type: 'pie',
            backgroundColor: '#1a1a1a', // Fondo oscuro
            style: { fontFamily: 'Segoe UI' }
        },
        title: {
            text: 'Distribución de Gastos - Todos los meses',
            style: { color: '#ffffff' }
        },
        tooltip: {
            pointFormat: '{series.name}: <b>{point.percentage:.1f}%</b>'
        },
        accessibility: { point: { valueSuffix: '%' } },
        plotOptions: {
            pie: {
                allowPointSelect: true,
                cursor: 'pointer',
                dataLabels: {
                    enabled: true,
                    format: '<b>{point.name}</b>: ${point.y}',
                    style: { color: '#ffffff', textOutline: 'none' }
                }
            }
        },
        series: [{
            name: 'Gastos',
            colorByPoint: true,
            data: [
                { name: 'Deudas', y: 31964, color: '#3b82f6' },
                { name: 'Servicios', y: 2856, color: '#f59e0b' },
                { name: 'Otros', y: 10602, color: '#ef4444' },
                { name: 'Transporte', y: 17932, color: '#8b5cf6' },
                { name: 'Alimentación', y: 26299, color: '#10b981' },
                { name: 'Variables', y: 6472, color: '#06b6d4' },
                { name: 'Educación', y: 12010, color: '#eab308' },
                { name: 'Vivienda', y: 31200, color: '#f43f5e' },
                { name: 'Gastos Prescindibles', y: 32262, color: '#64748b' },
                { name: 'Salud', y: 5006, color: '#d946ef' }
            ]
        }]
    });

    // 2. Gráfico de Flujo Mensual (Líneas)
    Highcharts.chart('chart-line', {
        chart: {
            type: 'line',
            backgroundColor: '#1a1a1a', // Fondo oscuro
            style: { fontFamily: 'Segoe UI' }
        },
        title: {
            text: 'Flujo Mensual',
            style: { color: '#ffffff' }
        },
        xAxis: {
            categories: ['2025-06', '2025-08', '2025-10', '2025-12', '2026-02', '2026-04', '2026-06', '2026-08', '2026-10'],
            labels: { style: { color: '#a0aec0' } },
            lineColor: '#333'
        },
        yAxis: {
            title: { text: 'Monto ($)', style: { color: '#a0aec0' } },
            labels: { style: { color: '#a0aec0' } },
            gridLineColor: '#333'
        },
        legend: {
            itemStyle: { color: '#ffffff' }
        },
        plotOptions: {
            line: {
                dataLabels: { enabled: false },
                enableMouseTracking: true
            }
        },
        series: [{
            name: 'Ingresos',
            color: '#06b6d4', // Cyan
            data: [4000, 8000, 12000, 18000, 9000, 10000, 14000, 12000, 10000]
        }, {
            name: 'Gastos',
            color: '#ef4444', // Rojo
            data: [1000, 3000, 4000, 12000, 15000, 16000, 8000, 18000, 15000]
        }]
    });
});
// =========================================
// FIN: CONFIGURACIÓN DE HIGHCHARTS
// =========================================
