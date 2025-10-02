// Dashboard - Manejo de ingresos, gastos y ahorros mensuales
let dashboardData = {
    income: [],
    expenses: [],
    savings: [],
    totalIncome: 0,
    totalExpenses: 0,
    totalSavings: 0,
    balance: 0
};

// Variable para el mes actualmente seleccionado
let currentSelectedMonth = null;

let monthlyChart = null;

document.addEventListener('DOMContentLoaded', () => {
    initializeDashboard();
    setupDashboardEvents();
});

function initializeDashboard() {
    initializeMonthSelector();
    loadDashboardData();
    updateDashboardDisplay();
    createMonthlyChart();
}

function initializeMonthSelector() {
    const monthInput = document.getElementById('month-year-select');
    const currentMonthDisplay = document.getElementById('current-month-display');
    
    // Establecer el mes actual por defecto
    const now = new Date();
    const currentMonthValue = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    
    if (monthInput) {
        monthInput.value = currentMonthValue;
        currentSelectedMonth = currentMonthValue;
    }
    
    // Actualizar display del mes actual
    updateCurrentMonthDisplay();
}

function updateCurrentMonthDisplay() {
    const currentMonthDisplay = document.getElementById('current-month-display');
    if (currentMonthDisplay && currentSelectedMonth) {
        const [year, month] = currentSelectedMonth.split('-');
        const monthNames = [
            'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
        ];
        
        const monthName = monthNames[parseInt(month) - 1];
        currentMonthDisplay.textContent = `Registrando: ${monthName} ${year}`;
    }
}

function setupDashboardEvents() {
    // Eventos para agregar ingresos
    const addIncomeBtn = document.getElementById('add-income');
    const incomeAmountInput = document.getElementById('income-amount');
    const incomeDescriptionInput = document.getElementById('income-description');
    
    if (addIncomeBtn) {
        addIncomeBtn.addEventListener('click', addIncome);
    }
    
    // Permitir agregar con Enter
    [incomeAmountInput, incomeDescriptionInput].forEach(input => {
        if (input) {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    addIncome();
                }
            });
        }
    });
    
    // Eventos para agregar gastos
    const addExpenseBtn = document.getElementById('add-expense');
    const expenseAmountInput = document.getElementById('expense-amount');
    const expenseDescriptionInput = document.getElementById('expense-description');
    
    if (addExpenseBtn) {
        addExpenseBtn.addEventListener('click', addExpense);
    }
    
    // Permitir agregar con Enter
    [expenseAmountInput, expenseDescriptionInput].forEach(input => {
        if (input) {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    addExpense();
                }
            });
        }
    });
    
    // Eventos para agregar ahorros
    const addSavingsBtn = document.getElementById('add-savings');
    const savingsAmountInput = document.getElementById('savings-amount');
    const savingsDescriptionInput = document.getElementById('savings-description');
    
    if (addSavingsBtn) {
        addSavingsBtn.addEventListener('click', addSavings);
    }
    
    // Permitir agregar con Enter
    [savingsAmountInput, savingsDescriptionInput].forEach(input => {
        if (input) {
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    addSavings();
                }
            });
        }
    });
    
    // Eventos para selector de mes
    const loadMonthBtn = document.getElementById('load-month');
    const monthInput = document.getElementById('month-year-select');
    
    if (loadMonthBtn) {
        loadMonthBtn.addEventListener('click', loadSelectedMonth);
    }
    
    if (monthInput) {
        monthInput.addEventListener('change', () => {
            currentSelectedMonth = monthInput.value;
            updateCurrentMonthDisplay();
            // Cargar automáticamente el mes seleccionado
            loadSelectedMonth();
        });
    }
    
    // Eventos para botones de acción
    const saveMonthBtn = document.getElementById('save-month');
    const clearMonthBtn = document.getElementById('clear-month');
    
    if (saveMonthBtn) {
        saveMonthBtn.addEventListener('click', saveCurrentMonth);
    }
    
    if (clearMonthBtn) {
        clearMonthBtn.addEventListener('click', clearCurrentMonth);
    }
}

function loadSelectedMonth() {
    if (!currentSelectedMonth) {
        alert('Por favor selecciona un mes válido');
        return;
    }
    
    // Cargar datos del mes seleccionado
    loadMonthData(currentSelectedMonth);
    
    // Actualizar visualización
    updateDashboardDisplay();
    updateIncomeList();
    updateExpenseList();
    updateSavingsList();
    updateMonthlyChart();
    
    console.log(`Cargado mes: ${currentSelectedMonth}`);
}

