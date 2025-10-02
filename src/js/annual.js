// Registros Anuales - Manejo de historial de meses guardados
let annualData = {
    savedMonths: [],
    currentYear: new Date().getFullYear()
};

let annualChart = null;

document.addEventListener('DOMContentLoaded', () => {
    setupAnnualEvents();
});

function setupAnnualEvents() {
    // Evento para filtro de año
    const filterYearBtn = document.getElementById('filter-year');
    if (filterYearBtn) {
        filterYearBtn.addEventListener('click', filterByYear);
    }
    
    // Cargar años disponibles en el select
    populateYearFilter();
}

function populateYearFilter() {
    const yearSelect = document.getElementById('year-filter');
    if (!yearSelect) return;
    
    // Obtener años únicos de los datos guardados
    const data = JSON.parse(localStorage.getItem('financeData') || '{}');
    const savedMonths = data.savedMonths || [];
    
    const years = [...new Set(savedMonths.map(month => month.year))];
    const currentYear = new Date().getFullYear();
    
    // Agregar año actual si no está en la lista
    if (!years.includes(currentYear)) {
        years.push(currentYear);
    }
    
    // Ordenar años de más reciente a más antiguo
    years.sort((a, b) => b - a);
    
    // Limpiar y llenar el select
    yearSelect.innerHTML = '';
    years.forEach(year => {
        const option = document.createElement('option');
        option.value = year;
        option.textContent = year;
        if (year === currentYear) {
            option.selected = true;
        }
        yearSelect.appendChild(option);
    });
}

function filterByYear() {
    const yearSelect = document.getElementById('year-filter');
    if (!yearSelect) return;
    
    const selectedYear = parseInt(yearSelect.value);
    annualData.currentYear = selectedYear;
    
    loadAnnualData();
    updateAnnualDisplay();
}

function loadAnnualData() {
    const data = JSON.parse(localStorage.getItem('financeData') || '{}');
    const allSavedMonths = data.savedMonths || [];
    
    // Filtrar por año seleccionado
    annualData.savedMonths = allSavedMonths.filter(month => month.year === annualData.currentYear);
}

function updateAnnualDisplay() {
    updateAnnualSummary();
    updateMonthsList();
    createAnnualChart();
}

function updateAnnualSummary() {
    const totalIncomeEl = document.getElementById('annual-total-income');
    const totalExpensesEl = document.getElementById('annual-total-expenses');
    const annualBalanceEl = document.getElementById('annual-balance');
    
    if (!annualData.savedMonths.length) {
        if (totalIncomeEl) totalIncomeEl.textContent = window.financeApp.formatCurrency(0);
        if (totalExpensesEl) totalExpensesEl.textContent = window.financeApp.formatCurrency(0);
        if (annualBalanceEl) annualBalanceEl.textContent = window.financeApp.formatCurrency(0);
        return;
    }
    
    const totalIncome = annualData.savedMonths.reduce((sum, month) => sum + month.totalIncome, 0);
    const totalExpenses = annualData.savedMonths.reduce((sum, month) => sum + month.totalExpenses, 0);
    const annualBalance = totalIncome - totalExpenses;
    
    if (totalIncomeEl) {
        totalIncomeEl.textContent = window.financeApp.formatCurrency(totalIncome);
    }
    
    if (totalExpensesEl) {
        totalExpensesEl.textContent = window.financeApp.formatCurrency(totalExpenses);
    }
    
    if (annualBalanceEl) {
        annualBalanceEl.textContent = window.financeApp.formatCurrency(annualBalance);
        annualBalanceEl.className = annualBalance >= 0 ? 'positive' : 'negative';
    }
}

function updateMonthsList() {
    const monthsListEl = document.getElementById('months-list');
    if (!monthsListEl) return;
    
    if (!annualData.savedMonths.length) {
        monthsListEl.innerHTML = `
            <div class="empty-months">
                <h3>No hay registros para ${annualData.currentYear}</h3>
                <p>Los meses que guardes desde el Dashboard aparecerán aquí.</p>
            </div>
        `;
        return;
    }
    
    // Ordenar meses por fecha (más reciente primero)
    const sortedMonths = [...annualData.savedMonths].sort((a, b) => {
        if (a.year !== b.year) return b.year - a.year;
        return b.month - a.month;
    });
    
    monthsListEl.innerHTML = `
        <div class="months-grid">
            ${sortedMonths.map(month => createMonthCard(month)).join('')}
        </div>
    `;
}

function createMonthCard(month) {
    const balanceClass = month.balance >= 0 ? 'positive' : 'negative';
    
    return `
        <div class="month-card">
            <div class="month-header">
                <div class="month-name">${month.monthName}</div>
                <div class="month-year">${month.year}</div>
            </div>
            <div class="month-stats">
                <div class="stat-row">
                    <span class="stat-label">📈 Ingresos:</span>
                    <span class="stat-value income">${window.financeApp.formatCurrency(month.totalIncome)}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">📉 Gastos:</span>
                    <span class="stat-value expense">${window.financeApp.formatCurrency(month.totalExpenses)}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">💰 Balance:</span>
                    <span class="stat-value balance ${balanceClass}">${window.financeApp.formatCurrency(month.balance)}</span>
                </div>
                <div class="stat-row">
                    <span class="stat-label">📊 Total Transacciones:</span>
                    <span class="stat-value">${month.income.length + month.expenses.length}</span>
                </div>
            </div>
            <button class="view-details-btn" onclick="showMonthDetails(${month.id})">
                Ver Detalles
            </button>
        </div>
    `;
}

