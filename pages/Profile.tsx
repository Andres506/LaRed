import React, { useState } from 'react';
import { DashboardLayout } from '../components/Layout';
import { useLanguage } from '../contexts/LanguageContext';
import { useUser, UserProfile } from '../contexts/UserContext';
import { useGamification } from '../contexts/GamificationContext';
import { useNotification } from '../contexts/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

export const Profile: React.FC = () => {
    const { t } = useLanguage();
    const { user, updateUser } = useUser();
    const { achievements } = useGamification();
    const { pushNotification } = useNotification();
    const navigate = useNavigate();
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);

    // Form State
    const [formData, setFormData] = useState<Partial<UserProfile>>({});

    const handleEditClick = () => {
        setFormData({
            name: user.name,
            location: user.location,
            level: user.level,
            side: user.side,
            bestShot: user.bestShot,
            gender: user.gender
        });
        setIsEditing(true);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            // 1. Merge current user data with form updates
            const updatedProfile = { ...user, ...formData };
            
            // 2. Check for "Profile Complete" Achievement
            let newAchievements = [...(user.unlockedAchievements || [])];
            let xpGained = 0;
            const profileCompleteId = 'profile-complete';
            
            // Logic: Must have Name, Location, Side, and BestShot defined
            const isProfileComplete = 
                updatedProfile.name && updatedProfile.name.trim() !== "" &&
                updatedProfile.location && updatedProfile.location.trim() !== "" &&
                updatedProfile.side && 
                updatedProfile.bestShot;

            if (isProfileComplete && !newAchievements.includes(profileCompleteId)) {
                newAchievements.push(profileCompleteId);
                xpGained = 50; // XP reward for this achievement
            }

            // 3. Persist to Supabase
            const { error } = await supabase.auth.updateUser({
                data: {
                    name: updatedProfile.name,
                    location: updatedProfile.location,
                    side: updatedProfile.side,
                    gender: updatedProfile.gender,
                    bestShot: updatedProfile.bestShot,
                    level: updatedProfile.level,
                    unlockedAchievements: newAchievements,
                    xp: user.xp + xpGained
                }
            });

            if (error) throw error;

            // 4. Update Local State via Context
            updateUser({
                ...formData,
                unlockedAchievements: newAchievements,
                xp: user.xp + xpGained
            });

            // 5. Notify User
            if (xpGained > 0) {
                pushNotification("Achievement Unlocked! 🏆", "Identity (+50 XP)", "success");
            } else {
                pushNotification("Profile Updated", "Your changes have been saved.", "success");
            }

            setIsEditing(false);
        } catch (error) {
            console.error("Error saving profile:", error);
            pushNotification("Error", "Could not save profile changes.", "warning");
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        setIsEditing(false);
    };

    const xpPercentage = Math.min(100, Math.max(0, (user.xp / user.maxXp) * 100));

    return (
        <DashboardLayout>
            <div className="max-w-[1000px] mx-auto space-y-8 animate-fade-in pb-10">
                {/* Header Profile Card */}
                <div className="relative rounded-3xl overflow-hidden bg-white dark:bg-surface-dark shadow-soft border border-border-light dark:border-border-dark">
                    {/* Cover Image */}
                    <div className="h-48 bg-gradient-to-r from-primary to-blue-400 relative">
                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 mix-blend-overlay"></div>
                        <button 
                            onClick={handleEditClick}
                            className="absolute top-6 right-6 bg-black/20 hover:bg-black/30 backdrop-blur-md text-white px-4 py-2 rounded-full font-bold text-sm flex items-center gap-2 transition-colors z-10"
                        >
                            <span className="material-symbols-outlined text-lg">edit</span>
                            {t('profile.edit')}
                        </button>
                        {user.isAdmin && (
                            <div className="absolute top-6 left-6 bg-red-600 text-white px-3 py-1 rounded-full font-black text-xs uppercase tracking-widest shadow-lg flex items-center gap-1">
                                <span className="material-symbols-outlined text-sm">admin_panel_settings</span>
                                Administrator
                            </div>
                        )}
                    </div>
                    
                    <div className="px-8 pb-8 relative">
                        {/* Avatar & Basic Info */}
                        <div className="flex flex-col md:flex-row gap-6 items-start md:items-end -mt-16 mb-8">
                            <div className="relative">
                                <div className="size-32 rounded-full bg-white dark:bg-surface-dark p-2 shadow-xl">
                                    <div className={`w-full h-full rounded-full bg-cover bg-center border-4 border-background-light dark:border-surface-dark-alt`} style={{ backgroundImage: `url('${user.avatar}')` }}></div>
                                </div>
                                <div className="absolute bottom-2 right-2 bg-accent size-6 rounded-full border-4 border-white dark:border-surface-dark shadow-sm" title="Online"></div>
                            </div>
                            <div className="flex-1 pb-2">
                                <h1 className="text-4xl font-black text-text-main-light dark:text-white leading-tight mb-1 flex items-center gap-2">
                                    {user.name}
                                    <span className="material-symbols-outlined text-3xl text-text-muted-light opacity-50" title={user.gender === 'male' ? t('setup.genderMale') : t('setup.genderFemale')}>
                                        {user.gender === 'male' ? 'man' : 'woman'}
                                    </span>
                                </h1>
                                <p className="text-text-muted-light dark:text-gray-400 font-medium flex items-center gap-2">
                                    <span className="material-symbols-outlined text-lg">location_on</span>
                                    {user.location}
                                </p>
                            </div>
                            <div className="flex gap-3 pb-2 w-full md:w-auto">
                                <div className="flex-1 md:flex-none bg-background-light dark:bg-background-dark p-4 rounded-2xl border border-border-light dark:border-border-dark text-center min-w-[100px]">
                                    <p className="text-xs font-bold text-text-muted-light uppercase tracking-wider mb-1">{t('dashboard.level')}</p>
                                    <p className="text-2xl font-black text-primary">{user.level}</p>
                                </div>
                                <div className="flex-1 md:flex-none bg-background-light dark:bg-background-dark p-4 rounded-2xl border border-border-light dark:border-border-dark text-center min-w-[100px] cursor-pointer hover:bg-gray-50 dark:hover:bg-white/5 transition-colors" onClick={() => navigate('/leaderboard')}>
                                    <p className="text-xs font-bold text-text-muted-light uppercase tracking-wider mb-1 flex items-center justify-center gap-1">
                                        {t('profile.ranking')}
                                        <span className="material-symbols-outlined text-xs">open_in_new</span>
                                    </p>
                                    <p className="text-2xl font-black text-text-main-light dark:text-white flex items-center justify-center gap-1">
                                        <span className="text-sm text-text-muted-light align-top">ELO</span>
                                        {user.ranking}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Gamification Bar */}
                        <div className="mb-8 bg-background-light dark:bg-background-dark rounded-2xl p-6 border border-border-light dark:border-border-dark flex flex-col md:flex-row items-center gap-6">
                            <div className="relative size-20 shrink-0">
                                <svg className="size-full rotate-[-90deg]" viewBox="0 0 36 36">
                                    <path className="text-border-light dark:text-white/10" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                    <path className="text-primary transition-all duration-1000 ease-out" strokeDasharray={`${xpPercentage}, 100`} d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="currentColor" strokeWidth="3" />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center flex-col">
                                    <span className="text-xs font-bold text-text-muted-light uppercase">Lvl</span>
                                    <span className="text-2xl font-black text-text-main-light dark:text-white leading-none">{user.playerLevel}</span>
                                </div>
                            </div>
                            <div className="flex-1 w-full">
                                <div className="flex justify-between items-end mb-2">
                                    <h3 className="font-black text-lg text-text-main-light dark:text-white uppercase italic">Season Progress</h3>
                                    <span className="text-xs font-bold text-text-muted-light">{user.xp} / {user.maxXp} XP</span>
                                </div>
                                <div className="h-4 w-full bg-border-light dark:bg-white/10 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500 ease-out relative" style={{ width: `${xpPercentage}%` }}>
                                        <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                                    </div>
                                </div>
                                <p className="text-xs text-text-muted-light mt-2">Earn XP by playing matches, winning tournaments, and completing achievements.</p>
                            </div>
                        </div>

                        {/* Detailed Stats Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                            <div className="p-4 rounded-2xl bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark flex items-center gap-4 group hover:border-primary/50 transition-colors">
                                <div className="p-3 rounded-full bg-green-100 text-green-600 dark:bg-green-900/30 dark:text-green-400">
                                    <span className="material-symbols-outlined icon-filled">trophy</span>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-text-muted-light uppercase tracking-wide">{t('dashboard.wins')}</p>
                                    <p className="text-xl font-black text-text-main-light dark:text-white">{user.wins}</p>
                                </div>
                            </div>
                            <div className="p-4 rounded-2xl bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark flex items-center gap-4 group hover:border-secondary/50 transition-colors">
                                <div className="p-3 rounded-full bg-orange-100 text-secondary dark:bg-orange-900/30 dark:text-secondary">
                                    <span className="material-symbols-outlined icon-filled">local_fire_department</span>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-text-muted-light uppercase tracking-wide">{t('dashboard.streak')}</p>
                                    <p className="text-xl font-black text-text-main-light dark:text-white">{user.streak}</p>
                                </div>
                            </div>
                            <div className="p-4 rounded-2xl bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark flex items-center gap-4 group hover:border-primary/50 transition-colors">
                                <div className="p-3 rounded-full bg-blue-100 text-primary dark:bg-blue-900/30 dark:text-primary">
                                    <span className="material-symbols-outlined icon-filled">sports_tennis</span>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-text-muted-light uppercase tracking-wide">{t('setup.courtSide')}</p>
                                    <p className="text-xl font-black text-text-main-light dark:text-white capitalize">
                                        {user.side === 'reves' ? t('setup.backhand') : t('setup.forehand')}
                                    </p>
                                </div>
                            </div>
                            <div className="p-4 rounded-2xl bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark flex items-center gap-4 group hover:border-accent/50 transition-colors">
                                <div className="p-3 rounded-full bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400">
                                    <span className="material-symbols-outlined icon-filled">bolt</span>
                                </div>
                                <div>
                                    <p className="text-xs font-bold text-text-muted-light uppercase tracking-wide">{t('profile.bestShot')}</p>
                                    <p className="text-xl font-black text-text-main-light dark:text-white truncate" title={user.bestShot}>{user.bestShot}</p>
                                </div>
                            </div>
                        </div>

                        {/* Achievements Section */}
                        <div className="mb-8">
                            <h3 className="text-xl font-black text-text-main-light dark:text-white uppercase italic mb-4">{t('profile.achievements')}</h3>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                {achievements.map((ach) => {
                                    const isUnlocked = user.unlockedAchievements.includes(ach.id);
                                    return (
                                        <div key={ach.id} className={`p-4 rounded-2xl border ${isUnlocked ? 'bg-white dark:bg-surface-dark border-border-light dark:border-border-dark shadow-sm' : 'bg-background-light dark:bg-white/5 border-transparent opacity-60 grayscale'} flex flex-col items-center text-center gap-2 transition-all`}>
                                            <div className={`size-12 rounded-full flex items-center justify-center text-2xl mb-1 ${isUnlocked ? 'bg-primary/10 text-primary' : 'bg-gray-200 dark:bg-white/10 text-gray-400'}`}>
                                                <span className="material-symbols-outlined icon-filled">{ach.icon}</span>
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-sm text-text-main-light dark:text-white leading-tight">{ach.title}</h4>
                                                <p className="text-[10px] text-text-muted-light mt-1">{ach.description}</p>
                                            </div>
                                            {isUnlocked && <span className="text-[10px] font-black text-accent bg-black/5 dark:bg-white/10 px-2 py-0.5 rounded-full mt-auto">+{ach.xpReward} XP</span>}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Recent Activity (Match History) */}
                        <div className="flex flex-col gap-4">
                            <h3 className="text-xl font-black text-text-main-light dark:text-white uppercase italic">{t('profile.recentActivity')}</h3>
                            <div className="flex flex-col gap-3">
                                {user.matchHistory && user.matchHistory.length > 0 ? (
                                    user.matchHistory.map((match) => (
                                        <div key={match.id} className="flex items-center p-4 rounded-2xl bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark hover:border-primary/50 transition-colors cursor-pointer group">
                                            <div className={`w-2 h-12 rounded-full mr-4 ${match.result === 'W' ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.5)]' : 'bg-red-500'}`}></div>
                                            <div className="flex-1">
                                                <h4 className="font-bold text-text-main-light dark:text-white">Match vs {match.opponent}</h4>
                                                <p className="text-xs text-text-muted-light font-medium">{match.location} • {match.date}</p>
                                            </div>
                                            <div className="text-right">
                                                <p className={`font-black text-lg ${match.result === 'W' ? 'text-green-600' : 'text-red-500'}`}>
                                                    {match.result}
                                                </p>
                                                <p className="text-xs text-text-muted-light font-bold">{match.score}</p>
                                            </div>
                                            <span className="material-symbols-outlined text-text-muted-light ml-4 group-hover:text-primary transition-colors">chevron_right</span>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-center py-10 text-text-muted-light italic border-2 border-dashed border-border-light dark:border-border-dark rounded-3xl">
                                        {t('profile.noMatches')}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Edit Modal */}
                {isEditing && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={handleCancel}></div>
                        <div className="bg-surface-light dark:bg-surface-dark rounded-3xl w-full max-w-lg shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]">
                            <div className="p-6 border-b border-border-light dark:border-border-dark flex justify-between items-center">
                                <h2 className="text-xl font-black text-text-main-light dark:text-white uppercase italic">{t('profile.edit')}</h2>
                                <button onClick={handleCancel} className="text-text-muted-light hover:text-primary">
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>
                            
                            <div className="p-6 overflow-y-auto space-y-6">
                                {/* Name */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('setup.nameLabel')}</label>
                                    <input 
                                        type="text" 
                                        value={formData.name || ''} 
                                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                                        className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none dark:text-white"
                                    />
                                </div>

                                {/* Gender */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('setup.genderLabel')}</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button 
                                            onClick={() => setFormData({...formData, gender: 'male'})}
                                            className={`py-3 rounded-xl font-bold border-2 transition-colors flex items-center justify-center gap-2 ${formData.gender === 'male' ? 'border-primary bg-primary/10 text-primary' : 'border-border-light dark:border-border-dark text-text-muted-light dark:text-gray-400 hover:bg-background-light dark:hover:bg-white/5'}`}
                                        >
                                            <span className="material-symbols-outlined">man</span>
                                            {t('setup.genderMale')}
                                        </button>
                                        <button 
                                            onClick={() => setFormData({...formData, gender: 'female'})}
                                            className={`py-3 rounded-xl font-bold border-2 transition-colors flex items-center justify-center gap-2 ${formData.gender === 'female' ? 'border-primary bg-primary/10 text-primary' : 'border-border-light dark:border-border-dark text-text-muted-light dark:text-gray-400 hover:bg-background-light dark:hover:bg-white/5'}`}
                                        >
                                            <span className="material-symbols-outlined">woman</span>
                                            {t('setup.genderFemale')}
                                        </button>
                                    </div>
                                </div>

                                {/* Location */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('profile.locationLabel')}</label>
                                    <input 
                                        type="text" 
                                        value={formData.location || ''} 
                                        onChange={(e) => setFormData({...formData, location: e.target.value})}
                                        className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none dark:text-white"
                                    />
                                </div>

                                {/* Side */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('setup.courtSide')}</label>
                                    <div className="grid grid-cols-2 gap-3">
                                        <button 
                                            onClick={() => setFormData({...formData, side: 'reves'})}
                                            className={`py-3 rounded-xl font-bold border-2 transition-colors ${formData.side === 'reves' ? 'border-primary bg-primary/10 text-primary' : 'border-border-light dark:border-border-dark text-text-muted-light'}`}
                                        >
                                            {t('setup.backhand')}
                                        </button>
                                        <button 
                                            onClick={() => setFormData({...formData, side: 'drive'})}
                                            className={`py-3 rounded-xl font-bold border-2 transition-colors ${formData.side === 'drive' ? 'border-primary bg-primary/10 text-primary' : 'border-border-light dark:border-border-dark text-text-muted-light'}`}
                                        >
                                            {t('setup.forehand')}
                                        </button>
                                    </div>
                                </div>

                                {/* Level */}
                                <div className="space-y-2">
                                    <div className="flex justify-between">
                                        <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('dashboard.level')}</label>
                                        <span className="font-black text-primary">{formData.level}</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="1" max="7" step="0.5"
                                        value={formData.level || 1} 
                                        onChange={(e) => setFormData({...formData, level: parseFloat(e.target.value)})}
                                        className="w-full h-2 bg-border-light dark:bg-black/30 rounded-full appearance-none cursor-pointer"
                                    />
                                </div>

                                {/* Best Shot */}
                                <div className="space-y-2">
                                    <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('profile.bestShot')}</label>
                                    <select 
                                        value={formData.bestShot || ''} 
                                        onChange={(e) => setFormData({...formData, bestShot: e.target.value})}
                                        className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none dark:text-white appearance-none"
                                    >
                                        <option value="Víbora">{t('profile.shots.vibora')}</option>
                                        <option value="Bandeja">{t('profile.shots.bandeja')}</option>
                                        <option value="Smash X3">{t('profile.shots.smash')}</option>
                                        <option value="Volley">{t('profile.shots.volley')}</option>
                                        <option value="Bajada de Pared">{t('profile.shots.bajada')}</option>
                                        <option value="Globo">{t('profile.shots.globo')}</option>
                                    </select>
                                </div>
                            </div>

                            <div className="p-6 border-t border-border-light dark:border-border-dark flex gap-4">
                                <button 
                                    onClick={handleCancel}
                                    className="flex-1 py-3 rounded-full font-bold border border-border-light dark:border-border-dark text-text-muted-light hover:bg-background-light dark:hover:bg-white/5 transition-colors"
                                >
                                    {t('profile.cancel')}
                                </button>
                                <button 
                                    onClick={handleSave}
                                    disabled={saving}
                                    className={`flex-1 py-3 rounded-full font-bold bg-primary text-white shadow-lg shadow-primary/30 hover:bg-primary-hover hover:shadow-primary/50 transition-all ${saving ? 'opacity-70 cursor-wait' : ''}`}
                                >
                                    {saving ? 'Saving...' : t('profile.save')}
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};