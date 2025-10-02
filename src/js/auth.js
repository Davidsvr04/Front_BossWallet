// Sistema de Autenticación de Usuarios
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.usersKey = 'financeUsers';
        this.sessionKey = 'currentSession';
        this.initializeAuth();
    }

    initializeAuth() {
        // Verificar si hay una sesión activa
        const session = localStorage.getItem(this.sessionKey);
        if (session) {
            try {
                const sessionData = JSON.parse(session);
                // Verificar si la sesión no ha expirado (24 horas)
                const expirationTime = new Date(sessionData.expires);
                if (new Date() < expirationTime) {
                    this.currentUser = sessionData.user;
                    return true;
                } else {
                    // Sesión expirada
                    this.logout();
                }
            } catch (error) {
                console.error('Error al verificar sesión:', error);
                this.logout();
            }
        }
        return false;
    }

    // Obtener lista de usuarios registrados
    getUsers() {
        try {
            const users = localStorage.getItem(this.usersKey);
            return users ? JSON.parse(users) : [];
        } catch (error) {
            console.error('Error al cargar usuarios:', error);
            return [];
        }
    }

    // Guardar lista de usuarios
    saveUsers(users) {
        try {
            localStorage.setItem(this.usersKey, JSON.stringify(users));
            return true;
        } catch (error) {
            console.error('Error al guardar usuarios:', error);
            return false;
        }
    }

    // Registrar nuevo usuario
    register(username, password, email = '') {
        // Validaciones básicas
        if (!username || username.length < 3) {
            return { success: false, message: 'El nombre de usuario debe tener al menos 3 caracteres' };
        }

        if (!password || password.length < 6) {
            return { success: false, message: 'La contraseña debe tener al menos 6 caracteres' };
        }

        const users = this.getUsers();
        
        // Verificar si el usuario ya existe
        if (users.find(user => user.username.toLowerCase() === username.toLowerCase())) {
            return { success: false, message: 'El nombre de usuario ya está en uso' };
        }

        // Crear nuevo usuario
        const newUser = {
            id: this.generateUserId(),
            username: username,
            password: this.hashPassword(password), // En un entorno real, usar hash real
            email: email,
            createdAt: new Date().toISOString(),
            lastLogin: null
        };

        users.push(newUser);
        
        if (this.saveUsers(users)) {
            return { success: true, message: 'Usuario registrado exitosamente', user: newUser };
        } else {
            return { success: false, message: 'Error al registrar usuario' };
        }
    }

    // Iniciar sesión
    login(username, password) {
        const users = this.getUsers();
        const user = users.find(u => u.username.toLowerCase() === username.toLowerCase());

        if (!user) {
            return { success: false, message: 'Usuario no encontrado' };
        }

        if (user.password !== this.hashPassword(password)) {
            return { success: false, message: 'Contraseña incorrecta' };
        }

        // Actualizar último login
        user.lastLogin = new Date().toISOString();
        this.saveUsers(users);

        // Crear sesión
        this.currentUser = user;
        const sessionData = {
            user: user,
            loginTime: new Date().toISOString(),
            expires: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 horas
        };

        localStorage.setItem(this.sessionKey, JSON.stringify(sessionData));
        
        return { success: true, message: 'Sesión iniciada correctamente', user: user };
    }

    // Cerrar sesión
    logout() {
        this.currentUser = null;
        localStorage.removeItem(this.sessionKey);
        return { success: true, message: 'Sesión cerrada correctamente' };
    }

    // Verificar si hay usuario logueado
    isLoggedIn() {
        return this.currentUser !== null;
    }

    // Obtener usuario actual
    getCurrentUser() {
        return this.currentUser;
    }

    // Generar ID único para usuario
    generateUserId() {
        return 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    // Hash simple para contraseña (en producción usar bcrypt o similar)
    hashPassword(password) {
        // Esta es una implementación muy básica - en producción usar algo más seguro
        let hash = 0;
        for (let i = 0; i < password.length; i++) {
            const char = password.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convertir a 32bit
        }
        return 'hash_' + Math.abs(hash).toString(16);
    }

    // Cambiar contraseña
    changePassword(currentPassword, newPassword) {
        if (!this.isLoggedIn()) {
            return { success: false, message: 'No hay sesión activa' };
        }

        if (this.currentUser.password !== this.hashPassword(currentPassword)) {
            return { success: false, message: 'Contraseña actual incorrecta' };
        }

        if (!newPassword || newPassword.length < 6) {
            return { success: false, message: 'La nueva contraseña debe tener al menos 6 caracteres' };
        }

        const users = this.getUsers();
        const userIndex = users.findIndex(u => u.id === this.currentUser.id);
        
        if (userIndex !== -1) {
            users[userIndex].password = this.hashPassword(newPassword);
            this.currentUser.password = users[userIndex].password;
            
            if (this.saveUsers(users)) {
                return { success: true, message: 'Contraseña actualizada correctamente' };
            }
        }

        return { success: false, message: 'Error al actualizar contraseña' };
    }

    // Eliminar cuenta
    deleteAccount(password) {
        if (!this.isLoggedIn()) {
            return { success: false, message: 'No hay sesión activa' };
        }

        if (this.currentUser.password !== this.hashPassword(password)) {
            return { success: false, message: 'Contraseña incorrecta' };
        }

        const users = this.getUsers();
        const filteredUsers = users.filter(u => u.id !== this.currentUser.id);
        
        if (this.saveUsers(filteredUsers)) {
            // Eliminar datos del usuario
            localStorage.removeItem(`financeData_${this.currentUser.id}`);
            this.logout();
            return { success: true, message: 'Cuenta eliminada correctamente' };
        }

        return { success: false, message: 'Error al eliminar cuenta' };
    }
}

// Instancia global del manejador de autenticación
const authManager = new AuthManager();