function showMonthDetails(monthId) {
    const month = annualData.savedMonths.find(m => m.id === monthId);
    if (!month) return;
    
    // Función local para formatear moneda
    function formatCurrency(amount) {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(amount);
    }
    
    // Crear modal
    const modal = document.createElement('div');
    modal.className = 'month-detail-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>${month.fullDate}</h2>
                <button class="close-modal" onclick="closeModal()">&times;</button>
            </div>
            
            <div class="modal-body">
                <!-- Resumen del mes -->
                <div class="modal-summary">
                    <h3>Resumen Financiero</h3>
                    <div class="summary-grid">
                        <div class="summary-item income">
                            <div class="label">Ingresos Totales</div>
                            <div class="value">${formatCurrency(month.totalIncome)}</div>
                        </div>
                        <div class="summary-item expense">
                            <div class="label">Gastos Totales</div>
                            <div class="value">${formatCurrency(month.totalExpenses)}</div>
                        </div>
                        <div class="summary-item balance ${month.balance >= 0 ? 'positive' : 'negative'}">
                            <div class="label">Balance Final</div>
                            <div class="value">${formatCurrency(month.balance)}</div>
                        </div>
                    </div>
                </div>
                
                <!-- Sección de Ingresos -->
                <div class="detail-section income">
                    <h3>Ingresos del Mes (${month.income.length})</h3>
                    ${month.income.length > 0 ? `
                        <ul class="detail-list income">
                            ${month.income.map(income => `
                                <li>
                                    <div class="description">
                                        <div class="main-text">${income.description}</div>
                                        <div class="sub-text">${income.frequency === 'bi-weekly' ? '📅 Quincenal' : '📅 Mensual'}</div>
                                    </div>
                                    <div class="amount">${formatCurrency(income.monthlyAmount)}</div>
                                </li>
                            `).join('')}
                        </ul>
                    ` : `
                        <div class="no-data">No hay ingresos registrados para este mes</div>
                    `}
                </div>
                
                <!-- Sección de Gastos -->
                <div class="detail-section expense">
                    <h3>Gastos del Mes (${month.expenses.length})</h3>
                    ${month.expenses.length > 0 ? `
                        <ul class="detail-list expense">
                            ${month.expenses.map(expense => `
                                <li>
                                    <div class="description">
                                        <div class="main-text">${expense.description}</div>
                                        <div class="sub-text">${expense.type === 'fixed' ? '🔒 Gasto Fijo' : '💸 Gasto Variable'}</div>
                                    </div>
                                    <div class="amount">${formatCurrency(expense.amount)}</div>
                                </li>
                            `).join('')}
                        </ul>
                    ` : `
                        <div class="no-data">No hay gastos registrados para este mes</div>
                    `}
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'block';
    
    // Agregar evento para cerrar haciendo click fuera del modal
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });
    
    // Prevenir scroll del body cuando el modal está abierto
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    const modal = document.querySelector('.month-detail-modal');
    if (modal) {
        modal.remove();
        // Restaurar scroll del body
        document.body.style.overflow = 'auto';
    }
}

function createAnnualChart() {
    const canvas = document.getElementById('annual-chart');
    if (!canvas) return;
    
    // Destruir gráfico anterior si existe
    if (annualChart) {
        annualChart.destroy();
    }
    
    if (!annualData.savedMonths.length) {
        const ctx = canvas.getContext('2d');
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.font = '16px Arial';
        ctx.fillStyle = '#666';
        ctx.textAlign = 'center';
        ctx.fillText('No hay datos para mostrar', canvas.width / 2, canvas.height / 2);
        return;
    }
    
    const ctx = canvas.getContext('2d');
    
    // Ordenar meses cronológicamente
    const sortedMonths = [...annualData.savedMonths].sort((a, b) => a.month - b.month);
    
    const labels = sortedMonths.map(month => month.monthName.substring(0, 3));
    const incomeData = sortedMonths.map(month => month.totalIncome);
    const expenseData = sortedMonths.map(month => month.totalExpenses);
    const balanceData = sortedMonths.map(month => month.balance);
    
    annualChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [
                {
                    label: 'Ingresos',
                    data: incomeData,
                    backgroundColor: 'rgba(39, 174, 96, 0.8)',
                    borderColor: '#27ae60',
                    borderWidth: 2
                },
                {
                    label: 'Gastos',
                    data: expenseData,
                    backgroundColor: 'rgba(231, 76, 60, 0.8)',
                    borderColor: '#e74c3c',
                    borderWidth: 2
                },
                {
                    label: 'Balance',
                    data: balanceData,
                    backgroundColor: 'rgba(52, 152, 219, 0.8)',
                    borderColor: '#3498db',
                    borderWidth: 2,
                    type: 'line'
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                title: {
                    display: true,
                    text: `Resumen Financiero - ${annualData.currentYear}`,
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                },
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        callback: function(value) {
                            return window.financeApp.formatCurrency(value);
                        }
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });
}

function loadAnnualView() {
    populateYearFilter();
    loadAnnualData();
    updateAnnualDisplay();
}

// Exponer funciones globalmente
window.showMonthDetails = showMonthDetails;
window.closeModal = closeModal;
window.loadAnnualView = loadAnnualView;