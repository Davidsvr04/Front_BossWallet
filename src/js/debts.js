// Gestión de Deudas - JavaScript
let debtsData = {
    debts: [],
    totalDebt: 0,
    totalPaid: 0,
    totalRemaining: 0
};

let currentDebtId = null;

// Cargar datos de deudas
function loadDebtsData() {
    const existingData = JSON.parse(localStorage.getItem('financeData') || '{}');
    if (existingData.debts) {
        debtsData = { ...existingData.debts };
        calculateDebtTotals();
    }
}

// Guardar datos de deudas
function saveDebtsData() {
    const existingData = JSON.parse(localStorage.getItem('financeData') || '{}');
    existingData.debts = { ...debtsData };
    localStorage.setItem('financeData', JSON.stringify(existingData));
}

// Calcular totales de deudas
function calculateDebtTotals() {
    debtsData.totalDebt = debtsData.debts.reduce((sum, debt) => sum + debt.totalAmount, 0);
    debtsData.totalPaid = debtsData.debts.reduce((sum, debt) => sum + debt.paidAmount, 0);
    debtsData.totalRemaining = debtsData.totalDebt - debtsData.totalPaid;
}

// Agregar nueva deuda
function addDebt() {
    const nameInput = document.getElementById('debt-name');
    const totalInput = document.getElementById('debt-total');
    const interestInput = document.getElementById('debt-interest');
    const dateInput = document.getElementById('debt-start-date');
    const typeSelect = document.getElementById('debt-type');
    
    const name = nameInput.value.trim();
    const totalAmount = parseFloat(totalInput.value);
    const interestRate = parseFloat(interestInput.value) || 0;
    const startDate = dateInput.value;
    const type = typeSelect.value;
    
    // Validaciones
    if (!name) {
        alert('Por favor ingresa el nombre de la deuda');
        return;
    }
    
    if (!totalAmount || totalAmount <= 0) {
        alert('Por favor ingresa un monto válido');
        return;
    }
    
    if (!startDate) {
        alert('Por favor selecciona la fecha de inicio');
        return;
    }
    
    // Crear nueva deuda
    const newDebt = {
        id: Date.now(),
        name: name,
        totalAmount: totalAmount,
        paidAmount: 0,
        remainingAmount: totalAmount,
        interestRate: interestRate,
        startDate: startDate,
        type: type,
        payments: [],
        createdDate: new Date().toISOString()
    };
    
    // Agregar a los datos
    debtsData.debts.push(newDebt);
    calculateDebtTotals();
    
    // Actualizar UI
    updateDebtsDisplay();
    updateDebtsList();
    
    // Limpiar formulario
    nameInput.value = '';
    totalInput.value = '';
    interestInput.value = '';
    dateInput.value = '';
    typeSelect.value = 'credit-card';
    
    // Guardar datos
    saveDebtsData();
    
    console.log('Deuda agregada:', name);
}

// Actualizar visualización de resumen
function updateDebtsDisplay() {
    // Función simple para formatear moneda
    function formatCurrency(amount) {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(amount);
    }
    
    // Actualizar tarjetas de resumen
    const totalDebtEl = document.getElementById('total-debt');
    const totalPaidEl = document.getElementById('total-paid');
    const totalRemainingEl = document.getElementById('total-remaining');
    const debtProgressEl = document.getElementById('debt-progress');
    
    if (totalDebtEl) totalDebtEl.textContent = formatCurrency(debtsData.totalDebt);
    if (totalPaidEl) totalPaidEl.textContent = formatCurrency(debtsData.totalPaid);
    if (totalRemainingEl) totalRemainingEl.textContent = formatCurrency(debtsData.totalRemaining);
    
    // Calcular progreso
    const progress = debtsData.totalDebt > 0 ? (debtsData.totalPaid / debtsData.totalDebt) * 100 : 0;
    if (debtProgressEl) debtProgressEl.textContent = `${Math.round(progress)}%`;
}

