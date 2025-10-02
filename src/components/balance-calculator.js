import React, { useState, useEffect } from 'react';

const BalanceCalculator = ({ income, expenses }) => {
    const [balance, setBalance] = useState(0);

    useEffect(() => {
        calculateBalance();
    }, [income, expenses]);

    const calculateBalance = () => {
        const totalIncome = income.reduce((acc, curr) => acc + curr.amount, 0);
        const totalExpenses = expenses.reduce((acc, curr) => acc + curr.amount, 0);
        setBalance(totalIncome - totalExpenses);
    };

    return (
        <div className="balance-calculator">
            <h2>Balance Calculator</h2>
            <p>Total Income: ${income.reduce((acc, curr) => acc + curr.amount, 0).toFixed(2)}</p>
            <p>Total Expenses: ${expenses.reduce((acc, curr) => acc + curr.amount, 0).toFixed(2)}</p>
            <h3>Remaining Balance: ${balance.toFixed(2)}</h3>
        </div>
    );
};

export default BalanceCalculator;