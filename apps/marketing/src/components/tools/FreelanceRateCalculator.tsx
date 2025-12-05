import React, { useState, useEffect } from 'react';

export default function FreelanceRateCalculator() {
    const [annualGoal, setAnnualGoal] = useState<number>(100000);
    const [billableHoursPerWeek, setBillableHoursPerWeek] = useState<number>(25);
    const [weeksOff, setWeeksOff] = useState<number>(4);
    const [monthlyExpenses, setMonthlyExpenses] = useState<number>(500);
    const [taxRate, setTaxRate] = useState<number>(30); // Percentage

    const [result, setResult] = useState({
        hourly: 0,
        daily: 0,
        weekly: 0,
        monthly: 0,
        grossNeeded: 0
    });

    useEffect(() => {
        // 1. Calculate Total Gross Income Needed
        // (Goal / (1 - TaxRate)) + Annual Expenses
        // Actually, simpler: Goal is usually "Take Home". Let's assume Goal is Gross for simplicity, 
        // or add a toggle. Let's assume Goal is GROSS REVENUE for this MVP to avoid tax complexity confusion.
        // Wait, users usually think in "What I want in my pocket". 
        // Let's do: Target Net Income + Taxes + Expenses = Gross Revenue Needed.

        const annualExpenses = monthlyExpenses * 12;
        const targetNet = annualGoal;

        // Formula: Gross = (Net + Expenses) / (1 - TaxRate)
        // Example: Want 70k net. Expenses 10k. Tax 30%.
        // Gross = (70 + 10) / 0.7 = 114k.
        // Check: 114k * 0.3 = 34.2k tax. 114 - 34.2 - 10 = 69.8k (approx).

        // However, usually freelancers just do: (Goal + Expenses) / TotalHours
        // Let's stick to the simplest "Revenue Goal" approach first, but let's label it clearly.
        // Let's treat "Annual Income Goal" as Pre-Tax Salary equivalent they want.

        const totalRevenueNeeded = annualGoal + annualExpenses;

        // 2. Calculate Total Billable Hours
        const weeksWorking = 52 - weeksOff;
        const totalBillableHours = billableHoursPerWeek * weeksWorking;

        if (totalBillableHours <= 0) return;

        const hourlyRate = totalRevenueNeeded / totalBillableHours;

        setResult({
            hourly: hourlyRate,
            daily: hourlyRate * (billableHoursPerWeek / 5), // Avg daily based on 5 day week
            weekly: hourlyRate * billableHoursPerWeek,
            monthly: totalRevenueNeeded / 12,
            grossNeeded: totalRevenueNeeded
        });

    }, [annualGoal, billableHoursPerWeek, weeksOff, monthlyExpenses, taxRate]);

    return (
        <div className="card-neo bg-white p-6 md:p-8 max-w-4xl mx-auto">
            <div className="grid md:grid-cols-2 gap-12">

                {/* Input Section */}
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-900 mb-2 uppercase tracking-wide">
                            Annual Income Goal ($)
                        </label>
                        <p className="text-xs text-slate-500 mb-2">Pre-tax salary you'd like to earn.</p>
                        <input
                            type="number"
                            value={annualGoal}
                            onChange={(e) => setAnnualGoal(Number(e.target.value))}
                            className="w-full p-3 border-2 border-slate-900 rounded focus:ring-2 focus:ring-indigo-600 focus:outline-none font-mono text-lg"
                            step="1000"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-bold text-slate-900 mb-2 uppercase tracking-wide">
                                Billable Hours/Week
                            </label>
                            <input
                                type="number"
                                value={billableHoursPerWeek}
                                onChange={(e) => setBillableHoursPerWeek(Number(e.target.value))}
                                className="w-full p-3 border-2 border-slate-900 rounded focus:ring-2 focus:ring-indigo-600 font-mono text-lg"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-bold text-slate-900 mb-2 uppercase tracking-wide">
                                Weeks Off/Year
                            </label>
                            <input
                                type="number"
                                value={weeksOff}
                                onChange={(e) => setWeeksOff(Number(e.target.value))}
                                className="w-full p-3 border-2 border-slate-900 rounded focus:ring-2 focus:ring-indigo-600 font-mono text-lg"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-900 mb-2 uppercase tracking-wide">
                            Monthly Expenses ($)
                        </label>
                        <p className="text-xs text-slate-500 mb-2">Software, hosting, internet, co-working space.</p>
                        <input
                            type="number"
                            value={monthlyExpenses}
                            onChange={(e) => setMonthlyExpenses(Number(e.target.value))}
                            className="w-full p-3 border-2 border-slate-900 rounded focus:ring-2 focus:ring-indigo-600 font-mono text-lg"
                        />
                    </div>
                </div>

                {/* Result Section */}
                <div className="space-y-6">
                    <div className="bg-slate-900 text-white p-8 border-2 border-slate-900 shadow-[8px_8px_0px_0px_rgba(79,70,229,1)]">
                        <h3 className="text-indigo-300 text-sm font-bold uppercase mb-2">Minimum Hourly Rate</h3>
                        <div className="text-5xl font-black font-mono text-white mb-8">
                            ${Math.ceil(result.hourly)}<span className="text-xl text-slate-500 font-normal">/hr</span>
                        </div>

                        <div className="space-y-4 pt-6 border-t border-slate-800">
                            <div className="flex justify-between items-end">
                                <span className="text-slate-400 text-sm">Daily Rate</span>
                                <span className="font-mono font-bold text-xl">${Math.ceil(result.daily)}</span>
                            </div>
                            <div className="flex justify-between items-end">
                                <span className="text-slate-400 text-sm">Weekly Rate</span>
                                <span className="font-mono font-bold text-xl">${Math.ceil(result.weekly)}</span>
                            </div>
                            <div className="flex justify-between items-end">
                                <span className="text-slate-400 text-sm">Monthly Revenue</span>
                                <span className="font-mono font-bold text-xl">${Math.ceil(result.monthly)}</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-indigo-50 p-4 border-2 border-indigo-100 text-sm text-indigo-900">
                        <p className="font-bold mb-1">Reality Check:</p>
                        <p>
                            To earn <strong>${annualGoal.toLocaleString()}</strong> working <strong>{billableHoursPerWeek}</strong> hours/week (with {weeksOff} weeks off),
                            you need to invoice <strong>${result.grossNeeded.toLocaleString()}</strong> per year.
                        </p>
                    </div>
                </div>

            </div>
        </div>
    );
}
