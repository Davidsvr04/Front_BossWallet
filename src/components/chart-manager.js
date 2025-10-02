import Chart from 'chart.js';

class ChartManager {
    constructor(monthlyData, annualData) {
        this.monthlyData = monthlyData;
        this.annualData = annualData;
        this.monthlyChart = null;
        this.annualChart = null;
    }

    createMonthlyChart(canvasId) {
        const ctx = document.getElementById(canvasId).getContext('2d');
        this.monthlyChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: this.monthlyData.labels,
                datasets: [{
                    label: 'Income',
                    data: this.monthlyData.income,
                    backgroundColor: 'rgba(75, 192, 192, 0.6)',
                    borderColor: 'rgba(75, 192, 192, 1)',
                    borderWidth: 1
                }, {
                    label: 'Expenses',
                    data: this.monthlyData.expenses,
                    backgroundColor: 'rgba(255, 99, 132, 0.6)',
                    borderColor: 'rgba(255, 99, 132, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    createAnnualChart(canvasId) {
        const ctx = document.getElementById(canvasId).getContext('2d');
        this.annualChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.annualData.labels,
                datasets: [{
                    label: 'Total Income',
                    data: this.annualData.totalIncome,
                    fill: false,
                    borderColor: 'rgba(75, 192, 192, 1)',
                    tension: 0.1
                }, {
                    label: 'Total Expenses',
                    data: this.annualData.totalExpenses,
                    fill: false,
                    borderColor: 'rgba(255, 99, 132, 1)',
                    tension: 0.1
                }]
            },
            options: {
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
    }

    updateMonthlyChart(newData) {
        this.monthlyChart.data.datasets[0].data = newData.income;
        this.monthlyChart.data.datasets[1].data = newData.expenses;
        this.monthlyChart.update();
    }

    updateAnnualChart(newData) {
        this.annualChart.data.datasets[0].data = newData.totalIncome;
        this.annualChart.data.datasets[1].data = newData.totalExpenses;
        this.annualChart.update();
    }
}

export default ChartManager;