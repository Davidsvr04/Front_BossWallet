// Simulaciones - Calculadora de préstamos y análisis financiero
let simulationData = {
    totalDebt: 0,
    loanAmount: 0,
    interestRate: 0,
    loanTerm: 0,
    monthlyPayment: 0,
    totalPayment: 0,
    totalInterest: 0,
    isViable: false,
    viabilityReason: ''
};

// Función para obtener las deudas reales del sistema
function getCurrentDebtsData() {
    const existingData = JSON.parse(localStorage.getItem('financeData') || '{}');
    if (existingData.debts && existingData.debts.debts) {
        const debts = existingData.debts.debts;
        const totalDebt = debts.reduce((sum, debt) => sum + debt.totalAmount, 0);
        const totalRemaining = debts.reduce((sum, debt) => sum + debt.remainingAmount, 0);
        const debtCount = debts.length;
        
        return {
            totalDebt,
            totalRemaining,
            debtCount,
            debts
        };
    }
    
    return {
        totalDebt: 0,
        totalRemaining: 0,
        debtCount: 0,
        debts: []
    };
}

// Función para actualizar la visualización de deudas en simulaciones
function updateDebtsSummaryInSimulation() {
    const debtsData = getCurrentDebtsData();
    
    // Función simple para formatear moneda
    function formatCurrency(amount) {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(amount);
    }
    
    const totalDebtEl = document.getElementById('sim-total-debt');
    const remainingDebtEl = document.getElementById('sim-remaining-debt');
    const debtCountEl = document.getElementById('sim-debt-count');
    
    if (totalDebtEl) totalDebtEl.textContent = formatCurrency(debtsData.totalDebt);
    if (remainingDebtEl) remainingDebtEl.textContent = formatCurrency(debtsData.totalRemaining);
    if (debtCountEl) debtCountEl.textContent = debtsData.debtCount.toString();
    
    return debtsData;
}

// Función para cargar la vista de simulación
function loadSimulationView() {
    console.log('Cargando vista de simulación...');
    
    // Actualizar los datos de deuda automáticamente al cargar la vista
    updateDebtsSummaryInSimulation();
    
    // Limpiar formulario de simulación
    const form = document.querySelector('.simulation-inputs');
    if (form) {
        const inputs = form.querySelectorAll('input');
        inputs.forEach(input => {
            if (input.id !== 'current-funds') { // Mantener fondos actuales si ya están llenos
                input.value = '';
            }
        });
    }
    
    // Limpiar resultados previos
    const resultsContainer = document.querySelector('.simulation-results');
    if (resultsContainer) {
        resultsContainer.style.display = 'none';
    }
    
    // Restablecer datos de simulación
    simulationData = {
        totalDebt: 0,
        loanAmount: 0,
        interestRate: 0,
        loanTerm: 0,
        monthlyPayment: 0,
        totalPayment: 0,
        totalInterest: 0,
        isViable: false,
        viabilityReason: ''
    };
}

document.addEventListener('DOMContentLoaded', () => {
    setupSimulationEvents();
});

function setupSimulationEvents() {
    const simulateBtn = document.getElementById('simulate-loan');
    if (simulateBtn) {
        simulateBtn.addEventListener('click', simulateLoan);
    }
    
    // Eventos para validación en tiempo real
    const inputs = [
        'current-funds',
        'loan-amount',
        'interest-rate',
        'loan-term'
    ];
    
    inputs.forEach(inputId => {
        const input = document.getElementById(inputId);
        if (input) {
            input.addEventListener('input', validateSimulationInputs);
        }
    });
}

function validateSimulationInputs() {
    const currentFunds = parseFloat(document.getElementById('current-funds')?.value || 0);
    const loanAmount = parseFloat(document.getElementById('loan-amount')?.value || 0);
    const interestRate = parseFloat(document.getElementById('interest-rate')?.value || 0);
    const loanTerm = parseInt(document.getElementById('loan-term')?.value || 0);
    
    const simulateBtn = document.getElementById('simulate-loan');
    if (simulateBtn) {
        const isValid = currentFunds >= 0 && loanAmount > 0 && 
                       interestRate >= 0 && loanTerm > 0;
        simulateBtn.disabled = !isValid;
        simulateBtn.style.opacity = isValid ? '1' : '0.5';
    }
}