function addIncome() {
    const amountInput = document.getElementById('income-amount');
    const descriptionInput = document.getElementById('income-description');
    const frequencySelect = document.getElementById('income-frequency');
    
    const amount = parseFloat(amountInput.value);
    const description = descriptionInput.value.trim();
    const frequency = frequencySelect.value;
    
    // Validar entrada
    if (isNaN(amount) || amount <= 0) {
        alert('Por favor ingresa un monto válido');
        amountInput.focus();
        return;
    }
    
    if (!description || description.length === 0) {
        alert('Por favor ingresa una descripción');
        descriptionInput.focus();
        return;
    }
    
    // Calcular monto mensual
    let monthlyAmount = amount;
    if (frequency === 'bi-weekly') {
        monthlyAmount = amount * 2; // Aproximadamente 2 quincenas por mes
    }
    
    // Crear objeto de ingreso
    const income = {
        id: Date.now(),
        amount: amount,
        monthlyAmount: monthlyAmount,
        description: description,
        frequency: frequency,
        date: new Date().toISOString().split('T')[0]
    };
    
    // Agregar a los datos
    dashboardData.income.push(income);
    dashboardData.totalIncome += monthlyAmount;
    dashboardData.balance = dashboardData.totalIncome - dashboardData.totalExpenses;
    
    // Actualizar UI
    updateDashboardDisplay();
    updateIncomeList();
    updateMonthlyChart();
    
    // Limpiar formulario
    amountInput.value = '';
    descriptionInput.value = '';
    
    // Guardar datos
    saveDashboardData();
    
    // Mostrar notificación simple
    console.log(`Ingreso agregado: $${monthlyAmount.toFixed(2)}`);
}

function addExpense() {
    const amountInput = document.getElementById('expense-amount');
    const descriptionInput = document.getElementById('expense-description');
    const typeSelect = document.getElementById('expense-type');
    
    const amount = parseFloat(amountInput.value);
    const description = descriptionInput.value.trim();
    const type = typeSelect.value;
    
    // Validar entrada
    if (isNaN(amount) || amount <= 0) {
        alert('Por favor ingresa un monto válido');
        amountInput.focus();
        return;
    }
    
    if (!description || description.length === 0) {
        alert('Por favor ingresa una descripción');
        descriptionInput.focus();
        return;
    }
    
    // Crear objeto de gasto
    const expense = {
        id: Date.now(),
        amount: amount,
        description: description,
        type: type,
        date: new Date().toISOString().split('T')[0]
    };
    
    // Agregar a los datos
    dashboardData.expenses.push(expense);
    dashboardData.totalExpenses += amount;
    dashboardData.balance = dashboardData.totalIncome - dashboardData.totalExpenses;
    
    // Actualizar UI
    updateDashboardDisplay();
    updateExpenseList();
    updateMonthlyChart();
    
    // Limpiar formulario
    amountInput.value = '';
    descriptionInput.value = '';
    
    // Guardar datos
    saveDashboardData();
    
    // Mostrar notificación simple
    console.log(`Gasto agregado: $${amount.toFixed(2)}`);
}

function addSavings() {
    const amountInput = document.getElementById('savings-amount');
    const descriptionInput = document.getElementById('savings-description');
    
    const amount = parseFloat(amountInput.value);
    const description = descriptionInput.value.trim();
    
    // Validar entrada
    if (isNaN(amount) || amount <= 0) {
        alert('Por favor ingresa un monto válido para ahorrar');
        amountInput.focus();
        return;
    }
    
    if (!description || description.length === 0) {
        alert('Por favor ingresa una descripción del ahorro');
        descriptionInput.focus();
        return;
    }
    
    // Crear objeto de ahorro
    const savings = {
        id: Date.now(),
        amount: amount,
        description: description,
        date: new Date().toISOString().split('T')[0]
    };
    
    // Agregar a los datos
    dashboardData.savings.push(savings);
    dashboardData.totalSavings += amount;
    // Los ahorros reducen el balance disponible
    dashboardData.balance = dashboardData.totalIncome - dashboardData.totalExpenses - dashboardData.totalSavings;
    
    // Actualizar UI
    updateDashboardDisplay();
    updateSavingsList();
    updateMonthlyChart();
    
    // Limpiar formulario
    amountInput.value = '';
    descriptionInput.value = '';
    
    // Guardar datos
    saveDashboardData();
    
    // Mostrar notificación simple
    console.log(`Ahorro agregado: $${amount.toFixed(2)}`);
}

