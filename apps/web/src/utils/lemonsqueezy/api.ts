const LEMONSQUEEZY_API_URL = 'https://api.lemonsqueezy.com/v1';

export async function createCheckoutLink(
  storeId: string,
  variantId: string,
  invoiceData: {
    invoiceId: string,
    amount: number, // In cents if using 'custom_price' but LS usually takes dollars/cents depending on setup. 
    // For dynamic custom pricing, LS requires a specific setup.
    // Simplified for MVP: Assuming a 'Standard Service' product variant where we override the price.
    currency: string,
    clientEmail: string,
    clientName: string,
    description: string
  },
  apiKey: string
) {
  // 1. Create a checkout
  // Docs: https://docs.lemonsqueezy.com/api/checkouts#create-a-checkout
  
  const payload = {
    data: {
      type: "checkouts",
      attributes: {
        checkout_data: {
          email: invoiceData.clientEmail,
          name: invoiceData.clientName,
          custom: {
            invoice_id: invoiceData.invoiceId // Pass invoice ID to track webhooks later
          }
        },
        custom_price: invoiceData.amount * 100, // Convert to cents, assuming USD
        product_options: {
           name: invoiceData.description,
           description: `Payment for Invoice #${invoiceData.invoiceId}`
        }
      },
      relationships: {
        store: {
          data: {
            type: "stores",
            id: storeId
          }
        },
        variant: {
          data: {
            type: "variants",
            id: variantId
          }
        }
      }
    }
  };

  try {
    const response = await fetch(`${LEMONSQUEEZY_API_URL}/checkouts`, {
      method: 'POST',
      headers: {
        'Accept': 'application/vnd.api+json',
        'Content-Type': 'application/vnd.api+json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`LemonSqueezy API Error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    return data.data.attributes.url; // The actual checkout link
  } catch (error) {
    console.error('Failed to create LemonSqueezy checkout:', error);
    throw error;
  }
}
