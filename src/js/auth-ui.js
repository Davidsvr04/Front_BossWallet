// Interfaz de Usuario para Autenticación
document.addEventListener('DOMContentLoaded', () => {
    initializeAuthUI();
});

function initializeAuthUI() {
    // Elementos del DOM
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const showRegisterLink = document.getElementById('show-register');
    const showLoginLink = document.getElementById('show-login');
    const messageContainer = document.getElementById('auth-message');

    // Verificar si ya hay un usuario logueado
    if (authManager.isLoggedIn()) {
        redirectToApp();
        return;
    }

    // Event listeners para cambiar entre formularios
    showRegisterLink.addEventListener('click', (e) => {
        e.preventDefault();
        showRegisterForm();
    });

    showLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        showLoginForm();
    });

    // Event listeners para los formularios
    loginForm.addEventListener('submit', handleLogin);
    registerForm.addEventListener('submit', handleRegister);

    // Validación en tiempo real para el registro
    const registerPassword = document.getElementById('register-password');
    const confirmPassword = document.getElementById('register-confirm-password');
    
    confirmPassword.addEventListener('input', () => {
        if (confirmPassword.value && registerPassword.value !== confirmPassword.value) {
            confirmPassword.setCustomValidity('Las contraseñas no coinciden');
        } else {
            confirmPassword.setCustomValidity('');
        }
    });
}

function showLoginForm() {
    document.getElementById('login-form').classList.add('active');
    document.getElementById('register-form').classList.remove('active');
    hideMessage();
}

function showRegisterForm() {
    document.getElementById('register-form').classList.add('active');
    document.getElementById('login-form').classList.remove('active');
    hideMessage();
}

async function handleLogin(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const username = formData.get('username').trim();
    const password = formData.get('password');

    // Validación básica
    if (!username || !password) {
        showMessage('Por favor, completa todos los campos', 'error');
        return;
    }

    // Mostrar estado de carga
    const submitButton = form.querySelector('button[type="submit"]');
    setButtonLoading(submitButton, true);

    try {
        // Pequeño delay para mejor UX
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const result = authManager.login(username, password);
        
        if (result.success) {
            showMessage('Sesión iniciada correctamente. Redirigiendo...', 'success');
            setTimeout(() => {
                redirectToApp();
            }, 1500);
        } else {
            showMessage(result.message, 'error');
        }
    } catch (error) {
        showMessage('Error al iniciar sesión. Intenta nuevamente.', 'error');
        console.error('Error en login:', error);
    } finally {
        setButtonLoading(submitButton, false);
    }
}

async function handleRegister(e) {
    e.preventDefault();
    
    const form = e.target;
    const formData = new FormData(form);
    const username = formData.get('username').trim();
    const email = formData.get('email').trim();
    const password = formData.get('password');
    const confirmPassword = formData.get('confirmPassword');

    // Validación básica
    if (!username || !password || !confirmPassword) {
        showMessage('Por favor, completa todos los campos obligatorios', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showMessage('Las contraseñas no coinciden', 'error');
        return;
    }

    if (username.length < 3) {
        showMessage('El nombre de usuario debe tener al menos 3 caracteres', 'error');
        return;
    }

    if (password.length < 6) {
        showMessage('La contraseña debe tener al menos 6 caracteres', 'error');
        return;
    }

    // Mostrar estado de carga
    const submitButton = form.querySelector('button[type="submit"]');
    setButtonLoading(submitButton, true);

    try {
        // Pequeño delay para mejor UX
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const result = authManager.register(username, password, email);
        
        if (result.success) {
            showMessage('Cuenta creada exitosamente. Ahora puedes iniciar sesión.', 'success');
            form.reset();
            setTimeout(() => {
                showLoginForm();
            }, 2000);
        } else {
            showMessage(result.message, 'error');
        }
    } catch (error) {
        showMessage('Error al crear la cuenta. Intenta nuevamente.', 'error');
        console.error('Error en registro:', error);
    } finally {
        setButtonLoading(submitButton, false);
    }
}

function showMessage(text, type) {
    const messageContainer = document.getElementById('auth-message');
    messageContainer.textContent = text;
    messageContainer.className = `message ${type}`;
    messageContainer.classList.remove('hidden');
    
    // Auto-ocultar mensajes de éxito después de unos segundos
    if (type === 'success') {
        setTimeout(() => {
            hideMessage();
        }, 3000);
    }
}

function hideMessage() {
    const messageContainer = document.getElementById('auth-message');
    messageContainer.classList.add('hidden');
}

function setButtonLoading(button, isLoading) {
    if (isLoading) {
        button.disabled = true;
        button.classList.add('loading');
        button.dataset.originalText = button.textContent;
        button.textContent = '';
    } else {
        button.disabled = false;
        button.classList.remove('loading');
        button.textContent = button.dataset.originalText || button.textContent;
    }
}

function redirectToApp() {
    // Redirigir a la aplicación principal
    window.location.href = 'index.html';
}

// Función para manejar el logout desde otras páginas
function handleLogout() {
    const result = authManager.logout();
    if (result.success) {
        window.location.href = 'login.html';
    }
}

// Exponer función globalmente para uso en otras páginas
window.handleLogout = handleLogout;