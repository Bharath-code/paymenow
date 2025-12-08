
// @ts-ignore
import html2pdf from 'html2pdf.js';

export const generatePdf = async (elementId: string, filename: string = 'invoice.pdf') => {
    const element = document.getElementById(elementId);
    if (!element) throw new Error('Element not found');


    const opt = {
        margin: 0, // No margin to keep design full bleed, handled by CSS padding
        filename: filename,
        image: { type: 'jpeg' as const, quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true, letterRendering: true, scrollX: 0, scrollY: 0 },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const }
    };

    try {
        await html2pdf().set(opt).from(element).save();
    } catch (err) {
        console.error("PDF generation failed", err);
        throw err;
    }
};
