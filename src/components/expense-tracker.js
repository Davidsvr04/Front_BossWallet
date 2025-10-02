import React, { useState } from 'react';

const ExpenseTracker = () => {
    const [expenses, setExpenses] = useState([]);
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState('');
    const [type, setType] = useState('fixed');

    const addExpense = () => {
        if (description && amount) {
            setExpenses([...expenses, { description, amount: parseFloat(amount), type }]);
            setDescription('');
            setAmount('');
        }
    };

    const editExpense = (index) => {
        const expenseToEdit = expenses[index];
        setDescription(expenseToEdit.description);
        setAmount(expenseToEdit.amount);
        setType(expenseToEdit.type);
        removeExpense(index);
    };

    const removeExpense = (index) => {
        const newExpenses = expenses.filter((_, i) => i !== index);
        setExpenses(newExpenses);
    };

    const totalExpenses = expenses.reduce((total, expense) => total + expense.amount, 0);

    return (
        <div className="expense-tracker">
            <h2>Expense Tracker</h2>
            <div className="expense-input">
                <input
                    type="text"
                    placeholder="Description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                />
                <input
                    type="number"
                    placeholder="Amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                />
                <select value={type} onChange={(e) => setType(e.target.value)}>
                    <option value="fixed">Fixed</option>
                    <option value="variable">Variable</option>
                </select>
                <button onClick={addExpense}>Add Expense</button>
            </div>
            <div className="expense-list">
                <h3>Expenses</h3>
                <ul>
                    {expenses.map((expense, index) => (
                        <li key={index}>
                            {expense.description} - ${expense.amount.toFixed(2)} ({expense.type})
                            <button onClick={() => editExpense(index)}>Edit</button>
                            <button onClick={() => removeExpense(index)}>Remove</button>
                        </li>
                    ))}
                </ul>
            </div>
            <div className="total-expenses">
                <h3>Total Expenses: ${totalExpenses.toFixed(2)}</h3>
            </div>
        </div>
    );
};

export default ExpenseTracker;