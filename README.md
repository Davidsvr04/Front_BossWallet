# Personal Finance Manager

## Overview
The Personal Finance Manager is a web application designed to help users manage their personal finances effectively. It allows users to track their income and expenses, visualize their financial data both monthly and annually, and simulate different financial scenarios.

## Features
- **Income Tracking**: Users can enter their income amounts with options for bi-weekly or monthly entries.
- **Expense Management**: Users can record both fixed and variable expenses, helping them understand their spending habits.
- **Savings Tracking**: Dedicated section to track money set aside for savings (separate from expenses).
- **Month Selection**: Ability to register data for any month (past, present, or future) with automatic data organization.
- **Debt Management**: Complete debt tracking system with payment history and progress monitoring.
- **Balance Calculation**: The application calculates the remaining balance after expenses and savings, providing insights into monthly financial health.
- **Annual Records**: A dedicated tab for viewing previous months' data, including total income, total expenses, savings, and detailed breakdowns.
- **Loan Simulation**: Advanced loan simulator with debt payment analysis, viability assessment, and specific recommendations.
- **Data Persistence**: All data is automatically saved and persists between browser sessions.

## Data Storage System

### 🗄️ Storage Method
The application uses **localStorage** to store all financial data locally in your browser. This means:
- **Persistent Data**: Information remains saved even after closing the browser
- **No Internet Required**: All data is stored locally on your device
- **Privacy**: Your financial data never leaves your computer
- **Instant Access**: No loading times or server dependencies

### 📊 Data Structure
```javascript
// Main storage structure in localStorage
{
  "financeData": {
    "monthlyData": {
      "2025-09": {
        "income": [
          {
            "id": 1694123456,
            "amount": 5000,
            "description": "Salary",
            "frequency": "monthly",
            "date": "2025-09-01",
            "monthlyAmount": 5000
          }
        ],
        "expenses": [
          {
            "id": 1694123457,
            "amount": 1200,
            "description": "Rent",
            "type": "fixed",
            "date": "2025-09-01"
          }
        ],
        "savings": [
          {
            "id": 1694123458,
            "amount": 500,
            "description": "Emergency Fund",
            "date": "2025-09-01"
          }
        ],
        "totalIncome": 5000,
        "totalExpenses": 1200,
        "totalSavings": 500,
        "balance": 3300
      }
    },
    "savedMonths": [
      {
        "id": 1694123459,
        "month": 9,
        "year": 2025,
        "monthName": "Septiembre",
        "fullDate": "Septiembre 2025",
        "totalIncome": 5000,
        "totalExpenses": 1200,
        "totalSavings": 500,
        "balance": 3300,
        "savedDate": "2025-09-11T10:30:00.000Z"
      }
    ],
    "debts": {
      "debts": [
        {
          "id": 1694123460,
          "name": "Credit Card Visa",
          "totalAmount": 8000,
          "remainingAmount": 6500,
          "interestRate": 24,
          "type": "credit-card",
          "startDate": "2025-01-15",
          "payments": [
            {
              "id": 1694123461,
              "amount": 1500,
              "date": "2025-09-01",
              "note": "Monthly payment"
            }
          ]
        }
      ],
      "totalDebt": 8000,
      "totalPaid": 1500,
      "totalRemaining": 6500
    }
  }
}
```

### 🔧 How Data Storage Works

#### Automatic Saving
- Data is saved automatically every time you add, edit, or delete entries
- No manual save button required
- Changes are immediately persisted to localStorage

#### Month Organization
- Each month's data is stored separately using "YYYY-MM" format
- You can work on different months without losing data
- Historical data is preserved indefinitely

#### Data Validation
- Input validation ensures data integrity
- Automatic calculation of totals and balances
- Consistent data structure across all modules

### 📱 Storage Characteristics

#### ✅ Advantages
- **Persistent**: Data survives browser restarts and computer reboots
- **Fast**: Instant loading with no network delays
- **Private**: Data never leaves your device
- **Offline**: Works without internet connection
- **Free**: No storage costs or subscriptions

#### ⚠️ Limitations
- **Storage Limit**: ~5-10MB per domain (more than enough for financial data)
- **Browser Specific**: Data doesn't sync across different browsers or devices
- **Manual Backup**: No automatic cloud backup (can be manually exported)
- **Browser Clearing**: Data will be lost if browser storage is manually cleared

### 🔍 Accessing Your Data

You can view your stored data by:
1. Opening browser Developer Tools (F12)
2. Going to **Application** → **Local Storage** → your domain
3. Or in Console, type: `localStorage.getItem('financeData')`

### 💾 Data Backup Recommendations

Since data is stored locally, consider:
- Regularly exporting important data
- Using browser sync if available
- Manual backups for critical financial records
- Taking screenshots of important summaries

### 🚀 Future Storage Options

Potential improvements could include:
- **Export/Import**: JSON file backup functionality
- **Cloud Sync**: Integration with Google Drive or Dropbox
- **Database Option**: Migration to IndexedDB for larger datasets
- **Multi-device Sync**: Cloud-based synchronization

