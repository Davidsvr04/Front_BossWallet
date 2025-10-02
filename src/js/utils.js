// Utils - Funciones de utilidad para la aplicación
class FinanceUtils {
    // Formateo de moneda
    static formatCurrency(amount, currency = 'MXN', locale = 'es-MX') {
        try {
            return new Intl.NumberFormat(locale, {
                style: 'currency',
                currency: currency,
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }).format(amount);
        } catch (error) {
            return `$${Number(amount).toFixed(2)}`;
        }
    }

    // Formateo de números
    static formatNumber(number, decimals = 2) {
        if (isNaN(number)) return '0';
        return Number(number).toFixed(decimals);
    }

    // Formateo de fechas
    static formatDate(date, options = {}) {
        const defaultOptions = {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        };
        
        const formatOptions = { ...defaultOptions, ...options };
        
        try {
            return new Date(date).toLocaleDateString('es-ES', formatOptions);
        } catch (error) {
            return date.toString();
        }
    }

    // Obtener información del mes actual
    static getCurrentMonthInfo() {
        const now = new Date();
        const monthNames = [
            'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
            'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'
        ];
        
        return {
            month: now.getMonth(),
            year: now.getFullYear(),
            monthName: monthNames[now.getMonth()],
            fullDate: `${monthNames[now.getMonth()]} ${now.getFullYear()}`,
            daysInMonth: new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate(),
            dayOfMonth: now.getDate()
        };
    }

    // Validaciones
    static validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    static validateAmount(amount, min = 0, max = Infinity) {
        const num = parseFloat(amount);
        return !isNaN(num) && num >= min && num <= max;
    }

    static validateText(text, minLength = 1, maxLength = 255) {
        return typeof text === 'string' && 
               text.trim().length >= minLength && 
               text.trim().length <= maxLength;
    }

    // Cálculos financieros
    static calculatePercentage(value, total) {
        if (total === 0) return 0;
        return (value / total) * 100;
    }

    static calculateMonthlyPayment(principal, annualRate, months) {
        if (annualRate === 0) {
            return principal / months;
        }
        
        const monthlyRate = annualRate / 100 / 12;
        const denominator = Math.pow(1 + monthlyRate, months) - 1;
        const numerator = monthlyRate * Math.pow(1 + monthlyRate, months);
        
        return principal * (numerator / denominator);
    }

    // Manipulación de texto
    static sanitizeText(text) {
        return text
            .trim()
            .replace(/[<>]/g, '')
            .replace(/\s+/g, ' ');
    }

    static truncateText(text, maxLength = 50) {
        if (text.length <= maxLength) return text;
        return text.substr(0, maxLength) + '...';
    }

    static capitalizeFirst(text) {
        return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
    }

    // Generación de IDs únicos
    static generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // Detección de dispositivo
    static isMobile() {
        return window.innerWidth <= 768;
    }

    // Debounce para optimizar rendimiento
    static debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }

    // Cálculo de estadísticas básicas
    static calculateStats(numbers) {
        if (!numbers.length) return null;
        
        const sorted = numbers.slice().sort((a, b) => a - b);
        const sum = numbers.reduce((a, b) => a + b, 0);
        const mean = sum / numbers.length;
        
        return {
            count: numbers.length,
            sum: sum,
            mean: mean,
            median: sorted[Math.floor(sorted.length / 2)],
            min: sorted[0],
            max: sorted[sorted.length - 1]
        };
    }
}

// Funciones compatibles con versiones anteriores
function formatCurrency(amount) {
    return FinanceUtils.formatCurrency(amount);
}

function calculateTotal(entries) {
    return entries.reduce((total, entry) => total + entry.amount, 0);
}

function validateInput(value) {
    return !isNaN(value) && value !== '';
}

function calculateRemainingBalance(income, expenses) {
    return income - expenses;
}

function getCurrentDate() {
    return new Date().toISOString().split('T')[0];
}

// Exponer la clase globalmente
window.FinanceUtils = FinanceUtils;