function simulateLoan() {
    // Actualizar y obtener las deudas reales del sistema
    const debtsData = updateDebtsSummaryInSimulation();
    
    // Obtener valores de entrada
    const loanAmount = parseFloat(document.getElementById('loan-amount')?.value || 0);
    const interestRate = parseFloat(document.getElementById('interest-rate')?.value || 0);
    const loanTerm = parseInt(document.getElementById('loan-term')?.value || 0);
    
    // Usar las deudas reales del sistema
    const totalDebt = debtsData.totalRemaining;
    
    // Validar entradas
    if (!validateLoanInputs(totalDebt, loanAmount, interestRate, loanTerm)) {
        return;
    }
    
    // Actualizar datos de simulación
    simulationData.totalDebt = totalDebt;
    simulationData.loanAmount = loanAmount;
    simulationData.interestRate = interestRate;
    simulationData.loanTerm = loanTerm;
    
    // Realizar cálculos
    calculateLoanDetails();
    
    // Actualizar UI
    updateSimulationResults();
    createAmortizationTable();
    
    // Mostrar consejos
    showFinancialAdvice();
    
    // Guardar simulación
    saveSimulation();
    
    window.financeApp.showNotification('Simulación completada', 'success');
}

function validateLoanInputs(totalDebt, loanAmount, interestRate, loanTerm) {
    if (loanAmount <= 0) {
        alert('El monto del préstamo debe ser mayor a 0');
        document.getElementById('loan-amount')?.focus();
        return false;
    }
    
    if (interestRate < 0 || interestRate > 100) {
        alert('La tasa de interés debe estar entre 0% y 100%');
        document.getElementById('interest-rate')?.focus();
        return false;
    }
    
    if (loanTerm <= 0) {
        alert('El plazo del préstamo debe ser mayor a 0 meses');
        document.getElementById('loan-term')?.focus();
        return false;
    }
    
    return true;
}

function calculateLoanDetails() {
    const { loanAmount, interestRate, loanTerm } = simulationData;
    
    // Calcular pago mensual usando la fórmula de amortización
    const monthlyRate = interestRate / 100 / 12;
    
    if (monthlyRate === 0) {
        // Si no hay interés
        simulationData.monthlyPayment = loanAmount / loanTerm;
    } else {
        // Fórmula de amortización: PMT = P * [r(1+r)^n] / [(1+r)^n - 1]
        const denominator = Math.pow(1 + monthlyRate, loanTerm) - 1;
        const numerator = monthlyRate * Math.pow(1 + monthlyRate, loanTerm);
        simulationData.monthlyPayment = loanAmount * (numerator / denominator);
    }
    
    // Calcular totales
    simulationData.totalPayment = simulationData.monthlyPayment * loanTerm;
    simulationData.totalInterest = simulationData.totalPayment - loanAmount;
    
    // Evaluar viabilidad
    evaluateLoanViability();
}

