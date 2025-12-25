import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useLanguage } from '../contexts/LanguageContext';
import { useUser } from '../contexts/UserContext';

export const AuthPage: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const { t } = useLanguage();
    const { updateUser } = useUser();
    
    // Determine mode from URL (login or signup)
    const initialMode = searchParams.get('mode') === 'signup' ? 'signup' : 'login';
    const returnUrl = searchParams.get('returnUrl');
    const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
    
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setMode(initialMode);
    }, [initialMode]);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (mode === 'signup') {
                const { data, error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        data: {
                            name: name // Save name to metadata immediately
                        }
                    }
                });
                if (error) throw error;
                if (data.user) {
                    // Update local context
                    updateUser({ name: name || email.split('@')[0] });
                    // If returnUrl exists, prioritize getting them there (skip setup for flow fluidity)
                    // Otherwise go to Setup
                    const target = returnUrl ? decodeURIComponent(returnUrl) : '/setup';
                    navigate(target);
                }
            } else {
                const { data, error } = await supabase.auth.signInWithPassword({
                    email,
                    password,
                });
                if (error) throw error;
                if (data.user) {
                    // If returnUrl exists, go there. Else dashboard.
                    const target = returnUrl ? decodeURIComponent(returnUrl) : '/dashboard';
                    navigate(target);
                }
            }
        } catch (err: any) {
            setError(err.message || "An unexpected error occurred");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen w-full flex bg-background-light dark:bg-background-dark transition-colors duration-500 relative overflow-hidden">
            {/* Background Decorations */}
            <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-primary/20 rounded-full blur-[100px] pointer-events-none"></div>
            <div className="absolute bottom-[-10%] left-[-5%] w-[500px] h-[500px] bg-secondary/20 rounded-full blur-[100px] pointer-events-none"></div>

            <div className="w-full max-w-md mx-auto flex flex-col justify-center p-6 relative z-10">
                <div 
                    onClick={() => navigate('/')}
                    className="flex items-center gap-2 mb-8 cursor-pointer w-fit mx-auto"
                >
                    <div className="flex items-center justify-center size-10 rounded-full bg-gradient-to-tr from-primary to-orange-400 text-white shadow-lg shadow-primary/30">
                        <span className="material-symbols-outlined text-[24px]">sports_tennis</span>
                    </div>
                    <h2 className="text-2xl font-black italic tracking-tight text-text-main-light dark:text-text-main-dark">La Red</h2>
                </div>

                <div className="bg-surface-light dark:bg-surface-dark p-8 rounded-3xl shadow-2xl border border-border-light dark:border-border-dark backdrop-blur-sm">
                    {/* Return URL Context Banner */}
                    {returnUrl && returnUrl.includes('pozo') && (
                        <div className="mb-6 bg-primary/10 border border-primary/20 rounded-xl p-3 flex items-center gap-3 text-sm">
                            <span className="material-symbols-outlined text-primary text-xl">emoji_events</span>
                            <span className="font-bold text-text-main-light dark:text-white">Sign in to join the tournament!</span>
                        </div>
                    )}

                    <h1 className="text-3xl font-black text-center mb-2 text-text-main-light dark:text-white">
                        {mode === 'login' ? t('landing.login') : t('landing.signup')}
                    </h1>
                    <p className="text-center text-text-muted-light dark:text-gray-400 mb-8 font-medium">
                        {mode === 'login' ? 'Welcome back, player!' : 'Join the community today.'}
                    </p>

                    {error && (
                        <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-3 rounded-xl mb-6 text-sm font-bold flex items-center gap-2">
                            <span className="material-symbols-outlined text-lg">error</span>
                            {error}
                        </div>
                    )}

                    <form onSubmit={handleAuth} className="space-y-4">
                        {mode === 'signup' && (
                            <div className="space-y-1 animate-fade-in">
                                <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider ml-1">Nombre Completo</label>
                                <div className="relative">
                                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted-light">
                                        <span className="material-symbols-outlined">person</span>
                                    </span>
                                    <input 
                                        type="text"
                                        required
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full bg-background-light dark:bg-background-dark border-2 border-transparent focus:border-primary focus:bg-white dark:focus:bg-black/40 rounded-xl py-3 pl-11 pr-4 font-bold text-text-main-light dark:text-white focus:outline-none transition-all"
                                        placeholder="Juan Pérez"
                                    />
                                </div>
                            </div>
                        )}

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider ml-1">Email</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted-light">
                                    <span className="material-symbols-outlined">mail</span>
                                </span>
                                <input 
                                    type="email"
                                    required
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="w-full bg-background-light dark:bg-background-dark border-2 border-transparent focus:border-primary focus:bg-white dark:focus:bg-black/40 rounded-xl py-3 pl-11 pr-4 font-bold text-text-main-light dark:text-white focus:outline-none transition-all"
                                    placeholder="hello@example.com"
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider ml-1">Password</label>
                            <div className="relative">
                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted-light">
                                    <span className="material-symbols-outlined">lock</span>
                                </span>
                                <input 
                                    type="password"
                                    required
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="w-full bg-background-light dark:bg-background-dark border-2 border-transparent focus:border-primary focus:bg-white dark:focus:bg-black/40 rounded-xl py-3 pl-11 pr-4 font-bold text-text-main-light dark:text-white focus:outline-none transition-all"
                                    placeholder="••••••••"
                                />
                            </div>
                        </div>

                        <button 
                            type="submit"
                            disabled={loading}
                            className="w-full py-4 rounded-xl bg-primary text-white font-bold text-lg shadow-lg shadow-primary/30 hover:bg-primary-hover hover:shadow-primary/50 transition-all flex items-center justify-center gap-2 mt-4 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {loading && <span className="material-symbols-outlined animate-spin">refresh</span>}
                            {mode === 'login' ? t('landing.login') : t('landing.signup')}
                        </button>
                    </form>

                    <div className="mt-6 pt-6 border-t border-border-light dark:border-border-dark text-center">
                        <p className="text-sm font-medium text-text-muted-light dark:text-gray-400">
                            {mode === 'login' ? "Don't have an account?" : "Already have an account?"}
                            <button 
                                onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}
                                className="ml-2 text-primary font-bold hover:underline"
                            >
                                {mode === 'login' ? t('landing.signup') : t('landing.login')}
                            </button>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};