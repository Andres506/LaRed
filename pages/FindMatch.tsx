import React, { useState, useEffect, useRef, useMemo } from 'react';
import { DashboardLayout } from '../components/Layout';
import { findPadelCourts } from '../services/geminiService';
import { SearchResult, Match, ChatMessage } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import { useMatch, isLevelCompatible } from '../contexts/MatchContext';
import { useUser } from '../contexts/UserContext';
import { useNotification } from '../contexts/NotificationContext';

export const FindMatch: React.FC = () => {
    const { t } = useLanguage();
    const { matches, joinMatch, leaveMatch, sendMessage } = useMatch();
    const { user } = useUser();
    const { pushNotification } = useNotification();
    
    // Tab & UI State
    const [activeTab, setActiveTab] = useState<'matches' | 'courts'>('matches');
    const [locationInput, setLocationInput] = useState('San José, CR'); // For AI Courts Tab
    const [courtResults, setCourtResults] = useState<SearchResult | null>(null);
    const [loadingCourts, setLoadingCourts] = useState(false);
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    
    // Filter State (Matches Tab)
    const [filterLocation, setFilterLocation] = useState('');
    const [filterDate, setFilterDate] = useState<'all' | 'today' | 'tomorrow'>('all');
    const [filterElo, setFilterElo] = useState<number>(1000); // Slider value

    // Chat State
    const [openChatMatchId, setOpenChatMatchId] = useState<number | null>(null);
    const [chatInput, setChatInput] = useState('');
    const chatScrollRef = useRef<HTMLDivElement>(null);
    const notifiedMatchesRef = useRef<Set<number>>(new Set());

    // --- Helpers ---
    const getTodayDate = () => new Date().toISOString().split('T')[0];
    const getTomorrowDate = () => {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        return d.toISOString().split('T')[0];
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const today = new Date();
        const tomorrow = new Date();
        tomorrow.setDate(today.getDate() + 1);

        // Reset hours to compare only dates
        date.setHours(0,0,0,0);
        today.setHours(0,0,0,0);
        tomorrow.setHours(0,0,0,0);

        if (date.getTime() === today.getTime()) return t('findMatch.today');
        if (date.getTime() === tomorrow.getTime()) return t('findMatch.tomorrow');
        
        return new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short' }).format(date);
    };

    // --- Filtering Logic ---
    const filteredMatches = useMemo(() => {
        return matches.filter(match => {
            // 1. Location Filter
            if (filterLocation) {
                const searchLower = filterLocation.toLowerCase();
                const matchTitle = match.title.toLowerCase();
                const matchCourt = match.court.toLowerCase();
                if (!matchTitle.includes(searchLower) && !matchCourt.includes(searchLower)) {
                    return false;
                }
            }

            // 2. Date Filter
            if (filterDate === 'today' && match.date !== getTodayDate()) return false;
            if (filterDate === 'tomorrow' && match.date !== getTomorrowDate()) return false;

            // 3. ELO Filter (Check if slider value falls within match range)
            // Parse match ELO string "1200 - 1400" or "1800+"
            let minElo = 0;
            let maxElo = 3000;
            
            if (match.elo.includes('+')) {
                minElo = parseInt(match.elo.replace('+', ''));
            } else {
                const parts = match.elo.split('-').map(s => s.trim());
                if (parts.length === 2) {
                    minElo = parseInt(parts[0]);
                    maxElo = parseInt(parts[1]);
                }
            }

            // If slider is basically at 0/min, show all. Otherwise check compatibility.
            // Logic: The slider represents the user's level. We show matches where user fits.
            if (filterElo > 1000) {
                if (filterElo < minElo || filterElo > maxElo) {
                    return false;
                }
            }

            return true;
        });
    }, [matches, filterLocation, filterDate, filterElo]);

    const handleClearFilters = () => {
        setFilterLocation('');
        setFilterDate('all');
        setFilterElo(1000);
    };

    // --- Effects ---

    // Monitor for full matches to trigger notification
    useEffect(() => {
        matches.forEach(match => {
            const isFull = match.players === 4;
            const isUserInMatch = match.participants.some(p => p.name === user.name);
            
            if (isFull && isUserInMatch && !notifiedMatchesRef.current.has(match.id)) {
                pushNotification(
                    "Match Ready! 🎾",
                    `Your match at ${match.court} is full (4/4). Use the chat to coordinate!`,
                    "success"
                );
                notifiedMatchesRef.current.add(match.id);
            }
        });
    }, [matches, user.name, pushNotification]);

    useEffect(() => {
        if (openChatMatchId && chatScrollRef.current) {
            chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
        }
    }, [openChatMatchId, matches]);

    const handleSearchCourts = async () => {
        if (!locationInput) return;
        setLoadingCourts(true);
        const results = await findPadelCourts(locationInput);
        setCourtResults(results);
        setLoadingCourts(false);
    };

    const handleSendMessage = (e: React.FormEvent) => {
        e.preventDefault();
        if (openChatMatchId && chatInput.trim()) {
            sendMessage(openChatMatchId, chatInput, user);
            setChatInput('');
        }
    };

    const activeChatMatch = matches.find(m => m.id === openChatMatchId);

    return (
        <DashboardLayout>
            <div className="flex flex-col gap-6 animate-fade-in pb-20 md:pb-0">
                {/* Page Heading & Tabs */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-2">
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-3">
                            <h1 className="text-3xl md:text-5xl font-black leading-tight tracking-[-0.033em] uppercase italic text-text-main-light dark:text-white">
                                {activeTab === 'matches' ? t('findMatch.titleMatches') : t('findMatch.titleCourts')}
                            </h1>
                            {activeTab === 'matches' && (
                                <div className="flex items-center gap-2 bg-red-50 dark:bg-red-900/10 px-2 py-1 rounded-full border border-red-100 dark:border-red-900/20">
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                                    </span>
                                    <span className="text-[10px] font-black text-red-500 uppercase tracking-wider">Live</span>
                                </div>
                            )}
                        </div>
                        <p className="text-text-muted-light dark:text-gray-400 text-lg font-medium">
                             {activeTab === 'matches' 
                                ? `${filteredMatches.length} ${t('findMatch.descMatches')}`
                                : t('findMatch.descCourts')}
                        </p>
                    </div>
                    
                    <div className="flex flex-col w-full md:w-auto gap-4">
                        <div className="flex items-center gap-2 bg-white dark:bg-surface-dark p-1.5 rounded-full border border-border-light dark:border-border-dark shadow-sm self-start">
                            <button 
                                onClick={() => setActiveTab('matches')}
                                className={`px-8 py-2.5 rounded-full text-sm font-bold transition-all ${activeTab === 'matches' ? 'bg-primary text-white shadow-md' : 'text-text-muted-light hover:text-primary'}`}
                            >
                                {t('findMatch.matchesBtn')}
                            </button>
                            <button 
                                onClick={() => setActiveTab('courts')}
                                className={`px-8 py-2.5 rounded-full text-sm font-bold transition-all flex items-center gap-2 ${activeTab === 'courts' ? 'bg-primary text-white shadow-md' : 'text-text-muted-light hover:text-primary'}`}
                            >
                                <span className="material-symbols-outlined text-sm">smart_toy</span>
                                {t('findMatch.courtsBtn')}
                            </button>
                        </div>
                        
                        {/* Mobile Filter Toggle */}
                        {activeTab === 'matches' && (
                            <button 
                                onClick={() => setShowMobileFilters(!showMobileFilters)}
                                className="lg:hidden w-full bg-surface-light dark:bg-surface-dark border border-border-light dark:border-border-dark p-3 rounded-xl font-bold flex items-center justify-center gap-2 text-text-main-light dark:text-white"
                            >
                                <span className="material-symbols-outlined">tune</span>
                                {showMobileFilters ? t('findMatch.hideFilters') : t('findMatch.showFilters')}
                            </button>
                        )}
                    </div>
                </div>

                {activeTab === 'matches' ? (
                    // --- Matches View ---
                    <div className="flex flex-col lg:flex-row gap-8 items-start h-full">
                        {/* Filters Sidebar */}
                        <aside className={`w-full lg:w-80 shrink-0 space-y-6 lg:sticky lg:top-4 z-0 ${showMobileFilters ? 'block' : 'hidden lg:block'}`}>
                            <div className="bg-surface-light dark:bg-surface-dark p-6 rounded-3xl shadow-soft border border-border-light dark:border-border-dark">
                                <div className="flex items-center justify-between mb-6">
                                    <h3 className="text-xl font-bold text-text-main-light dark:text-white">{t('findMatch.filters')}</h3>
                                    <button onClick={handleClearFilters} className="text-xs font-bold text-primary hover:underline">{t('findMatch.clear')}</button>
                                </div>
                                
                                {/* Location Filter */}
                                <div className="mb-6">
                                    <label className="block text-text-main-light dark:text-gray-200 text-sm font-bold mb-3">{t('findMatch.location')}</label>
                                    <div className="relative group">
                                        <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted-light group-focus-within:text-primary transition-colors">
                                            <span className="material-symbols-outlined text-[20px]">location_on</span>
                                        </span>
                                        <input 
                                            type="text"
                                            value={filterLocation}
                                            onChange={(e) => setFilterLocation(e.target.value)}
                                            className="w-full bg-[#fcfaf8] dark:bg-background-dark border border-[#e8d9ce] dark:border-border-dark rounded-full py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary dark:text-white placeholder:text-text-muted-light transition-all" 
                                            placeholder={t('findMatch.searchPlaceholder')} 
                                        />
                                    </div>
                                </div>
                                
                                {/* Date Filter */}
                                <div className="mb-6">
                                    <label className="block text-text-main-light dark:text-gray-200 text-sm font-bold mb-3">{t('findMatch.date')}</label>
                                    <div className="flex gap-2 mb-2 overflow-x-auto pb-1 no-scrollbar">
                                        <button 
                                            onClick={() => setFilterDate(filterDate === 'today' ? 'all' : 'today')}
                                            className={`px-5 py-2 text-xs font-bold rounded-full whitespace-nowrap transition-all ${
                                                filterDate === 'today' 
                                                ? 'bg-primary text-white shadow-md' 
                                                : 'bg-[#f4ece7] dark:bg-background-dark text-text-main-light dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10'
                                            }`}
                                        >
                                            {t('findMatch.today')}
                                        </button>
                                        <button 
                                            onClick={() => setFilterDate(filterDate === 'tomorrow' ? 'all' : 'tomorrow')}
                                            className={`px-5 py-2 text-xs font-bold rounded-full whitespace-nowrap transition-all ${
                                                filterDate === 'tomorrow' 
                                                ? 'bg-primary text-white shadow-md' 
                                                : 'bg-[#f4ece7] dark:bg-background-dark text-text-main-light dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10'
                                            }`}
                                        >
                                            {t('findMatch.tomorrow')}
                                        </button>
                                    </div>
                                </div>

                                {/* ELO Filter */}
                                <div className="mb-8">
                                    <div className="flex justify-between items-center mb-3">
                                        <label className="text-text-main-light dark:text-gray-200 text-sm font-bold">{t('findMatch.elo')}</label>
                                        <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded-md">
                                            {filterElo > 1000 ? `${filterElo} ELO` : 'Any'}
                                        </span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="1000" 
                                        max="2500" 
                                        step="100" 
                                        value={filterElo}
                                        onChange={(e) => setFilterElo(parseInt(e.target.value))}
                                        className="w-full h-2 bg-[#e8d9ce] dark:bg-background-dark rounded-full appearance-none cursor-pointer" 
                                    />
                                    <div className="flex justify-between mt-2 text-[10px] text-text-muted-light">
                                        <span>1000</span>
                                        <span>2500+</span>
                                    </div>
                                </div>

                                <button 
                                    onClick={() => setShowMobileFilters(false)}
                                    className="w-full bg-primary text-white font-bold py-4 rounded-full hover:bg-primary-hover transition-all shadow-lg shadow-primary/20 hover:shadow-primary/40 hover:-translate-y-0.5"
                                >
                                    {t('findMatch.apply')}
                                </button>
                            </div>
                        </aside>

                        {/* Matches Grid */}
                        <div className="flex-1 w-full grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                            {filteredMatches.map((match) => {
                                const isFull = match.players >= 4;
                                const isUserInMatch = match.participants?.some(p => p.name === user.name);
                                const isCompatible = isLevelCompatible(user.ranking, match.elo);
                                
                                return (
                                <div key={match.id} className="group relative flex flex-col bg-surface-light dark:bg-surface-dark rounded-3xl shadow-soft hover:shadow-hover border border-transparent dark:border-border-dark hover:border-primary/30 transition-all duration-300 overflow-hidden transform hover:-translate-y-1 hover:scale-[1.01]">
                                    {match.urgent && <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary to-orange-400 z-20"></div>}
                                    {match.special && (
                                        <div className="absolute top-0 right-0 p-3 opacity-5 pointer-events-none z-10">
                                            <span className="material-symbols-outlined text-9xl text-text-main-light">verified</span>
                                        </div>
                                    )}

                                    {/* Tooltip Overlay */}
                                    <div className="absolute top-16 left-4 right-4 bg-white/95 dark:bg-surface-dark-alt/95 backdrop-blur-md p-3 rounded-2xl border border-border-light dark:border-border-dark shadow-2xl opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0 pointer-events-none z-30 hidden xl:block">
                                        <div className="flex flex-col gap-2">
                                            <div className="flex items-center justify-between border-b border-border-light dark:border-border-dark pb-1">
                                                <div className="flex items-center gap-1">
                                                    <span className="material-symbols-outlined text-primary text-xs">stadium</span>
                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted-light">{t('dashboard.createModal.court')}</span>
                                                </div>
                                                <span className="font-bold text-xs text-text-main-light dark:text-white truncate max-w-[100px]">{match.court}</span>
                                            </div>
                                            <div>
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-text-muted-light mb-1 block">{t('dashboard.player')}s</span>
                                                <div className="space-y-1">
                                                    {match.participants && match.participants.map(p => (
                                                        <div key={p.id} className="flex items-center gap-2">
                                                            <div className="size-5 rounded-full bg-cover bg-center border border-border-light dark:border-border-dark" style={{backgroundImage: `url('${p.avatar}')`}}></div>
                                                            <span className="text-[10px] font-bold text-text-main-light dark:text-white truncate">{p.name}</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                    
                                    <div className="p-6 flex flex-col h-full relative z-10">
                                        <div className="flex justify-between items-start mb-4">
                                            <div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    {match.urgent ? (
                                                        <span className="px-2 py-1 rounded-md bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 text-[10px] font-black uppercase tracking-wide animate-pulse">{t('findMatch.lastSpot')}</span>
                                                    ) : (
                                                        <span className={`px-2 py-1 rounded-md ${match.special ? 'bg-text-main-light text-white' : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'} text-[10px] font-black uppercase tracking-wide`}>
                                                            {match.special || t('findMatch.open')}
                                                        </span>
                                                    )}
                                                </div>
                                                <h3 className="text-lg font-black text-text-main-light dark:text-white leading-tight uppercase italic">{match.title}</h3>
                                                <div className="text-xs text-text-muted-light dark:text-gray-400 mt-1 flex flex-wrap items-center gap-3 font-medium">
                                                    <span className="flex items-center gap-1">
                                                        <span className="material-symbols-outlined text-[14px]">{match.type === 'Indoor' ? 'roofing' : 'wb_sunny'}</span> 
                                                        {match.type === 'Indoor' ? t('findMatch.indoor') : t('findMatch.outdoor')}
                                                    </span>
                                                    <span className="flex items-center gap-1">
                                                        <span className="material-symbols-outlined text-[14px]">
                                                            {match.gender === 'male' ? 'man' : match.gender === 'female' ? 'woman' : 'group'}
                                                        </span> 
                                                        {t(`setup.gender${match.gender.charAt(0).toUpperCase() + match.gender.slice(1)}`)}
                                                    </span>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end text-right">
                                                <span className="text-xl font-black text-text-main-light dark:text-white">{match.time}</span>
                                                <span className="text-xs text-text-muted-light font-bold uppercase">{formatDate(match.date)}</span>
                                            </div>
                                        </div>
                                        
                                        <div className="w-full h-px bg-border-light dark:bg-border-dark my-2"></div>
                                        
                                        <div className="flex items-center justify-between mb-6">
                                            <div className="flex flex-col">
                                                <span className="text-xs text-text-muted-light mb-1 font-bold uppercase tracking-wide">{t('findMatch.elo')}</span>
                                                <div className="flex items-center gap-2">
                                                    <span className={`material-symbols-outlined ${!isCompatible ? 'text-red-500' : match.urgent ? 'text-primary' : 'text-text-muted-light'} text-[20px] icon-filled`}>bolt</span>
                                                    <span className={`text-base font-black ${!isCompatible ? 'text-red-500' : 'text-text-main-light dark:text-white'}`}>{match.elo}</span>
                                                </div>
                                            </div>
                                            <div className="flex flex-col items-end">
                                                <div className="flex items-center gap-1.5 mb-1.5">
                                                    <span className="text-xs text-text-muted-light font-bold uppercase tracking-wide">Jugadores</span>
                                                    <span className={`text-xs font-black ${isFull ? 'text-red-500' : 'text-primary'}`}>{match.players}/4</span>
                                                </div>
                                                <div className="flex -space-x-3">
                                                    {[...Array(4)].map((_, i) => {
                                                        const participant = match.participants && match.participants[i];
                                                        return (
                                                            <div key={i} className={`size-10 rounded-full ring-2 ring-white dark:ring-surface-dark flex items-center justify-center transition-transform hover:scale-110 hover:z-10 relative ${participant ? 'bg-gray-200 bg-cover bg-center shadow-sm' : 'bg-background-light dark:bg-white/5 border-2 border-dashed border-border-light dark:border-border-dark text-text-muted-light'}`}
                                                                style={participant ? {backgroundImage: `url('${participant.avatar}')`} : {}}
                                                                title={participant?.name || 'Open Spot'}
                                                            >
                                                                {!participant && (
                                                                    <span className="material-symbols-outlined text-[18px] opacity-40">add</span>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                        
                                        <div className="mt-auto flex items-center justify-between pt-2 gap-2 relative z-50">
                                            {isUserInMatch ? (
                                                <>
                                                    <button 
                                                        onClick={(e) => { e.stopPropagation(); setOpenChatMatchId(match.id); }}
                                                        className="size-11 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center hover:bg-blue-200 dark:hover:bg-blue-900/50 transition-colors shadow-sm relative"
                                                        title="Match Chat"
                                                    >
                                                        <span className="material-symbols-outlined">chat</span>
                                                        {match.chat.length > 0 && <span className="absolute top-0 right-0 size-3 bg-red-500 rounded-full border-2 border-white dark:border-surface-dark"></span>}
                                                    </button>
                                                    <button 
                                                        onClick={() => leaveMatch(match.id, user.name)}
                                                        className="flex-1 px-4 py-3 rounded-full font-bold text-sm transition-all shadow-lg flex items-center justify-center gap-2 transform active:scale-95 bg-red-100 hover:bg-red-200 text-red-600 dark:bg-red-900/30 dark:hover:bg-red-900/50 dark:text-red-400"
                                                    >
                                                        {t('findMatch.leave')}
                                                    </button>
                                                </>
                                            ) : (
                                                <div className="flex flex-col w-full">
                                                    <span className="text-xs text-text-muted-light font-bold uppercase tracking-wide mb-1">{t('findMatch.price')}</span>
                                                    <div className="flex justify-between items-center w-full">
                                                        <span className="text-xl font-black text-text-main-light dark:text-white">{match.price}</span>
                                                        <button 
                                                            onClick={() => joinMatch(match.id, user)}
                                                            disabled={isFull || !isCompatible}
                                                            title={!isCompatible ? `Your ELO (${user.ranking}) doesn't match match criteria` : ''}
                                                            className={`px-7 py-3 rounded-full font-bold text-sm transition-all shadow-lg flex items-center gap-2 transform active:scale-95 ${
                                                                isFull || !isCompatible
                                                                ? 'bg-gray-200 text-gray-400 cursor-not-allowed shadow-none dark:bg-white/5 dark:text-gray-500' 
                                                                : 'bg-primary hover:bg-primary-hover text-white shadow-primary/25 hover:shadow-primary/40'
                                                            }`}
                                                        >
                                                            {isFull 
                                                                ? t('findMatch.full') 
                                                                : !isCompatible 
                                                                    ? 'Level mismatch' 
                                                                    : t('findMatch.join')
                                                            }
                                                            {match.urgent && !isFull && isCompatible && <span className="material-symbols-outlined text-[18px]">arrow_forward</span>}
                                                        </button>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            )})}
                            
                            {filteredMatches.length === 0 && (
                                <div className="col-span-full py-20 flex flex-col items-center justify-center text-center opacity-60">
                                    <span className="material-symbols-outlined text-6xl text-text-muted-light mb-4">sports_tennis</span>
                                    <h3 className="text-xl font-bold text-text-main-light dark:text-white">No hay partidos disponibles</h3>
                                    <p className="text-text-muted-light">Intenta ajustar los filtros o crea tu propio partido.</p>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    // --- Courts AI View ---
                    <div className="flex flex-col gap-8 max-w-4xl mx-auto w-full">
                        <div className="bg-white dark:bg-surface-dark p-8 rounded-3xl shadow-soft border border-border-light dark:border-border-dark flex flex-col gap-6">
                            <div className="flex flex-col gap-2">
                                <h3 className="text-2xl font-black text-text-main-light dark:text-white flex items-center gap-3">
                                    <div className="p-2 bg-secondary/10 rounded-full text-secondary">
                                        <span className="material-symbols-outlined text-2xl">location_searching</span>
                                    </div>
                                    {t('findMatch.searchClubsTitle')}
                                </h3>
                                <p className="text-text-muted-light dark:text-gray-400 font-medium">
                                    {t('findMatch.searchClubsDesc')}
                                </p>
                            </div>
                            
                            <div className="flex flex-col sm:flex-row gap-4">
                                <div className="relative flex-1 group">
                                    <span className="absolute left-5 top-1/2 -translate-y-1/2 text-text-muted-light group-focus-within:text-primary transition-colors">
                                        <span className="material-symbols-outlined text-[24px]">map</span>
                                    </span>
                                    <input 
                                        value={locationInput}
                                        onChange={(e) => setLocationInput(e.target.value)}
                                        className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-full py-4 pl-14 pr-4 text-lg focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 dark:text-white placeholder:text-text-muted-light transition-all shadow-inner" 
                                        placeholder="Ej: Escazú, Santa Ana, Heredia..." 
                                    />
                                </div>
                                <button 
                                    onClick={handleSearchCourts}
                                    disabled={loadingCourts || !locationInput}
                                    className="bg-primary hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed text-white px-10 py-4 rounded-full font-bold text-lg transition-all shadow-lg shadow-primary/30 hover:shadow-primary/50 flex items-center justify-center gap-2"
                                >
                                    {loadingCourts ? t('findMatch.searching') : t('findMatch.searchBtn')}
                                    {!loadingCourts && <span className="material-symbols-outlined">search</span>}
                                </button>
                            </div>
                        </div>

                        {/* AI Results */}
                        {loadingCourts && (
                            <div className="flex flex-col items-center justify-center py-12">
                                <div className="animate-spin rounded-full h-16 w-16 border-[6px] border-primary border-t-transparent mb-6"></div>
                                <p className="text-text-muted-light font-bold animate-pulse text-lg">Gemini AI is finding the best courts...</p>
                            </div>
                        )}

                        {courtResults && !loadingCourts && (
                            <div className="space-y-6 animate-fade-in">
                                <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-2xl border border-blue-100 dark:border-blue-900/30 flex gap-4 items-start">
                                    <span className="material-symbols-outlined text-blue-600 dark:text-blue-400 mt-0.5">auto_awesome</span>
                                    <p className="text-sm font-medium text-blue-800 dark:text-blue-200">
                                        {t('findMatch.aiDisclaimer')}
                                    </p>
                                </div>
                                
                                <div className="prose dark:prose-invert max-w-none">
                                    <div className="bg-surface-light dark:bg-surface-dark p-8 rounded-3xl border border-border-light dark:border-border-dark whitespace-pre-wrap leading-relaxed shadow-sm">
                                        {courtResults.text}
                                    </div>
                                </div>

                                {courtResults.groundingChunks && courtResults.groundingChunks.length > 0 && (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {courtResults.groundingChunks.map((chunk, i) => {
                                            const link = chunk.web?.uri || chunk.maps?.uri;
                                            const title = chunk.web?.title || chunk.maps?.title || "Fuente desconocida";
                                            if (!link) return null;

                                            return (
                                                <a 
                                                    key={i} 
                                                    href={link} 
                                                    target="_blank" 
                                                    rel="noopener noreferrer"
                                                    className="flex items-center gap-4 p-5 bg-white dark:bg-surface-dark rounded-2xl border border-border-light dark:border-border-dark hover:border-secondary hover:shadow-hover transition-all group"
                                                >
                                                    <div className="bg-red-50 dark:bg-red-900/20 text-red-500 p-3 rounded-full group-hover:bg-red-500 group-hover:text-white transition-colors">
                                                        <span className="material-symbols-outlined text-2xl">map</span>
                                                    </div>
                                                    <div className="flex-1 min-w-0">
                                                        <h4 className="font-bold text-text-main-light dark:text-white truncate text-lg">{title}</h4>
                                                        <p className="text-sm text-text-muted-light truncate group-hover:text-primary transition-colors">{t('findMatch.viewMaps')}</p>
                                                    </div>
                                                    <span className="material-symbols-outlined text-text-muted-light group-hover:text-primary">open_in_new</span>
                                                </a>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* Chat Modal */}
                {openChatMatchId && activeChatMatch && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setOpenChatMatchId(null)}></div>
                        <div className="bg-surface-light dark:bg-surface-dark rounded-3xl w-full max-w-md shadow-2xl relative z-10 overflow-hidden flex flex-col h-[600px] border border-border-light dark:border-border-dark">
                            {/* Header */}
                            <div className="p-4 border-b border-border-light dark:border-border-dark bg-white/50 dark:bg-black/20 backdrop-blur-md flex justify-between items-center shrink-0">
                                <div className="flex items-center gap-3">
                                    <div className="size-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                                        <span className="material-symbols-outlined">forum</span>
                                    </div>
                                    <div>
                                        <h3 className="font-black text-text-main-light dark:text-white leading-tight">{activeChatMatch.title}</h3>
                                        <p className="text-xs text-text-muted-light flex items-center gap-1">
                                            <span className="size-2 rounded-full bg-green-500"></span>
                                            {activeChatMatch.players} Players Online
                                        </p>
                                    </div>
                                </div>
                                <button onClick={() => setOpenChatMatchId(null)} className="text-text-muted-light hover:text-primary transition-colors p-2 hover:bg-black/5 dark:hover:bg-white/5 rounded-full">
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>

                            {/* Messages */}
                            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-background-light dark:bg-background-dark/50" ref={chatScrollRef}>
                                {activeChatMatch.chat.length === 0 && (
                                    <div className="h-full flex flex-col items-center justify-center text-text-muted-light opacity-50">
                                        <span className="material-symbols-outlined text-4xl mb-2">chat_bubble_outline</span>
                                        <p className="text-sm font-medium">Start the conversation!</p>
                                    </div>
                                )}
                                {activeChatMatch.chat.map((msg) => {
                                    const isMe = msg.senderId === user.name;
                                    const isSystem = msg.isSystem;

                                    if (isSystem) {
                                        return (
                                            <div key={msg.id} className="flex justify-center my-2">
                                                <div className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-200 text-xs font-bold px-3 py-1 rounded-full border border-yellow-200 dark:border-yellow-900/50">
                                                    {msg.text}
                                                </div>
                                            </div>
                                        );
                                    }

                                    return (
                                        <div key={msg.id} className={`flex gap-3 ${isMe ? 'flex-row-reverse' : ''}`}>
                                            {!isMe && (
                                                <div className="size-8 rounded-full bg-cover bg-center shrink-0 self-end mb-1" style={{backgroundImage: `url('${msg.senderAvatar}')`}} title={msg.senderName}></div>
                                            )}
                                            <div className={`flex flex-col max-w-[75%] ${isMe ? 'items-end' : 'items-start'}`}>
                                                {!isMe && <span className="text-[10px] text-text-muted-light ml-1 mb-0.5">{msg.senderName}</span>}
                                                <div className={`px-4 py-2.5 rounded-2xl text-sm ${
                                                    isMe 
                                                    ? 'bg-primary text-white rounded-br-sm' 
                                                    : 'bg-white dark:bg-surface-dark-alt border border-border-light dark:border-border-dark rounded-bl-sm text-text-main-light dark:text-white'
                                                }`}>
                                                    {msg.text}
                                                </div>
                                                <span className="text-[10px] text-text-muted-light mt-1 opacity-70">{msg.timestamp}</span>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {/* Input */}
                            <div className="p-4 bg-white dark:bg-surface-dark border-t border-border-light dark:border-border-dark shrink-0">
                                <form onSubmit={handleSendMessage} className="flex gap-2">
                                    <input 
                                        type="text" 
                                        value={chatInput}
                                        onChange={(e) => setChatInput(e.target.value)}
                                        placeholder="Type a message..." 
                                        className="flex-1 bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-full px-4 py-3 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary dark:text-white"
                                    />
                                    <button 
                                        type="submit"
                                        disabled={!chatInput.trim()}
                                        className="size-12 rounded-full bg-primary text-white flex items-center justify-center hover:bg-primary-hover disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg shadow-primary/30"
                                    >
                                        <span className="material-symbols-outlined text-xl ml-0.5">send</span>
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </DashboardLayout>
    );
};