function evaluateLoanViability() {
    const { monthlyPayment, totalDebt, loanAmount, interestRate, loanTerm, totalInterest } = simulationData;
    
    // Función simple para formatear moneda
    function formatCurrency(amount) {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(amount);
    }
    
    // Criterios de viabilidad más específicos y útiles
    let viable = true;
    let reason = '';
    
    // 1. Verificar si el interés es excesivo (más del 50% del monto prestado)
    if (totalInterest > (loanAmount * 0.5)) {
        viable = false;
        reason = `Los intereses totales (${formatCurrency(totalInterest)}) representan más del 50% del préstamo. Busca mejores opciones de financiamiento o reduce el plazo.`;
    }
    // 2. Verificar si la tasa de interés anual es muy alta (más del 30%)
    else if (interestRate > 30) {
        viable = false;
        reason = `La tasa de interés del ${interestRate}% anual es excesivamente alta. Las tasas normales están entre 8% y 25% anual según el tipo de préstamo.`;
    }
    // 3. Verificar si el pago mensual es muy alto en relación al monto (plazo muy corto)
    else if (monthlyPayment > (loanAmount * 0.15)) {
        viable = false;
        reason = `El pago mensual (${formatCurrency(monthlyPayment)}) es muy alto para el monto solicitado. Considera un plazo más largo para reducir la cuota.`;
    }
    // 4. Verificar si el plazo es excesivamente largo (más de 10 años para préstamos personales)
    else if (loanTerm > 120) {
        viable = 'risky';
        reason = `Un plazo de ${Math.round(loanTerm/12)} años es muy largo. Aunque la cuota sea baja, pagarás ${formatCurrency(totalInterest)} en intereses.`;
    }
    // 5. Verificar si el monto es muy pequeño para el impacto en deudas
    else if (totalDebt > 0 && loanAmount < (totalDebt * 0.3)) {
        viable = 'risky';
        reason = `El préstamo solo cubriría el ${Math.round((loanAmount/totalDebt)*100)}% de tus deudas actuales (${formatCurrency(totalDebt)}). Considera un monto mayor para mayor impacto.`;
    }
    // 6. Verificar si la tasa está en el rango alto pero aceptable
    else if (interestRate > 20) {
        viable = 'risky';
        reason = `La tasa del ${interestRate}% anual está alta. Compara con otras opciones antes de decidir. Total en intereses: ${formatCurrency(totalInterest)}.`;
    }
    // 7. Si todo está bien
    else {
        if (totalDebt > 0 && loanAmount >= totalDebt) {
            reason = `Excelente: El préstamo puede cubrir todas tus deudas. Pago mensual manejable de ${formatCurrency(monthlyPayment)} y tasa razonable del ${interestRate}%.`;
        } else {
            reason = `El préstamo tiene condiciones aceptables: pago mensual de ${formatCurrency(monthlyPayment)} y tasa del ${interestRate}%. Total en intereses: ${formatCurrency(totalInterest)}.`;
        }
    }
    
    simulationData.isViable = viable;
    simulationData.viabilityReason = reason;
}

function updateSimulationResults() {
    const elements = {
        'monthly-payment': simulationData.monthlyPayment,
        'total-payment': simulationData.totalPayment,
        'total-interest': simulationData.totalInterest
    };
    
    // Actualizar valores
    Object.entries(elements).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = window.financeApp.formatCurrency(value);
            
            // Añadir clases CSS según el tipo de resultado
            element.className = '';
            if (id === 'total-interest') {
                element.className = value > simulationData.loanAmount * 0.2 ? 'warning' : '';
            }
        }
    });
    
    // Actualizar indicador de viabilidad con razón específica
    const viabilityElement = document.getElementById('loan-viability');
    if (viabilityElement) {
        let viabilityClass = '';
        let viabilityText = '';
        
        if (simulationData.isViable === true) {
            viabilityClass = 'viable';
            viabilityText = '✅ Viable';
        } else if (simulationData.isViable === 'risky') {
            viabilityClass = 'risky';
            viabilityText = '⚠️ Riesgoso';
        } else {
            viabilityClass = 'not-viable';
            viabilityText = '❌ No Viable';
        }
        
        viabilityElement.innerHTML = `
            <span class="viability-indicator ${viabilityClass}">${viabilityText}</span>
            <div class="viability-reason">${simulationData.viabilityReason}</div>
        `;
    }
    
    // Actualizar análisis de pago de deudas
    updateDebtPaymentAnalysis();
}

