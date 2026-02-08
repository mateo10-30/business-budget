import React, { useState, useEffect } from 'react';
import { PlusCircle, TrendingUp, TrendingDown, Target, DollarSign, Trash2, Edit2, Check, X } from 'lucide-react';

export default function BusinessBudget() {
  // Load data from localStorage on mount
  const loadFromStorage = (key, defaultValue) => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : defaultValue;
    } catch (error) {
      console.error(`Error loading ${key}:`, error);
      return defaultValue;
    }
  };

  const [transactions, setTransactions] = useState(() => loadFromStorage('transactions', []));
  const [allocations, setAllocations] = useState(() => loadFromStorage('allocations', [
    { id: 1, name: 'Tax Reserve', amount: 0, goal: 10000, color: 'bg-red-500' },
    { id: 2, name: 'Long-term Investment', amount: 0, goal: 5000, color: 'bg-blue-500' },
  ]));
  const [customGoals, setCustomGoals] = useState(() => loadFromStorage('customGoals', []));
  
  const [showAddTransaction, setShowAddTransaction] = useState(false);
  const [showAddGoal, setShowAddGoal] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  
  // View mode state
  const [viewMode, setViewMode] = useState('overall'); // 'overall', 'monthly', 'quarterly', 'yearly'
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
  const [selectedQuarter, setSelectedQuarter] = useState(() => {
    const now = new Date();
    const year = now.getFullYear();
    const quarter = Math.floor(now.getMonth() / 3) + 1;
    return `${year}-Q${quarter}`;
  });
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());
  
  // Transaction form state
  const [txForm, setTxForm] = useState({
    type: 'income',
    description: '',
    amount: '',
    date: new Date().toISOString().split('T')[0],
    invoice: null, // For storing invoice file
    invoiceData: null // Base64 encoded invoice data
  });
  
  // Goal form state
  const [goalForm, setGoalForm] = useState({
    name: '',
    amount: '',
    goal: ''
  });

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem('transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('allocations', JSON.stringify(allocations));
  }, [allocations]);

  useEffect(() => {
    localStorage.setItem('customGoals', JSON.stringify(customGoals));
  }, [customGoals]);

  // Filter transactions based on view mode
  const getFilteredTransactions = () => {
    if (viewMode === 'overall') {
      return transactions;
    } else if (viewMode === 'monthly') {
      return transactions.filter(t => t.date.startsWith(selectedMonth));
    } else if (viewMode === 'quarterly') {
      const [year, quarter] = selectedQuarter.split('-Q');
      const quarterNum = parseInt(quarter);
      const startMonth = (quarterNum - 1) * 3;
      const endMonth = startMonth + 3;
      
      return transactions.filter(t => {
        const txDate = new Date(t.date);
        const txYear = txDate.getFullYear();
        const txMonth = txDate.getMonth();
        
        return txYear === parseInt(year) && txMonth >= startMonth && txMonth < endMonth;
      });
    } else if (viewMode === 'yearly') {
      return transactions.filter(t => {
        const txYear = new Date(t.date).getFullYear().toString();
        return txYear === selectedYear;
      });
    }
    return transactions;
  };

  // Get available months from transactions
  const getAvailableMonths = () => {
    const months = new Set();
    transactions.forEach(t => {
      months.add(t.date.slice(0, 7));
    });
    const sortedMonths = Array.from(months).sort().reverse();
    if (sortedMonths.length === 0) {
      sortedMonths.push(new Date().toISOString().slice(0, 7));
    }
    return sortedMonths;
  };

  // Get available quarters from transactions
  const getAvailableQuarters = () => {
    const quarters = new Set();
    transactions.forEach(t => {
      const date = new Date(t.date);
      const year = date.getFullYear();
      const quarter = Math.floor(date.getMonth() / 3) + 1;
      quarters.add(`${year}-Q${quarter}`);
    });
    const sortedQuarters = Array.from(quarters).sort().reverse();
    if (sortedQuarters.length === 0) {
      const now = new Date();
      const year = now.getFullYear();
      const quarter = Math.floor(now.getMonth() / 3) + 1;
      sortedQuarters.push(`${year}-Q${quarter}`);
    }
    return sortedQuarters;
  };

  // Get available years from transactions
  const getAvailableYears = () => {
    const years = new Set();
    transactions.forEach(t => {
      const year = new Date(t.date).getFullYear().toString();
      years.add(year);
    });
    const sortedYears = Array.from(years).sort().reverse();
    if (sortedYears.length === 0) {
      sortedYears.push(new Date().getFullYear().toString());
    }
    return sortedYears;
  };

  const filteredTransactions = getFilteredTransactions();

  // Calculate totals
  const totalIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const totalExpenses = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
  
  const netIncome = totalIncome - totalExpenses;
  
  // Calculate allocations
  const allGoals = [...allocations, ...customGoals];
  
  const totalAllocated = allGoals.reduce((sum, g) => sum + g.amount, 0);
  const unallocated = netIncome - totalAllocated;

  const addTransaction = () => {
    if (txForm.description && txForm.amount) {
      const newTx = {
        id: Date.now(),
        type: txForm.type,
        description: txForm.description,
        amount: parseFloat(txForm.amount),
        date: txForm.date,
        invoiceData: txForm.invoiceData, // Store base64 invoice data
        invoiceName: txForm.invoice?.name // Store invoice filename
      };
      setTransactions([newTx, ...transactions]);
      setTxForm({ 
        type: 'income', 
        description: '', 
        amount: '', 
        date: new Date().toISOString().split('T')[0],
        invoice: null,
        invoiceData: null
      });
      setShowAddTransaction(false);
    }
  };

  const handleInvoiceUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Limit file size to 5MB
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (event) => {
        setTxForm({
          ...txForm,
          invoice: file,
          invoiceData: event.target.result
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const downloadInvoice = (invoiceData, invoiceName) => {
    const link = document.createElement('a');
    link.href = invoiceData;
    link.download = invoiceName || 'invoice';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const deleteTransaction = (id) => {
    setTransactions(transactions.filter(t => t.id !== id));
  };

  const addCustomGoal = () => {
    if (goalForm.name && goalForm.goal) {
      const newGoal = {
        id: Date.now(),
        name: goalForm.name,
        amount: parseFloat(goalForm.amount) || 0,
        goal: parseFloat(goalForm.goal),
        color: `bg-${['green', 'purple', 'yellow', 'pink', 'indigo'][customGoals.length % 5]}-500`
      };
      setCustomGoals([...customGoals, newGoal]);
      setGoalForm({ name: '', amount: '', goal: '' });
      setShowAddGoal(false);
    }
  };

  const updateGoal = (id, isCustom) => {
    if (editingGoal) {
      if (isCustom) {
        setCustomGoals(customGoals.map(g => 
          g.id === id ? { 
            ...g, 
            amount: parseFloat(editingGoal.amount) || 0,
            goal: parseFloat(editingGoal.goal) || g.goal
          } : g
        ));
      } else {
        setAllocations(allocations.map(g => 
          g.id === id ? { 
            ...g, 
            amount: parseFloat(editingGoal.amount) || 0,
            goal: parseFloat(editingGoal.goal) || g.goal
          } : g
        ));
      }
      setEditingGoal(null);
    }
  };

  const deleteCustomGoal = (id) => {
    setCustomGoals(customGoals.filter(g => g.id !== id));
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 p-3 sm:p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-4xl font-bold text-slate-800 mb-1 sm:mb-2">Business Budget Tracker</h1>
          <p className="text-sm sm:text-base text-slate-600">Track income, expenses, and allocate funds to your goals</p>
        </div>

        {/* View Mode Selector */}
        <div className="mb-6 sm:mb-8 bg-white rounded-xl shadow-lg p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex gap-2 w-full sm:w-auto overflow-x-auto">
              <button
                onClick={() => setViewMode('overall')}
                className={`flex-1 sm:flex-none px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
                  viewMode === 'overall'
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Overall
              </button>
              <button
                onClick={() => setViewMode('monthly')}
                className={`flex-1 sm:flex-none px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
                  viewMode === 'monthly'
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Monthly
              </button>
              <button
                onClick={() => setViewMode('quarterly')}
                className={`flex-1 sm:flex-none px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
                  viewMode === 'quarterly'
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Quarterly
              </button>
              <button
                onClick={() => setViewMode('yearly')}
                className={`flex-1 sm:flex-none px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
                  viewMode === 'yearly'
                    ? 'bg-blue-500 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Yearly
              </button>
            </div>

            {/* Period Selector */}
            {viewMode === 'monthly' && (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <label className="text-sm font-medium text-slate-700">Month:</label>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="flex-1 sm:flex-none px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  {getAvailableMonths().map(month => (
                    <option key={month} value={month}>
                      {new Date(month + '-01').toLocaleDateString('en-US', { year: 'numeric', month: 'long' })}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {viewMode === 'quarterly' && (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <label className="text-sm font-medium text-slate-700">Quarter:</label>
                <select
                  value={selectedQuarter}
                  onChange={(e) => setSelectedQuarter(e.target.value)}
                  className="flex-1 sm:flex-none px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  {getAvailableQuarters().map(quarter => (
                    <option key={quarter} value={quarter}>
                      {quarter}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {viewMode === 'yearly' && (
              <div className="flex items-center gap-2 w-full sm:w-auto">
                <label className="text-sm font-medium text-slate-700">Year:</label>
                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="flex-1 sm:flex-none px-3 py-2 border border-slate-300 rounded-lg text-sm"
                >
                  {getAvailableYears().map(year => (
                    <option key={year} value={year}>
                      {year}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
          <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 border-l-4 border-green-500">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-600 text-xs sm:text-sm font-medium">Total Income</span>
              <TrendingUp className="text-green-500" size={18} />
            </div>
            <div className="text-xl sm:text-3xl font-bold text-slate-800">{formatCurrency(totalIncome)}</div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 border-l-4 border-red-500">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-600 text-xs sm:text-sm font-medium">Total Expenses</span>
              <TrendingDown className="text-red-500" size={18} />
            </div>
            <div className="text-xl sm:text-3xl font-bold text-slate-800">{formatCurrency(totalExpenses)}</div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 border-l-4 border-blue-500">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-600 text-xs sm:text-sm font-medium">Net Income</span>
              <DollarSign className="text-blue-500" size={18} />
            </div>
            <div className="text-xl sm:text-3xl font-bold text-slate-800">{formatCurrency(netIncome)}</div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6 border-l-4 border-purple-500">
            <div className="flex items-center justify-between mb-2">
              <span className="text-slate-600 text-xs sm:text-sm font-medium">Unallocated</span>
              <Target className="text-purple-500" size={18} />
            </div>
            <div className="text-xl sm:text-3xl font-bold text-slate-800">{formatCurrency(unallocated)}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:gap-8">
          {/* Allocation Goals */}
          <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800">Fund Allocations</h2>
              <button
                onClick={() => setShowAddGoal(true)}
                className="flex items-center gap-1 sm:gap-2 bg-blue-500 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-blue-600 transition text-sm sm:text-base"
              >
                <PlusCircle size={18} />
                <span className="hidden sm:inline">Add Goal</span>
                <span className="sm:hidden">Add</span>
              </button>
            </div>

            {showAddGoal && (
              <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-slate-50 rounded-lg border border-slate-200">
                <h3 className="font-semibold text-slate-700 mb-3 text-sm sm:text-base">New Custom Goal</h3>
                <input
                  type="text"
                  placeholder="Goal name"
                  value={goalForm.name}
                  onChange={(e) => setGoalForm({ ...goalForm, name: e.target.value })}
                  className="w-full p-2 sm:p-2.5 border border-slate-300 rounded-lg mb-2 text-sm sm:text-base"
                />
                <input
                  type="number"
                  placeholder="Current amount ($)"
                  value={goalForm.amount}
                  onChange={(e) => setGoalForm({ ...goalForm, amount: e.target.value })}
                  className="w-full p-2 sm:p-2.5 border border-slate-300 rounded-lg mb-2 text-sm sm:text-base"
                />
                <input
                  type="number"
                  placeholder="Goal amount ($)"
                  value={goalForm.goal}
                  onChange={(e) => setGoalForm({ ...goalForm, goal: e.target.value })}
                  className="w-full p-2 sm:p-2.5 border border-slate-300 rounded-lg mb-3 text-sm sm:text-base"
                />
                <div className="flex gap-2">
                  <button
                    onClick={addCustomGoal}
                    className="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 text-sm sm:text-base font-medium"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => {
                      setShowAddGoal(false);
                      setGoalForm({ name: '', amount: '', goal: '' });
                    }}
                    className="flex-1 bg-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-400 text-sm sm:text-base font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3 sm:space-y-4">
              {allGoals.map((goal, index) => {
                const isCustom = index >= allocations.length;
                const isEditing = editingGoal?.id === goal.id;
                const progressPercentage = goal.goal > 0 ? ((goal.amount / goal.goal) * 100) : 0;
                
                return (
                  <div key={goal.id} className="p-3 sm:p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full ${goal.color}`}></div>
                        <span className="font-semibold text-slate-700 text-sm sm:text-base">{goal.name}</span>
                      </div>
                      <div className="flex items-center gap-2 sm:gap-2">
                        {isEditing ? (
                          <>
                            <button
                              onClick={() => updateGoal(goal.id, isCustom)}
                              className="text-green-600 hover:text-green-700 p-1 sm:p-0"
                            >
                              <Check size={20} />
                            </button>
                            <button
                              onClick={() => setEditingGoal(null)}
                              className="text-red-600 hover:text-red-700 p-1 sm:p-0"
                            >
                              <X size={20} />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => setEditingGoal({ id: goal.id, amount: goal.amount, goal: goal.goal })}
                              className="text-blue-600 hover:text-blue-700 p-1 sm:p-0"
                            >
                              <Edit2 size={18} />
                            </button>
                            {isCustom && (
                              <button
                                onClick={() => deleteCustomGoal(goal.id)}
                                className="text-red-600 hover:text-red-700 p-1 sm:p-0"
                              >
                                <Trash2 size={18} />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                    
                    {isEditing ? (
                      <div className="space-y-2 mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-600 text-xs sm:text-sm w-20">Current:</span>
                          <span className="text-slate-600 text-sm">$</span>
                          <input
                            type="number"
                            value={editingGoal.amount}
                            onChange={(e) => setEditingGoal({ ...editingGoal, amount: e.target.value })}
                            className="flex-1 p-1 border border-slate-300 rounded text-sm"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-slate-600 text-xs sm:text-sm w-20">Goal:</span>
                          <span className="text-slate-600 text-sm">$</span>
                          <input
                            type="number"
                            value={editingGoal.goal}
                            onChange={(e) => setEditingGoal({ ...editingGoal, goal: e.target.value })}
                            className="flex-1 p-1 border border-slate-300 rounded text-sm"
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-lg sm:text-xl font-bold text-slate-800">{formatCurrency(goal.amount)}</span>
                        <span className="text-slate-600 text-xs sm:text-sm">of {formatCurrency(goal.goal)}</span>
                      </div>
                    )}
                    
                    <div className="mt-2 bg-slate-200 rounded-full h-2 overflow-hidden">
                      <div
                        className={`${goal.color} h-full transition-all duration-300`}
                        style={{ width: `${Math.min(progressPercentage, 100)}%` }}
                      ></div>
                    </div>
                    {!isEditing && (
                      <div className="mt-1 text-right">
                        <span className="text-xs text-slate-500">{progressPercentage.toFixed(1)}% complete</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="mt-4 p-3 sm:p-4 bg-slate-100 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-slate-700 text-sm sm:text-base">Total Allocated:</span>
                <span className="text-base sm:text-lg font-bold text-slate-800">{formatCurrency(totalAllocated)}</span>
              </div>
            </div>
          </div>

          {/* Transactions */}
          <div className="bg-white rounded-xl shadow-lg p-4 sm:p-6">
            <div className="flex items-center justify-between mb-4 sm:mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-slate-800">Transactions</h2>
              <button
                onClick={() => setShowAddTransaction(true)}
                className="flex items-center gap-1 sm:gap-2 bg-green-500 text-white px-3 sm:px-4 py-2 rounded-lg hover:bg-green-600 transition text-sm sm:text-base"
              >
                <PlusCircle size={18} />
                <span className="hidden sm:inline">Add</span>
                <span className="sm:hidden">+</span>
              </button>
            </div>

            {showAddTransaction && (
              <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-slate-50 rounded-lg border border-slate-200">
                <h3 className="font-semibold text-slate-700 mb-3 text-sm sm:text-base">New Transaction</h3>
                <select
                  value={txForm.type}
                  onChange={(e) => setTxForm({ ...txForm, type: e.target.value })}
                  className="w-full p-2 sm:p-2.5 border border-slate-300 rounded-lg mb-2 text-sm sm:text-base"
                >
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
                <input
                  type="text"
                  placeholder="Description"
                  value={txForm.description}
                  onChange={(e) => setTxForm({ ...txForm, description: e.target.value })}
                  className="w-full p-2 sm:p-2.5 border border-slate-300 rounded-lg mb-2 text-sm sm:text-base"
                />
                <input
                  type="number"
                  placeholder="Amount"
                  value={txForm.amount}
                  onChange={(e) => setTxForm({ ...txForm, amount: e.target.value })}
                  className="w-full p-2 sm:p-2.5 border border-slate-300 rounded-lg mb-2 text-sm sm:text-base"
                />
                <input
                  type="date"
                  value={txForm.date}
                  onChange={(e) => setTxForm({ ...txForm, date: e.target.value })}
                  className="w-full p-2 sm:p-2.5 border border-slate-300 rounded-lg mb-2 text-sm sm:text-base"
                />
                
                {/* Invoice Upload */}
                <div className="mb-3">
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Attach Invoice (optional)
                  </label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={handleInvoiceUpload}
                    className="w-full p-2 border border-slate-300 rounded-lg text-sm"
                  />
                  {txForm.invoice && (
                    <div className="mt-2 text-xs text-green-600 flex items-center gap-1">
                      <Check size={14} />
                      <span>{txForm.invoice.name} attached</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={addTransaction}
                    className="flex-1 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 text-sm sm:text-base font-medium"
                  >
                    Add
                  </button>
                  <button
                    onClick={() => setShowAddTransaction(false)}
                    className="flex-1 bg-slate-300 text-slate-700 px-4 py-2 rounded-lg hover:bg-slate-400 text-sm sm:text-base font-medium"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-2 sm:space-y-3 max-h-[500px] sm:max-h-[600px] overflow-y-auto">
              {filteredTransactions.length === 0 ? (
                <div className="text-center py-8 sm:py-12 text-slate-400">
                  <DollarSign size={40} className="mx-auto mb-2 sm:mb-3 opacity-50" />
                  <p className="text-sm sm:text-base px-4">
                    {viewMode === 'overall' 
                      ? 'No transactions yet. Add your first transaction to get started!'
                      : viewMode === 'monthly'
                      ? 'No transactions for this month.'
                      : viewMode === 'quarterly'
                      ? 'No transactions for this quarter.'
                      : 'No transactions for this year.'
                    }
                  </p>
                </div>
              ) : (
                filteredTransactions.map((tx) => (
                  <div
                    key={tx.id}
                    className={`p-3 sm:p-4 rounded-lg border-l-4 ${
                      tx.type === 'income' ? 'bg-green-50 border-green-500' : 'bg-red-50 border-red-500'
                    }`}
                  >
                    <div className="flex items-start sm:items-center justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          {tx.type === 'income' ? (
                            <TrendingUp size={14} className="text-green-600 flex-shrink-0" />
                          ) : (
                            <TrendingDown size={14} className="text-red-600 flex-shrink-0" />
                          )}
                          <span className="font-semibold text-slate-800 text-sm sm:text-base truncate">{tx.description}</span>
                          {tx.invoiceData && (
                            <button
                              onClick={() => downloadInvoice(tx.invoiceData, tx.invoiceName)}
                              className="text-blue-500 hover:text-blue-700 flex-shrink-0"
                              title="Download invoice"
                            >
                              📎
                            </button>
                          )}
                        </div>
                        <span className="text-xs sm:text-sm text-slate-500">{tx.date}</span>
                      </div>
                      <div className="flex items-center gap-2 sm:gap-3 flex-shrink-0">
                        <span className={`text-base sm:text-xl font-bold ${
                          tx.type === 'income' ? 'text-green-600' : 'text-red-600'
                        }`}>
                          {tx.type === 'income' ? '+' : '-'}{formatCurrency(tx.amount)}
                        </span>
                        <button
                          onClick={() => deleteTransaction(tx.id)}
                          className="text-red-500 hover:text-red-700 p-1"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
