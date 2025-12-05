import React, { useState } from 'react';
import { pricing } from '../../data/landing';

export default function PricingTable() {
    const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

    return (
        <div className="w-full">
            {/* Toggle */}
            <div className="flex justify-center mb-12">
                <div className="inline-flex border-2 border-white">
                    <button
                        onClick={() => setBillingCycle('monthly')}
                        className={`px-8 py-3 text-sm font-black uppercase tracking-wide transition-all duration-200 border-r border-white
                            ${billingCycle === 'monthly'
                                ? 'bg-white text-slate-900'
                                : 'bg-transparent text-white hover:bg-white/10'
                            }`}
                    >
                        Monthly
                    </button>
                    <button
                        onClick={() => setBillingCycle('yearly')}
                        className={`px-8 py-3 text-sm font-black uppercase tracking-wide transition-all duration-200 relative
                            ${billingCycle === 'yearly'
                                ? 'bg-white text-slate-900'
                                : 'bg-transparent text-white hover:bg-white/10'
                            }`}
                    >
                        Yearly
                        <span className="absolute -top-3 -right-3 bg-amber-400 text-slate-900 text-[10px] font-black px-2 py-0.5 border border-slate-900">
                            -20%
                        </span>
                    </button>
                </div>
            </div>

            {/* Cards */}
            <div className="grid md:grid-cols-3 gap-8 items-start text-left">
                {pricing.map((plan, index) => {
                    const isLifetime = plan.type === 'lifetime';
                    const price = typeof plan.price === 'string' ? plan.price : plan.price[billingCycle];
                    const period = typeof plan.period === 'string' ? plan.period : plan.period[billingCycle];
                    const link = typeof plan.link === 'string' ? plan.link : plan.link[billingCycle];

                    return (
                        <div
                            key={index}
                            className={`p-8 border-2 ${plan.highlight ? 'bg-indigo-600 border-white text-white shadow-[8px_8px_0px_0px_#ffffff]' : 'bg-slate-800 border-slate-700 text-slate-300'} relative flex flex-col h-full transition-transform hover:-translate-y-1 duration-300`}
                        >
                            {plan.highlight && !isLifetime && (
                                <div className="absolute -top-4 -right-4 bg-white text-slate-900 text-xs font-black px-3 py-1 border-2 border-slate-900 uppercase tracking-wide">
                                    Most Popular
                                </div>
                            )}
                            {isLifetime && (
                                <div className="absolute -top-4 -right-4 bg-amber-400 text-slate-900 text-xs font-black px-3 py-1 border-2 border-slate-900 uppercase tracking-wide animate-pulse">
                                    Limited Time
                                </div>
                            )}

                            <h3 className="text-2xl font-bold mb-2 font-display">{plan.name}</h3>
                            <div className="mt-4 mb-8">
                                <span className="text-5xl font-black tracking-tighter">{price}</span>
                                {period && <span className="text-lg font-medium opacity-80">{period}</span>}
                            </div>

                            <ul className="space-y-4 mb-8 flex-1">
                                {plan.features.map((feature, i) => (
                                    <li key={i} className="flex items-center font-medium">
                                        <div className={`w-5 h-5 mr-3 flex items-center justify-center border ${plan.highlight ? 'border-white bg-white text-indigo-600' : 'border-slate-500 bg-slate-700'}`}>
                                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="4"><path strokeLinecap="square" strokeLinejoin="miter" d="M5 13l4 4L19 7"></path></svg>
                                        </div>
                                        {feature}
                                    </li>
                                ))}
                            </ul>

                            <div className="mt-auto">
                                <a
                                    href={link}
                                    className={`block w-full py-4 px-4 font-black text-center uppercase tracking-wide border-2 transition-all ${plan.highlight ? 'bg-white text-indigo-600 border-white hover:bg-slate-100' : 'bg-slate-900 text-white border-white hover:bg-slate-800'}`}
                                >
                                    {plan.cta}
                                </a>
                                {price === "$0" && <p className="text-xs text-center opacity-60 mt-3 font-mono">NO CREDIT CARD REQUIRED</p>}
                                {isLifetime && <p className="text-xs text-center opacity-80 mt-3 font-mono text-amber-200">ONE-TIME PAYMENT</p>}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