function updateDebtPaymentAnalysis() {
    const debtsData = getCurrentDebtsData();
    const loanAmount = simulationData.loanAmount;
    
    const analysisSection = document.getElementById('debt-payment-analysis');
    const summaryElement = document.getElementById('debt-payment-summary');
    const payableDebtsElement = document.getElementById('payable-debts');
    const remainingLoanElement = document.getElementById('remaining-loan-amount');
    
    if (!analysisSection || !summaryElement || !payableDebtsElement || !remainingLoanElement) {
        return;
    }
    
    // Solo mostrar si hay monto de préstamo y deudas
    if (loanAmount <= 0 || debtsData.debts.length === 0) {
        analysisSection.style.display = 'none';
        return;
    }
    
    analysisSection.style.display = 'block';
    
    // Ordenar deudas por monto restante (menores primero para optimizar pago)
    const sortedDebts = [...debtsData.debts].sort((a, b) => a.remainingAmount - b.remainingAmount);
    
    // Calcular qué deudas se pueden pagar
    let remainingLoanAmount = loanAmount;
    const payableDebts = [];
    
    sortedDebts.forEach(debt => {
        if (remainingLoanAmount >= debt.remainingAmount) {
            payableDebts.push(debt);
            remainingLoanAmount -= debt.remainingAmount;
        }
    });
    
    // Actualizar resumen
    const totalDebtsToPay = payableDebts.reduce((sum, debt) => sum + debt.remainingAmount, 0);
    const debtCount = payableDebts.length;
    
    // Función simple para formatear moneda
    function formatCurrency(amount) {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(amount);
    }
    
    if (debtCount === 0) {
        summaryElement.textContent = `Con ${formatCurrency(loanAmount)} no podrías liquidar completamente ninguna de tus deudas actuales.`;
    } else if (debtCount === debtsData.debts.length) {
        summaryElement.textContent = `¡Excelente! Con ${formatCurrency(loanAmount)} podrías liquidar TODAS tus deudas (${debtCount} deudas) y quedarías libre de deudas.`;
    } else {
        summaryElement.textContent = `Con ${formatCurrency(loanAmount)} podrías liquidar ${debtCount} de ${debtsData.debts.length} deudas, ahorrando en intereses futuros.`;
    }
    
    // Actualizar lista de deudas pagables
    if (payableDebts.length === 0) {
        payableDebtsElement.innerHTML = '<li class="no-debts-message">No se pueden liquidar deudas completas con este monto. Considera usar el préstamo para abonos parciales.</li>';
    } else {
        payableDebtsElement.innerHTML = payableDebts.map(debt => {
            const debtTypeIcons = {
                'credit-card': '💳',
                'personal-loan': '🏦',
                'mortgage': '🏠',
                'car-loan': '🚗',
                'other': '💼'
            };
            
            const icon = debtTypeIcons[debt.type] || '💼';
            
            return `
                <li>
                    <span class="debt-name">${icon} ${debt.name}</span>
                    <span class="debt-amount">${formatCurrency(debt.remainingAmount)}</span>
                </li>
            `;
        }).join('');
    }
    
    // Actualizar monto restante del préstamo
    remainingLoanElement.querySelector('span').textContent = formatCurrency(remainingLoanAmount);
    
    // Agregar consejos según el escenario
    addDebtPaymentAdvice(payableDebts, debtsData.debts, remainingLoanAmount, totalDebtsToPay);
}

function addDebtPaymentAdvice(payableDebts, allDebts, remainingLoan, totalPaid) {
    // Esta función se puede expandir para agregar consejos específicos
    console.log(`Análisis de deudas: ${payableDebts.length} deudas pagables, $${remainingLoan} restante del préstamo`);
}

function createAmortizationTable() {
    const container = document.getElementById('amortization-table');
    if (!container) return;
    
    const { loanAmount, monthlyPayment, interestRate, loanTerm } = simulationData;
    const monthlyRate = interestRate / 100 / 12;
    
    let balance = loanAmount;
    let tableHTML = `
        <div class="amortization-table">
            <table>
                <thead>
                    <tr>
                        <th>Mes</th>
                        <th>Pago</th>
                        <th>Interés</th>
                        <th>Capital</th>
                        <th>Balance</th>
                    </tr>
                </thead>
                <tbody>
    `;
    
    for (let month = 1; month <= Math.min(loanTerm, 24); month++) { // Mostrar máximo 24 meses
        const interestPayment = balance * monthlyRate;
        const principalPayment = monthlyPayment - interestPayment;
        balance -= principalPayment;
        
        tableHTML += `
            <tr>
                <td>${month}</td>
                <td>${window.financeApp.formatCurrency(monthlyPayment)}</td>
                <td>${window.financeApp.formatCurrency(interestPayment)}</td>
                <td>${window.financeApp.formatCurrency(principalPayment)}</td>
                <td>${window.financeApp.formatCurrency(Math.max(0, balance))}</td>
            </tr>
        `;
    }
    
    if (loanTerm > 24) {
        tableHTML += `
            <tr style="font-style: italic; background: #f8f9fa;">
                <td colspan="5">... y ${loanTerm - 24} meses más</td>
            </tr>
        `;
    }
    
    tableHTML += `
                </tbody>
            </table>
        </div>
    `;
    
    container.innerHTML = tableHTML;
}

