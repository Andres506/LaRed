import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../contexts/LanguageContext';
import { useUser } from '../contexts/UserContext';
import { supabase } from '../lib/supabase';

export const ProfileSetup: React.FC = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const { user, updateUser } = useUser();
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    // Initialize with existing name if present
    const [name, setName] = useState(user.name !== 'New Player' ? user.name : '');
    const [gender, setGender] = useState<'male' | 'female'>(user.gender || 'male');
    const [selectedSide, setSelectedSide] = useState('drive');
    const [skillLevel, setSkillLevel] = useState(4.5);
    const [selectedAvatar, setSelectedAvatar] = useState(0);
    const [avatars, setAvatars] = useState([
        { id: 0, title: "Cool Ace", url: "https://lh3.googleusercontent.com/aida-public/AB6AXuAt9q0k8l82y5ahmSEiNG3XUr_oSP224qS1bQ0NdqHq8XSdgX5DzJQBYfuLLugUgm3g7yjNtUcNPP80sYVaWuZ2rslHOjnjnMA5f0MyqzrkmsD8n3IZFiE5AooX-aghDDj9S3RvNb23uAzQNJR6PE6jPxDQT012X8aChjBTPw6jkAyJlMmJmjSUy1Q5hzCuGIDdk6llTdxwDfvo7F7sdcHCK_Ri5uu1gTwU2VCrYFl3UpmRCiso60eUgxYKaZyOC2i8zeJCMY9uvu8z" },
        { id: 1, title: "Power Hitter", url: "https://lh3.googleusercontent.com/aida-public/AB6AXuBFuvgTjUGu5Op4rQyPdJ58HkJJ6PiBY3tAxpbHFitEdwb69u93Lc6nbYzjoTPDDZl6pVZdzEFByKIHpMMd3VEPWfgTPT3hbza-wgf6HrLGcY-I9xWgA0OqnVMoVW0L8S_tnqwGWQUsI_J-AiIFgrZxSR-TQJV2VXzVXmBomtryxeNh_kVpHWqUieC_5EWAHsv3ErU9RUDSjFkrDJRKBvQSXQRVCh9PU4jzqIUpefVAZocomQ0wae_nIiblx6KZpreZXEdZkEd-KH-J" },
        { id: 2, title: "The Strategist", url: "https://lh3.googleusercontent.com/aida-public/AB6AXuDXNyyYzDdtL7zEj4Khk69Set3cNZiIf16GKo57N5mE6ypMPZG3VzawA9d7MEjVsrpXC_rv28Z4YXir7794jMYWBg6GTy2g7C5CpbbrWnJB6W256Pf58hlJxBiJiQHUuTtXUISKc0WH0s08XJ4IrwO6qvkTgiRXF5HtumkSjebnmVPgBj3EdmIeyorgo-rwkldzGGQqrP0qsVUJR2xoYYa7zuAwnCjvprvbmr2l1L7X_ll74OcHMStx6OgxWaGnGRwLGkAzERaGaFJu" }
    ]);

    const getLevelInfo = (level: number) => {
        if (level <= 2.5) return { title: t('setup.levelBeginnerTitle'), desc: t('setup.levelBeginnerDesc') };
        if (level <= 4.0) return { title: t('setup.levelIntermediateTitle'), desc: t('setup.levelIntermediateDesc') };
        if (level <= 5.5) return { title: t('setup.levelAdvancedTitle'), desc: t('setup.levelAdvancedDesc') };
        return { title: t('setup.levelProTitle'), desc: t('setup.levelProDesc') };
    };

    const levelInfo = getLevelInfo(skillLevel);

    const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                const result = e.target?.result as string;
                if (result) {
                    const newId = avatars.length;
                    const newAvatar = {
                        id: newId,
                        title: t('setup.customPhoto'),
                        url: result
                    };
                    setAvatars([...avatars, newAvatar]);
                    setSelectedAvatar(newId);
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const triggerFileInput = () => {
        fileInputRef.current?.click();
    };

    const handleNext = async () => {
        const finalName = name || t('setup.defaultName');
        const finalAvatar = avatars[selectedAvatar]?.url || avatars[0].url;
        
        // Update Local State
        updateUser({
            name: finalName,
            avatar: finalAvatar,
            gender: gender,
            level: skillLevel,
            side: selectedSide as 'drive' | 'reves'
        });

        // Persist to Supabase Auth Metadata so it survives login/refresh
        try {
            await supabase.auth.updateUser({
                data: {
                    name: finalName,
                    level: skillLevel,
                    gender: gender,
                    side: selectedSide,
                    avatar_url: finalAvatar
                }
            });
        } catch (error) {
            console.error("Failed to update user metadata", error);
        }

        navigate('/dashboard');
    };

    return (
        <div className="relative flex min-h-screen w-full flex-col bg-background-light dark:bg-background-dark text-[#1c130d] dark:text-[#fcfaf8] overflow-x-hidden transition-colors duration-300">
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                className="hidden" 
                accept="image/*"
            />
            <div className="layout-container flex h-full grow flex-col w-full">
                <div className="flex flex-1 justify-center py-8 lg:py-12 px-4 md:px-6">
                    <div className="layout-content-container max-w-[1200px] w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16">
                        {/* Left Column: Setup Wizard */}
                        <div className="lg:col-span-8 flex flex-col gap-8">
                            <div className="flex flex-col gap-3">
                                <h1 className="text-4xl lg:text-5xl font-black leading-tight tracking-[-0.033em] text-text-main-light dark:text-white">{t('setup.title')}</h1>
                                <p className="text-text-muted-light dark:text-text-muted-dark text-lg font-normal">{t('setup.subtitle')}</p>
                            </div>

                            {/* Progress */}
                            <div className="flex flex-col gap-3 py-4">
                                <div className="flex gap-6 justify-between items-end">
                                    <p className="text-base font-bold uppercase tracking-wide">{t('setup.step2')}</p>
                                    <p className="text-primary text-sm font-bold">{t('setup.complete')}</p>
                                </div>
                                <div className="rounded-full bg-[#e8d9ce] dark:bg-white/10 h-3 w-full overflow-hidden">
                                    <div className="h-full rounded-full bg-gradient-to-r from-primary to-orange-400 transition-all duration-500 ease-out shadow-[0_0_10px_rgba(255,69,0,0.5)]" style={{ width: "85%" }}></div>
                                </div>
                            </div>

                            {/* Step 1: Avatar & Basic Info */}
                            <section className="flex flex-col gap-6 bg-white dark:bg-surface-dark-alt p-6 md:p-8 rounded-3xl border border-border-light dark:border-border-dark shadow-sm">
                                <div className="flex items-center gap-4">
                                    <span className="material-symbols-outlined text-primary bg-primary/10 p-3 rounded-full text-2xl">face</span>
                                    <h2 className="text-2xl font-bold leading-tight text-text-main-light dark:text-white">{t('setup.whoAreYou')}</h2>
                                </div>
                                
                                {/* Name Input */}
                                <div className="flex flex-col gap-2 pt-2">
                                    <label className="text-xs font-bold text-text-muted-light dark:text-gray-400 uppercase tracking-wider ml-1">{t('setup.nameLabel')}</label>
                                    <input 
                                        type="text" 
                                        value={name}
                                        onChange={(e) => setName(e.target.value)}
                                        className="w-full bg-background-light dark:bg-black/20 border-2 border-transparent focus:border-primary/50 focus:bg-white dark:focus:bg-black/40 rounded-xl px-4 py-3 text-lg font-bold text-text-main-light dark:text-white focus:outline-none transition-all placeholder:text-text-muted-light/50 dark:placeholder:text-gray-600"
                                        placeholder={t('setup.namePlaceholder')}
                                    />
                                </div>

                                {/* Gender Selection */}
                                <div className="flex flex-col gap-2 pt-2">
                                    <label className="text-xs font-bold text-text-muted-light dark:text-gray-400 uppercase tracking-wider ml-1">{t('setup.genderLabel')}</label>
                                    <div className="flex gap-4">
                                        <button 
                                            onClick={() => setGender('male')}
                                            className={`flex-1 py-3 px-4 rounded-xl font-bold border-2 transition-all flex items-center justify-center gap-2 ${gender === 'male' ? 'border-primary bg-primary/10 text-primary' : 'border-border-light dark:border-border-dark text-text-muted-light dark:text-gray-400 hover:bg-background-light dark:hover:bg-white/5'}`}
                                        >
                                            <span className="material-symbols-outlined">man</span>
                                            {t('setup.genderMale')}
                                        </button>
                                        <button 
                                            onClick={() => setGender('female')}
                                            className={`flex-1 py-3 px-4 rounded-xl font-bold border-2 transition-all flex items-center justify-center gap-2 ${gender === 'female' ? 'border-primary bg-primary/10 text-primary' : 'border-border-light dark:border-border-dark text-text-muted-light dark:text-gray-400 hover:bg-background-light dark:hover:bg-white/5'}`}
                                        >
                                            <span className="material-symbols-outlined">woman</span>
                                            {t('setup.genderFemale')}
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                                    {avatars.map((av) => (
                                        <div 
                                            key={av.id} 
                                            onClick={() => setSelectedAvatar(av.id)}
                                            className={`group cursor-pointer flex flex-col gap-3 text-center relative transition-all ${selectedAvatar !== av.id ? 'opacity-70 hover:opacity-100' : 'scale-105'}`}
                                        >
                                            {selectedAvatar === av.id && (
                                                <div className="absolute top-2 right-2 bg-primary text-white rounded-full p-1 z-10 shadow-md">
                                                    <span className="material-symbols-outlined text-sm font-bold block">check</span>
                                                </div>
                                            )}
                                            <div className={`p-1 rounded-full border-4 bg-white dark:bg-black/20 transition-all duration-300 ${selectedAvatar === av.id ? 'border-primary shadow-lg shadow-primary/20' : 'border-transparent hover:border-primary/30'}`}>
                                                <div className="w-full bg-center bg-no-repeat aspect-square bg-cover rounded-full" style={{ backgroundImage: `url('${av.url}')` }}></div>
                                            </div>
                                            <p className={`text-sm font-medium ${selectedAvatar === av.id ? 'text-primary font-bold' : 'dark:text-gray-300'} truncate px-1`}>{av.title}</p>
                                        </div>
                                    ))}
                                    <div 
                                        onClick={triggerFileInput}
                                        className="group cursor-pointer flex flex-col gap-3 text-center"
                                    >
                                        <div className="p-1 rounded-full border-4 border-dashed border-[#e8d9ce] dark:border-white/20 hover:border-primary transition-colors bg-background-light dark:bg-white/5 flex items-center justify-center aspect-square hover:bg-white dark:hover:bg-white/10">
                                            <div className="flex flex-col items-center gap-1 text-[#9c6c49] dark:text-gray-400 group-hover:text-primary transition-colors">
                                                <span className="material-symbols-outlined text-3xl">add_a_photo</span>
                                                <span className="text-xs font-medium">{t('setup.upload')}</span>
                                            </div>
                                        </div>
                                        <p className="text-sm font-medium dark:text-gray-300">{t('setup.customPhoto')}</p>
                                    </div>
                                </div>
                            </section>

                            {/* Step 2: Court Position */}
                            <section className="flex flex-col gap-6 bg-white dark:bg-surface-dark-alt p-6 md:p-8 rounded-3xl border border-border-light dark:border-border-dark shadow-sm">
                                <div className="flex items-center gap-4">
                                    <span className="material-symbols-outlined text-primary bg-primary/10 p-3 rounded-full text-2xl">sports_tennis</span>
                                    <h2 className="text-2xl font-bold leading-tight text-text-main-light dark:text-white">{t('setup.whereDominate')}</h2>
                                </div>
                                <div className="flex flex-col md:flex-row gap-6 items-center justify-center py-4">
                                    <div className="relative w-full max-w-[400px] aspect-[1.4] bg-[#00C2FF]/20 rounded-xl border-4 border-secondary dark:border-blue-700 flex overflow-hidden shadow-inner ring-4 ring-secondary/10">
                                        <div className="absolute inset-x-0 top-1/2 h-1 bg-white/60 -translate-y-1/2 z-0 shadow-sm"></div>
                                        <div className="absolute inset-y-0 left-1/2 w-1 bg-white/60 -translate-x-1/2 z-0 shadow-sm"></div>
                                        
                                        <button 
                                            onClick={() => setSelectedSide('reves')}
                                            className={`relative z-10 flex-1 flex flex-col items-center justify-center gap-2 transition-all focus:outline-none ${selectedSide === 'reves' ? 'bg-primary/90 shadow-[inset_0_0_30px_rgba(0,0,0,0.3)] scale-105' : 'hover:bg-secondary/40'}`}
                                        >
                                            {selectedSide === 'reves' && <span className="absolute top-3 right-3 bg-white text-primary rounded-full p-1 shadow-md"><span className="material-symbols-outlined text-sm font-bold block">check</span></span>}
                                            <span className="text-white font-black text-2xl uppercase tracking-wider drop-shadow-md italic">{t('setup.backhand')}</span>
                                        </button>

                                        <button 
                                            onClick={() => setSelectedSide('drive')}
                                            className={`relative z-10 flex-1 flex flex-col items-center justify-center gap-2 transition-all focus:outline-none ${selectedSide === 'drive' ? 'bg-primary/90 shadow-[inset_0_0_30px_rgba(0,0,0,0.3)] scale-105' : 'hover:bg-secondary/40'}`}
                                        >
                                            {selectedSide === 'drive' && <span className="absolute top-3 right-3 bg-white text-primary rounded-full p-1 shadow-md"><span className="material-symbols-outlined text-sm font-bold block">check</span></span>}
                                            <span className="text-white font-black text-2xl uppercase tracking-wider drop-shadow-md italic">{t('setup.forehand')}</span>
                                        </button>
                                    </div>
                                </div>
                            </section>

                            {/* Step 3: Skill Slider */}
                            <section className="flex flex-col gap-6 bg-white dark:bg-surface-dark-alt p-6 md:p-8 rounded-3xl border border-border-light dark:border-border-dark shadow-sm">
                                <div className="flex items-center gap-4">
                                    <span className="material-symbols-outlined text-primary bg-primary/10 p-3 rounded-full text-2xl">trending_up</span>
                                    <h2 className="text-2xl font-bold leading-tight text-text-main-light dark:text-white">{t('setup.whatsLevel')}</h2>
                                </div>
                                <div className="px-4 py-6">
                                    <div className="relative mb-10">
                                        <input 
                                            className="w-full h-4 bg-border-light dark:bg-black/30 rounded-full appearance-none cursor-pointer focus:outline-none focus:ring-4 focus:ring-primary/20" 
                                            max="7" min="1" step="0.5" type="range" 
                                            value={skillLevel} 
                                            onChange={(e) => setSkillLevel(parseFloat(e.target.value))}
                                        />
                                        <div className="flex justify-between mt-4 text-xs font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider">
                                            <span>1.0 ({t('setup.new')})</span>
                                            <span>4.0</span>
                                            <span>7.0 ({t('setup.pro')})</span>
                                        </div>
                                    </div>
                                    <div className="bg-background-light dark:bg-black/20 p-5 rounded-2xl border-l-8 border-primary flex gap-5 items-center shadow-sm">
                                        <div className="bg-white dark:bg-white/10 text-primary font-black text-4xl p-4 rounded-xl min-w-[90px] text-center shadow-sm border border-primary/10">
                                            {skillLevel}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-[#1c130d] dark:text-white text-xl animate-fade-in">{levelInfo.title}</h4>
                                            <p className="text-sm text-[#9c6c49] dark:text-[#d4b096] mt-2 leading-relaxed animate-fade-in">{levelInfo.desc}</p>
                                        </div>
                                    </div>
                                </div>
                            </section>

                            <div className="flex justify-between items-center pt-6">
                                <button 
                                    onClick={() => navigate('/')}
                                    className="flex items-center gap-2 px-8 py-4 rounded-full border border-border-light dark:border-border-dark font-bold text-text-muted-light dark:text-gray-300 hover:bg-white dark:hover:bg-white/5 transition-colors"
                                >
                                    <span className="material-symbols-outlined">arrow_back</span>
                                    {t('setup.back')}
                                </button>
                                <button 
                                    onClick={handleNext}
                                    className="flex items-center gap-2 px-12 py-4 rounded-full bg-primary text-white font-bold text-lg shadow-lg shadow-primary/30 hover:bg-primary-hover hover:shadow-primary/50 hover:-translate-y-0.5 transition-all"
                                >
                                    {t('setup.next')}
                                    <span className="material-symbols-outlined">arrow_forward</span>
                                </button>
                            </div>
                        </div>

                        {/* Right Column: Preview */}
                        <div className="lg:col-span-4 hidden lg:block h-full">
                            <div className="sticky top-28 flex flex-col gap-6">
                                <div className="flex items-center gap-2 text-[#9c6c49] dark:text-[#d4b096] px-2">
                                    <span className="material-symbols-outlined text-sm animate-pulse text-red-500">fiber_manual_record</span>
                                    <span className="text-xs font-bold uppercase tracking-widest">{t('setup.preview')}</span>
                                </div>
                                <div className="bg-white dark:bg-surface-dark-alt rounded-3xl overflow-hidden shadow-2xl shadow-primary/10 border border-border-light dark:border-border-dark relative group hover:shadow-primary/20 transition-all">
                                    <div className="h-32 bg-gradient-to-r from-primary to-orange-400 relative overflow-hidden">
                                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 mix-blend-overlay"></div>
                                        <div className="absolute -bottom-10 -right-10 w-48 h-48 bg-white/20 rounded-full blur-3xl"></div>
                                        <div className="absolute top-4 right-4 bg-black/20 text-white text-[10px] font-black uppercase px-2 py-1 rounded backdrop-blur-sm">Pro Member</div>
                                    </div>
                                    <div className="px-8 pb-10 relative">
                                        <div className="flex justify-between items-end -mt-14 mb-5">
                                            <div className="relative">
                                                <div className="w-28 h-28 rounded-full bg-white dark:bg-surface-dark-alt p-1.5 shadow-lg">
                                                    <div className="w-full h-full rounded-full bg-cover bg-center border-4 border-background-light dark:border-surface-dark" style={{ backgroundImage: `url('${avatars[selectedAvatar] ? avatars[selectedAvatar].url : avatars[0].url}')` }}></div>
                                                </div>
                                                <div className="absolute bottom-2 right-2 bg-green-500 w-6 h-6 rounded-full border-4 border-white dark:border-surface-dark-alt shadow-sm" title="Online"></div>
                                            </div>
                                            <div className="flex flex-col items-end mb-2">
                                                <span className="text-xs font-bold text-text-muted-light dark:text-text-muted-dark uppercase tracking-wider mb-1">Rank</span>
                                                <div className="flex items-center gap-2">
                                                    <span className="text-4xl font-black text-primary leading-none">{skillLevel}</span>
                                                    <span className="text-[10px] font-black text-white bg-primary px-2 py-0.5 rounded shadow-sm">ADV</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex flex-col gap-1 mb-8">
                                            <h3 className="text-3xl font-black text-text-main-light dark:text-white leading-none tracking-tight truncate">{name || t('setup.defaultName')}</h3>
                                            <div className="flex items-center gap-2">
                                                <span className="material-symbols-outlined text-sm text-text-muted-light">{gender === 'male' ? 'man' : 'woman'}</span>
                                                <p className="text-sm font-medium text-text-muted-light dark:text-text-muted-dark capitalize">{t(`setup.gender${gender.charAt(0).toUpperCase() + gender.slice(1)}`)}</p>
                                            </div>
                                        </div>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="bg-background-light dark:bg-black/20 p-4 rounded-2xl flex flex-col gap-2">
                                                <div className="flex items-center gap-1.5 text-text-muted-light dark:text-gray-400">
                                                    <span className="material-symbols-outlined text-[18px]">sports_tennis</span>
                                                    <span className="text-[10px] font-black uppercase tracking-wide">{t('setup.courtSide')}</span>
                                                </div>
                                                <span className="font-bold text-text-main-light dark:text-white capitalize text-lg">{selectedSide === 'reves' ? t('setup.backhand') : t('setup.forehand')}</span>
                                            </div>
                                            <div className="bg-background-light dark:bg-black/20 p-4 rounded-2xl flex flex-col gap-2">
                                                <div className="flex items-center gap-1.5 text-text-muted-light dark:text-gray-400">
                                                    <span className="material-symbols-outlined text-[18px]">military_tech</span>
                                                    <span className="text-[10px] font-black uppercase tracking-wide">{t('setup.levelLabel')}</span>
                                                </div>
                                                <span className="font-bold text-text-main-light dark:text-white text-sm truncate">{levelInfo.title}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};