## Project Structure
```
personal-finance-manager
├── src
│   ├── index.html                 # Main HTML file with all UI components
│   ├── css
│   │   ├── styles.css            # Global styles and layout
│   │   ├── dashboard.css         # Dashboard-specific styles
│   │   ├── debts.css            # Debt management styles
│   │   ├── annual.css           # Annual records styles
│   │   └── simulation.css       # Simulation module styles
│   └── js
│       ├── app.js               # Main application logic and navigation
│       ├── dashboard.js         # Income, expenses, and savings management
│       ├── debts.js            # Debt tracking and payment management
│       ├── annual.js           # Annual records and charts
│       ├── simulation.js       # Loan simulation and analysis
│       ├── storage.js          # Data persistence utilities
│       └── utils.js            # Helper functions and utilities
├── package.json
└── README.md
```

### Module Descriptions

#### 📊 Dashboard (`dashboard.js`)
- Monthly income tracking with frequency options
- Expense management (fixed and variable)
- Savings tracking separate from expenses
- Month selector for historical data entry
- Interactive charts and visualizations
- Automatic balance calculations

#### 💳 Debt Management (`debts.js`)
- Complete debt portfolio tracking
- Payment history with dates and notes
- Progress monitoring and statistics
- Different debt types (credit cards, loans, etc.)
- Automatic calculations of remaining balances

#### 📅 Annual Records (`annual.js`)
- Historical data visualization
- Monthly summaries and comparisons
- Annual totals and trends
- Export functionality for reports

#### 🔮 Simulation (`simulation.js`)
- Advanced loan calculator
- Debt payment analysis
- Viability assessment with specific recommendations
- Amortization table generation
- Integration with real debt data

## Installation
1. Clone the repository:
   ```
   git clone <repository-url>
   ```
2. Navigate to the project directory:
   ```
   cd personal-finance-manager
   ```
3. Install the necessary dependencies:
   ```
   npm install
   ```

## Usage

### Getting Started
1. Open `src/index.html` in your web browser to access the application.
2. The application works entirely offline - no internet connection required after loading.

### 📊 Dashboard Module
1. **Select Month**: Use the month selector to choose which month to register data for
2. **Add Income**: Enter income amounts with frequency options (monthly/bi-weekly)
3. **Record Expenses**: Add both fixed expenses (rent, insurance) and variable expenses (groceries, entertainment)
4. **Track Savings**: Record money set aside for savings (separate from expenses)
5. **View Charts**: Monitor your financial health with interactive charts
6. **Save Month**: Use "Guardar Mes" to add the current month to annual records

### 💳 Debt Management
1. **Add Debts**: Register all your debts with amounts, interest rates, and types
2. **Track Payments**: Record payments with dates and optional notes
3. **Monitor Progress**: View automatic calculations of remaining balances and progress
4. **Debt Statistics**: See total debt, amount paid, and remaining balance

### 📅 Annual Records
1. **View History**: Browse saved months and annual summaries
2. **Filter by Year**: Use year filters to focus on specific periods
3. **Analyze Trends**: Compare monthly performance and identify patterns
4. **Export Data**: Generate reports for tax purposes or financial planning

### 🔮 Loan Simulation
1. **Enter Loan Details**: Input loan amount, interest rate, and term
2. **Automatic Debt Integration**: Your current debts are automatically loaded
3. **Viability Analysis**: Get specific recommendations about loan viability
4. **Debt Payment Analysis**: See which debts you could pay off with the loan
5. **Amortization Table**: View detailed payment schedule

### 💾 Data Management
- **Automatic Saving**: All data is saved automatically as you work
- **Month Navigation**: Switch between months without losing data
- **Data Persistence**: Information remains saved between browser sessions
- **Privacy**: All data stays on your local device

## Frequently Asked Questions

### Data and Storage
**Q: Where is my data stored?**
A: All data is stored locally in your browser's localStorage. It doesn't leave your device, ensuring complete privacy.

**Q: Will I lose my data if I clear my browser cache?**
A: Yes, clearing browser data will remove your financial records. Regular exports or backups are recommended.

**Q: Can I access my data on different devices?**
A: Currently, data is device-specific. You can manually export/import data between devices using the browser's developer tools.

### Functionality
**Q: How do I switch between months?**
A: Use the month selector in the Dashboard to choose which month you want to work with. Each month maintains its own data.

**Q: What's the difference between expenses and savings?**
A: Expenses are money spent on goods/services, while savings represent money set aside for future use (not consumed).

**Q: Can I edit or delete old records?**
A: Yes, you can modify any records by navigating to the appropriate month in the Dashboard or viewing them in Annual Records.

### Technical Issues
**Q: Charts not displaying properly?**
A: Ensure you have an internet connection when first loading the page to download Chart.js library.

**Q: Data not saving?**
A: Check if your browser allows localStorage. Some privacy settings or incognito mode may prevent data storage.

## Contributing

This project is open to contributions! Areas for enhancement:
- Cloud synchronization features
- Data export/import functionality
- Mobile app version
- Advanced reporting and analytics
- Multi-currency support
- Budget planning and goal setting tools
- Investment tracking module
- Bill reminder system

Please submit a pull request or open an issue for any suggestions or improvements.

## License

This project is licensed under the MIT License. 

---

**Note**: This application prioritizes privacy by keeping all financial data on your local device. For enhanced security, consider using it in a dedicated browser profile or regularly backing up your data.