function updateDashboardDisplay() {
    // Función simple para formatear moneda
    function formatCurrency(amount) {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(amount);
    }
    
    // Actualizar tarjetas de resumen
    const totalBalanceEl = document.getElementById('total-balance');
    const totalIncomeEl = document.getElementById('total-income');
    const totalExpensesEl = document.getElementById('total-expenses');
    const totalSavingsEl = document.getElementById('total-savings');
    
    if (totalBalanceEl) {
        totalBalanceEl.textContent = formatCurrency(dashboardData.balance);
        totalBalanceEl.className = dashboardData.balance >= 0 ? 'positive' : 'negative';
    }
    
    if (totalIncomeEl) {
        totalIncomeEl.textContent = formatCurrency(dashboardData.totalIncome);
    }
    
    if (totalExpensesEl) {
        totalExpensesEl.textContent = formatCurrency(dashboardData.totalExpenses);
    }
    
    if (totalSavingsEl) {
        totalSavingsEl.textContent = formatCurrency(dashboardData.totalSavings);
    }
    
    if (totalExpensesEl) {
        totalExpensesEl.textContent = formatCurrency(dashboardData.totalExpenses);
    }
}

function updateIncomeList() {
    const incomeList = document.getElementById('income-list');
    if (!incomeList) return;
    
    // Función simple para formatear moneda
    function formatCurrency(amount) {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(amount);
    }
    
    if (dashboardData.income.length === 0) {
        incomeList.innerHTML = '<li class="empty-list">No hay ingresos registrados este mes<br><small>Agrega tu primer ingreso usando el formulario de arriba</small></li>';
        return;
    }
    
    incomeList.innerHTML = dashboardData.income.map(income => `
        <li class="new-item">
            <div class="income-item">
                <div class="income-description">
                    <span>${income.description}</span>
                    <div class="income-frequency">${income.frequency === 'bi-weekly' ? '📅 Quincenal' : '📅 Mensual'}</div>
                </div>
                <div class="income-amount">
                    <span>${formatCurrency(income.monthlyAmount)}</span>
                    <button class="delete-btn" onclick="removeIncome(${income.id})" title="Eliminar ingreso">×</button>
                </div>
            </div>
        </li>
    `).join('');
}

function updateExpenseList() {
    const expenseList = document.getElementById('expense-list');
    if (!expenseList) return;
    
    // Función simple para formatear moneda
    function formatCurrency(amount) {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(amount);
    }
    
    if (dashboardData.expenses.length === 0) {
        expenseList.innerHTML = '<li class="empty-list">No hay gastos registrados este mes<br><small>Agrega tu primer gasto usando el formulario de arriba</small></li>';
        return;
    }
    
    expenseList.innerHTML = dashboardData.expenses.map(expense => `
        <li class="new-item">
            <div class="expense-item">
                <div class="expense-description">
                    <span>${expense.description}</span>
                    <div class="expense-type">${expense.type === 'fixed' ? '🔒 Gasto Fijo' : '💸 Gasto Variable'}</div>
                </div>
                <div class="expense-amount">
                    <span>${formatCurrency(expense.amount)}</span>
                    <button class="delete-btn" onclick="removeExpense(${expense.id})" title="Eliminar gasto">×</button>
                </div>
            </div>
        </li>
    `).join('');
}

function updateSavingsList() {
    const savingsList = document.getElementById('savings-list');
    if (!savingsList) return;
    
    // Función simple para formatear moneda
    function formatCurrency(amount) {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(amount);
    }
    
    if (dashboardData.savings.length === 0) {
        savingsList.innerHTML = '<li class="empty-list">No hay ahorros registrados este mes<br><small>Agrega tu primer ahorro usando el formulario de arriba</small></li>';
        return;
    }
    
    savingsList.innerHTML = dashboardData.savings.map(savings => `
        <li class="new-item">
            <div class="savings-item">
                <div class="savings-description">
                    <span>${savings.description}</span>
                    <div class="savings-date">💰 Ahorro - ${savings.date}</div>
                </div>
                <div class="savings-amount">
                    <span>${formatCurrency(savings.amount)}</span>
                    <button class="delete-btn" onclick="removeSavings(${savings.id})" title="Eliminar ahorro">×</button>
                </div>
            </div>
        </li>
    `).join('');
}

