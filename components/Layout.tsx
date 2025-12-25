import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useUser } from '../contexts/UserContext';
import { useNotification } from '../contexts/NotificationContext';
import { useAds } from '../contexts/AdContext';

const NavLink = ({ to, icon, label, isActive }: { to: string; icon: string; label: string; isActive: boolean }) => (
    <Link 
        to={to} 
        className={`flex items-center gap-3 px-3 py-3 rounded-full transition-colors group ${
            isActive 
            ? 'bg-primary/10 text-primary' 
            : 'hover:bg-border-light dark:hover:bg-border-dark text-text-muted-light dark:text-gray-400'
        }`}
    >
        <span 
            className={`material-symbols-outlined text-2xl ${isActive ? 'icon-filled' : ''}`}
        >
            {icon}
        </span>
        <span className={`hidden lg:block font-medium ${!isActive && 'group-hover:text-text-main-light dark:group-hover:text-white'}`}>
            {label}
        </span>
    </Link>
);

const MobileNavLink = ({ to, icon, label, isActive }: { to: string; icon: string; label: string; isActive: boolean }) => (
    <Link 
        to={to} 
        className={`flex flex-col items-center justify-center w-full h-full gap-1 ${
            isActive ? 'text-primary' : 'text-text-muted-light dark:text-gray-500'
        }`}
    >
        <span className={`material-symbols-outlined text-2xl ${isActive ? 'icon-filled' : ''}`}>{icon}</span>
        <span className="text-[10px] font-bold">{label}</span>
    </Link>
);

// New Advertisement Component
const SidebarAd = () => (
    <div className="mt-auto mb-4 mx-2 p-4 rounded-2xl bg-gradient-to-br from-[#1a1a1a] to-black text-white relative overflow-hidden group cursor-pointer shadow-lg">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-16 h-16 bg-primary/20 rounded-full blur-xl -mr-8 -mt-8"></div>
        <div className="absolute bottom-0 left-0 w-12 h-12 bg-secondary/20 rounded-full blur-xl -ml-6 -mb-6"></div>
        
        <span className="absolute top-2 right-2 text-[9px] font-bold bg-white/20 px-1.5 rounded text-white/90">Ad</span>
        
        <div className="relative z-10 flex flex-col gap-2">
            <div className="flex items-center gap-2 mb-1">
                <span className="material-symbols-outlined text-primary text-lg">bolt</span>
                <span className="text-xs font-black tracking-widest text-primary">POWER PADEL</span>
            </div>
            <p className="font-bold text-sm leading-tight text-gray-100">
                New Summer Collection
            </p>
            <p className="text-xs text-gray-400 mb-2">Get 20% off with code LARED20</p>
            <button className="bg-white text-black text-xs font-bold py-2 px-4 rounded-full w-full hover:bg-gray-200 transition-colors">
                Shop Now
            </button>
        </div>
    </div>
);

interface LayoutProps {
    children: React.ReactNode;
}

