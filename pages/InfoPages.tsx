import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useTheme } from '../contexts/ThemeContext';
import { useUser } from '../contexts/UserContext';

const InfoPageLayout: React.FC<{ children: React.ReactNode; title: string }> = ({ children, title }) => {
    const navigate = useNavigate();
    const { t, language, setLanguage } = useLanguage();
    const { theme, toggleTheme } = useTheme();
    const { user } = useUser();

    return (
        <div className="min-h-screen bg-background-light dark:bg-background-dark text-text-main-light dark:text-text-main-dark transition-colors duration-300 flex flex-col">
             {/* Simple Header */}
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
                             {user.isAuthenticated ? (
                                <button 
                                    onClick={() => navigate('/dashboard')}
                                    className="hidden sm:flex h-9 items-center justify-center rounded-full bg-primary text-white px-4 text-xs font-bold hover:bg-primary-hover transition-colors shadow-sm"
                                >
                                    Dashboard
                                </button>
                             ) : (
                                <button 
                                    onClick={() => navigate('/')}
                                    className="hidden sm:flex h-9 items-center justify-center rounded-full border border-border-light dark:border-border-dark px-4 text-xs font-bold hover:bg-surface-light dark:hover:bg-surface-dark transition-colors"
                                >
                                    <span className="material-symbols-outlined text-sm mr-1">arrow_back</span>
                                    Back
                                </button>
                             )}
                        </div>
                    </div>
                </div>
            </header>

            <main className="flex-1 max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8 w-full">
                <div className="bg-surface-light dark:bg-surface-dark rounded-3xl p-8 md:p-12 shadow-soft border border-border-light dark:border-border-dark animate-fade-in">
                    <h1 className="text-4xl md:text-5xl font-black mb-8 text-transparent bg-clip-text bg-gradient-to-r from-primary to-secondary leading-tight">
                        {title}
                    </h1>
                    <div className="prose dark:prose-invert prose-lg max-w-none text-text-muted-light dark:text-gray-300">
                        {children}
                    </div>
                </div>
            </main>

            {/* Simple Footer */}
            <footer className="w-full border-t border-[#e6ded9] dark:border-[#334155] bg-background-light dark:bg-background-dark py-8 text-center">
                <div className="flex flex-wrap justify-center gap-6 mb-4 text-sm font-medium text-text-muted-light dark:text-text-muted-dark">
                    <Link to="/about" className="hover:text-primary transition-colors">{t('footer.about')}</Link>
                    <Link to="/faq" className="hover:text-primary transition-colors">{t('footer.faq')}</Link>
                    <Link to="/market" className="hover:text-primary transition-colors">{t('footer.shop')}</Link>
                    <Link to="/privacy" className="hover:text-primary transition-colors">{t('footer.privacy')}</Link>
                    <Link to="/terms" className="hover:text-primary transition-colors">{t('footer.terms')}</Link>
                </div>
                 <p className="text-xs text-text-muted-light/60 dark:text-text-muted-dark/60">
                    {t('footer.rights')}
                </p>
            </footer>
        </div>
    );
};

export const AboutPage: React.FC = () => {
    const { t } = useLanguage();
    return (
        <InfoPageLayout title={t('legal.aboutTitle')}>
            <p className="mb-6 leading-relaxed">{t('legal.aboutText')}</p>
            <div className="bg-primary/5 border-l-4 border-primary p-6 rounded-r-xl my-8">
                <p className="font-bold text-xl italic text-text-main-light dark:text-white">{t('legal.aboutMission')}</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
                {["Community", "Competition", "Passion"].map((item, i) => (
                    <div key={i} className="flex flex-col items-center text-center gap-3 p-4">
                        <div className="size-12 rounded-full bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white shadow-lg">
                            <span className="material-symbols-outlined text-2xl">
                                {i === 0 ? 'groups' : i === 1 ? 'emoji_events' : 'favorite'}
                            </span>
                        </div>
                        <span className="font-bold text-lg">{item}</span>
                    </div>
                ))}
            </div>
        </InfoPageLayout>
    );
};

export const PrivacyPage: React.FC = () => {
    const { t } = useLanguage();
    return (
        <InfoPageLayout title={t('legal.privacyTitle')}>
            <p className="mb-6 leading-relaxed">{t('legal.privacyText')}</p>
            <ul className="list-disc pl-6 space-y-2 mb-6">
                <li>We only collect essential profile data.</li>
                <li>Your match history helps calculate your ELO.</li>
                <li>Location services are optional but recommended for local discovery.</li>
            </ul>
             <div className="bg-green-100 dark:bg-green-900/20 text-green-800 dark:text-green-300 p-6 rounded-2xl font-bold text-center">
                {t('legal.privacyCommitment')}
            </div>
        </InfoPageLayout>
    );
};

export const TermsPage: React.FC = () => {
    const { t } = useLanguage();
    return (
        <InfoPageLayout title={t('legal.termsTitle')}>
             <p className="mb-6 leading-relaxed">{t('legal.termsText')}</p>
             <h3 className="text-2xl font-bold mb-4 text-text-main-light dark:text-white">Code of Conduct</h3>
             <div className="space-y-4">
                <div className="flex gap-4 items-start">
                    <span className="material-symbols-outlined text-primary mt-1">check_circle</span>
                    <p>Respect all players and club staff.</p>
                </div>
                <div className="flex gap-4 items-start">
                    <span className="material-symbols-outlined text-primary mt-1">check_circle</span>
                    <p>Show up on time for your booked matches.</p>
                </div>
                <div className="flex gap-4 items-start">
                    <span className="material-symbols-outlined text-primary mt-1">check_circle</span>
                    <p>Report match results honestly.</p>
                </div>
             </div>
             <div className="mt-8 pt-8 border-t border-border-light dark:border-border-dark text-center">
                 <p className="font-black text-2xl uppercase tracking-widest text-primary opacity-80">{t('legal.termsRule')}</p>
             </div>
        </InfoPageLayout>
    );
};

export const FAQPage: React.FC = () => {
    const { t } = useLanguage();
    return (
        <InfoPageLayout title={t('faq.title')}>
            <p className="mb-8 text-lg font-medium text-text-main-light dark:text-white">{t('faq.subtitle')}</p>
            <div className="space-y-6">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="bg-background-light dark:bg-white/5 p-6 rounded-2xl border border-border-light dark:border-border-dark">
                        <h3 className="font-bold text-lg text-text-main-light dark:text-white mb-2 flex items-center gap-2">
                            <span className="text-primary material-symbols-outlined">help</span>
                            {t(`faq.q${i}`)}
                        </h3>
                        <p className="text-text-muted-light dark:text-gray-300 leading-relaxed pl-8">
                            {t(`faq.a${i}`)}
                        </p>
                    </div>
                ))}
            </div>
            
            <div className="mt-12 bg-gradient-to-r from-primary to-secondary p-8 rounded-3xl text-white text-center shadow-lg">
                <h3 className="font-black text-2xl mb-2">Still have questions?</h3>
                <p className="mb-6 opacity-90">Our team is ready to help you on the court and off.</p>
                <button className="bg-white text-primary px-8 py-3 rounded-full font-bold shadow-lg hover:scale-105 transition-transform">
                    Contact Support
                </button>
            </div>
        </InfoPageLayout>
    );
};