function removeIncome(id) {
    const incomeIndex = dashboardData.income.findIndex(income => income.id === id);
    if (incomeIndex !== -1) {
        const removedIncome = dashboardData.income[incomeIndex];
        dashboardData.totalIncome -= removedIncome.monthlyAmount;
        dashboardData.balance = dashboardData.totalIncome - dashboardData.totalExpenses - dashboardData.totalSavings;
        dashboardData.income.splice(incomeIndex, 1);
        
        updateDashboardDisplay();
        updateIncomeList();
        updateMonthlyChart();
        saveDashboardData();
        
        console.log('Ingreso eliminado');
    }
}

function removeExpense(id) {
    const expenseIndex = dashboardData.expenses.findIndex(expense => expense.id === id);
    if (expenseIndex !== -1) {
        const removedExpense = dashboardData.expenses[expenseIndex];
        dashboardData.totalExpenses -= removedExpense.amount;
        dashboardData.balance = dashboardData.totalIncome - dashboardData.totalExpenses - dashboardData.totalSavings;
        dashboardData.expenses.splice(expenseIndex, 1);
        
        updateDashboardDisplay();
        updateExpenseList();
        updateMonthlyChart();
        saveDashboardData();
        
        console.log('Gasto eliminado');
    }
}

function removeSavings(id) {
    const savingsIndex = dashboardData.savings.findIndex(savings => savings.id === id);
    if (savingsIndex !== -1) {
        const removedSavings = dashboardData.savings[savingsIndex];
        dashboardData.totalSavings -= removedSavings.amount;
        dashboardData.balance = dashboardData.totalIncome - dashboardData.totalExpenses - dashboardData.totalSavings;
        dashboardData.savings.splice(savingsIndex, 1);
        
        updateDashboardDisplay();
        updateSavingsList();
        updateMonthlyChart();
        saveDashboardData();
        
        console.log('Ahorro eliminado');
    }
}

function createMonthlyChart() {
    const canvas = document.getElementById('monthly-chart');
    if (!canvas) return;
    
    // Destruir gráfico existente si existe
    if (monthlyChart) {
        monthlyChart.destroy();
        monthlyChart = null;
    }
    
    const ctx = canvas.getContext('2d');
    
    monthlyChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Ingresos', 'Gastos', 'Ahorros', 'Balance'],
            datasets: [{
                data: [dashboardData.totalIncome, dashboardData.totalExpenses, dashboardData.totalSavings, Math.max(0, dashboardData.balance)],
                backgroundColor: [
                    '#27ae60',  // Verde para ingresos
                    '#e74c3c',  // Rojo para gastos
                    '#f39c12',  // Naranja para ahorros
                    '#3498db'   // Azul para balance
                ],
                borderWidth: 2,
                borderColor: '#ffffff'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: {
                        padding: 20,
                        usePointStyle: true
                    }
                },
                title: {
                    display: true,
                    text: 'Resumen Financiero del Mes',
                    font: {
                        size: 16,
                        weight: 'bold'
                    }
                }
            }
        }
    });
}

function updateMonthlyChart() {
    if (monthlyChart) {
        monthlyChart.data.datasets[0].data = [
            dashboardData.totalIncome,
            dashboardData.totalExpenses,
            dashboardData.totalSavings,
            Math.max(0, dashboardData.balance)
        ];
        monthlyChart.update();
    }
}

