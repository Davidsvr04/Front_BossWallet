// Storage - Manejo del almacenamiento local con soporte para múltiples usuarios
class FinanceStorage {
    constructor() {
        this.baseStorageKey = 'financeData';
        this.currentUser = null;
        this.storageKey = this.baseStorageKey; // Default para compatibilidad
    }

    // Establecer el usuario actual y actualizar la clave de storage
    setCurrentUser(user) {
        this.currentUser = user;
        this.storageKey = user ? `${this.baseStorageKey}_${user.id}` : this.baseStorageKey;
        this.initializeStorage();
    }

    // Obtener el usuario actual
    getCurrentUser() {
        return this.currentUser;
    }

    // Verificar si hay un usuario establecido
    hasUser() {
        return this.currentUser !== null;
    }

    initializeStorage() {
        if (!localStorage.getItem(this.storageKey)) {
            const initialData = {
                userId: this.currentUser ? this.currentUser.id : null,
                userInfo: this.currentUser ? {
                    username: this.currentUser.username,
                    email: this.currentUser.email
                } : null,
                currentMonth: {
                    income: [],
                    expenses: [],
                    totalIncome: 0,
                    totalExpenses: 0,
                    balance: 0
                },
                savedMonths: [],
                simulations: [],
                settings: {
                    currency: 'MXN',
                    theme: 'light',
                    notifications: true
                },
                version: '1.0.0',
                lastUpdated: new Date().toISOString()
            };
            this.saveData(initialData);
        }
    }

    getData() {
        // Verificar que hay un usuario establecido
        if (!this.hasUser()) {
            console.warn('No hay usuario establecido para cargar datos');
            return null;
        }

        try {
            const data = localStorage.getItem(this.storageKey);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error al cargar datos:', error);
            return null;
        }
    }

    saveData(data) {
        // Verificar que hay un usuario establecido
        if (!this.hasUser()) {
            console.warn('No hay usuario establecido para guardar datos');
            return false;
        }

        try {
            data.lastUpdated = new Date().toISOString();
            data.userId = this.currentUser.id;
            localStorage.setItem(this.storageKey, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error al guardar datos:', error);
            return false;
        }
    }

    updateCurrentMonth(monthData) {
        const data = this.getData();
        if (data) {
            data.currentMonth = { ...monthData };
            return this.saveData(data);
        }
        return false;
    }

    saveMonth(monthData) {
        const data = this.getData();
        if (data) {
            // Verificar si ya existe un mes para este período
            const existingIndex = data.savedMonths.findIndex(
                month => month.month === monthData.month && month.year === monthData.year
            );
            
            if (existingIndex !== -1) {
                data.savedMonths[existingIndex] = monthData;
            } else {
                data.savedMonths.push(monthData);
            }
            
            return this.saveData(data);
        }
        return false;
    }

    getSavedMonths(year = null) {
        const data = this.getData();
        if (data && data.savedMonths) {
            return year ? 
                data.savedMonths.filter(month => month.year === year) : 
                data.savedMonths;
        }
        return [];
    }

    saveSimulation(simulationData) {
        const data = this.getData();
        if (data) {
            if (!data.simulations) {
                data.simulations = [];
            }
            
            data.simulations.push({
                ...simulationData,
                id: Date.now(),
                date: new Date().toISOString()
            });
            
            // Mantener solo las últimas 20 simulaciones
            if (data.simulations.length > 20) {
                data.simulations = data.simulations.slice(-20);
            }
            
            return this.saveData(data);
        }
        return false;
    }

    getSimulations() {
        const data = this.getData();
        return data && data.simulations ? data.simulations : [];
    }

    exportData() {
        const data = this.getData();
        if (data) {
            const exportData = {
                ...data,
                exportDate: new Date().toISOString(),
                appVersion: '1.0.0',
                exportedBy: this.currentUser ? this.currentUser.username : 'unknown'
            };
            
            const blob = new Blob([JSON.stringify(exportData, null, 2)], {
                type: 'application/json'
            });
            
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            const username = this.currentUser ? this.currentUser.username : 'user';
            a.download = `finanzas-${username}-backup-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            return true;
        }
        return false;
    }

    clearAllData() {
        const username = this.currentUser ? this.currentUser.username : 'usuario';
        if (confirm(`¿Estás seguro de que deseas eliminar TODOS los datos de ${username}? Esta acción no se puede deshacer.`)) {
            localStorage.removeItem(this.storageKey);
            this.initializeStorage();
            return true;
        }
        return false;
    }

    // Método para migrar datos del sistema anterior al nuevo sistema de usuarios
    migrateOldData(userId) {
        const oldData = localStorage.getItem('financeData');
        if (oldData && !localStorage.getItem(`financeData_${userId}`)) {
            try {
                const parsedData = JSON.parse(oldData);
                parsedData.userId = userId;
                parsedData.migratedFrom = 'legacy';
                parsedData.migrationDate = new Date().toISOString();
                localStorage.setItem(`financeData_${userId}`, JSON.stringify(parsedData));
                console.log('Datos migrados exitosamente al nuevo usuario');
                return true;
            } catch (error) {
                console.error('Error al migrar datos:', error);
                return false;
            }
        }
        return false;
    }

    // Método para eliminar datos de usuario específico
    deleteUserData(userId) {
        const userStorageKey = `financeData_${userId}`;
        localStorage.removeItem(userStorageKey);
        console.log(`Datos del usuario ${userId} eliminados`);
    }

    getStorageInfo() {
        const data = this.getData();
        if (data) {
            const dataSize = new Blob([JSON.stringify(data)]).size;
            const sizeInKB = (dataSize / 1024).toFixed(2);
            
            return {
                size: sizeInKB + ' KB',
                totalMonths: data.savedMonths ? data.savedMonths.length : 0,
                totalSimulations: data.simulations ? data.simulations.length : 0,
                lastUpdated: data.lastUpdated,
                version: data.version || '1.0.0'
            };
        }
        return null;
    }
}

// Instancia global del storage
const financeStorage = new FinanceStorage();

// Exponer funciones útiles globalmente
window.financeStorage = financeStorage;