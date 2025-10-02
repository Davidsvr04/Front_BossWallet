import React, { useState } from 'react';

const LoanSimulator = () => {
    const [currentFunds, setCurrentFunds] = useState(0);
    const [debts, setDebts] = useState(0);
    const [loanAmount, setLoanAmount] = useState(0);
    const [monthlyPayment, setMonthlyPayment] = useState(0);
    const [error, setError] = useState('');

    const calculateMonthlyPayment = () => {
        const totalAvailable = currentFunds + loanAmount - debts;
        const estimatedPayment = totalAvailable / 12; // Assuming a 12-month repayment period

        if (estimatedPayment < 0) {
            setError('Total available funds must be greater than zero.');
            setMonthlyPayment(0);
        } else {
            setError('');
            setMonthlyPayment(estimatedPayment);
        }
    };

    return (
        <div className="loan-simulator">
            <h2>Loan Simulator</h2>
            <div>
                <label>
                    Current Funds: 
                    <input 
                        type="number" 
                        value={currentFunds} 
                        onChange={(e) => setCurrentFunds(Number(e.target.value))} 
                    />
                </label>
            </div>
            <div>
                <label>
                    Total Debts: 
                    <input 
                        type="number" 
                        value={debts} 
                        onChange={(e) => setDebts(Number(e.target.value))} 
                    />
                </label>
            </div>
            <div>
                <label>
                    Loan Amount: 
                    <input 
                        type="number" 
                        value={loanAmount} 
                        onChange={(e) => setLoanAmount(Number(e.target.value))} 
                    />
                </label>
            </div>
            <button onClick={calculateMonthlyPayment}>Calculate Monthly Payment</button>
            {error && <p className="error">{error}</p>}
            <h3>Estimated Monthly Payment: ${monthlyPayment.toFixed(2)}</h3>
        </div>
    );
};

export default LoanSimulator;