function saveCurrentMonth() {
    if (dashboardData.income.length === 0 && dashboardData.expenses.length === 0 && dashboardData.savings.length === 0) {
        alert('No hay datos para guardar');
        return;
    }
    
    // Función para obtener datos del mes seleccionado
    function getSelectedMonthYear() {
        if (!currentSelectedMonth) {
            const now = new Date();
            return {
                month: now.getMonth() + 1,
                year: now.getFullYear()
            };
        }
        
        const [year, month] = currentSelectedMonth.split('-');
        return {
            month: parseInt(month),
            year: parseInt(year)
        };
    }
    
    function getMonthName(monthNumber) {
        const monthNames = [
            'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
            'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
        ];
        return monthNames[monthNumber - 1];
    }
    
    const selectedMonthYear = getSelectedMonthYear();
    const monthName = getMonthName(selectedMonthYear.month);
    
    const monthData = {
        id: Date.now(),
        month: selectedMonthYear.month,
        year: selectedMonthYear.year,
        monthName: monthName,
        fullDate: `${monthName} ${selectedMonthYear.year}`,
        income: [...dashboardData.income],
        expenses: [...dashboardData.expenses],
        savings: [...dashboardData.savings],
        totalIncome: dashboardData.totalIncome,
        totalExpenses: dashboardData.totalExpenses,
        totalSavings: dashboardData.totalSavings,
        balance: dashboardData.balance,
        savedDate: new Date().toISOString()
    };
    
    // Obtener datos existentes
    const existingData = JSON.parse(localStorage.getItem('financeData') || '{}');
    if (!existingData.savedMonths) {
        existingData.savedMonths = [];
    }
    
    // Verificar si ya existe un registro para este mes/año
    const existingIndex = existingData.savedMonths.findIndex(
        month => month.month === monthData.month && month.year === monthData.year
    );
    
    if (existingIndex !== -1) {
        // Confirmar sobrescritura
        if (confirm(`Ya existe un registro para ${monthData.fullDate}. ¿Deseas sobrescribirlo?`)) {
            existingData.savedMonths[existingIndex] = monthData;
        } else {
            return;
        }
    } else {
        existingData.savedMonths.push(monthData);
    }
    
    // Guardar datos actualizados
    localStorage.setItem('financeData', JSON.stringify(existingData));
    
    alert(`Mes guardado: ${monthData.fullDate}`);
}

function clearCurrentMonth() {
    if (confirm('¿Estás seguro de que deseas limpiar todos los datos del mes actual?')) {
        dashboardData = {
            income: [],
            expenses: [],
            savings: [],
            totalIncome: 0,
            totalExpenses: 0,
            totalSavings: 0,
            balance: 0
        };
        
        updateDashboardDisplay();
        updateIncomeList();
        updateExpenseList();
        updateSavingsList();
        updateMonthlyChart();
        saveDashboardData();
        
        console.log('Datos del mes limpiados');
    }
}

function loadDashboardData() {
    // Si hay un mes seleccionado, cargar datos de ese mes
    if (currentSelectedMonth) {
        loadMonthData(currentSelectedMonth);
    } else {
        // Mantener compatibilidad con el sistema anterior
        const existingData = JSON.parse(localStorage.getItem('financeData') || '{}');
        if (existingData.currentMonth) {
            dashboardData = { ...existingData.currentMonth };
            // Asegurar que existe la propiedad de ahorros
            if (!dashboardData.savings) {
                dashboardData.savings = [];
            }
            if (!dashboardData.totalSavings) {
                dashboardData.totalSavings = 0;
            }
        }
    }
}

function saveDashboardData() {
    // Guardar en el mes seleccionado
    if (currentSelectedMonth) {
        saveCurrentMonthToStorage();
    } else {
        // Mantener compatibilidad con el sistema anterior
        const existingData = JSON.parse(localStorage.getItem('financeData') || '{}');
        existingData.currentMonth = { ...dashboardData };
        localStorage.setItem('financeData', JSON.stringify(existingData));
    }
}

function loadMonthData(monthKey) {
    const existingData = JSON.parse(localStorage.getItem('financeData') || '{}');
    
    // Inicializar estructura de meses si no existe
    if (!existingData.monthlyData) {
        existingData.monthlyData = {};
    }
    
    // Cargar datos del mes específico o crear estructura vacía
    if (existingData.monthlyData[monthKey]) {
        dashboardData = { ...existingData.monthlyData[monthKey] };
    } else {
        dashboardData = {
            income: [],
            expenses: [],
            savings: [],
            totalIncome: 0,
            totalExpenses: 0,
            totalSavings: 0,
            balance: 0
        };
    }
    
    // Asegurar que existen todas las propiedades necesarias
    if (!dashboardData.savings) {
        dashboardData.savings = [];
    }
    if (!dashboardData.totalSavings) {
        dashboardData.totalSavings = 0;
    }
}

