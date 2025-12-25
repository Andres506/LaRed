import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../components/Layout';
import { useUser } from '../contexts/UserContext';
import { useNotification } from '../contexts/NotificationContext';

export const SubscriptionPage: React.FC = () => {
    const navigate = useNavigate();
    const { user, togglePremium } = useUser();
    const { pushNotification } = useNotification();
    const [loading, setLoading] = useState(false);

    const handleSubscribe = () => {
        setLoading(true);
        // Simulate API payment delay
        setTimeout(() => {
            togglePremium();
            setLoading(false);
            if (!user.isPremium) {
                pushNotification("Welcome to Pro! 🌟", "You now have access to all premium features.", "success");
                // Play success sound logic is handled in notification context, but we could add specific confetti here
            } else {
                pushNotification("Subscription Cancelled", "You have reverted to the free plan.", "info");
            }
        }, 1500);
    };

    return (
        <DashboardLayout>
            <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-12">
                <div className="text-center space-y-4 mb-12">
                    <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-widest shadow-lg shadow-orange-500/30">
                        Monetize Your Game
                    </span>
                    <h1 className="text-4xl md:text-6xl font-black text-text-main-light dark:text-white leading-tight italic uppercase">
                        Unlock <span className="text-primary">La Red</span> Pro
                    </h1>
                    <p className="text-text-muted-light dark:text-gray-400 text-lg max-w-2xl mx-auto">
                        Join the elite circle of players. Get advanced analytics, priority booking, and exclusive marketplace access.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    {/* Free Plan */}
                    <div className="bg-white dark:bg-surface-dark rounded-3xl p-8 border border-border-light dark:border-border-dark shadow-sm relative overflow-hidden flex flex-col h-full opacity-80 hover:opacity-100 transition-opacity">
                        <h3 className="text-2xl font-black text-text-main-light dark:text-white uppercase italic mb-2">Starter</h3>
                        <p className="text-text-muted-light mb-6">For the casual player.</p>
                        <div className="text-4xl font-black text-text-main-light dark:text-white mb-8">$0<span className="text-lg text-text-muted-light font-medium">/mo</span></div>
                        
                        <ul className="space-y-4 mb-8 flex-1">
                            <li className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-green-500">check</span>
                                <span className="text-text-main-light dark:text-gray-300 font-medium">Find Matches</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-green-500">check</span>
                                <span className="text-text-main-light dark:text-gray-300 font-medium">Create 1 Match/week</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-green-500">check</span>
                                <span className="text-text-main-light dark:text-gray-300 font-medium">Basic Stats</span>
                            </li>
                            <li className="flex items-center gap-3 opacity-50">
                                <span className="material-symbols-outlined text-text-muted-light">close</span>
                                <span className="text-text-muted-light">AI Court Finder</span>
                            </li>
                        </ul>

                        <button 
                            disabled={true}
                            className="w-full py-4 rounded-xl font-bold bg-gray-100 dark:bg-white/5 text-text-muted-light cursor-default"
                        >
                            Current Plan
                        </button>
                    </div>

                    {/* Pro Plan */}
                    <div className="bg-surface-light dark:bg-surface-dark-alt rounded-3xl p-8 border-2 border-primary relative overflow-hidden flex flex-col h-full transform hover:-translate-y-2 transition-transform duration-300 shadow-2xl shadow-primary/20">
                        <div className="absolute top-0 right-0 bg-primary text-white text-xs font-bold px-4 py-1 rounded-bl-xl uppercase tracking-wider">
                            Most Popular
                        </div>
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary via-accent to-primary"></div>
                        
                        <h3 className="text-2xl font-black text-primary uppercase italic mb-2 flex items-center gap-2">
                            Pro Gamer <span className="material-symbols-outlined text-yellow-400 icon-filled">star</span>
                        </h3>
                        <p className="text-text-muted-light dark:text-gray-300 mb-6">For those who play to win.</p>
                        <div className="text-5xl font-black text-text-main-light dark:text-white mb-8">$9.99<span className="text-lg text-text-muted-light font-medium">/mo</span></div>
                        
                        <ul className="space-y-4 mb-8 flex-1">
                            <li className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-primary font-bold">check_circle</span>
                                <span className="text-text-main-light dark:text-white font-bold">Unlimited Matches</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-primary font-bold">check_circle</span>
                                <span className="text-text-main-light dark:text-white font-bold">Priority Booking</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-primary font-bold">check_circle</span>
                                <span className="text-text-main-light dark:text-white font-bold">Zero Marketplace Fees</span>
                            </li>
                            <li className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-primary font-bold">check_circle</span>
                                <span className="text-text-main-light dark:text-white font-bold">Advanced ELO Analytics</span>
                            </li>
                             <li className="flex items-center gap-3">
                                <span className="material-symbols-outlined text-primary font-bold">check_circle</span>
                                <span className="text-text-main-light dark:text-white font-bold">Gold Profile Badge</span>
                            </li>
                        </ul>

                        <button 
                            onClick={handleSubscribe}
                            disabled={loading}
                            className={`w-full py-4 rounded-xl font-bold text-lg shadow-lg transition-all flex items-center justify-center gap-2 ${
                                user.isPremium 
                                ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20' 
                                : 'bg-primary text-white hover:bg-primary-hover shadow-primary/40 hover:shadow-primary/60'
                            }`}
                        >
                            {loading ? (
                                <span className="material-symbols-outlined animate-spin">refresh</span>
                            ) : user.isPremium ? (
                                "Cancel Subscription"
                            ) : (
                                <>
                                    Upgrade Now
                                    <span className="material-symbols-outlined">bolt</span>
                                </>
                            )}
                        </button>
                        <p className="text-center text-xs text-text-muted-light mt-4">7-day money-back guarantee. Cancel anytime.</p>
                    </div>
                </div>

                {/* FAQ Section */}
                <div className="mt-16 bg-white dark:bg-surface-dark rounded-3xl p-8 border border-border-light dark:border-border-dark">
                    <h3 className="text-xl font-black text-text-main-light dark:text-white uppercase italic mb-6">Frequently Asked Questions</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div>
                            <h4 className="font-bold text-lg mb-2 text-text-main-light dark:text-white">Can I cancel anytime?</h4>
                            <p className="text-text-muted-light">Yes, you can cancel your subscription at any moment from your profile settings. You will keep your benefits until the end of the billing period.</p>
                        </div>
                        <div>
                            <h4 className="font-bold text-lg mb-2 text-text-main-light dark:text-white">What are the marketplace fees?</h4>
                            <p className="text-text-muted-light">Free users pay a 5% fee on sold items. Pro members pay 0% fees, keeping 100% of their sales revenue.</p>
                        </div>
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};