export const DashboardLayout: React.FC<LayoutProps> = ({ children }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const { theme, toggleTheme } = useTheme();
    const { language, setLanguage, t } = useLanguage();
    const { user } = useUser();
    const { notifications, unreadCount, markAsRead } = useNotification();
    const { adsEnabled, placements } = useAds();
    const [showNotifications, setShowNotifications] = useState(false);

    const toggleNotifications = () => {
        if (!showNotifications) {
            markAsRead();
        }
        setShowNotifications(!showNotifications);
    };

    const isAuthenticated = user.isAuthenticated;

    return (
        <div className="flex h-screen w-full bg-background-light dark:bg-background-dark text-text-main-light dark:text-white font-display overflow-hidden transition-colors duration-300">
            {/* Sidebar (Desktop/Tablet) */}
            <aside className="hidden md:flex w-20 lg:w-64 flex-col border-r border-border-light dark:border-border-dark bg-surface-light dark:bg-surface-dark transition-all duration-300 z-20">
                <div className="h-20 flex items-center justify-center lg:justify-start lg:px-6">
                    <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
                        <div className="size-8 bg-gradient-to-tr from-primary to-accent rounded-full flex items-center justify-center text-white shadow-glow">
                            <span className="material-symbols-outlined text-xl">sports_tennis</span>
                        </div>
                        <h1 className="hidden lg:block text-2xl font-black tracking-tight italic">La Red</h1>
                    </div>
                </div>
                
                <nav className="flex-1 px-3 py-6 space-y-2 flex flex-col items-center lg:items-stretch">
                    {isAuthenticated ? (
                        <>
                            <NavLink to="/dashboard" icon="sports_tennis" label={t('nav.play')} isActive={location.pathname === '/dashboard'} />
                            <NavLink to="/find-match" icon="search" label={t('nav.search')} isActive={location.pathname === '/find-match'} />
                            <NavLink to="/pozo" icon="emoji_events" label={t('nav.pozo')} isActive={location.pathname === '/pozo'} />
                            <NavLink to="/leaderboard" icon="leaderboard" label={t('nav.leaderboard')} isActive={location.pathname === '/leaderboard'} />
                            <NavLink to="/market" icon="storefront" label={t('nav.market')} isActive={location.pathname === '/market'} />
                            <NavLink to="/profile" icon="person" label={t('nav.profile')} isActive={location.pathname === '/profile'} />
                            <NavLink to="/settings" icon="settings" label={t('nav.settings')} isActive={location.pathname === '/settings'} />
                        </>
                    ) : (
                        <>
                            <NavLink to="/market" icon="storefront" label={t('nav.market')} isActive={location.pathname === '/market'} />
                            <div 
                                onClick={() => navigate('/auth?mode=login')}
                                className="flex items-center gap-3 px-3 py-3 rounded-full transition-colors group hover:bg-border-light dark:hover:bg-border-dark text-text-muted-light dark:text-gray-400 cursor-pointer"
                            >
                                <span className="material-symbols-outlined text-2xl">login</span>
                                <span className="hidden lg:block font-medium group-hover:text-text-main-light dark:group-hover:text-white">
                                    {t('nav.login')}
                                </span>
                            </div>
                        </>
                    )}
                    
                    {/* Replaced Premium Link with Spacer/Ad container logic */}
                    <div className="flex-1"></div>
                    
                    {/* Advertisement in Sidebar (Desktop) */}
                    {adsEnabled && placements.sidebar && (
                        <div className="hidden lg:block">
                            <SidebarAd />
                        </div>
                    )}
                </nav>

                <div className="p-4 border-t border-border-light dark:border-border-dark flex flex-col gap-4">
                     <div className="flex justify-center lg:justify-start gap-2">
                        <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-text-muted-light">
                            <span className="material-symbols-outlined">{theme === 'light' ? 'dark_mode' : 'light_mode'}</span>
                        </button>
                        <button onClick={() => setLanguage(language === 'es' ? 'en' : 'es')} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-white/10 text-xs font-bold w-10 h-10 flex items-center justify-center border border-border-light dark:border-border-dark">
                            {language.toUpperCase()}
                        </button>
                     </div>
                    {isAuthenticated && (
                        <div className="flex justify-center lg:justify-start">
                            <div 
                                onClick={() => navigate('/profile')}
                                className={`bg-center bg-no-repeat bg-cover rounded-full size-10 lg:size-10 shadow-sm cursor-pointer hover:scale-105 transition-transform border-2 border-white dark:border-surface-dark ring-2 ring-primary/30`}
                                style={{backgroundImage: `url('${user.avatar}')`}}
                            ></div>
                        </div>
                    )}
                </div>
            </aside>

            {/* Mobile Bottom Navigation */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 h-[safe-area-inset-bottom+64px] bg-surface-light dark:bg-surface-dark border-t border-border-light dark:border-border-dark z-50 pb-[env(safe-area-inset-bottom)]">
                <div className="flex justify-around items-center h-16 px-2">
                    {isAuthenticated ? (
                        <>
                            <MobileNavLink to="/dashboard" icon="sports_tennis" label={t('nav.play')} isActive={location.pathname === '/dashboard'} />
                            <MobileNavLink to="/find-match" icon="search" label={t('nav.search')} isActive={location.pathname === '/find-match'} />
                            <div className="relative -top-6">
                                <button 
                                    onClick={() => navigate('/pozo')}
                                    className={`flex items-center justify-center size-14 rounded-full shadow-lg shadow-primary/40 border-4 border-background-light dark:border-background-dark transition-transform active:scale-95 ${
                                        location.pathname === '/pozo' ? 'bg-primary text-white' : 'bg-surface-dark dark:bg-surface-light text-white dark:text-black'
                                    }`}
                                >
                                    <span className="material-symbols-outlined text-2xl">emoji_events</span>
                                </button>
                            </div>
                            <MobileNavLink to="/market" icon="storefront" label={t('nav.market')} isActive={location.pathname === '/market'} />
                            <MobileNavLink to="/profile" icon="person" label="Profile" isActive={location.pathname === '/profile'} />
                        </>
                    ) : (
                        <>
                             <div 
                                onClick={() => navigate('/')}
                                className={`flex flex-col items-center justify-center w-full h-full gap-1 text-text-muted-light dark:text-gray-500`}
                            >
                                <span className={`material-symbols-outlined text-2xl`}>home</span>
                                <span className="text-[10px] font-bold">Home</span>
                            </div>
                            <MobileNavLink to="/market" icon="storefront" label={t('nav.market')} isActive={location.pathname === '/market'} />
                            <div 
                                onClick={() => navigate('/auth?mode=login')}
                                className={`flex flex-col items-center justify-center w-full h-full gap-1 text-text-muted-light dark:text-gray-500`}
                            >
                                <span className={`material-symbols-outlined text-2xl`}>login</span>
                                <span className="text-[10px] font-bold">{t('nav.login')}</span>
                            </div>
                        </>
                    )}
                </div>
            </nav>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col h-full overflow-hidden relative pb-16 md:pb-0">
                {/* Top Header */}
                <header className="h-16 md:h-20 flex items-center justify-between px-4 md:px-10 bg-surface-light/80 dark:bg-surface-dark/80 backdrop-blur-md sticky top-0 z-40 border-b border-border-light dark:border-border-dark shrink-0">
                    <div className="flex-1 max-w-md hidden md:block">
                        <label className="relative flex items-center group">
                            <span className="absolute left-4 text-text-muted-light dark:text-gray-400 material-symbols-outlined group-focus-within:text-primary transition-colors">search</span>
                            <input className="w-full bg-background-light dark:bg-background-dark border-none rounded-full py-2.5 pl-12 pr-4 text-sm focus:ring-2 focus:ring-primary/50 dark:text-white placeholder-text-muted-light transition-all shadow-inner" placeholder={t('findMatch.searchPlaceholder')} type="text"/>
                        </label>
                    </div>
                    
                    {/* Mobile Logo */}
                    <div className="md:hidden flex items-center gap-2">
                         <div className="size-8 bg-gradient-to-tr from-primary to-accent rounded-full flex items-center justify-center text-white shadow-glow">
                            <span className="material-symbols-outlined text-xl">sports_tennis</span>
                        </div>
                        <span className="font-black italic text-xl tracking-tight">La Red</span>
                    </div>

                    <div className="flex items-center gap-3">
                        <button 
                            className="md:hidden size-10 flex items-center justify-center rounded-full bg-background-light dark:bg-background-dark text-text-muted-light"
                            onClick={() => setLanguage(language === 'es' ? 'en' : 'es')}
                        >
                            <span className="text-xs font-black uppercase">{language}</span>
                        </button>
                        
                        {isAuthenticated && (
                            <div className="relative">
                                <button 
                                    onClick={toggleNotifications}
                                    className="size-10 flex items-center justify-center rounded-full bg-background-light dark:bg-background-dark hover:bg-border-light dark:hover:bg-border-dark transition-colors relative"
                                >
                                    <span className={`material-symbols-outlined text-text-main-light dark:text-white ${unreadCount > 0 ? 'animate-pulse' : ''}`}>notifications</span>
                                    {unreadCount > 0 && (
                                        <span className="absolute top-2.5 right-2.5 size-2.5 bg-secondary rounded-full border border-white dark:border-surface-dark shadow-[0_0_8px_rgba(255,69,0,0.8)]"></span>
                                    )}
                                </button>

                                {/* Notifications Dropdown */}
                                {showNotifications && (
                                    <>
                                        <div className="fixed inset-0 z-10" onClick={() => setShowNotifications(false)}></div>
                                        <div className="absolute top-full right-0 mt-2 w-80 bg-white dark:bg-surface-dark-alt rounded-2xl shadow-2xl border border-border-light dark:border-border-dark overflow-hidden z-20 animate-fade-in origin-top-right">
                                            <div className="p-4 border-b border-border-light dark:border-border-dark flex justify-between items-center">
                                                <h3 className="font-bold text-text-main-light dark:text-white">Notifications</h3>
                                                <span className="text-xs text-text-muted-light bg-background-light dark:bg-white/5 px-2 py-1 rounded-md font-bold">{unreadCount} New</span>
                                            </div>
                                            <div className="max-h-[300px] overflow-y-auto">
                                                {notifications.length > 0 ? (
                                                    notifications.map((notif) => (
                                                        <div key={notif.id} className="p-4 border-b border-border-light dark:border-border-dark last:border-0 hover:bg-background-light dark:hover:bg-white/5 transition-colors cursor-pointer">
                                                            <div className="flex gap-3">
                                                                <div className={`p-2 rounded-full h-fit ${notif.type === 'success' ? 'bg-green-100 text-green-600' : notif.type === 'warning' ? 'bg-orange-100 text-orange-600' : 'bg-blue-100 text-blue-600'}`}>
                                                                    <span className="material-symbols-outlined text-lg">
                                                                        {notif.type === 'success' ? 'check_circle' : notif.type === 'warning' ? 'warning' : 'notifications'}
                                                                    </span>
                                                                </div>
                                                                <div>
                                                                    <h4 className="text-sm font-bold text-text-main-light dark:text-white leading-tight">{notif.title}</h4>
                                                                    <p className="text-xs text-text-muted-light mt-1">{notif.message}</p>
                                                                    <p className="text-[10px] text-text-muted-light/60 mt-2 font-bold">{notif.time}</p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))
                                                ) : (
                                                    <div className="p-8 text-center text-text-muted-light">
                                                        <span className="material-symbols-outlined text-3xl mb-2 opacity-50">notifications_off</span>
                                                        <p className="text-sm">No notifications yet</p>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        )}
                        
                        {isAuthenticated && (
                            <div 
                                className={`md:hidden size-8 rounded-full bg-cover bg-center cursor-pointer border border-border-light dark:border-border-dark`}
                                style={{backgroundImage: `url('${user.avatar}')`}}
                                onClick={() => navigate('/profile')}
                            ></div>
                        )}
                        {!isAuthenticated && (
                             <button 
                                onClick={() => navigate('/auth?mode=login')}
                                className="md:hidden flex h-8 items-center justify-center rounded-full bg-primary px-4 text-xs font-bold text-white shadow-sm"
                            >
                                {t('nav.login')}
                            </button>
                        )}
                    </div>
                </header>

                {/* Scrollable Page Content */}
                <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-10 scroll-smooth">
                    {children}
                </div>
            </main>
        </div>
    );
};