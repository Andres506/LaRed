import React from 'react';
import { DashboardLayout } from '../components/Layout';
import { useAds } from '../contexts/AdContext';
import { useUser } from '../contexts/UserContext';
import { useLanguage } from '../contexts/LanguageContext';

export const SettingsPage: React.FC = () => {
    const { adsEnabled, placements, toggleAds, togglePlacement } = useAds();
    const { user, toggleAdmin } = useUser();
    const { t } = useLanguage();

    return (
        <DashboardLayout>
            <div className="max-w-2xl mx-auto space-y-8 animate-fade-in pb-12">
                <div className="flex flex-col gap-2 mb-6">
                    <h1 className="text-3xl md:text-5xl font-black uppercase italic text-text-main-light dark:text-white">
                        {t('settings.title')}
                    </h1>
                    <p className="text-text-muted-light dark:text-gray-400 font-medium">
                        {t('settings.subtitle')}
                    </p>
                </div>

                <div className="bg-white dark:bg-surface-dark rounded-3xl p-6 md:p-8 shadow-soft border border-border-light dark:border-border-dark space-y-8">
                    
                    {/* Admin Toggle (Dev Mode) */}
                    <div className="p-4 bg-primary/5 border border-primary/10 rounded-xl">
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-lg font-bold text-text-main-light dark:text-white mb-1 flex items-center gap-2">
                                    <span className="material-symbols-outlined text-primary">admin_panel_settings</span>
                                    Administrator Role
                                </h3>
                                <p className="text-xs text-text-muted-light">Toggle to test admin features (manage tournaments, etc).</p>
                            </div>
                            <button 
                                onClick={toggleAdmin}
                                className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${user.isAdmin ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'}`}
                            >
                                <div className={`w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300 ${user.isAdmin ? 'translate-x-6' : 'translate-x-0'}`}></div>
                            </button>
                        </div>
                    </div>

                    <div className="h-px bg-border-light dark:bg-border-dark"></div>

                    {/* Ads Toggle */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-xl font-bold text-text-main-light dark:text-white mb-1">{t('settings.enableAds')}</h3>
                            <p className="text-sm text-text-muted-light">{t('settings.enableAdsDesc')}</p>
                        </div>
                        <button 
                            onClick={toggleAds}
                            className={`w-14 h-8 rounded-full p-1 transition-colors duration-300 ${adsEnabled ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'}`}
                        >
                            <div className={`w-6 h-6 bg-white rounded-full shadow-md transform transition-transform duration-300 ${adsEnabled ? 'translate-x-6' : 'translate-x-0'}`}></div>
                        </button>
                    </div>

                    {adsEnabled && (
                        <div className="space-y-4 pt-4 border-t border-border-light dark:border-border-dark animate-fade-in">
                            <h4 className="text-sm font-bold uppercase tracking-wider text-text-muted-light">{t('settings.placements')}</h4>
                            
                            {/* Sidebar Placement */}
                            <div className="flex items-center justify-between p-4 bg-background-light dark:bg-background-dark rounded-xl">
                                <div className="flex items-center gap-3">
                                    <span className="material-symbols-outlined text-text-muted-light">view_sidebar</span>
                                    <span className="font-bold text-text-main-light dark:text-white">{t('settings.sidebarAd')}</span>
                                </div>
                                <input 
                                    type="checkbox" 
                                    checked={placements.sidebar}
                                    onChange={() => togglePlacement('sidebar')}
                                    className="w-5 h-5 rounded text-primary focus:ring-primary bg-white dark:bg-surface-dark border-gray-300 cursor-pointer"
                                />
                            </div>

                            {/* Dashboard Placement */}
                            <div className="flex items-center justify-between p-4 bg-background-light dark:bg-background-dark rounded-xl">
                                <div className="flex items-center gap-3">
                                    <span className="material-symbols-outlined text-text-muted-light">ad_units</span>
                                    <span className="font-bold text-text-main-light dark:text-white">{t('settings.dashboardAd')}</span>
                                </div>
                                <input 
                                    type="checkbox" 
                                    checked={placements.dashboard}
                                    onChange={() => togglePlacement('dashboard')}
                                    className="w-5 h-5 rounded text-primary focus:ring-primary bg-white dark:bg-surface-dark border-gray-300 cursor-pointer"
                                />
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </DashboardLayout>
    );
};