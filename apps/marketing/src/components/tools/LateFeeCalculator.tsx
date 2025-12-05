import React, { useState, useEffect } from 'react';

export default function LateFeeCalculator() {
    const [amount, setAmount] = useState<number>(1000);
    const [daysOverdue, setDaysOverdue] = useState<number>(15);
    const [interestRate, setInterestRate] = useState<number>(1.5); // Monthly rate
    const [includeFlatFee, setIncludeFlatFee] = useState<boolean>(false);
    const [flatFee, setFlatFee] = useState<number>(25);

    const [result, setResult] = useState({ fee: 0, total: 0, annualRate: 0 });

    useEffect(() => {
        // Simple Interest Calculation: Principal * Rate * Time
        // Interest is usually compounded monthly, but for simple late fees, 
        // it's often calculated as (Monthly Rate / 30) * Days Overdue.

        // Daily rate
        const dailyRate = (interestRate / 100) / 30;
        const interestAmount = amount * dailyRate * daysOverdue;

        let totalFee = interestAmount;
        if (includeFlatFee) {
            totalFee += flatFee;
        }

        setResult({
            fee: totalFee,
            total: amount + totalFee,
            annualRate: interestRate * 12
        });
    }, [amount, daysOverdue, interestRate, includeFlatFee, flatFee]);

    return (
        <div className="card-neo bg-white p-6 md:p-8 max-w-2xl mx-auto">
            <div className="grid md:grid-cols-2 gap-8">

                {/* Input Section */}
                <div className="space-y-6">
                    <div>
                        <label className="block text-sm font-bold text-slate-900 mb-2 uppercase tracking-wide">
                            Invoice Amount ($)
                        </label>
                        <input
                            type="number"
                            value={amount}
                            onChange={(e) => setAmount(Number(e.target.value))}
                            className="w-full p-3 border-2 border-slate-900 rounded focus:ring-2 focus:ring-indigo-600 focus:outline-none font-mono text-lg"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-900 mb-2 uppercase tracking-wide">
                            Days Overdue
                        </label>
                        <input
                            type="number"
                            value={daysOverdue}
                            onChange={(e) => setDaysOverdue(Number(e.target.value))}
                            className="w-full p-3 border-2 border-slate-900 rounded focus:ring-2 focus:ring-indigo-600 focus:outline-none font-mono text-lg"
                        />
                        <input
                            type="range"
                            min="1"
                            max="90"
                            value={daysOverdue}
                            onChange={(e) => setDaysOverdue(Number(e.target.value))}
                            className="w-full mt-2 accent-indigo-600"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-slate-900 mb-2 uppercase tracking-wide">
                            Monthly PayMeNow Rate (%)
                        </label>
                        <div className="flex gap-2">
                            {[1, 1.5, 2].map((rate) => (
                                <button
                                    key={rate}
                                    onClick={() => setInterestRate(rate)}
                                    className={`px-3 py-2 text-sm font-bold border-2 border-slate-900 transition-all ${interestRate === rate
                                        ? 'bg-indigo-600 text-white'
                                        : 'bg-white text-slate-900 hover:bg-slate-50'
                                        }`}
                                >
                                    {rate}%
                                </button>
                            ))}
                            <div className="relative flex-1">
                                <input
                                    type="number"
                                    value={interestRate}
                                    onChange={(e) => setInterestRate(Number(e.target.value))}
                                    className="w-full p-2 border-2 border-slate-900 rounded focus:ring-indigo-600 font-mono text-center"
                                    step="0.1"
                                />
                            </div>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">
                            *Annual Rate (APR): {result.annualRate}%
                        </p>
                    </div>

                    <div className="flex items-center gap-3 p-3 bg-slate-50 border border-slate-200 rounded">
                        <input
                            type="checkbox"
                            id="flatFee"
                            checked={includeFlatFee}
                            onChange={(e) => setIncludeFlatFee(e.target.checked)}
                            className="w-5 h-5 text-indigo-600 border-2 border-slate-900 rounded focus:ring-indigo-600"
                        />
                        <div className="flex-1">
                            <label htmlFor="flatFee" className="text-sm font-bold text-slate-900 cursor-pointer">
                                Add Admin Fee
                            </label>
                        </div>
                        {includeFlatFee && (
                            <input
                                type="number"
                                value={flatFee}
                                onChange={(e) => setFlatFee(Number(e.target.value))}
                                className="w-20 p-1 border border-slate-300 rounded text-right font-mono"
                            />
                        )}
                    </div>
                </div>

                {/* Result Section */}
                <div className="bg-slate-900 text-white p-6 flex flex-col justify-between border-2 border-slate-900 shadow-lg">
                    <div>
                        <h3 className="text-slate-400 text-sm font-bold uppercase mb-1">Total Late Fee</h3>
                        <div className="text-4xl font-black font-mono text-green-400 mb-6">
                            ${result.fee.toFixed(2)}
                        </div>

                        <h3 className="text-slate-400 text-sm font-bold uppercase mb-1">New Invoice Total</h3>
                        <div className="text-2xl font-bold font-mono text-white mb-6">
                            ${result.total.toFixed(2)}
                        </div>
                    </div>

                    <div className="bg-slate-800 p-4 rounded text-sm text-slate-300 italic border border-slate-700">
                        "Per our agreement, a late fee of ${result.fee.toFixed(2)} has been applied for being {daysOverdue} days overdue."
                    </div>
                </div>

            </div>
        </div>
    );
}
