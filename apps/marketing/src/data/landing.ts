export const aiFeatures = [
  {
    title: "AI Tone Diplomat",
    description: "Worried about sounding rude? Our AI rewrites your reminders to be 'Polite', 'Firm', or 'Urgent' instantly.",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-8 h-8"><path stroke-linecap="square" stroke-linejoin="miter" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.456 2.456L21.75 6l-1.035.259a3.375 3.375 0 0 0-2.456 2.456ZM16.894 20.567 16.5 21.75l-.394-1.183a2.25 2.25 0 0 0-1.423-1.423L13.5 18.75l1.183-.394a2.25 2.25 0 0 0 1.423-1.423l.394-1.183.394 1.183a2.25 2.25 0 0 0 1.423 1.423l1.183.394-1.183.394a2.25 2.25 0 0 0-1.423 1.423Z" /></svg>`
  },
  {
    title: "Smart Invoice Parser",
    description: "Stop typing. Drag & drop your PDF invoice, and our AI extracts the client, amount, and due date automatically.",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-8 h-8"><path stroke-linecap="square" stroke-linejoin="miter" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" /></svg>`
  },
  {
    title: "Cashflow Oracle",
    description: "Know when you'll get paid. We analyze client history to predict exactly when the money will hit your bank.",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-8 h-8"><path stroke-linecap="square" stroke-linejoin="miter" d="M2.25 18 9 11.25l4.306 4.306a11.95 11.95 0 0 1 5.814-5.518l2.74-1.22m0 0-5.94-2.281m5.94 2.28-2.28 5.941" /></svg>`
  }
];

export const utilityFeatures = [
  {
    title: "Instant Payment Links",
    description: "Make it impossible for them not to pay. Embed one-click checkout links directly in the email.",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-8 h-8"><path stroke-linecap="square" stroke-linejoin="miter" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 0 0 2.25-2.25V6.75A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25v10.5A2.25 2.25 0 0 0 4.5 19.5Z" /></svg>`
  },
  {
    title: "Set & Forget Reminders",
    description: "Schedule the sequence once. We chase them 3 days before, on due date, and every week after until paid.",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-8 h-8"><path stroke-linecap="square" stroke-linejoin="miter" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>`
  },
  {
    title: "Evidence Log",
    description: "Keep a paper trail. See exactly when reminders were sent, opened, and clicked. No more 'I didn't get it'.",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-8 h-8"><path stroke-linecap="square" stroke-linejoin="miter" d="M19.5 12c0-1.232-.046-2.453-.138-3.662a4.006 4.006 0 0 0-3.7-3.7 48.678 48.678 0 0 0-7.324 0 4.006 4.006 0 0 0-3.7 3.7c-.017.22-.032.441-.046.662M19.5 12l3-3m-3 3-3-3m-12 3c0 1.232.046 2.453.138 3.662a4.006 4.006 0 0 0 3.7 3.7 48.656 48.656 0 0 0 7.324 0 4.006 4.006 0 0 0 3.7-3.7c.017-.22.032-.441.046-.662M4.5 12l3 3m-3-3-3 3" /></svg>`
  }
];

const WEB_APP_URL = import.meta.env.PUBLIC_WEB_APP_URL || 'http://localhost:3000';

