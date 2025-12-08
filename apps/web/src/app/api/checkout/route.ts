import { dodo } from '@/lib/dodo';
import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const plan = searchParams.get('plan');

    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('next', `/api/checkout?plan=${plan}`);
        return NextResponse.redirect(loginUrl);
    }

    let productId = '';
    if (plan === 'pro' || plan === 'pro_monthly') productId = 'pdt_sZrVcv3ac2pXJCCdil4d8';
    else if (plan === 'pro_yearly') productId = 'pdt_EOF9tz6BQKiEK1prHJH4w';
    else if (plan === 'lifetime') productId = 'pdt_Qv4iLZmlScvODPLuxNe35';
    else return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });

    try {
        const session = await dodo.checkoutSessions.create({
            product_cart: [{ product_id: productId, quantity: 1 }],
            customer: {
                email: user.email!,
                name: user.user_metadata.full_name || user.email,
            },
            return_url: `${process.env.NEXT_PUBLIC_APP_URL}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
            metadata: { user_id: user.id, plan },
        });

        console.log('Checkout Session created:', session);

        const checkoutUrl = (session as any).checkout_url || (session as any).url || (session as any).payment_link;

        if (!checkoutUrl) {
            console.error('No checkout URL found in session response');
            return NextResponse.json({ error: 'Failed to retrieve checkout URL' }, { status: 500 });
        }

        return NextResponse.redirect(checkoutUrl);
    } catch (error) {
        console.error('Error creating checkout session:', error);
        return NextResponse.json({ error: 'Failed to create checkout' }, { status: 500 });
    }
}