function saveCurrentMonthToStorage() {
    if (!currentSelectedMonth) return;
    
    const existingData = JSON.parse(localStorage.getItem('financeData') || '{}');
    
    // Inicializar estructura de meses si no existe
    if (!existingData.monthlyData) {
        existingData.monthlyData = {};
    }
    
    // Guardar datos del mes actual
    existingData.monthlyData[currentSelectedMonth] = { ...dashboardData };
    
    // También mantener compatibilidad con el sistema anterior
    existingData.currentMonth = { ...dashboardData };
    
    localStorage.setItem('financeData', JSON.stringify(existingData));
}

function loadDashboard() {
    loadDashboardData();
    updateDashboardDisplay();
    updateIncomeList();
    updateExpenseList();
    updateSavingsList();
    if (monthlyChart) {
        updateMonthlyChart();
    } else {
        createMonthlyChart();
    }
    
    // Configurar event listeners
    setupDashboardEventListeners();
}

function setupDashboardEventListeners() {
    // Event listener para agregar ingreso
    const addIncomeBtn = document.getElementById('add-income');
    if (addIncomeBtn) {
        addIncomeBtn.addEventListener('click', addIncome);
    }
    
    // Event listener para agregar gasto
    const addExpenseBtn = document.getElementById('add-expense');
    if (addExpenseBtn) {
        addExpenseBtn.addEventListener('click', addExpense);
    }
    
    // Event listener para guardar mes
    const saveMonthBtn = document.getElementById('save-month');
    if (saveMonthBtn) {
        saveMonthBtn.addEventListener('click', saveCurrentMonth);
    }
    
    // Event listener para limpiar mes
    const clearMonthBtn = document.getElementById('clear-month');
    if (clearMonthBtn) {
        clearMonthBtn.addEventListener('click', clearCurrentMonth);
    }
    
    // Event listener para reglas de presupuesto
    const budgetRulesBtn = document.getElementById('budget-rules');
    if (budgetRulesBtn) {
        budgetRulesBtn.addEventListener('click', showBudgetRulesModal);
    }
}

// Exponer funciones globalmente para uso en HTML
window.removeIncome = removeIncome;
window.removeExpense = removeExpense;
window.loadDashboard = loadDashboard;

// ============= SISTEMA DE REGLAS FINANCIERAS =============

// Reglas financieras disponibles
const FINANCIAL_RULES = {
    '50-30-20': {
        name: 'Regla 50/30/20',
        description: 'La regla más popular para principiantes. Ideal para quienes buscan equilibrio entre gastos y ahorro.',
        icon: '🌟',
        breakdown: [
            { category: 'Gastos Esenciales', percentage: 50, type: 'needs', color: '#e74c3c' },
            { category: 'Gastos Personales', percentage: 30, type: 'wants', color: '#f39c12' },
            { category: 'Ahorro', percentage: 20, type: 'savings', color: '#27ae60' }
        ],
        bestFor: 'Personas con gastos fijos moderados y que buscan un balance estable.'
    },
    '50-40-10': {
        name: 'Regla 50/40/10',
        description: 'Para quienes priorizan el disfrute presente. Permite más gastos personales con ahorro mínimo.',
        icon: '🎯',
        breakdown: [
            { category: 'Gastos Esenciales', percentage: 50, type: 'needs', color: '#e74c3c' },
            { category: 'Gastos Personales', percentage: 40, type: 'wants', color: '#f39c12' },
            { category: 'Ahorro', percentage: 10, type: 'savings', color: '#27ae60' }
        ],
        bestFor: 'Jóvenes profesionales con pocos gastos fijos y que priorizan experiencias.'
    },
    '60-10-10-20': {
        name: 'Regla 60/10/10/20',
        description: 'Para personas con gastos altos pero que buscan seguridad financiera. Enfoque en ahorro e inversión.',
        icon: '💎',
        breakdown: [
            { category: 'Gastos Esenciales', percentage: 60, type: 'needs', color: '#e74c3c' },
            { category: 'Gastos Personales', percentage: 10, type: 'wants', color: '#f39c12' },
            { category: 'Ahorro de Emergencia', percentage: 10, type: 'savings', color: '#27ae60' },
            { category: 'Inversiones', percentage: 20, type: 'investments', color: '#3498db' }
        ],
        bestFor: 'Personas con familia, gastos altos y que buscan construir patrimonio a largo plazo.'
    }
};

