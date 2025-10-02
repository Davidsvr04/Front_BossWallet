// Gestor de Finanzas Personales - Aplicación Principal
document.addEventListener('DOMContentLoaded', () => {
    // Verificar autenticación antes de inicializar la aplicación
    if (!checkAuthentication()) {
        return; // No continuar si no está autenticado
    }
    
    // Inicializar la aplicación con usuario autenticado
    initializeApp();
    
    // Configurar navegación de pestañas
    setupTabNavigation();
    
    // Configurar elementos de usuario
    setupUserInterface();
    
    // Mostrar dashboard por defecto
    showTab('dashboard');
});

function checkAuthentication() {
    // Verificar si el usuario está logueado
    if (!authManager.isLoggedIn()) {
        console.log('🔒 Usuario no autenticado, redirigiendo a login...');
        window.location.href = 'login.html';
        return false;
    }
    
    console.log('✅ Usuario autenticado:', authManager.getCurrentUser().username);
    return true;
}

function initializeApp() {
    console.log('� Inicializando Gestor de Finanzas Personales...');
    
    const currentUser = authManager.getCurrentUser();
    
    // Configurar el storage para el usuario actual
    financeStorage.setCurrentUser(currentUser);
    
    // Intentar migrar datos antiguos si es necesario
    const hasOldData = localStorage.getItem('financeData');
    if (hasOldData && !localStorage.getItem(`financeData_${currentUser.id}`)) {
        console.log('📦 Migrando datos existentes al nuevo usuario...');
        financeStorage.migrateOldData(currentUser.id);
    }
    
    console.log('📊 Aplicación inicializada para el usuario:', currentUser.username);
}

function setupTabNavigation() {
    const tabLinks = document.querySelectorAll('.tab-link');
    
    tabLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // Remover clase active de todos los enlaces
            tabLinks.forEach(l => l.classList.remove('active'));
            
            // Agregar clase active al enlace clickeado
            link.classList.add('active');
            
            // Obtener el id de la pestaña del href
            const tabId = link.getAttribute('href').replace('#', '');
            
            // Mostrar la pestaña correspondiente
            showTab(tabId);
        });
    });
}

function setupUserInterface() {
    const currentUser = authManager.getCurrentUser();
    
    // Crear y agregar elementos de navegación de usuario
    const header = document.querySelector('header');
    const nav = header.querySelector('nav');
    
    // Crear contenedor de usuario
    const userContainer = document.createElement('div');
    userContainer.className = 'user-nav';
    userContainer.innerHTML = `
        <div class="user-info">
            <span class="user-name">👤 ${currentUser.username}</span>
            <div class="user-menu">
                <button id="user-menu-btn" class="user-menu-btn">⚙️</button>
                <div id="user-dropdown" class="user-dropdown">
                    <a href="#" id="change-password">🔑 Cambiar Contraseña</a>
                    <a href="#" id="export-data">📥 Exportar Datos</a>
                    <a href="#" id="clear-data">🗑️ Limpiar Datos</a>
                    <hr>
                    <a href="#" id="logout-btn">🚪 Cerrar Sesión</a>
                </div>
            </div>
        </div>
    `;
    
    // Insertar después de la navegación principal
    header.appendChild(userContainer);
    
    // Event listeners para el menú de usuario
    const userMenuBtn = document.getElementById('user-menu-btn');
    const userDropdown = document.getElementById('user-dropdown');
    const logoutBtn = document.getElementById('logout-btn');
    const exportDataBtn = document.getElementById('export-data');
    const clearDataBtn = document.getElementById('clear-data');
    
    // Toggle del menú desplegable
    userMenuBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        userDropdown.classList.toggle('show');
    });
    
    // Cerrar menú al hacer click fuera
    document.addEventListener('click', () => {
        userDropdown.classList.remove('show');
    });
    
    // Prevenir que el menú se cierre al hacer click dentro
    userDropdown.addEventListener('click', (e) => {
        e.stopPropagation();
    });
    
    // Logout
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
            authManager.logout();
            window.location.href = 'login.html';
        }
    });
    
    // Exportar datos
    exportDataBtn.addEventListener('click', (e) => {
        e.preventDefault();
        financeStorage.exportData();
        userDropdown.classList.remove('show');
    });
    
    // Limpiar datos
    clearDataBtn.addEventListener('click', (e) => {
        e.preventDefault();
        financeStorage.clearAllData();
        userDropdown.classList.remove('show');
    });
}

