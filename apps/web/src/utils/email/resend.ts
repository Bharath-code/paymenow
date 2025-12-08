'use server'

import { Resend } from 'resend'

const resend = new Resend(process.env.RESEND_API_KEY)

interface SendEmailParams {
    to: string
    subject: string
    html: string
    replyTo?: string
}

interface SendEmailResult {
    success: boolean
    messageId?: string
    error?: string
}

export async function sendEmail({
    to,
    subject,
    html,
    replyTo,
}: SendEmailParams): Promise<SendEmailResult> {
    if (!process.env.RESEND_API_KEY) {
        console.warn('RESEND_API_KEY not set. Email not sent.')
        return { success: false, error: 'Email service not configured' }
    }

    try {
        const { data, error } = await resend.emails.send({
            from: `${process.env.EMAIL_FROM_NAME || 'PayMeNow'} <${process.env.EMAIL_FROM_ADDRESS || 'noreply@paymenow.app'}>`,
            to: [to],
            subject,
            html,
            replyTo,
        })

        if (error) {
            console.error('Resend error:', error)
            return { success: false, error: error.message }
        }

        return { success: true, messageId: data?.id }
    } catch (err) {
        console.error('Email send error:', err)
        return { success: false, error: 'Failed to send email' }
    }
}

// Convenience function for sending reminder emails
interface ReminderEmailData {
    clientEmail: string
    clientName: string
    invoiceNumber: string
    amount: string
    currency: string
    dueDate: string
    paymentLink: string
    templateType: 'friendly' | 'firm' | 'final'
    senderName: string
    senderEmail?: string
    brandColor?: string
    logoUrl?: string
    overrideBody?: string
}

export async function sendReminderEmail(data: ReminderEmailData): Promise<SendEmailResult> {
    // Import the template generator
    const { getEmailTemplate } = await import('@/utils/templates')

    const { subject, html } = getEmailTemplate(data.templateType, {
        clientName: data.clientName,
        invoiceNumber: data.invoiceNumber,
        amount: data.amount,
        currency: data.currency,
        dueDate: data.dueDate,
        paymentLink: data.paymentLink,
        brandColor: data.brandColor || '#6366f1',
        logoUrl: data.logoUrl,
        senderName: data.senderName,
        overrideBody: data.overrideBody,
    })

    return sendEmail({
        to: data.clientEmail,
        subject,
        html,
        replyTo: data.senderEmail,
    })
}