function analyzeUserProfile() {
    const totalIncome = dashboardData.totalIncome;
    const totalExpenses = dashboardData.totalExpenses;
    
    if (totalIncome === 0) {
        return {
            recommendedRule: '50-30-20',
            reason: 'Regla estándar recomendada para comenzar',
            expenseRatio: 0,
            savingsRate: 0
        };
    }
    
    const expenseRatio = (totalExpenses / totalIncome) * 100;
    const savingsRate = ((totalIncome - totalExpenses) / totalIncome) * 100;
    
    // Analizar gastos fijos vs variables
    const fixedExpenses = dashboardData.expenses.filter(e => e.type === 'fixed')
        .reduce((sum, e) => sum + e.amount, 0);
    const fixedExpenseRatio = totalIncome > 0 ? (fixedExpenses / totalIncome) * 100 : 0;
    
    let recommendedRule;
    let reason;
    
    if (fixedExpenseRatio > 55) {
        recommendedRule = '60-10-10-20';
        reason = 'Tienes gastos fijos altos. Esta regla te ayudará a manejarlos mientras construyes patrimonio.';
    } else if (savingsRate < 15 && expenseRatio > 85) {
        recommendedRule = '50-40-10';
        reason = 'Pareces priorizar gastos actuales. Esta regla te permite disfrutar más manteniendo ahorro básico.';
    } else {
        recommendedRule = '50-30-20';
        reason = 'Tienes un perfil financiero equilibrado. Esta es la regla más versátil y popular.';
    }
    
    return {
        recommendedRule,
        reason,
        expenseRatio: Math.round(expenseRatio),
        savingsRate: Math.round(savingsRate),
        fixedExpenseRatio: Math.round(fixedExpenseRatio)
    };
}

function showBudgetRulesModal() {
    const analysis = analyzeUserProfile();
    const recommendedRuleData = FINANCIAL_RULES[analysis.recommendedRule];
    
    // Función local para formatear moneda
    function formatCurrency(amount) {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(amount);
    }
    
    // Crear modal
    const modal = document.createElement('div');
    modal.className = 'budget-rules-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <div class="modal-header">
                <h2>¿Cómo dividir tu salario?</h2>
                <button class="close-modal" onclick="closeBudgetRulesModal()">&times;</button>
            </div>
            
            <div class="modal-body">
                <!-- Análisis personal -->
                <div class="personal-analysis">
                    <h3>Tu Perfil Financiero Actual</h3>
                    <div class="analysis-stats">
                        <div class="stat-box">
                            <div class="label">Ingresos Mensuales</div>
                            <div class="value">${formatCurrency(dashboardData.totalIncome)}</div>
                        </div>
                        <div class="stat-box">
                            <div class="label">Gastos Actuales</div>
                            <div class="value">${formatCurrency(dashboardData.totalExpenses)}</div>
                        </div>
                        <div class="stat-box">
                            <div class="label">% de Gastos</div>
                            <div class="value">${analysis.expenseRatio}%</div>
                        </div>
                        <div class="stat-box">
                            <div class="label">% de Ahorro</div>
                            <div class="value">${analysis.savingsRate}%</div>
                        </div>
                    </div>
                    <p><strong>💡 Recomendación:</strong> ${analysis.reason}</p>
                </div>
                
                <!-- Regla recomendada -->
                <div class="recommended-rule">
                    <div class="rule-card active">
                        <div class="rule-title">
                            ${recommendedRuleData.icon} ${recommendedRuleData.name}
                        </div>
                        <div class="rule-description">
                            ${recommendedRuleData.description}
                        </div>
                        <div class="rule-breakdown">
                            ${recommendedRuleData.breakdown.map(item => `
                                <div class="breakdown-item ${item.type}">
                                    <div class="percentage">${item.percentage}%</div>
                                    <div class="category">${item.category}</div>
                                    <div class="amount">${formatCurrency((dashboardData.totalIncome * item.percentage) / 100)}</div>
                                </div>
                            `).join('')}
                        </div>
                        <p style="margin-top: 1rem; font-size: 0.9rem; color: #666; font-style: italic;">
                            <strong>Ideal para:</strong> ${recommendedRuleData.bestFor}
                        </p>
                    </div>
                </div>
                
                <!-- Todas las reglas -->
                <h3 style="color: #2c3e50; margin: 2rem 0 1rem 0;">📊 Todas las Reglas Financieras</h3>
                <div class="financial-rules">
                    ${Object.entries(FINANCIAL_RULES).map(([key, rule]) => `
                        <div class="rule-card ${key === analysis.recommendedRule ? 'active' : ''}" onclick="selectRule('${key}')">
                            <div class="rule-title">
                                ${rule.icon} ${rule.name}
                            </div>
                            <div class="rule-description">
                                ${rule.description}
                            </div>
                            <div class="rule-breakdown">
                                ${rule.breakdown.map(item => `
                                    <div class="breakdown-item ${item.type}">
                                        <div class="percentage">${item.percentage}%</div>
                                        <div class="category">${item.category}</div>
                                        <div class="amount">${formatCurrency((dashboardData.totalIncome * item.percentage) / 100)}</div>
                                    </div>
                                `).join('')}
                            </div>
                        </div>
                    `).join('')}
                </div>
                
                <!-- Calculadora personalizada -->
                <div class="distribution-calculator">
                    <h3>Calculadora Personalizada</h3>
                    <div class="calculator-input">
                        <label>Ingresa tu salario mensual:</label>
                        <input type="number" id="custom-salary" placeholder="Ej: 25000" value="${dashboardData.totalIncome}" min="0" step="100">
                        <button onclick="calculateCustomDistribution()" class="btn-primary">Calcular</button>
                    </div>
                    <div id="custom-results" class="distribution-results">
                        ${recommendedRuleData.breakdown.map(item => `
                            <div class="result-item ${item.type}">
                                <div class="category-name">${item.category}</div>
                                <div class="category-amount">${formatCurrency((dashboardData.totalIncome * item.percentage) / 100)}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        </div>
    `;
    
    document.body.appendChild(modal);
    modal.style.display = 'block';
    
    // Agregar evento para cerrar haciendo click fuera del modal
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeBudgetRulesModal();
        }
    });
    
    // Prevenir scroll del body cuando el modal está abierto
    document.body.style.overflow = 'hidden';
}

