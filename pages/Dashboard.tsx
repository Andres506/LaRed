import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../components/Layout';
import { useLanguage } from '../contexts/LanguageContext';
import { useUser } from '../contexts/UserContext';
import { useMatch } from '../contexts/MatchContext';
import { useMarket } from '../contexts/MarketContext';
import { useAds } from '../contexts/AdContext';
import { useNotification } from '../contexts/NotificationContext';

// Ad Banner Component
const DashboardAdBanner = () => (
    <div className="w-full bg-gradient-to-r from-blue-900 to-primary rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden shadow-lg cursor-pointer group">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-20 mix-blend-overlay"></div>
        
        {/* Ad Badge */}
        <div className="absolute top-2 left-2 bg-white/20 px-2 py-0.5 rounded text-[10px] text-white/90 font-bold uppercase">Advertisement</div>

        <div className="relative z-10 flex-1 text-center md:text-left">
            <h3 className="text-2xl md:text-3xl font-black text-white italic uppercase tracking-tight mb-2">
                Level Up Your Game
            </h3>
            <p className="text-blue-100 font-medium max-w-lg">
                Get the latest professional gear with exclusive discounts for La Red members.
            </p>
        </div>
        
        <div className="relative z-10 shrink-0">
            <button className="bg-white text-primary hover:bg-gray-100 px-8 py-3 rounded-full font-bold shadow-lg transition-transform group-hover:scale-105">
                View Deals
            </button>
        </div>
        
        {/* Decorative Circles */}
        <div className="absolute -right-10 -bottom-20 w-64 h-64 bg-white/10 rounded-full blur-3xl"></div>
    </div>
);

// Helper to generate time slots
const generateTimeSlots = () => {
    const slots = [];
    for (let i = 7; i < 24; i++) {
        const hour = i < 10 ? `0${i}` : i;
        slots.push(`${hour}:00`);
        slots.push(`${hour}:30`);
    }
    return slots;
};

