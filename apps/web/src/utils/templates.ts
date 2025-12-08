export function getEmailTemplate(
  type: string,
  data: {
    clientName: string;
    invoiceNumber: string;
    amount: string;
    currency: string;
    dueDate: string;
    paymentLink: string;
    brandColor: string;
    logoUrl?: string;
    senderName: string;
    overrideBody?: string;
  }
) {
  const headerStyle = `border-bottom: 4px solid ${data.brandColor}; padding-bottom: 12px; margin-bottom: 24px;`;
  const buttonStyle = `background-color: ${data.brandColor}; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; display: inline-block; font-weight: bold;`;

  let subject = '';
  let body = '';

  if (data.overrideBody) {
    // If custom body is provided (e.g. via AI rewrite), use it.
    // We assume the AI returns plain text with newlines, so we convert newlines to <p> tags or <br>
    // For better formatting, we wrap paragraphs.
    body = data.overrideBody.split('\n\n').map(p => `<p>${p}</p>`).join('');
    subject = `Invoice #${data.invoiceNumber} from ${data.senderName}`; // Default subject for custom body
  } else {
    switch (type) {
        case 'friendly':
        subject = `Invoice #${data.invoiceNumber} from ${data.senderName}`;
        body = `
            <p>Hi ${data.clientName},</p>
            <p>Hope you're having a great week!</p>
            <p>I just wanted to send a quick note that Invoice <strong>#${data.invoiceNumber}</strong> for <strong>${data.currency} ${data.amount}</strong> was due on ${data.dueDate}.</p>
            <p>I know things get busy, so here is a link to pay it quickly:</p>
        `;
        break;
        case 'firm':
        subject = `OVERDUE: Invoice #${data.invoiceNumber} is outstanding`;
        body = `
            <p>Hi ${data.clientName},</p>
            <p>This is a reminder that Invoice <strong>#${data.invoiceNumber}</strong> for <strong>${data.currency} ${data.amount}</strong> is now overdue.</p>
            <p>Please arrange for payment immediately using the link below to avoid any interruption in service.</p>
        `;
        break;
        case 'final':
        subject = `FINAL NOTICE: Invoice #${data.invoiceNumber}`;
        body = `
            <p>${data.clientName},</p>
            <p>We still have not received payment for Invoice <strong>#${data.invoiceNumber}</strong>.</p>
            <p>This is your final notice. If payment of <strong>${data.currency} ${data.amount}</strong> is not received immediately, we will be forced to take further action.</p>
        `;
        break;
        default:
        subject = `Invoice #${data.invoiceNumber}`;
        body = `<p>Please find the invoice details below.</p>`;
    }
  }

  const html = `
    <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px; background: white;">
      <div style="${headerStyle}">
        ${data.logoUrl ? `<img src="${data.logoUrl}" alt="${data.senderName}" style="height: 40px;" />` : `<h2 style="color: ${data.brandColor}; margin: 0;">${data.senderName}</h2>`}
      </div>
      <div style="font-size: 16px; line-height: 1.6; color: #334155;">
        ${body}
        <div style="margin-top: 24px; margin-bottom: 24px; text-align: center;">
          <a href="${data.paymentLink}" style="${buttonStyle}">Pay Invoice Now</a>
        </div>
        <p style="font-size: 14px; color: #64748b;">Thank you,<br/>${data.senderName}</p>
      </div>
    </div>
  `;

  return { subject, html };
}
