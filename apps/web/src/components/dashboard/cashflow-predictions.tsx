'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { TrendingUp, Calendar, Sparkles } from "lucide-react"
import Link from "next/link"

interface PaymentPrediction {
    invoiceId: string;
    invoiceNumber: string;
    clientName: string;
    amount: number;
    currency: string;
    predictedDate: string;
    daysUntilPayment: number;
    confidence: 'high' | 'medium' | 'low';
}

const confidenceColors = {
    high: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
    medium: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    low: 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
}

export function CashflowPredictions({ predictions }: { predictions: PaymentPrediction[] }) {
    if (predictions.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-lg">
                        <Sparkles className="w-5 h-5 text-primary" />
                        Cashflow Oracle
                    </CardTitle>
                    <CardDescription>AI-powered payment predictions</CardDescription>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">
                        No pending invoices to predict. Create an invoice to see AI predictions!
                    </p>
                </CardContent>
            </Card>
        )
    }

    const totalExpected = predictions.reduce((sum, p) => sum + p.amount, 0)
    const currency = predictions[0]?.currency || 'USD'

    return (
        <Card>
            <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                    <div>
                        <CardTitle className="flex items-center gap-2 text-lg">
                            <Sparkles className="w-5 h-5 text-primary" />
                            Cashflow Oracle
                        </CardTitle>
                        <CardDescription>AI-powered payment predictions</CardDescription>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-muted-foreground">Expected Soon</p>
                        <p className="text-xl font-bold text-foreground">${totalExpected.toLocaleString()}</p>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="space-y-3">
                {predictions.map((prediction) => (
                    <Link
                        key={prediction.invoiceId}
                        href={`/dashboard/invoices`}
                        className="flex items-center justify-between p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors group"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                                <Calendar className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                                <p className="font-medium text-foreground group-hover:text-primary transition-colors">
                                    {prediction.clientName}
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    {prediction.invoiceNumber} • ${prediction.amount.toLocaleString()}
                                </p>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="flex items-center gap-2">
                                <TrendingUp className="w-4 h-4 text-emerald-500" />
                                <span className="font-medium text-foreground">{prediction.predictedDate}</span>
                            </div>
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${confidenceColors[prediction.confidence]}`}>
                                {prediction.daysUntilPayment > 0
                                    ? `in ${prediction.daysUntilPayment}d`
                                    : prediction.daysUntilPayment === 0
                                        ? 'Today'
                                        : `${Math.abs(prediction.daysUntilPayment)}d overdue`
                                }
                            </span>
                        </div>
                    </Link>
                ))}
            </CardContent>
        </Card>
    )
}