function showTab(tabId) {
    // Ocultar todas las pestañas
    const allTabs = document.querySelectorAll('.tab-content');
    allTabs.forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Mostrar la pestaña seleccionada
    const targetTab = document.getElementById(tabId);
    if (targetTab) {
        targetTab.classList.add('active');
        
        // Ejecutar función específica según la pestaña
        switch(tabId) {
            case 'dashboard':
                if (typeof loadDashboard === 'function') {
                    loadDashboard();
                }
                break;
            case 'debts':
                if (typeof loadDebts === 'function') {
                    loadDebts();
                }
                break;
            case 'annual':
                if (typeof loadAnnualView === 'function') {
                    loadAnnualView();
                }
                break;
            case 'simulation':
                if (typeof loadSimulationView === 'function') {
                    loadSimulationView();
                }
                break;
        }
    }
}

// Función para formatear moneda
function formatCurrency(amount) {
    return new Intl.NumberFormat('es-MX', {
        style: 'currency',
        currency: 'MXN'
    }).format(amount);
}

// Función para obtener fecha actual
function getCurrentDate() {
    return new Date().toISOString().split('T')[0];
}

// Función para obtener mes y año actual
function getCurrentMonthYear() {
    const now = new Date();
    return {
        month: now.getMonth(),
        year: now.getFullYear(),
        monthName: now.toLocaleDateString('es-ES', { month: 'long' }),
        fullDate: now.toLocaleDateString('es-ES', { 
            month: 'long', 
            year: 'numeric' 
        })
    };
}

// Función para mostrar notificaciones
function showNotification(message, type = 'success') {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <span>${message}</span>
            <button class="close-notification">&times;</button>
        </div>
    `;
    
    // Agregar estilos dinámicamente si no existen
    if (!document.querySelector('#notification-styles')) {
        const styles = document.createElement('style');
        styles.id = 'notification-styles';
        styles.innerHTML = `
            .notification {
                position: fixed;
                top: 20px;
                right: 20px;
                padding: 1rem 1.5rem;
                border-radius: 8px;
                box-shadow: 0 4px 12px rgba(0,0,0,0.15);
                z-index: 1000;
                animation: slideInRight 0.3s ease;
                max-width: 400px;
            }
            
            .notification.success {
                background: #d5f4e6;
                color: #27ae60;
                border-left: 4px solid #27ae60;
            }
            
            .notification.error {
                background: #fdeaea;
                color: #e74c3c;
                border-left: 4px solid #e74c3c;
            }
            
            .notification.warning {
                background: #fef5e7;
                color: #f39c12;
                border-left: 4px solid #f39c12;
            }
            
            .notification-content {
                display: flex;
                justify-content: space-between;
                align-items: center;
                gap: 1rem;
            }
            
            .close-notification {
                background: none;
                border: none;
                font-size: 1.5rem;
                cursor: pointer;
                color: inherit;
                opacity: 0.7;
            }
            
            .close-notification:hover {
                opacity: 1;
            }
            
            @keyframes slideInRight {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
        `;
        document.head.appendChild(styles);
    }
    
    // Agregar al DOM
    document.body.appendChild(notification);
    
    // Configurar botón de cerrar
    const closeBtn = notification.querySelector('.close-notification');
    closeBtn.addEventListener('click', () => {
        notification.remove();
    });
    
    // Auto-remover después de 5 segundos
    setTimeout(() => {
        if (notification.parentNode) {
            notification.remove();
        }
    }, 5000);
}

// Función para validar campos de entrada
function validateInput(value, type = 'number', min = 0) {
    if (type === 'number') {
        const num = parseFloat(value);
        return !isNaN(num) && num >= min;
    }
    
    if (type === 'text') {
        return value && value.trim().length > 0;
    }
    
    return false;
}

// Función para limpiar entrada de texto
function sanitizeText(text) {
    return text.trim().replace(/[<>]/g, '');
}

// Exportar funciones globales para uso en otros archivos
window.financeApp = {
    formatCurrency,
    getCurrentDate,
    getCurrentMonthYear,
    showNotification,
    validateInput,
    sanitizeText,
    showTab
};