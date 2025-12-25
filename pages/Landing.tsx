import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { useUser } from '../contexts/UserContext';

export const LandingPage: React.FC = () => {
    const navigate = useNavigate();
    const { t, language, setLanguage } = useLanguage();
    const { theme, toggleTheme } = useTheme();
    const { user } = useUser();

    // Real-time players simulation
    const [activePlayers, setActivePlayers] = useState(1284);

    useEffect(() => {
        const interval = setInterval(() => {
            setActivePlayers(prev => {
                // Random fluctuation: -3 to +7
                const change = Math.floor(Math.random() * 11) - 3; 
                return prev + change;
            });
        }, 2500);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden bg-background-light dark:bg-background-dark transition-colors duration-500">
            {/* Navigation */}
            <header className="sticky top-0 z-50 w-full border-b border-[#e6ded9] dark:border-[#334155] bg-background-light/90 dark:bg-background-dark/90 backdrop-blur-md">
                <div className="px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
                    <div className="flex h-16 items-center justify-between">
                        <div 
                            className="flex items-center gap-2 cursor-pointer" 
                            onClick={() => user.isAuthenticated ? navigate('/dashboard') : navigate('/')}
                        >
                            <div className="flex items-center justify-center size-8 rounded-full bg-gradient-to-tr from-primary to-orange-400 text-white shadow-lg shadow-primary/30">
                                <span className="material-symbols-outlined text-[20px]">sports_tennis</span>
                            </div>
                            <h2 className="text-xl font-black italic tracking-tight text-text-main-light dark:text-text-main-dark">La Red</h2>
                        </div>
                        <div className="flex items-center gap-4">
                            <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-text-muted-light">
                                <span className="material-symbols-outlined">{theme === 'light' ? 'dark_mode' : 'light_mode'}</span>
                            </button>
                            <button onClick={() => setLanguage(language === 'es' ? 'en' : 'es')} className="text-sm font-bold text-text-muted-light hover:text-primary transition-colors uppercase">
                                {language}
                            </button>
                            <div className="h-4 w-px bg-border-light dark:bg-border-dark mx-2 hidden sm:block"></div>
                            
                            {user.isAuthenticated ? (
                                <button 
                                    onClick={() => navigate('/dashboard')}
                                    className="flex h-10 items-center justify-center rounded-full bg-primary px-6 text-sm font-bold text-white transition-transform hover:scale-105 active:scale-95 shadow-lg shadow-primary/30 gap-2"
                                >
                                    <span>Dashboard</span>
                                    <span className="material-symbols-outlined text-sm">arrow_forward</span>
                                </button>
                            ) : (
                                <>
                                    <button 
                                        onClick={() => navigate('/auth?mode=login')}
                                        className="hidden sm:flex text-sm font-semibold text-text-main-light dark:text-text-main-dark hover:text-primary transition-colors"
                                    >
                                        {t('landing.login')}
                                    </button>
                                    <button 
                                        onClick={() => navigate('/auth?mode=signup')}
                                        className="flex h-10 items-center justify-center rounded-full bg-surface-dark dark:bg-surface-light px-6 text-sm font-bold text-white dark:text-background-dark transition-transform hover:scale-105 active:scale-95 shadow-lg"
                                    >
                                        {t('landing.signup')}
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content Wrapper */}
            <main className="flex-grow flex flex-col items-center">
                {/* Hero Section */}
                <section className="w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-12 lg:py-20">
                    <div className="@container">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
                            {/* Hero Text Content */}
                            <div className="flex flex-col gap-8 order-2 lg:order-1">
                                <div className="flex flex-col gap-4">
                                    <div className="inline-flex w-fit items-center rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
                                        <span className="material-symbols-outlined mr-1 text-[16px]">celebration</span>
                                        <span>{t('landing.badge')}</span>
                                    </div>
                                    <h1 className="text-4xl sm:text-5xl lg:text-7xl font-black leading-[1.05] tracking-tight text-text-main-light dark:text-text-main-dark">
                                        {t('landing.heroTitle')} <br/>
                                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">{t('landing.heroSubtitle')}</span>
                                    </h1>
                                    <p className="text-lg text-text-muted-light dark:text-text-muted-dark max-w-lg leading-relaxed">
                                        {t('landing.heroDesc')}
                                    </p>
                                </div>
                                <div className="flex flex-col sm:flex-row gap-4">
                                    <button 
                                        onClick={() => user.isAuthenticated ? navigate('/dashboard') : navigate('/auth?mode=signup')}
                                        className="flex h-14 items-center justify-center rounded-full bg-primary px-10 text-lg font-bold text-white shadow-lg shadow-primary/40 hover:bg-primary-hover transition-all hover:-translate-y-1 hover:shadow-primary/60"
                                    >
                                        {user.isAuthenticated ? 'Go to Dashboard' : t('landing.getStarted')}
                                    </button>
                                </div>
                                {/* Social Proof */}
                                <div className="flex items-center gap-4 pt-2">
                                    <div className="flex -space-x-3">
                                        {[
                                            "https://lh3.googleusercontent.com/aida-public/AB6AXuDHUKIpSYlSjbvLNPpQ0D7-FUemxqh6xsQZUE4IzwXw2Xyt4x09I4P-v_93bXWxukGhBXWb3wZtAxOU6lnS_ulhX5yO2kiILSEa67A3fg6ANVO4wWSIOabUj5MLP1YjFkI_fKqt6K5Ay7hL5GnLm0OidWZhQhe3hPiPs78jn-sZ_vgY2uKVQGdDDMyyIgDnFbjE-1kNxDz1ubzuhVPhe0C9a619R3fXAIpFVn5hdz3cXuZcNcnCsCKbgG78lLa7LMvRFTQFUT33KIOb",
                                            "https://lh3.googleusercontent.com/aida-public/AB6AXuBPmDacoJtqFOrI1NB1181SRrzawsODHV57n5vXYwOAdLB28MBlqqvR5mfz3Ib-bSmn8zLous82rWHGBPiQxAoWiUO4eyvZq1M0l1sgHmIo7egyIYeqCusHqJcJj0ojEGwoYHQ_ltF6E6C8w0ukMVGCM3FnForoXk_vaHU2_mloQ6T48wyl_qj7ftbpOg-BTrgojouzG1KWhkc5isuqE52d2GweCFCU8fkRxSZaFY-YDl2IytGKITpdxl1BBqRkmJF-jKzQ_Lhpr9lM",
                                            "https://lh3.googleusercontent.com/aida-public/AB6AXuBqbOP_JdUB4s8FqDpoksWvds7VAu6h2hVbwaUuaPG1zlllniZ6lTpGG_6jDdCkwmITguUzqoZxJp0A48YYW86amW6FDct9yeFA0SOoQW7Hca9P62R9kTKfiS4wVzT8-pK_ckE8IrgNslRcZKx_HY8yyRCPRSFM1qIsY6RQDB3fP2OSA3SMtoznGbiEZ9g7toJitFdw7Eq_atEvGFY6jPR0pbhN29uSAHHUFZqSedEGGnPZACRpJf5de9IykuvLnsQjj38ZbfezxJus"
                                        ].map((src, i) => (
                                            <div key={i} className="relative size-10 overflow-hidden rounded-full border-2 border-background-light dark:border-background-dark bg-gray-200">
                                                <img alt="User avatar" className="h-full w-full object-cover" src={src}/>
                                            </div>
                                        ))}
                                        <div className="relative flex size-10 items-center justify-center rounded-full border-2 border-background-light dark:border-background-dark bg-secondary text-xs font-bold text-white shadow-glow">
                                            <div className="absolute top-0 right-0 size-2.5 bg-green-400 rounded-full border-2 border-secondary animate-pulse"></div>
                                            <span className="material-symbols-outlined text-sm">trending_up</span>
                                        </div>
                                    </div>
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-1.5">
                                            <span className="inline-block size-2 bg-green-500 rounded-full animate-pulse"></span>
                                            <span className="font-bold text-lg text-text-main-light dark:text-white tabular-nums leading-none">
                                                {activePlayers.toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="text-sm font-medium text-text-muted-light dark:text-text-muted-dark leading-none mt-1">
                                            {t('landing.activePlayers')}
                                        </div>
                                    </div>
                                </div>
                            </div>
                            {/* Hero Image */}
                            <div className="relative order-1 lg:order-2">
                                <div className="aspect-[4/3] w-full overflow-hidden rounded-3xl shadow-2xl rotate-2 hover:rotate-0 transition-transform duration-500 ease-out border-4 border-white dark:border-surface-dark-alt">
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent z-10"></div>
                                    <div className="h-full w-full bg-cover bg-center" style={{backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuDcoUN7F2uR82eLuKePWCdUMXKcIjmsItiW4GRVfp2t4Pf9T8mo8d1NZHhjMVBB40n5DYR2eH_Va2uKaWV0wAFT1RemH9aIjz-sp9sxlsUovP3H-EAIsebDuOS3xVZw-FwuNpuZeCKXcgqvTqWHEvrHH1GblLG4y7zoO0KgLsYBUy6Jrhkdu2-mn32BT2QwXPHRGZ2O9Q7Q4kHx7Zlvj5RHliukkfLX8FMU027cZIBYNt1Tqt_O0kurPOpNO63z8jax4YXBisuqxtNN')"}}>
                                    </div>
                                    {/* Accent Badge */}
                                    <div className="absolute bottom-6 right-6 z-20 bg-accent text-black px-4 py-2 rounded-full font-black text-sm uppercase tracking-wider transform rotate-[-2deg] shadow-lg">
                                        Padel Life
                                    </div>
                                </div>
                                <div className="absolute -bottom-10 -left-10 -z-10 size-48 rounded-full bg-primary/30 blur-3xl"></div>
                                <div className="absolute -top-10 -right-10 -z-10 size-64 rounded-full bg-secondary/20 blur-3xl"></div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Features Grid */}
                <section className="w-full bg-surface-light dark:bg-surface-dark py-16 lg:py-24 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-full h-px bg-gradient-to-r from-transparent via-border-light dark:via-border-dark to-transparent"></div>
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                        <div className="flex flex-col items-center text-center gap-4 mb-16">
                            <h2 className="text-3xl lg:text-4xl font-black text-text-main-light dark:text-text-main-dark">
                                {t('landing.featuresTitle')}
                            </h2>
                            <p className="text-text-muted-light dark:text-text-muted-dark max-w-2xl text-base lg:text-lg">
                                {t('landing.featuresDesc')}
                            </p>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            {[
                                { title: t('landing.compete'), icon: "emoji_events", color: "orange", desc: t('landing.competeDesc') },
                                { title: t('landing.connect'), icon: "group", color: "blue", desc: t('landing.connectDesc') },
                                { title: t('landing.gear'), icon: "shopping_bag", color: "green", desc: t('landing.gearDesc') }
                            ].map((f, i) => (
                                <div key={i} className="group flex flex-col items-start gap-4 rounded-3xl bg-background-light dark:bg-background-dark p-8 transition-all hover:shadow-hover hover:-translate-y-2 border border-border-light dark:border-border-dark hover:border-secondary/50">
                                    <div className={`flex size-16 items-center justify-center rounded-2xl bg-${f.color}-100 dark:bg-${f.color}-900/20 text-${f.color}-600 dark:text-${f.color}-400 mb-2 group-hover:scale-110 transition-transform shadow-inner`}>
                                        <span className="material-symbols-outlined text-[36px] icon-filled">{f.icon}</span>
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-text-main-light dark:text-text-main-dark mb-2">{f.title}</h3>
                                        <p className="text-text-muted-light dark:text-text-muted-dark leading-relaxed">
                                            {f.desc}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </main>

            {/* Footer */}
            <footer className="w-full border-t border-[#e6ded9] dark:border-[#334155] bg-background-light dark:bg-background-dark pt-16 pb-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col items-center">
                    <div className="flex items-center gap-2 mb-8">
                        <div className="flex items-center justify-center size-8 rounded-full bg-primary text-white">
                            <span className="material-symbols-outlined text-[20px]">sports_tennis</span>
                        </div>
                        <span className="text-xl font-black italic text-text-main-light dark:text-text-main-dark">La Red</span>
                    </div>
                    <div className="flex flex-wrap justify-center gap-8 mb-8 text-sm font-medium text-text-muted-light dark:text-text-muted-dark">
                        <Link to="/about" className="hover:text-primary transition-colors">
                            {t('footer.about')}
                        </Link>
                        <Link to="/faq" className="hover:text-primary transition-colors">
                            {t('footer.faq')}
                        </Link>
                        <Link to="/market" className="hover:text-primary transition-colors">
                            {t('footer.shop')}
                        </Link>
                        <Link to="/privacy" className="hover:text-primary transition-colors">
                            {t('footer.privacy')}
                        </Link>
                        <Link to="/terms" className="hover:text-primary transition-colors">
                            {t('footer.terms')}
                        </Link>
                    </div>
                    <p className="text-xs text-text-muted-light/60 dark:text-text-muted-dark/60">
                        {t('footer.rights')}
                    </p>
                </div>
            </footer>
        </div>
    );
};