export const Dashboard: React.FC = () => {
    const navigate = useNavigate();
    const { t } = useLanguage();
    const { user, recordMatchResult } = useUser();
    const { addMatch, matches, submitVote } = useMatch();
    const { products } = useMarket();
    const { adsEnabled, placements } = useAds();
    const { pushNotification } = useNotification();
    
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [voteModalMatch, setVoteModalMatch] = useState<number | null>(null);
    
    // Dynamic Data States
    const [featuredProduct, setFeaturedProduct] = useState(products[0]);
    const [isProductAnimating, setIsProductAnimating] = useState(false);

    // Filter upcoming matches for the current user
    const myMatches = matches.filter(m => 
        m.participants.some(p => p.name === user.name) && m.status === 'scheduled'
    ).slice(0, 3); // Show max 3

    // Filter matches pending review for current user
    const pendingMatches = matches.filter(m => 
        m.participants.some(p => p.name === user.name) && 
        m.status === 'pending_review' &&
        !m.votes.some(v => v.userId === user.name)
    );

    // Rotate Marketplace Product
    useEffect(() => {
        if (products.length === 0) return;
        
        const interval = setInterval(() => {
            setIsProductAnimating(true);
            setTimeout(() => {
                const randomIndex = Math.floor(Math.random() * products.length);
                setFeaturedProduct(products[randomIndex]);
                setIsProductAnimating(false);
            }, 300); // Wait for fade out
        }, 5000); // Change every 5 seconds

        return () => clearInterval(interval);
    }, [products]);

    // Create Match Form State
    const [matchLocation, setMatchLocation] = useState('');
    const [matchDate, setMatchDate] = useState(new Date().toISOString().split('T')[0]);
    const [matchTime, setMatchTime] = useState('18:00');
    const [matchType, setMatchType] = useState<'Indoor' | 'Outdoor'>('Indoor');
    const [matchGender, setMatchGender] = useState<'male' | 'female' | 'mixed'>('mixed');
    const [matchCourt, setMatchCourt] = useState('');
    const [matchElo, setMatchElo] = useState('1200 - 1400');
    const [matchPrice, setMatchPrice] = useState('');
    const [matchPlayers, setMatchPlayers] = useState(3);
    const [isUrgent, setIsUrgent] = useState(false);

    const timeSlots = generateTimeSlots();

    const handleCreateMatch = (e: React.FormEvent) => {
        e.preventDefault();
        addMatch({
            title: matchLocation || "New Match",
            date: matchDate,
            time: matchTime,
            type: matchType,
            gender: matchGender,
            court: matchCourt,
            elo: matchElo,
            price: matchPrice.startsWith('$') ? matchPrice : `$${matchPrice}`,
            players: matchPlayers,
            urgent: isUrgent
        });
        setIsCreateModalOpen(false);
        navigate('/find-match');
    };

    const handleVote = (matchId: number, team: 1 | 2) => {
        const { confirmed, winner } = submitVote(matchId, user.name, team);
        setVoteModalMatch(null);

        if (confirmed && winner) {
            // Determine if user won
            // Assumption: User is in Team 1 if index 0 or 1, Team 2 if index 2 or 3
            // Find match to get participants
            const match = matches.find(m => m.id === matchId);
            if (match) {
                const userIndex = match.participants.findIndex(p => p.name === user.name);
                const userTeam = userIndex < 2 ? 1 : 2;
                const isWin = winner === userTeam;
                
                // Record Stats
                const opponentName = userTeam === 1 ? (match.participants[2]?.name || 'Opponent') : (match.participants[0]?.name || 'Opponent');
                recordMatchResult(isWin ? 'win' : 'loss', opponentName, match.court);

                pushNotification(
                    isWin ? "Victory! 🏆" : "Match Finished",
                    isWin ? "Congratulations! Stats updated." : "Better luck next time. Stats updated.",
                    isWin ? "success" : "info"
                );
            }
        } else {
            pushNotification("Vote Submitted", "Waiting for other players to confirm result.", "info");
        }
    };

    return (
        <DashboardLayout>
            <div className="max-w-[1200px] mx-auto space-y-8 animate-fade-in">
                {/* Welcome & Quick Stats */}
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                    <div className="flex flex-col gap-1">
                        <h2 
                            onClick={() => navigate('/profile')}
                            className="text-3xl md:text-5xl font-black tracking-tight text-text-main-light dark:text-white cursor-pointer hover:text-primary transition-colors w-fit"
                        >
                            {t('dashboard.hello')}, {user.name} 👋
                        </h2>
                        <p className="text-text-muted-light dark:text-gray-400 text-lg">{t('dashboard.ready')}</p>
                    </div>
                    {/* Quick Stats */}
                    <div className="flex gap-3 overflow-x-auto pb-1 md:pb-0">
                        {[
                            { label: t('dashboard.level'), val: user.level.toString(), icon: "military_tech", color: "secondary" },
                            { label: t('dashboard.wins'), val: user.wins.toString(), icon: "trophy", color: "green" },
                            { label: t('dashboard.streak'), val: user.streak.toString(), icon: "local_fire_department", color: "primary" },
                        ].map((stat, i) => (
                            <div key={i} className="bg-white dark:bg-surface-dark px-5 py-3 rounded-2xl border border-border-light dark:border-border-dark flex items-center gap-3 shadow-soft min-w-max hover:shadow-md transition-shadow">
                                <div className={`bg-${stat.color === 'primary' ? 'orange' : stat.color === 'secondary' ? 'blue' : 'green'}-100 text-${stat.color === 'primary' ? 'primary' : stat.color === 'secondary' ? 'secondary' : 'green-600'} dark:bg-opacity-20 rounded-full p-2 flex items-center justify-center`}>
                                    <span className="material-symbols-outlined text-xl icon-filled">{stat.icon}</span>
                                </div>
                                <div>
                                    <p className="text-xs text-text-muted-light uppercase font-bold tracking-wider">{stat.label}</p>
                                    <p className="text-xl font-black leading-none">{stat.val}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Main Actions Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="group relative overflow-hidden rounded-3xl bg-white dark:bg-surface-dark shadow-soft hover:shadow-hover transition-all border border-border-light dark:border-border-dark cursor-pointer">
                         <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent z-10 pointer-events-none"></div>
                        <div className="h-48 md:h-64 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" style={{backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuD2RcD0tNe0hh68XYw5ZAUGmXeBobY7SWREj63j1otHbIJ_l528FCNuSfWN0_oCJ7GPKXxmpZMrneeLdwV0-mP31lGRie27u2Ucf0wKZ0ROFvamCetjjQxi-uxY2uuBWfkH2tcJcJPXDt-lU7CN6ikN_r1W4qRG1fCS8FEvYw_9iJ-8-Lp5U_cFnAGhFFDqF_ZcOiK6Kj8MK5nSD_b59vGhrnyGYQ8b_DuO5pmqGC2d3K2lWh2A2OxRpm_re4kCAwGkl6ypxr1vMSra')"}}></div>
                        <div className="absolute bottom-0 left-0 p-8 z-20 w-full">
                            <div className="flex flex-col items-start gap-2">
                                <span className="bg-primary text-white text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wide">{t('dashboard.org')}</span>
                                <h3 className="text-3xl font-black text-white leading-none uppercase italic">{t('dashboard.createMatch')}</h3>
                                <p className="text-white/80 text-sm mb-4 max-w-[80%] font-medium">{t('dashboard.createDesc')}</p>
                                <button 
                                    onClick={() => setIsCreateModalOpen(true)}
                                    className="bg-white text-text-main-light hover:bg-gray-100 px-6 py-3 rounded-full font-bold text-sm transition-colors flex items-center gap-2 shadow-lg"
                                >
                                    {t('dashboard.createBtn')}
                                    <span className="material-symbols-outlined text-sm font-bold">arrow_forward</span>
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="group relative overflow-hidden rounded-3xl bg-white dark:bg-surface-dark shadow-soft hover:shadow-hover transition-all border border-border-light dark:border-border-dark cursor-pointer">
                        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent z-10 pointer-events-none"></div>
                        <div className="h-48 md:h-64 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" style={{backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuBFU3cutVL9q5WI1KfYrLI4tW1EteQqNHmVaDeL6DYcM-SQy8tCkCbhh3DGKGfl40bodlGV8WTCwfow6YFeHLznYHFFXwG_VhBNo_D00hcNZ-8tbem1137JsMJ3sZu7x88oSEb2n4GBg17HJwx60i372EUQ9T_nCemkgMnjKHrgM_PFkqKpC-TZHJfvBRDRf_n3759BXD7EWwwNWJCfSzcGLwblnzKLtL7oQTSuCPPA7ibqUMKbr8Ofuv51tsnUdHFRapPzrqKT9ilQ')"}}></div>
                        <div className="absolute bottom-0 left-0 p-8 z-20 w-full">
                            <div className="flex flex-col items-start gap-2">
                                <span className="bg-secondary text-white text-xs font-bold px-2 py-1 rounded-md uppercase tracking-wide">{t('dashboard.player')}</span>
                                <h3 className="text-3xl font-black text-white leading-none uppercase italic">{t('dashboard.joinMatch')}</h3>
                                <p className="text-white/80 text-sm mb-4 max-w-[80%] font-medium">{t('dashboard.joinDesc')}</p>
                                <button 
                                    onClick={() => navigate('/find-match')}
                                    className="bg-primary text-white hover:bg-primary-hover px-6 py-3 rounded-full font-bold text-sm transition-colors flex items-center gap-2 shadow-lg shadow-primary/30"
                                >
                                    {t('dashboard.joinBtn')}
                                    <span className="material-symbols-outlined text-sm font-bold">search</span>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Ad Banner */}
                {adsEnabled && placements.dashboard && <DashboardAdBanner />}

                {/* Pending Reviews Section */}
                {pendingMatches.length > 0 && (
                    <div className="bg-orange-50 dark:bg-orange-900/10 rounded-3xl p-6 border border-orange-200 dark:border-orange-800 animate-fade-in">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-orange-100 dark:bg-orange-800/30 text-orange-600 dark:text-orange-400 rounded-full animate-pulse">
                                <span className="material-symbols-outlined">rate_review</span>
                            </div>
                            <h3 className="text-xl font-black text-text-main-light dark:text-white uppercase italic">Confirm Results</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {pendingMatches.map(match => (
                                <div key={match.id} className="bg-white dark:bg-surface-dark p-4 rounded-2xl flex items-center justify-between border border-border-light dark:border-border-dark shadow-sm">
                                    <div>
                                        <h4 className="font-bold text-lg dark:text-white">{match.title}</h4>
                                        <p className="text-xs text-text-muted-light">{match.date} • {match.court}</p>
                                    </div>
                                    <button 
                                        onClick={() => setVoteModalMatch(match.id)}
                                        className="bg-primary text-white px-5 py-2 rounded-full font-bold text-sm shadow-md hover:bg-primary-hover transition-colors"
                                    >
                                        Vote Result
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Secondary Content Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Upcoming Matches Section */}
                    <div className="lg:col-span-8 flex flex-col gap-6">
                        <div className="flex items-center justify-between">
                            <h3 className="text-xl font-black text-text-main-light dark:text-white uppercase italic">{t('dashboard.upcoming')}</h3>
                            <button 
                                onClick={() => navigate('/find-match')}
                                className="text-primary text-sm font-bold hover:underline flex items-center gap-1"
                            >
                                <span className="material-symbols-outlined text-sm">calendar_month</span>
                                {t('dashboard.calendar')}
                            </button>
                        </div>
                        
                        {myMatches.length > 0 ? (
                            <div className="flex flex-col gap-4">
                                {myMatches.map(match => (
                                    <div key={match.id} onClick={() => navigate('/find-match')} className="bg-white dark:bg-surface-dark rounded-3xl p-5 border border-border-light dark:border-border-dark shadow-sm flex flex-col sm:flex-row gap-5 items-center hover:border-primary/30 hover:shadow-hover transition-all cursor-pointer group">
                                        <div className="flex flex-col items-center justify-center bg-background-light dark:bg-background-dark rounded-2xl w-full sm:w-24 h-24 border border-border-light dark:border-border-dark shrink-0 group-hover:border-primary/20 transition-colors">
                                            <span className="text-primary font-bold text-xs uppercase tracking-wide">{t('dashboard.today')}</span>
                                            <span className="text-3xl font-black text-text-main-light dark:text-white">{match.date.split('-')[2] || '18'}</span>
                                            <span className="text-sm font-medium text-text-muted-light">{match.time}</span>
                                        </div>
                                        <div className="flex-1 w-full text-center sm:text-left">
                                            <div className="flex items-center justify-center sm:justify-start gap-3 mb-2">
                                                <h4 className="font-bold text-xl text-text-main-light dark:text-white truncate">{match.title}</h4>
                                                <span className="bg-green-100 text-green-700 text-[10px] font-black px-2 py-1 rounded-md dark:bg-green-900/40 dark:text-green-400 tracking-wider shadow-sm">{t('dashboard.confirmed')}</span>
                                            </div>
                                            <p className="text-text-muted-light dark:text-gray-400 text-sm mb-4 font-medium flex items-center justify-center sm:justify-start gap-1">
                                                <span className="material-symbols-outlined text-[14px]">stadium</span>
                                                {match.court} • {match.elo}
                                            </p>
                                            <div className="flex items-center justify-center sm:justify-start -space-x-3">
                                                {match.participants.map((p, i) => (
                                                    <div 
                                                        key={i}
                                                        title={p.name}
                                                        className="size-10 rounded-full border-2 border-white dark:border-surface-dark bg-cover bg-center shadow-md z-0 hover:z-10 transition-transform hover:scale-110" 
                                                        style={{backgroundImage: `url('${p.avatar}')`}}
                                                    ></div>
                                                ))}
                                                {Array.from({length: 4 - match.participants.length}).map((_, i) => (
                                                    <div key={`e-${i}`} className="size-10 rounded-full border-2 border-white dark:border-surface-dark bg-gray-100 dark:bg-white/5 flex items-center justify-center text-gray-300">
                                                        <span className="material-symbols-outlined text-sm">add</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <button className="w-full sm:w-auto h-12 px-8 rounded-full border-2 border-border-light dark:border-border-dark text-text-main-light dark:text-white font-bold hover:bg-primary hover:text-white hover:border-primary transition-colors text-sm">
                                            {t('dashboard.details')}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white dark:bg-surface-dark rounded-3xl p-8 border border-border-light dark:border-border-dark text-center shadow-sm">
                                <span className="material-symbols-outlined text-4xl text-text-muted-light mb-2">event_busy</span>
                                <p className="text-text-muted-light font-medium mb-4">No tienes partidos programados.</p>
                                <button 
                                    onClick={() => navigate('/find-match')}
                                    className="text-primary font-bold hover:underline"
                                >
                                    {t('dashboard.joinBtn')}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Rotating Marketplace Section */}
                    <div className="lg:col-span-4 flex flex-col gap-6">
                        <h3 className="text-xl font-black text-text-main-light dark:text-white uppercase italic">{t('dashboard.market')}</h3>
                        {featuredProduct ? (
                            <div 
                                onClick={() => navigate('/market')}
                                className="bg-white dark:bg-surface-dark rounded-3xl p-5 border border-border-light dark:border-border-dark shadow-sm hover:shadow-hover transition-all group cursor-pointer h-full flex flex-col"
                            >
                                <div className="aspect-square w-full rounded-2xl bg-background-light dark:bg-background-dark mb-4 flex items-center justify-center relative overflow-hidden">
                                    <span className="absolute top-3 right-3 bg-red-500 text-white text-xs font-black px-2 py-1 rounded-md shadow-lg rotate-3 z-10">-20%</span>
                                    <div 
                                        className={`w-full h-full bg-contain bg-center bg-no-repeat p-4 transition-opacity duration-300 group-hover:scale-105 ${isProductAnimating ? 'opacity-0' : 'opacity-100'}`} 
                                        style={{backgroundImage: `url('${featuredProduct.images[0]}')`}}
                                    ></div>
                                </div>
                                <div className={`transition-opacity duration-300 ${isProductAnimating ? 'opacity-50' : 'opacity-100'}`}>
                                    <div className="flex justify-between items-start mb-3">
                                        <div className="flex-1 pr-2">
                                            <p className="text-xs text-text-muted-light font-bold uppercase tracking-wider mb-1">{featuredProduct.category}</p>
                                            <h4 className="font-bold text-lg text-text-main-light dark:text-white leading-tight line-clamp-2">{featuredProduct.title}</h4>
                                        </div>
                                        <p className="font-black text-xl text-primary whitespace-nowrap">${featuredProduct.price}</p>
                                    </div>
                                    <button className="w-full py-3 rounded-xl bg-background-light dark:bg-background-dark hover:bg-border-light dark:hover:bg-border-dark text-text-main-light dark:text-white text-sm font-bold transition-colors mt-auto">
                                        {t('dashboard.viewProduct')}
                                    </button>
                                </div>
                            </div>
                        ) : (
                             <div className="bg-white dark:bg-surface-dark rounded-3xl p-8 border border-border-light dark:border-border-dark text-center h-full flex items-center justify-center">
                                <p className="text-text-muted-light">No items in store</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Vote Modal */}
                {voteModalMatch && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
                        <div className="absolute inset-0 bg-black/70 backdrop-blur-md" onClick={() => setVoteModalMatch(null)}></div>
                        <div className="bg-surface-light dark:bg-surface-dark rounded-3xl w-full max-w-lg shadow-2xl relative z-10 overflow-hidden flex flex-col border border-border-light dark:border-border-dark">
                            <div className="p-6 text-center border-b border-border-light dark:border-border-dark">
                                <h2 className="text-2xl font-black text-text-main-light dark:text-white uppercase italic">Who Won?</h2>
                                <p className="text-text-muted-light mt-1">Confirm the result to update rankings.</p>
                            </div>
                            
                            <div className="p-8 grid grid-cols-2 gap-6">
                                <button 
                                    onClick={() => handleVote(voteModalMatch, 1)}
                                    className="aspect-square rounded-2xl bg-blue-50 dark:bg-blue-900/20 border-2 border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/40 hover:scale-105 transition-all flex flex-col items-center justify-center gap-4 group"
                                >
                                    <div className="size-16 rounded-full bg-blue-500 text-white flex items-center justify-center shadow-lg shadow-blue-500/40">
                                        <span className="material-symbols-outlined text-3xl">groups</span>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-blue-700 dark:text-blue-300">Team 1</h3>
                                        <p className="text-xs font-medium text-blue-600/70 dark:text-blue-400/70">Pair 1</p>
                                    </div>
                                </button>
                                
                                <button 
                                    onClick={() => handleVote(voteModalMatch, 2)}
                                    className="aspect-square rounded-2xl bg-orange-50 dark:bg-orange-900/20 border-2 border-orange-200 dark:border-orange-800 hover:bg-orange-100 dark:hover:bg-orange-900/40 hover:scale-105 transition-all flex flex-col items-center justify-center gap-4 group"
                                >
                                    <div className="size-16 rounded-full bg-orange-500 text-white flex items-center justify-center shadow-lg shadow-orange-500/40">
                                        <span className="material-symbols-outlined text-3xl">groups</span>
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg text-orange-700 dark:text-orange-300">Team 2</h3>
                                        <p className="text-xs font-medium text-orange-600/70 dark:text-orange-400/70">Pair 2</p>
                                    </div>
                                </button>
                            </div>

                            <button onClick={() => setVoteModalMatch(null)} className="p-4 text-text-muted-light font-bold hover:text-primary transition-colors">
                                Cancel
                            </button>
                        </div>
                    </div>
                )}

                {/* Create Match Modal */}
                {isCreateModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
                        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsCreateModalOpen(false)}></div>
                        <div className="bg-surface-light dark:bg-surface-dark rounded-3xl w-full max-w-lg shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]">
                            <div className="p-6 border-b border-border-light dark:border-border-dark flex justify-between items-center">
                                <h2 className="text-xl font-black text-text-main-light dark:text-white uppercase italic">{t('dashboard.createModal.title')}</h2>
                                <button onClick={() => setIsCreateModalOpen(false)} className="text-text-muted-light hover:text-primary">
                                    <span className="material-symbols-outlined">close</span>
                                </button>
                            </div>
                            
                            <div className="p-6 overflow-y-auto">
                                <form onSubmit={handleCreateMatch} className="space-y-5">
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('dashboard.createModal.location')}</label>
                                        <input 
                                            required
                                            type="text" 
                                            value={matchLocation}
                                            onChange={e => setMatchLocation(e.target.value)}
                                            className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none dark:text-white"
                                            placeholder="e.g. Club Padel Madrid"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('findMatch.date')}</label>
                                            <input 
                                                required
                                                type="date" 
                                                value={matchDate}
                                                onChange={e => setMatchDate(e.target.value)}
                                                className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none dark:text-white"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('dashboard.createModal.court')}</label>
                                            <input 
                                                required
                                                type="text" 
                                                value={matchCourt}
                                                onChange={e => setMatchCourt(e.target.value)}
                                                className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none dark:text-white"
                                                placeholder="e.g. Pista 3"
                                            />
                                        </div>
                                    </div>
                                    
                                    {/* Intuitive Scroll Time Picker */}
                                    <div className="space-y-1">
                                        <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('dashboard.createModal.time')}</label>
                                        <div className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl h-24 overflow-y-auto no-scrollbar scroll-smooth grid grid-cols-4 gap-2 p-2">
                                            {timeSlots.map(time => (
                                                <button
                                                    key={time}
                                                    type="button"
                                                    onClick={() => setMatchTime(time)}
                                                    className={`py-2 rounded-lg text-sm font-bold transition-colors ${
                                                        matchTime === time 
                                                        ? 'bg-primary text-white shadow-md' 
                                                        : 'bg-white dark:bg-surface-dark text-text-muted-light hover:bg-border-light dark:hover:bg-white/5'
                                                    }`}
                                                >
                                                    {time}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                         <div className="space-y-1">
                                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('dashboard.createModal.gender')}</label>
                                            <select 
                                                value={matchGender}
                                                onChange={e => setMatchGender(e.target.value as any)}
                                                className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none dark:text-white appearance-none"
                                            >
                                                <option value="male">{t('setup.genderMale')}</option>
                                                <option value="female">{t('setup.genderFemale')}</option>
                                                <option value="mixed">{t('setup.genderMixed')}</option>
                                            </select>
                                        </div>
                                         <div className="space-y-1">
                                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('dashboard.createModal.elo')}</label>
                                            <select 
                                                value={matchElo}
                                                onChange={e => setMatchElo(e.target.value)}
                                                className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none dark:text-white appearance-none"
                                            >
                                                <option value="1000 - 1200">1000 - 1200</option>
                                                <option value="1200 - 1400">1200 - 1400</option>
                                                <option value="1400 - 1600">1400 - 1600</option>
                                                <option value="1600 - 1800">1600 - 1800</option>
                                                <option value="1800+">1800+</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('dashboard.createModal.players')}</label>
                                            <select 
                                                value={matchPlayers}
                                                onChange={e => setMatchPlayers(Number(e.target.value))}
                                                className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none dark:text-white appearance-none"
                                            >
                                                <option value="1">1</option>
                                                <option value="2">2</option>
                                                <option value="3">3</option>
                                            </select>
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider">{t('dashboard.createModal.price')}</label>
                                            <input 
                                                required
                                                type="number" 
                                                value={matchPrice}
                                                onChange={e => setMatchPrice(e.target.value)}
                                                className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary focus:ring-1 focus:ring-primary outline-none dark:text-white"
                                                placeholder="5.00"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 bg-background-light dark:bg-background-dark p-3 rounded-xl border border-border-light dark:border-border-dark">
                                        <input 
                                            type="checkbox" 
                                            id="urgent"
                                            checked={isUrgent}
                                            onChange={e => setIsUrgent(e.target.checked)}
                                            className="w-5 h-5 rounded text-primary focus:ring-primary bg-white dark:bg-surface-dark border-gray-300"
                                        />
                                        <label htmlFor="urgent" className="font-bold text-text-main-light dark:text-white text-sm cursor-pointer select-none">
                                            {t('dashboard.createModal.urgent')}
                                        </label>
                                    </div>

                                    <button 
                                        type="submit"
                                        className="w-full bg-primary text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-primary/30 hover:bg-primary-hover hover:shadow-primary/50 transition-all mt-4"
                                    >
                                        {t('dashboard.createModal.submit')}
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