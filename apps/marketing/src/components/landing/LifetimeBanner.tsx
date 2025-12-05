import React, { useEffect, useState } from 'react';
import { lifetimeDeal } from '../../data/landing';
import { supabase } from '../../lib/supabase';

export default function LifetimeBanner() {
    const [claimedCount, setClaimedCount] = useState(0);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Initial fetch
        const fetchCount = async () => {
            const { data, error } = await supabase
                .from('lifetime_deals')
                .select('claimed_count')
                .limit(1)
                .single();

            if (data) {
                setClaimedCount(data.claimed_count);
            }
            setLoading(false);
        };

        fetchCount();

        // Realtime subscription
        const channel = supabase
            .channel('lifetime_deals_changes')
            .on(
                'postgres_changes',
                {
                    event: 'UPDATE',
                    schema: 'public',
                    table: 'lifetime_deals',
                },
                (payload) => {
                    if (payload.new && typeof payload.new.claimed_count === 'number') {
                        setClaimedCount(payload.new.claimed_count);
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    const remaining = Math.max(0, lifetimeDeal.totalUsers - claimedCount);

    return (
        <div className="w-full bg-slate-900 text-white py-3 px-4 border-b-2 border-slate-900 flex justify-center items-center text-sm md:text-base font-bold tracking-wide relative overflow-hidden group cursor-pointer">
            {/* Moving gradient background effect on hover */}
            <div className="absolute inset-0 bg-indigo-600 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out z-0"></div>

            <div className="relative z-10 flex items-center gap-2">
                <span className="text-indigo-400 group-hover:text-white transition-colors">WAIT!</span>
                <span>{lifetimeDeal.message}</span>
                <span className="hidden sm:inline opacity-70 font-normal ml-2">
                    ({loading ? '...' : remaining} spots left)
                </span>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="3" stroke="currentColor" className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform">
                    <path strokeLinecap="square" strokeLinejoin="miter" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
                </svg>
            </div>

            <a href="#pricing" className="absolute inset-0 z-20" aria-label="Claim Lifetime Deal"></a>
        </div>
    );
}