// Actualizar lista de deudas
function updateDebtsList() {
    const debtsList = document.getElementById('debt-list');
    if (!debtsList) return;
    
    // Función simple para formatear moneda
    function formatCurrency(amount) {
        return new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(amount);
    }
    
    // Función para obtener el emoji del tipo de deuda
    function getDebtTypeIcon(type) {
        const icons = {
            'credit-card': '💳',
            'personal-loan': '💰',
            'mortgage': '🏠',
            'car-loan': '🚗',
            'other': '📄'
        };
        return icons[type] || '📄';
    }
    
    // Función para obtener el nombre del tipo de deuda
    function getDebtTypeName(type) {
        const names = {
            'credit-card': 'Tarjeta de Crédito',
            'personal-loan': 'Préstamo Personal',
            'mortgage': 'Hipoteca',
            'car-loan': 'Crédito Automotriz',
            'other': 'Otro'
        };
        return names[type] || 'Otro';
    }
    
    if (debtsData.debts.length === 0) {
        debtsList.innerHTML = `
            <div class="empty-debts">
                <h3>No tienes deudas registradas</h3>
                <p>¡Perfecto! Mantén tus finanzas saludables o agrega una deuda para comenzar a hacer seguimiento.</p>
            </div>
        `;
        return;
    }
    
    debtsList.innerHTML = debtsData.debts.map(debt => {
        const progress = debt.totalAmount > 0 ? (debt.paidAmount / debt.totalAmount) * 100 : 0;
        
        return `
            <div class="debt-item">
                <div class="debt-header" onclick="toggleDebtDetails(${debt.id})">
                    <div class="debt-info">
                        <div class="debt-name">
                            ${getDebtTypeIcon(debt.type)} ${debt.name}
                            <span class="debt-type-badge">${getDebtTypeName(debt.type)}</span>
                        </div>
                        <div class="debt-amounts">
                            <div class="amount-info">
                                <div class="amount-label">Total</div>
                                <div class="amount-value total">${formatCurrency(debt.totalAmount)}</div>
                            </div>
                            <div class="amount-info">
                                <div class="amount-label">Pagado</div>
                                <div class="amount-value paid">${formatCurrency(debt.paidAmount)}</div>
                            </div>
                            <div class="amount-info">
                                <div class="amount-label">Restante</div>
                                <div class="amount-value remaining">${formatCurrency(debt.remainingAmount)}</div>
                            </div>
                        </div>
                        <div class="debt-progress-bar">
                            <div class="debt-progress-fill" style="width: ${progress}%"></div>
                        </div>
                    </div>
                    <div class="debt-actions">
                        <button class="btn-pay" onclick="event.stopPropagation(); openPaymentModal(${debt.id})">💰 Pagar</button>
                        <button class="btn-details" onclick="event.stopPropagation(); toggleDebtDetails(${debt.id})">📊 Detalles</button>
                        <button class="btn-delete" onclick="event.stopPropagation(); deleteDebt(${debt.id})">🗑️</button>
                    </div>
                </div>
                <div id="debt-details-${debt.id}" class="debt-details">
                    <div class="debt-stats">
                        <div class="stat-item">
                            <div class="label">Progreso</div>
                            <div class="value">${Math.round(progress)}%</div>
                        </div>
                        <div class="stat-item">
                            <div class="label">Tasa de Interés</div>
                            <div class="value">${debt.interestRate}%</div>
                        </div>
                        <div class="stat-item">
                            <div class="label">Fecha Inicio</div>
                            <div class="value">${new Date(debt.startDate).toLocaleDateString('es-MX')}</div>
                        </div>
                        <div class="stat-item">
                            <div class="label">Pagos Realizados</div>
                            <div class="value">${debt.payments.length}</div>
                        </div>
                    </div>
                    
                    <div class="payment-history">
                        <h4>Historial de Pagos</h4>
                        <div class="payment-list">
                            ${debt.payments.length > 0 ? debt.payments.map(payment => `
                                <div class="payment-item">
                                    <div>
                                        <div class="payment-date">${new Date(payment.date).toLocaleDateString('es-MX')}</div>
                                        ${payment.note ? `<div class="payment-note">${payment.note}</div>` : ''}
                                    </div>
                                    <div class="payment-amount">${formatCurrency(payment.amount)}</div>
                                </div>
                            `).join('') : '<p style="text-align: center; color: #6c757d; font-style: italic;">No hay pagos registrados</p>'}
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Alternar detalles de deuda
function toggleDebtDetails(debtId) {
    const detailsElement = document.getElementById(`debt-details-${debtId}`);
    if (detailsElement) {
        detailsElement.classList.toggle('expanded');
    }
}

// Abrir modal de pago
function openPaymentModal(debtId) {
    const debt = debtsData.debts.find(d => d.id === debtId);
    if (!debt) return;
    
    currentDebtId = debtId;
    
    const modal = document.getElementById('payment-modal');
    const title = document.getElementById('payment-modal-title');
    
    title.textContent = `Registrar Pago - ${debt.name}`;
    
    // Limpiar formulario
    document.getElementById('payment-amount').value = '';
    document.getElementById('payment-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('payment-note').value = '';
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
}

// Cerrar modal de pago
function closePaymentModal() {
    const modal = document.getElementById('payment-modal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    currentDebtId = null;
}

// Registrar pago
function registerPayment() {
    if (!currentDebtId) return;
    
    const amountInput = document.getElementById('payment-amount');
    const dateInput = document.getElementById('payment-date');
    const noteInput = document.getElementById('payment-note');
    
    const amount = parseFloat(amountInput.value);
    const date = dateInput.value;
    const note = noteInput.value.trim();
    
    // Validaciones
    if (!amount || amount <= 0) {
        alert('Por favor ingresa un monto válido');
        return;
    }
    
    if (!date) {
        alert('Por favor selecciona una fecha');
        return;
    }
    
    // Encontrar la deuda
    const debtIndex = debtsData.debts.findIndex(d => d.id === currentDebtId);
    if (debtIndex === -1) return;
    
    const debt = debtsData.debts[debtIndex];
    
    // Validar que no se pague más de lo que debe
    if (amount > debt.remainingAmount) {
        alert(`El monto no puede ser mayor al saldo restante: ${new Intl.NumberFormat('es-MX', {
            style: 'currency',
            currency: 'MXN'
        }).format(debt.remainingAmount)}`);
        return;
    }
    
    // Crear nuevo pago
    const newPayment = {
        id: Date.now(),
        amount: amount,
        date: date,
        note: note || '',
        timestamp: new Date().toISOString()
    };
    
    // Actualizar deuda
    debt.payments.push(newPayment);
    debt.paidAmount += amount;
    debt.remainingAmount = debt.totalAmount - debt.paidAmount;
    
    // Recalcular totales
    calculateDebtTotals();
    
    // Actualizar UI
    updateDebtsDisplay();
    updateDebtsList();
    
    // Guardar datos
    saveDebtsData();
    
    // Cerrar modal
    closePaymentModal();
    
    console.log('Pago registrado:', amount);
}

// Eliminar deuda
function deleteDebt(debtId) {
    const debt = debtsData.debts.find(d => d.id === debtId);
    if (!debt) return;
    
    if (confirm(`¿Estás seguro de que quieres eliminar la deuda "${debt.name}"? Esta acción no se puede deshacer.`)) {
        debtsData.debts = debtsData.debts.filter(d => d.id !== debtId);
        calculateDebtTotals();
        updateDebtsDisplay();
        updateDebtsList();
        saveDebtsData();
        
        console.log('Deuda eliminada:', debt.name);
    }
}

// Configurar event listeners
function setupDebtsEventListeners() {
    // Event listener para agregar deuda
    const addDebtBtn = document.getElementById('add-debt');
    if (addDebtBtn) {
        addDebtBtn.addEventListener('click', addDebt);
    }
    
    // Event listener para registrar pago
    const addPaymentBtn = document.getElementById('add-payment');
    if (addPaymentBtn) {
        addPaymentBtn.addEventListener('click', registerPayment);
    }
    
    // Event listener para cerrar modal con Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closePaymentModal();
        }
    });
    
    // Event listener para click fuera del modal
    const modal = document.getElementById('payment-modal');
    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closePaymentModal();
            }
        });
    }
}

// Cargar sección de deudas
function loadDebts() {
    loadDebtsData();
    updateDebtsDisplay();
    updateDebtsList();
    setupDebtsEventListeners();
}

// Exponer funciones globalmente
window.loadDebts = loadDebts;
window.toggleDebtDetails = toggleDebtDetails;
window.openPaymentModal = openPaymentModal;
window.closePaymentModal = closePaymentModal;
window.deleteDebt = deleteDebt;