export const pricing = [
  {
    name: "Free Forever",
    price: {
      monthly: "$0",
      yearly: "$0"
    },
    period: {
      monthly: "/mo",
      yearly: "/yr"
    },
    features: ["3 Active Invoices", "Basic Templates", "Email Reminders", "Manual Entry"],
    cta: "Start Free",
    link: `${WEB_APP_URL}/login`,
    highlight: false,
    type: 'free'
  },
  {
    name: "Pro Freelancer",
    price: {
      monthly: "$10",
      yearly: "$100"
    },
    period: {
      monthly: "/mo",
      yearly: "/yr"
    },
    features: ["Unlimited Invoices", "AI Tone Rewriter", "PDF Invoice Parser", "Payment Predictions", "Custom Branding"],
    cta: "Go Pro",
    link: {
      monthly: `${WEB_APP_URL}/api/checkout?plan=pro_monthly`,
      yearly: `${WEB_APP_URL}/api/checkout?plan=pro_yearly`
    },
    highlight: true,
    type: 'pro'
  },
  {
    name: "Lifetime Deal",
    price: {
      monthly: "$100",
      yearly: "$100"
    },
    period: {
      monthly: "one-time",
      yearly: "one-time"
    },
    features: ["Everything in Pro", "Lifetime Access", "Priority Support", "Founder's Community"],
    cta: "Claim Lifetime Deal",
    link: `${WEB_APP_URL}/api/checkout?plan=lifetime`,
    highlight: true,
    type: 'lifetime'
  }
];

export const lifetimeDeal = {
  price: "$100",
  totalUsers: 100,
  message: "100 Freelancers Only: Lifetime Access to PayMeNow Pro for just $100!",
  cta: "Claim Your Deal Now",
  link: `${WEB_APP_URL}/api/checkout?plan=lifetime`
};

export const faqs = [
  {
    question: "Is the Free plan really free forever?",
    answer: "Yes. You can manage up to 3 active invoices completely free, forever. No credit card required. We only charge for the Pro plan which gives you unlimited invoices and AI features."
  },
  {
    question: "Is my client data safe?",
    answer: "Absolutely. We use bank-level encryption for all data. We do not sell your data to third parties, and we never store your clients' banking information (all payments are handled secure via Dodo Payments)."
  },
  {
    question: "How does the AI reminder system work?",
    answer: "Our AI analyzes your invoice details and drafts polite, professional emails. You can choose the tone (Friendly, Firm, or Urgent), and you can always edit the email before it's sent."
  },
  {
    question: "Can I export my data if I leave?",
    answer: "Yes, it's your data. You can export all your invoices and client details to CSV at any time from your dashboard."
  },
  {
    question: "What happens if a client doesn't pay?",
    answer: "We'll keep chasing them based on your schedule! Our system will send reminders at the intervals you set (e.g., 3 days before, on due date, every week after) until the invoice is marked as paid."
  }
];

export const securityFeatures = [
  {
    title: "Bank-Level Encryption",
    description: "All data is encrypted at rest and in transit using industry-standard AES-256 encryption.",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="square" stroke-linejoin="miter" d="M16.5 10.5V6.75a4.5 4.5 0 1 0-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 0 0 2.25-2.25v-6.75a2.25 2.25 0 0 0-2.25-2.25H6.75a2.25 2.25 0 0 0-2.25 2.25v6.75a2.25 2.25 0 0 0 2.25 2.25Z" /></svg>`
  },
  {
    title: "Privacy First",
    description: "We are not in the business of selling data. Your client list and financial data are yours alone.",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="square" stroke-linejoin="miter" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z" /><path stroke-linecap="square" stroke-linejoin="miter" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z" /></svg>`
  },
  {
    title: "Zero Banking Storage",
    description: "We don't touch the money. All payments are processed directly through Dodo Payments' secure infrastructure.",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="square" stroke-linejoin="miter" d="M9 12.75 11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 0 1-1.043 3.296 3.745 3.745 0 0 1-3.296 1.043A3.745 3.745 0 0 1 12 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 0 1-3.296-1.043 3.745 3.745 0 0 1-1.043-3.296A3.745 3.745 0 0 1 3 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 0 1 1.043-3.296 3.746 3.746 0 0 1 3.296-1.043A3.746 3.746 0 0 1 12 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 0 1 3.296 1.043 3.746 3.746 0 0 1 1.043 3.296A3.745 3.745 0 0 1 21 12Z" /></svg>`
  },
  {
    title: "Data Ownership",
    description: "Export your entire account history, client list, and invoices to CSV format whenever you want.",
    icon: `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" class="w-6 h-6"><path stroke-linecap="square" stroke-linejoin="miter" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" /></svg>`
  }
];