function showFinancialAdvice() {
    // Crear sección de consejos si no existe
    let adviceSection = document.querySelector('.advice-section');
    if (!adviceSection) {
        adviceSection = document.createElement('div');
        adviceSection.className = 'advice-section';
        
        const simulationResults = document.getElementById('simulation-results');
        if (simulationResults && simulationResults.parentNode) {
            simulationResults.parentNode.insertBefore(adviceSection, simulationResults.nextSibling);
        }
    }
    
    const advice = generateFinancialAdvice();
    
    adviceSection.innerHTML = `
        <h4>💡 Consejos Financieros</h4>
        <ul class="advice-list">
            ${advice.map(item => `<li class="${item.type}">${item.text}</li>`).join('')}
        </ul>
    `;
}

function generateFinancialAdvice() {
    const advice = [];
    const { monthlyPayment, totalInterest, loanAmount, remainingAfterDebt, isViable } = simulationData;
    
    // Consejos basados en la viabilidad
    if (isViable === true) {
        advice.push({
            type: 'success',
            text: 'El préstamo es viable. Asegúrate de mantener un presupuesto disciplinado.'
        });
    } else if (isViable === 'risky') {
        advice.push({
            type: 'warning',
            text: 'El préstamo es riesgoso. Considera reducir el monto o aumentar el plazo.'
        });
    } else {
        advice.push({
            type: 'warning',
            text: 'El préstamo no es recomendable en las condiciones actuales.'
        });
    }
    
    // Consejos sobre intereses
    if (totalInterest > loanAmount * 0.3) {
        advice.push({
            type: 'warning',
            text: 'Los intereses son altos. Busca opciones con mejores tasas.'
        });
    }
    
    // Consejos sobre el dinero restante
    if (remainingAfterDebt < monthlyPayment * 3) {
        advice.push({
            type: 'warning',
            text: 'Quedarás con poco dinero disponible. Considera mantener un fondo de emergencia.'
        });
    }
    
    // Consejos generales
    advice.push({
        type: '',
        text: 'Siempre compara diferentes opciones de préstamo antes de decidir.'
    });
    
    advice.push({
        type: '',
        text: 'Considera hacer pagos adicionales para reducir el tiempo del préstamo.'
    });
    
    return advice;
}

function saveSimulation() {
    const simulationRecord = {
        id: Date.now(),
        date: new Date().toISOString(),
        ...simulationData,
        scenario: `Préstamo de ${window.financeApp.formatCurrency(simulationData.loanAmount)} a ${simulationData.loanTerm} meses`
    };
    
    const existingData = JSON.parse(localStorage.getItem('financeData') || '{}');
    if (!existingData.simulations) {
        existingData.simulations = [];
    }
    
    existingData.simulations.push(simulationRecord);
    
    // Mantener solo las últimas 10 simulaciones
    if (existingData.simulations.length > 10) {
        existingData.simulations = existingData.simulations.slice(-10);
    }
    
    localStorage.setItem('financeData', JSON.stringify(existingData));
}

function loadSimulationView() {
    // Cargar valores por defecto o últimos valores usados
    const existingData = JSON.parse(localStorage.getItem('financeData') || '{}');
    const lastSimulation = existingData.simulations?.[existingData.simulations.length - 1];
    
    if (lastSimulation) {
        document.getElementById('current-funds').value = lastSimulation.currentFunds || '';
        document.getElementById('total-debt').value = lastSimulation.totalDebt || '';
        document.getElementById('loan-amount').value = lastSimulation.loanAmount || '';
        document.getElementById('interest-rate').value = lastSimulation.interestRate || '';
        document.getElementById('loan-term').value = lastSimulation.loanTerm || '';
    }
    
    validateSimulationInputs();
}

// Exponer funciones globalmente
window.loadSimulationView = loadSimulationView;