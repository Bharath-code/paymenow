export interface JobTemplate {
    slug: string;
    jobTitle: string;
    category: string;
    description: string;
    challenges: string[];
    sampleInvoiceItems: { description: string; price: number }[];
    avgRate: { min: number; max: number };
}

export const jobTemplates: JobTemplate[] = [
    // Development
    {
        slug: "react-developers",
        jobTitle: "React Developers",
        category: "Development",
        description: "Professional invoice template tailored for React developers. Include components built, API integration hours, and code refactoring services.",
        challenges: ["Scope creep in component complexity", "Unpaid hours for debugging third-party libraries", "Client delaying content for UI implementation"],
        sampleInvoiceItems: [
            { description: "Frontend Architecture Setup", price: 1200 },
            { description: "Component Library Implementation", price: 2500 },
            { description: "API Integration & State Management", price: 1800 },
            { description: "Performance Optimization (Lighthouse Score)", price: 800 }
        ],
        avgRate: { min: 60, max: 150 }
    },
    {
        slug: "nodejs-developers",
        jobTitle: "Node.js Developers",
        category: "Development",
        description: "Invoice template for Node.js backend developers. Bill for API endpoint creation, database schema design, and server deployment.",
        challenges: ["Unclear API specifications", "Environment configuration issues on client servers", "Debugging legacy code integration"],
        sampleInvoiceItems: [
            { description: "Microservices Architecture Design", price: 3000 },
            { description: "RESTful API Endpoint Development", price: 2000 },
            { description: "Database Migration & Schema Setup", price: 1500 },
            { description: "AWS Lambda / Serverless Deployment", price: 1000 }
        ],
        avgRate: { min: 70, max: 160 }
    },
    {
        slug: "wordpress-developers",
        jobTitle: "WordPress Developers",
        category: "Development",
        description: "Standard invoice for WordPress projects. Itemize theme customization, plugin development, and site migration tasks.",
        challenges: ["Client changing themes mid-project", "Plugin conflicts causing unpaid debugging time", "Expectation of 24/7 support after launch"],
        sampleInvoiceItems: [
            { description: "Custom Theme Development", price: 2500 },
            { description: "Plugin Installation & Configuration", price: 500 },
            { description: "Content Migration from Legacy Site", price: 800 },
            { description: "SEO & Speed Optimization Setup", price: 600 }
        ],
        avgRate: { min: 40, max: 100 }
    },
    {
        slug: "fullstack-developers",
        jobTitle: "Full Stack Developers",
        category: "Development",
        description: "Comprehensive invoice template for full stack projects. Cover frontend UI, backend logic, and database management in one professional document.",
        challenges: ["Balancing frontend vs. backend workload", "Scope creep in both UI and logic", "Deployment complexity"],
        sampleInvoiceItems: [
            { description: "End-to-End Feature Implementation", price: 3500 },
            { description: "Database Design & API Integration", price: 2000 },
            { description: "Responsive UI Development", price: 1800 },
            { description: "CI/CD Pipeline Setup", price: 900 }
        ],
        avgRate: { min: 70, max: 160 }
    },
    {
        slug: "mobile-app-developers",
        jobTitle: "Mobile App Developers",
        category: "Development",
        description: "Invoice template for iOS and Android developers. Clearly bill for UI implementation, local storage logic, and App Store submission support.",
        challenges: ["App Store rejection handling", "Device fragmentation issues", "Last-minute UI changes"],
        sampleInvoiceItems: [
            { description: "Native App Development (iOS/Android)", price: 4000 },
            { description: "UI/UX Implementation", price: 2500 },
            { description: "Offline Storage & Sync Logic", price: 1500 },
            { description: "App Store Submission Support", price: 500 }
        ],
        avgRate: { min: 80, max: 180 }
    },

    // Design
    {
        slug: "graphic-designers",
        jobTitle: "Graphic Designers",
        category: "Design",
        description: "Create beautiful invoices for your design work. Perfect for billing logo design, branding packages, and marketing materials.",
        challenges: ["Endless revision cycles", "Client providing low-res assets", "Vague feedback like 'make it pop'"],
        sampleInvoiceItems: [
            { description: "Logo Concept & Iterations (3 Variations)", price: 1500 },
            { description: "Brand Guidelines PDF", price: 1000 },
            { description: "Social Media Assets Package", price: 800 },
            { description: "Print Collateral Design", price: 600 }
        ],
        avgRate: { min: 50, max: 120 }
    },
    {
        slug: "ui-ux-designers",
        jobTitle: "UI/UX Designers",
        category: "Design",
        description: "Invoice template for interface and experience designers. Bill for wireframing, high-fidelity mockups, and user research sessions.",
        challenges: ["Design by committee", "Lack of clear user requirements", "Developers not following specs"],
        sampleInvoiceItems: [
            { description: "User Research & Personas", price: 1200 },
            { description: "Wireframing & Prototyping", price: 2000 },
            { description: "High-Fidelity UI Design", price: 3000 },
            { description: "Design System Documentation", price: 1500 }
        ],
        avgRate: { min: 75, max: 150 }
    },
    {
        slug: "brand-designers",
        jobTitle: "Brand Designers",
        category: "Design",
        description: "Invoice specifically for branding experts. Capture value for strategy workshops, visual identity systems, and brand voice definition.",
        challenges: ["Subjective client preferences", "Comparing your work to 'Fiverr cheap logos'", "Trademark issues"],
        sampleInvoiceItems: [
            { description: "Brand Strategy Workshop", price: 2000 },
            { description: "Visual Identity System", price: 4000 },
            { description: "Typography & Color Palette", price: 1200 },
            { description: "Brand Book & Usage Guidelines", price: 1800 }
        ],
        avgRate: { min: 80, max: 200 }
    },
    {
        slug: "motion-designers",
        jobTitle: "Motion Designers",
        category: "Design",
        description: "Invoice template for motion graphics projects. Itemize storyboarding, animation minutes, and sound design integration.",
        challenges: ["Render times delaying delivery", "Client wanting changes after rendering", "Complex physics simulations"],
        sampleInvoiceItems: [
            { description: "Storyboard & Style Frames", price: 1500 },
            { description: "2D Animation (60s)", price: 3000 },
            { description: "3D Asset Modeling & Texturing", price: 2500 },
            { description: "Sound Design & Mixing", price: 800 }
        ],
        avgRate: { min: 60, max: 140 }
    },

    // Creative
    {
        slug: "copywriters",
        jobTitle: "Copywriters",
        category: "Creative",
        description: "Simple invoice template for freelance writers. Bill by word count, project fee, or hourly rate for blog posts, landing pages, and email sequences.",
        challenges: ["Scope creep in revisions", "Tone of voice mismatch", "Research time not being valued"],
        sampleInvoiceItems: [
            { description: "Website Copy (Home, About, Services)", price: 1500 },
            { description: "Blog Post Package (4 Articles)", price: 1200 },
            { description: "Email Drip Campaign (5 Emails)", price: 1000 },
            { description: "SEO Optimization & Keyword Research", price: 500 }
        ],
        avgRate: { min: 60, max: 150 }
    },
    {
        slug: "content-writers",
        jobTitle: "Content Writers",
        category: "Creative",
        description: "Invoice template for content creators. Perfect for billing articles, whitepapers, case studies, and social media captions.",
        challenges: ["Tight deadlines", "Lack of briefs", "Ghosting after submission"],
        sampleInvoiceItems: [
            { description: "Long-form Article (1500 words)", price: 400 },
            { description: "Whitepaper Research & Writing", price: 2000 },
            { description: "Case Study Creation", price: 600 },
            { description: "Content Strategy Plan", price: 1000 }
        ],
        avgRate: { min: 50, max: 120 }
    },
    {
        slug: "video-editors",
        jobTitle: "Video Editors",
        category: "Creative",
        description: "Invoice template for post-production work. Bill for rough cuts, color grading, sound mixing, and final export.",
        challenges: ["Large file transfer issues", "Clients not providing timestamps", " 'Just one small change' x 10"],
        sampleInvoiceItems: [
            { description: "Raw Footage Logging & Organization", price: 500 },
            { description: "Rough Cut Assembly", price: 1000 },
            { description: "Color Grading & correction", price: 800 },
            { description: "Final Export & Formatting", price: 300 }
        ],
        avgRate: { min: 50, max: 130 }
    },
    {
        slug: "photographers",
        jobTitle: "Photographers",
        category: "Creative",
        description: "Professional invoice for photography services. Include day rate, editing fees, equipment rental, and licensing usage rights.",
        challenges: ["Weather conditions cancelling shoots", "Clients wanting all RAW files", "Delayed selection of final images"],
        sampleInvoiceItems: [
            { description: "Full Day Shoot (8 hours)", price: 1200 },
            { description: "Post-Processing & Retouching", price: 600 },
            { description: "Equipment Rental Fee", price: 300 },
            { description: "Commercial Usage License", price: 1000 }
        ],
        avgRate: { min: 75, max: 200 }
    },

    // Professional
    {
        slug: "consultants",
        jobTitle: "Business Consultants",
        category: "Professional Services",
        description: "Standard consulting invoice template. Bill for strategic advice, workshops, analysis reports, and implementation support.",
        challenges: ["Defining 'value' of advice", "Scope ambiguity", "Delayed implementation by client team"],
        sampleInvoiceItems: [
            { description: "Strategic Assessment & Audit", price: 3000 },
            { description: "Strategy Development Workshop", price: 2500 },
            { description: "Monthly Retainer Services", price: 5000 },
            { description: "Performance Analysis Report", price: 1500 }
        ],
        avgRate: { min: 150, max: 500 }
    },
    {
        slug: "marketing-consultants",
        jobTitle: "Marketing Consultants",
        category: "Professional Services",
        description: "Invoice template for marketing experts. Itemize strategy sessions, campaign management, ad spend optimization, and analytics reporting.",
        challenges: ["Attributing ROI to specific actions", "Budget constraints", "Market volatility"],
        sampleInvoiceItems: [
            { description: "Marketing Strategy Roadmap", price: 2500 },
            { description: "Social Media Campaign Management", price: 2000 },
            { description: "PPC Ad Account Audit", price: 800 },
            { description: "Monthly Reporting & Analysis", price: 600 }
        ],
        avgRate: { min: 100, max: 300 }
    },
    {
        slug: "bookkeepers",
        jobTitle: "Bookkeepers",
        category: "Professional Services",
        description: "Simple invoice for bookkeeping services. Bill for monthly reconciliation, payroll processing, and financial statement preparation.",
        challenges: ["Missing receipts from clients", "Last-minute tax deadlines", "Messy historical data"],
        sampleInvoiceItems: [
            { description: "Monthly Reconciliation", price: 500 },
            { description: "Payroll Processing", price: 300 },
            { description: "Financial Statement Preparation", price: 400 },
            { description: "Tax Season Support", price: 800 }
        ],
        avgRate: { min: 40, max: 100 }
    },
    {
        slug: "virtual-assistants",
        jobTitle: "Virtual Assistants",
        category: "Professional Services",
        description: "Invoice template for VA services. Bill for hours worked, email management, scheduling, and administrative tasks.",
        challenges: ["Task switching costs", "Unclear instructions", "Availability expectations"],
        sampleInvoiceItems: [
            { description: "Email & Calendar Management (Monthly)", price: 800 },
            { description: "Data Entry & CRM Updates", price: 400 },
            { description: "Travel Planning & Booking", price: 200 },
            { description: "Social Media Scheduling", price: 300 }
        ],
        avgRate: { min: 25, max: 60 }
    },
    {
        slug: "translators",
        jobTitle: "Translators",
        category: "Professional Services",
        description: "Invoice template for translation services. Bill per word, per page, or per hour for document translation and proofreading.",
        challenges: ["Context nuance loss", "Technical terminology difficulty", "Impossible deadlines"],
        sampleInvoiceItems: [
            { description: "Document Translation (Per Word)", price: 500 },
            { description: "Proofreading & Editing", price: 200 },
            { description: "Localization Consulting", price: 400 },
            { description: "Certified Translation Fee", price: 100 }
        ],
        avgRate: { min: 30, max: 80 }
    },
    {
        slug: "web-designers",
        jobTitle: "Web Designers",
        category: "Design",
        description: "Invoice template for web design projects. Bill for site layout, visual assets, responsiveness checks, and implementation handoff.",
        challenges: ["Browser compatibility issues", "Client wanting 'Amazon' for $500", "Content delays"],
        sampleInvoiceItems: [
            { description: "Homepage & Core Pages Design", price: 2500 },
            { description: "Mobile Responsiveness Layouts", price: 1000 },
            { description: "Style Guide & Assets Export", price: 800 },
            { description: "Developer Handoff Support", price: 500 }
        ],
        avgRate: { min: 60, max: 140 }
    },
    {
        slug: "life-coaches",
        jobTitle: "Life Coaches",
        category: "Professional Services",
        description: "Invoice template for coaching sessions. Bill for individual sessions, monthly packages, and group workshops.",
        challenges: ["Client commitment issues", "Scheduling conflicts", "Quantifying progress"],
        sampleInvoiceItems: [
            { description: "1:1 Coaching Session (60 mins)", price: 150 },
            { description: "Monthly Accountability Package", price: 500 },
            { description: "Group Workshop Access", price: 200 },
            { description: "Resource Materials", price: 50 }
        ],
        avgRate: { min: 100, max: 300 }
    }
];
