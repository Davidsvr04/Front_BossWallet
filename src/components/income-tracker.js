class IncomeTracker {
    constructor() {
        this.incomeRecords = [];
    }

    addIncome(amount, frequency) {
        const incomeEntry = {
            amount: parseFloat(amount),
            frequency: frequency,
            date: new Date().toISOString().split('T')[0]
        };
        this.incomeRecords.push(incomeEntry);
        this.saveIncome();
    }

    editIncome(index, newAmount, newFrequency) {
        if (this.incomeRecords[index]) {
            this.incomeRecords[index].amount = parseFloat(newAmount);
            this.incomeRecords[index].frequency = newFrequency;
            this.saveIncome();
        }
    }

    deleteIncome(index) {
        if (this.incomeRecords[index]) {
            this.incomeRecords.splice(index, 1);
            this.saveIncome();
        }
    }

    getIncomeRecords() {
        return this.incomeRecords;
    }

    saveIncome() {
        localStorage.setItem('incomeRecords', JSON.stringify(this.incomeRecords));
    }

    loadIncome() {
        const storedIncome = localStorage.getItem('incomeRecords');
        if (storedIncome) {
            this.incomeRecords = JSON.parse(storedIncome);
        }
    }
}

export default IncomeTracker;