function closeBudgetRulesModal() {
    const modal = document.querySelector('.budget-rules-modal');
    if (modal) {
        modal.remove();
        // Restaurar scroll del body
        document.body.style.overflow = 'auto';
    }
}

function selectRule(ruleKey) {
    const selectedRule = FINANCIAL_RULES[ruleKey];
    const salary = parseFloat(document.getElementById('custom-salary').value) || dashboardData.totalIncome;
    
    // Función local para formatear moneda
    function formatCurrency(amount) {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(amount);
    }
    
    // Actualizar la calculadora con la regla seleccionada
    const resultsContainer = document.getElementById('custom-results');
    resultsContainer.innerHTML = selectedRule.breakdown.map(item => `
        <div class="result-item ${item.type}">
            <div class="category-name">${item.category}</div>
            <div class="category-amount">${formatCurrency((salary * item.percentage) / 100)}</div>
        </div>
    `).join('');
    
    // Actualizar UI para mostrar regla seleccionada
    document.querySelectorAll('.rule-card').forEach(card => {
        card.classList.remove('active');
    });
    event.target.closest('.rule-card').classList.add('active');
}

function calculateCustomDistribution() {
    const salary = parseFloat(document.getElementById('custom-salary').value);
    
    if (!salary || salary <= 0) {
        alert('Por favor ingresa un salario válido');
        return;
    }
    
    // Encontrar la regla activa
    const activeRuleCard = document.querySelector('.rule-card.active');
    let activeRuleKey = '50-30-20'; // default
    
    // Determinar qué regla está activa basándose en el título
    Object.entries(FINANCIAL_RULES).forEach(([key, rule]) => {
        if (activeRuleCard && activeRuleCard.textContent.includes(rule.name)) {
            activeRuleKey = key;
        }
    });
    
    const selectedRule = FINANCIAL_RULES[activeRuleKey];
    
    // Función local para formatear moneda
    function formatCurrency(amount) {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(amount);
    }
    
    // Actualizar resultados
    const resultsContainer = document.getElementById('custom-results');
    resultsContainer.innerHTML = selectedRule.breakdown.map(item => `
        <div class="result-item ${item.type}">
            <div class="category-name">${item.category}</div>
            <div class="category-amount">${formatCurrency((salary * item.percentage) / 100)}</div>
        </div>
    `).join('');
}

// Exponer funciones globalmente
window.closeBudgetRulesModal = closeBudgetRulesModal;
window.selectRule = selectRule;
window.calculateCustomDistribution = calculateCustomDistribution;