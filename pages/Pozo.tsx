import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { DashboardLayout } from '../components/Layout';
import { usePozo } from '../contexts/PozoContext';
import { useUser } from '../contexts/UserContext';
import { useLanguage } from '../contexts/LanguageContext';
import { useNotification } from '../contexts/NotificationContext';
import { Pozo as PozoType, TournamentMatch, SetScore } from '../types';

// --- MODALS ---

// 1. Create/Edit Pozo Modal
const PozoModal: React.FC<{
    initialData?: Partial<PozoType>;
    onClose: () => void;
    onSave: (data: Partial<PozoType>) => void;
}> = ({ initialData, onClose, onSave }) => {
    const [title, setTitle] = useState(initialData?.title || '');
    const [club, setClub] = useState(initialData?.club || '');
    const [category, setCategory] = useState(initialData?.category || '');
    const [description, setDescription] = useState(initialData?.description || '');
    const [privacy, setPrivacy] = useState<'public' | 'private'>(initialData?.privacy || 'private');
    
    // Time Config
    const [totalDuration, setTotalDuration] = useState(initialData?.config?.totalDurationMin || 120);
    const [matchDuration, setMatchDuration] = useState(initialData?.config?.matchDurationMin || 20);
    const [startTime, setStartTime] = useState(initialData?.config?.startTime || "09:00");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ 
            title, 
            club, 
            category,
            description,
            privacy,
            config: {
                totalDurationMin: Number(totalDuration),
                matchDurationMin: Number(matchDuration),
                startTime: startTime,
                courtsAvailable: 4
            }
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="bg-surface-light dark:bg-surface-dark rounded-3xl w-full max-w-lg shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[90vh]">
                <div className="p-6 border-b border-border-light dark:border-border-dark flex justify-between items-center">
                    <h2 className="text-xl font-black text-text-main-light dark:text-white uppercase italic">
                        {initialData ? 'Edit Tournament' : 'New Tournament'}
                    </h2>
                    <button onClick={onClose} className="text-text-muted-light hover:text-primary">
                        <span className="material-symbols-outlined">close</span>
                    </button>
                </div>
                <div className="p-6 overflow-y-auto">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider block mb-1">Tournament Name</label>
                            <input className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary outline-none dark:text-white"
                                value={title} onChange={e => setTitle(e.target.value)} required placeholder="e.g. Summer Open" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider block mb-1">Description (Rules, Prizes)</label>
                            <textarea className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-medium focus:border-primary outline-none dark:text-white resize-none"
                                value={description} onChange={e => setDescription(e.target.value)} placeholder="Enter details..." rows={3} />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider block mb-1">Club / Location</label>
                                <input className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary outline-none dark:text-white"
                                    value={club} onChange={e => setClub(e.target.value)} required placeholder="e.g. Club Padel" />
                            </div>
                            <div>
                                <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider block mb-1">Category</label>
                                <input className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary outline-none dark:text-white"
                                    value={category} onChange={e => setCategory(e.target.value)} required placeholder="e.g. 3rd Category" />
                            </div>
                        </div>

                        {/* Privacy Toggle */}
                        <div className="bg-background-light dark:bg-black/20 p-4 rounded-xl flex items-center justify-between">
                            <div>
                                <label className="text-sm font-bold text-text-main-light dark:text-white flex items-center gap-2">
                                    <span className="material-symbols-outlined text-primary">lock</span> Private Tournament
                                </label>
                                <p className="text-[10px] text-text-muted-light">Only accessible via shared link</p>
                            </div>
                            <div 
                                onClick={() => setPrivacy(privacy === 'public' ? 'private' : 'public')}
                                className={`w-12 h-7 rounded-full p-1 cursor-pointer transition-colors duration-300 ${privacy === 'private' ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'}`}
                            >
                                <div className={`w-5 h-5 bg-white rounded-full shadow-md transform transition-transform duration-300 ${privacy === 'private' ? 'translate-x-5' : 'translate-x-0'}`}></div>
                            </div>
                        </div>

                        <div className="bg-primary/5 p-4 rounded-xl border border-primary/20 space-y-4">
                            <h3 className="text-sm font-black text-primary uppercase flex items-center gap-2">
                                <span className="material-symbols-outlined">schedule</span> Time Configuration
                            </h3>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider block mb-1">Total Duration (min)</label>
                                    <input type="number" className="w-full bg-white dark:bg-surface-dark-alt border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary outline-none dark:text-white"
                                        value={totalDuration} onChange={e => setTotalDuration(Number(e.target.value))} required />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider block mb-1">Start Time</label>
                                    <input type="time" className="w-full bg-white dark:bg-surface-dark-alt border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary outline-none dark:text-white"
                                        value={startTime} onChange={e => setStartTime(e.target.value)} required />
                                </div>
                            </div>
                            <div>
                                <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider block mb-1">Match Duration (min)</label>
                                <input type="number" className="w-full bg-white dark:bg-surface-dark-alt border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary outline-none dark:text-white"
                                    value={matchDuration} onChange={e => setMatchDuration(Number(e.target.value))} required />
                                <p className="text-[10px] text-text-muted-light mt-1">
                                    Matches per Team: ~{Math.floor(Number(totalDuration) / Number(matchDuration))}
                                </p>
                            </div>
                        </div>

                        <button type="submit" className="w-full bg-primary text-black py-3 rounded-xl font-bold shadow-lg hover:bg-primary-hover transition-colors">
                            Save
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
};

// 2. Add Team / Join Modal
const AddTeamModal: React.FC<{
    isJoinMode?: boolean;
    onClose: () => void;
    onSave: (teamName: string, p1: string, p2: string) => void;
}> = ({ isJoinMode, onClose, onSave }) => {
    const [teamName, setTeamName] = useState('');
    const [p1, setP1] = useState('');
    const [p2, setP2] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalTeamName = teamName.trim() ? teamName : `${p1} / ${p2}`;
        onSave(finalTeamName, p1, p2);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="bg-surface-light dark:bg-surface-dark rounded-3xl w-full max-w-md shadow-2xl relative z-10 overflow-hidden">
                <div className="p-6 border-b border-border-light dark:border-border-dark flex justify-between items-center">
                    <h2 className="text-xl font-black text-text-main-light dark:text-white uppercase italic">
                        {isJoinMode ? 'Join Tournament' : 'Add Team'}
                    </h2>
                    <button onClick={onClose} className="text-text-muted-light hover:text-primary"><span className="material-symbols-outlined">close</span></button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider block mb-1">Team Name (Optional)</label>
                        <input className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary outline-none dark:text-white"
                            value={teamName} onChange={e => setTeamName(e.target.value)} placeholder="e.g. The Titans" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider block mb-1">Player 1 (You)</label>
                            <input className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary outline-none dark:text-white"
                                value={p1} onChange={e => setP1(e.target.value)} required placeholder="Name" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider block mb-1">Player 2</label>
                            <input className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary outline-none dark:text-white"
                                value={p2} onChange={e => setP2(e.target.value)} required placeholder="Name" />
                        </div>
                    </div>
                    <button type="submit" className="w-full bg-primary text-black py-3 rounded-xl font-bold shadow-lg hover:bg-primary-hover transition-colors">
                        {isJoinMode ? 'Register Team' : 'Add Team'}
                    </button>
                </form>
            </div>
        </div>
    );
};

// 3. Add Match Modal
const AddMatchModal: React.FC<{
    teams: { id: string, name: string }[];
    onClose: () => void;
    onSave: (t1: string, t2: string, court: string, time: string, round: string) => void;
}> = ({ teams, onClose, onSave }) => {
    const [t1, setT1] = useState(teams[0]?.id || '');
    const [t2, setT2] = useState(teams[1]?.id || '');
    const [court, setCourt] = useState('');
    const [time, setTime] = useState('');
    const [round, setRound] = useState('Fase de Grupos');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (t1 === t2) { alert("Teams must be different"); return; }
        onSave(t1, t2, court, time, round);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="bg-surface-light dark:bg-surface-dark rounded-3xl w-full max-w-md shadow-2xl relative z-10 overflow-hidden">
                <div className="p-6 border-b border-border-light dark:border-border-dark flex justify-between items-center">
                    <h2 className="text-xl font-black text-text-main-light dark:text-white uppercase italic">Add Match</h2>
                    <button onClick={onClose} className="text-text-muted-light hover:text-primary"><span className="material-symbols-outlined">close</span></button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider block mb-1">Team 1</label>
                            <select className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary outline-none dark:text-white"
                                value={t1} onChange={e => setT1(e.target.value)}>
                                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider block mb-1">Team 2</label>
                            <select className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary outline-none dark:text-white"
                                value={t2} onChange={e => setT2(e.target.value)}>
                                {teams.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
                            </select>
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider block mb-1">Court</label>
                            <input className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary outline-none dark:text-white"
                                value={court} onChange={e => setCourt(e.target.value)} required placeholder="Pista 1" />
                        </div>
                        <div>
                            <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider block mb-1">Time</label>
                            <input type="time" className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary outline-none dark:text-white"
                                value={time} onChange={e => setTime(e.target.value)} required />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs font-bold text-text-muted-light uppercase tracking-wider block mb-1">Round</label>
                        <select className="w-full bg-background-light dark:bg-background-dark border border-border-light dark:border-border-dark rounded-xl px-4 py-3 font-bold focus:border-primary outline-none dark:text-white"
                            value={round} onChange={e => setRound(e.target.value)}>
                            <option value="Fase de Grupos">Fase de Grupos</option>
                            <option value="Octavos">Octavos</option>
                            <option value="Cuartos">Cuartos</option>
                            <option value="Semifinal">Semifinal</option>
                            <option value="Final">Final</option>
                        </select>
                    </div>
                    <button type="submit" className="w-full bg-primary text-black py-3 rounded-xl font-bold shadow-lg hover:bg-primary-hover transition-colors">Create Match</button>
                </form>
            </div>
        </div>
    );
};

// 4. Score Editor Modal
const ScoreModal: React.FC<{ 
    match: TournamentMatch; 
    team1Name: string; 
    team2Name: string; 
    onClose: () => void; 
    onUpdate: (score: [SetScore, SetScore, SetScore]) => void;
    onFinish: () => void;
}> = ({ match, team1Name, team2Name, onClose, onUpdate, onFinish }) => {
    // We allow 'string' values in local state to handle empty inputs gracefully
    const [score, setScore] = useState<any>(match.score);

    const updateSet = (setIdx: number, team: 'team1' | 'team2', value: string) => {
        // If value is empty string, we allow it in local state but send0 to parent
        if (value === '') {
            const newScore = [...score];
            newScore[setIdx] = { ...newScore[setIdx], [team]: '' };
            setScore(newScore);
            
            // Sync strictly numeric to parent
            const cleanScore = newScore.map(s => ({
                ...s,
                team1: s.team1 === '' ? 0 : Number(s.team1),
                team2: s.team2 === '' ? 0 : Number(s.team2),
            })) as [SetScore, SetScore, SetScore];
            
            onUpdate(cleanScore);
            return;
        }

        const val = parseInt(value);
        if (isNaN(val)) return;

        const newScore = [...score];
        newScore[setIdx] = { ...newScore[setIdx], [team]: val };
        setScore(newScore);
        
        // Sync to parent
        const cleanScore = newScore.map(s => ({
            ...s,
            team1: s.team1 === '' ? 0 : Number(s.team1),
            team2: s.team2 === '' ? 0 : Number(s.team2),
        })) as [SetScore, SetScore, SetScore];
        
        onUpdate(cleanScore);
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose}></div>
            <div className="bg-surface-light dark:bg-surface-dark rounded-3xl w-full max-w-md shadow-2xl relative z-10 overflow-hidden border border-border-light dark:border-border-dark">
                <div className="p-4 bg-primary text-black font-black text-center uppercase tracking-widest">
                    Update Score
                </div>
                <div className="p-6 space-y-6">
                    <div className="flex justify-between items-center text-sm font-bold text-text-muted-light uppercase tracking-wider mb-2 px-2">
                        <span>Team</span>
                        <div className="flex gap-4">
                            <span className="w-14 text-center">S1</span>
                            <span className="w-14 text-center">S2</span>
                            <span className="w-14 text-center">S3</span>
                        </div>
                    </div>

                    {/* Team 1 Row */}
                    <div className="flex justify-between items-center">
                        <span className="font-bold text-lg truncate w-32 text-text-main-light dark:text-white">{team1Name}</span>
                        <div className="flex gap-4">
                            {[0, 1, 2].map(i => (
                                <input 
                                    key={i}
                                    type="number" 
                                    value={score[i].team1}
                                    onChange={(e) => updateSet(i, 'team1', e.target.value)}
                                    onFocus={(e) => e.target.select()}
                                    className="w-14 h-14 bg-background-light dark:bg-white/10 rounded-xl text-center font-black text-xl outline-none focus:ring-2 focus:ring-primary text-text-main-light dark:text-white transition-all focus:scale-105"
                                />
                            ))}
                        </div>
                    </div>

                    {/* Team 2 Row */}
                    <div className="flex justify-between items-center">
                        <span className="font-bold text-lg truncate w-32 text-text-main-light dark:text-white">{team2Name}</span>
                        <div className="flex gap-4">
                            {[0, 1, 2].map(i => (
                                <input 
                                    key={i}
                                    type="number" 
                                    value={score[i].team2}
                                    onChange={(e) => updateSet(i, 'team2', e.target.value)}
                                    onFocus={(e) => e.target.select()}
                                    className="w-14 h-14 bg-background-light dark:bg-white/10 rounded-xl text-center font-black text-xl outline-none focus:ring-2 focus:ring-primary text-text-main-light dark:text-white transition-all focus:scale-105"
                                />
                            ))}
                        </div>
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button onClick={onClose} className="flex-1 py-3 font-bold text-text-muted-light hover:bg-black/5 dark:hover:bg-white/5 rounded-xl transition-colors">Cancel</button>
                        <button onClick={onFinish} className="flex-1 py-3 bg-primary text-black font-black rounded-xl hover:bg-primary-hover shadow-lg shadow-primary/20 transition-all active:scale-95">
                            Finish Match
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

// 2. Tournament Detail View
const TournamentDetail: React.FC<{ pozo: PozoType; onBack: () => void }> = ({ pozo, onBack }) => {
    const { t } = useLanguage();
    const { updateMatchScore, finishMatch, updatePozo, addTeam, addMatch, generateFixture } = usePozo();
    const { user } = useUser();
    const { pushNotification } = useNotification();
    const [activeTab, setActiveTab] = useState<'standings' | 'matches' | 'teams'>('matches');
    const [editingMatch, setEditingMatch] = useState<TournamentMatch | null>(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isAddTeamModalOpen, setIsAddTeamModalOpen] = useState(false);
    const [isAddMatchModalOpen, setIsAddMatchModalOpen] = useState(false);
    const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);

    const getTeam = (id: string) => pozo.teams.find(t => t.id === id);
    const isOwner = user.isAdmin || pozo.creatorId === user.name;

    // Sort teams for standings
    const sortedTeams = [...pozo.teams].sort((a, b) => {
        if (b.stats.points !== a.stats.points) return b.stats.points - a.stats.points;
        return (b.stats.setsWon - b.stats.setsLost) - (a.stats.setsWon - a.stats.setsLost);
    });

    const handleShare = () => {
        // Correctly construct the share link based on current location to avoid 404s
        const baseUrl = window.location.href.split('#')[0];
        const url = `${baseUrl}#/pozo?id=${pozo.id}`;
        
        navigator.clipboard.writeText(url).then(() => {
            pushNotification("Link Copied! 🔗", "Share it on WhatsApp to invite players.", "success");
        }).catch(() => {
            // Fallback for non-secure contexts if any
            console.log("Failed to copy link");
        });
    };

    return (
        <div className="space-y-6 relative">
            {/* Header */}
            <div className="relative h-48 md:h-64 rounded-3xl overflow-hidden shadow-2xl group">
                <div className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105" style={{backgroundImage: `url('${pozo.banner}')`}}></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
                
                <button onClick={onBack} className="absolute top-4 left-4 bg-black/40 backdrop-blur-md text-white p-2 rounded-full hover:bg-white/20 transition-colors z-20">
                    <span className="material-symbols-outlined">arrow_back</span>
                </button>

                <div className="absolute top-4 right-4 flex gap-2 z-20">
                    <button 
                        onClick={handleShare}
                        className="bg-primary hover:bg-primary-hover text-black px-3 py-2 rounded-full font-bold text-xs flex items-center gap-1 shadow-lg transition-transform hover:-translate-y-0.5"
                    >
                        <span className="material-symbols-outlined text-sm">share</span> Share Link
                    </button>
                    {isOwner && (
                        <button onClick={() => setIsEditModalOpen(true)} className="bg-black/40 hover:bg-white/20 backdrop-blur-md text-white p-2 rounded-full transition-colors">
                            <span className="material-symbols-outlined">edit</span>
                        </button>
                    )}
                </div>

                <div className="absolute bottom-0 left-0 p-6 md:p-8 w-full">
                    <div className="flex justify-between items-end">
                        <div>
                            <div className="flex gap-2 mb-2">
                                <span className="bg-primary text-black text-xs font-black px-2 py-1 rounded uppercase tracking-widest inline-block">
                                    {pozo.category}
                                </span>
                                {pozo.privacy === 'private' && (
                                    <span className="bg-black/60 text-white text-xs font-bold px-2 py-1 rounded flex items-center gap-1 uppercase tracking-wider backdrop-blur-md">
                                        <span className="material-symbols-outlined text-[10px]">lock</span> Private
                                    </span>
                                )}
                            </div>
                            <h1 className="text-3xl md:text-5xl font-black text-white leading-tight italic uppercase">{pozo.title}</h1>
                            <p className="text-gray-300 font-medium flex items-center gap-2 mt-1">
                                <span className="material-symbols-outlined text-sm">location_on</span> {pozo.club}
                            </p>
                        </div>
                        <div className="hidden md:block text-right">
                            <p className="text-white/60 font-bold uppercase text-xs tracking-wider">Status</p>
                            <div className="flex items-center gap-2">
                                <div className={`size-2 rounded-full ${pozo.status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'}`}></div>
                                <span className={`${pozo.status === 'active' ? 'text-green-400' : 'text-yellow-400'} font-bold uppercase`}>{pozo.status}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Description Box */}
            {pozo.description && (
                <div className="bg-white dark:bg-surface-dark p-6 rounded-2xl border border-border-light dark:border-border-dark shadow-sm">
                    <h3 className="text-xs font-black text-text-muted-light uppercase tracking-wider mb-2">Tournament Info</h3>
                    <p className="text-text-main-light dark:text-gray-300 whitespace-pre-wrap">{pozo.description}</p>
                </div>
            )}

            {/* Navigation Tabs */}
            <div className="flex p-1 bg-surface-light dark:bg-surface-dark rounded-xl border border-border-light dark:border-border-dark overflow-x-auto no-scrollbar">
                {(['matches', 'standings', 'teams'] as const).map(tab => (
                    <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`flex-1 py-3 px-6 rounded-lg text-sm font-bold uppercase tracking-wide transition-all whitespace-nowrap ${
                            activeTab === tab 
                            ? 'bg-primary text-black shadow-md' 
                            : 'text-text-muted-light hover:text-text-main-light dark:hover:text-white'
                        }`}
                    >
                        {t(`pozo.tabs.${tab}`)}
                    </button>
                ))}
            </div>

            {/* Content Area */}
            <div className="min-h-[400px]">
                {activeTab === 'standings' && (
                    <div className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-light dark:border-border-dark overflow-hidden shadow-soft animate-fade-in">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-background-light dark:bg-white/5 text-xs font-black uppercase text-text-muted-light tracking-wider">
                                    <th className="p-4 text-center w-12">#</th>
                                    <th className="p-4">{t('pozo.table.team')}</th>
                                    <th className="p-4 text-center hidden sm:table-cell">{t('pozo.table.p')}</th>
                                    <th className="p-4 text-center">{t('pozo.table.w')}</th>
                                    <th className="p-4 text-center hidden sm:table-cell">{t('pozo.table.l')}</th>
                                    <th className="p-4 text-center hidden md:table-cell">{t('pozo.table.sets')}</th>
                                    <th className="p-4 text-right pr-6">{t('pozo.table.pts')}</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border-light dark:divide-border-dark font-medium text-sm text-text-main-light dark:text-white">
                                {sortedTeams.map((team, idx) => (
                                    <tr key={team.id} className="hover:bg-background-light dark:hover:bg-white/5 transition-colors">
                                        <td className="p-4 text-center">
                                            {idx < 3 ? (
                                                <div className={`size-6 rounded-full mx-auto flex items-center justify-center text-white text-xs font-bold ${
                                                    idx === 0 ? 'bg-yellow-400' : idx === 1 ? 'bg-gray-400' : 'bg-orange-400'
                                                }`}>{idx + 1}</div>
                                            ) : (
                                                <span className="text-text-muted-light">{idx + 1}</span>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center gap-3">
                                                <div className="flex -space-x-2">
                                                    <div className="size-8 rounded-full border-2 border-white dark:border-surface-dark bg-cover bg-center" style={{backgroundImage: `url('${team.player1.avatar}')`}}></div>
                                                    <div className="size-8 rounded-full border-2 border-white dark:border-surface-dark bg-cover bg-center" style={{backgroundImage: `url('${team.player2.avatar}')`}}></div>
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-bold leading-none">{team.name}</span>
                                                    <span className="text-[10px] text-text-muted-light mt-0.5">{team.player1.name} / {team.player2.name}</span>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="p-4 text-center hidden sm:table-cell">{team.stats.played}</td>
                                        <td className="p-4 text-center text-green-500 font-bold">{team.stats.won}</td>
                                        <td className="p-4 text-center text-red-500 hidden sm:table-cell">{team.stats.lost}</td>
                                        <td className="p-4 text-center hidden md:table-cell text-text-muted-light">{team.stats.setsWon} - {team.stats.setsLost}</td>
                                        <td className="p-4 text-right pr-6 font-black text-lg">{team.stats.points}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {activeTab === 'matches' && (
                    <div className="space-y-4">
                        <div className="flex gap-2">
                            {isOwner && (
                                <>
                                    <button onClick={() => generateFixture(pozo.id)} className="flex-1 py-4 rounded-xl bg-gradient-to-r from-primary to-green-600 text-white font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2 transform active:scale-95">
                                        <span className="material-symbols-outlined">bolt</span>
                                        Generate Auto Fixture
                                    </button>
                                    <button onClick={() => setIsAddMatchModalOpen(true)} className="flex-1 py-4 rounded-xl border-2 border-dashed border-primary/50 text-primary font-bold hover:bg-primary/5 transition-colors flex items-center justify-center gap-2">
                                        <span className="material-symbols-outlined">add</span>
                                        Add Single Match
                                    </button>
                                </>
                            )}
                        </div>
                        
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 animate-fade-in">
                            {pozo.matches.length > 0 ? pozo.matches.map(match => {
                                const team1 = getTeam(match.team1Id);
                                const team2 = getTeam(match.team2Id);
                                if (!team1 || !team2) return null;

                                return (
                                    <div key={match.id} className="bg-surface-light dark:bg-surface-dark rounded-2xl border border-border-light dark:border-border-dark overflow-hidden shadow-sm hover:shadow-md transition-shadow group relative">
                                        {/* Header */}
                                        <div className="flex justify-between items-center p-3 bg-background-light dark:bg-black/20 border-b border-border-light dark:border-border-dark text-xs font-bold uppercase tracking-wider text-text-muted-light">
                                            <div className="flex items-center gap-2">
                                                <span className="text-primary">{match.round}</span>
                                                <span>•</span>
                                                <span className="flex items-center gap-1"><span className="material-symbols-outlined text-[10px]">schedule</span> {match.time}</span>
                                                <span>•</span>
                                                <span>{match.court}</span>
                                            </div>
                                            <div className={`flex items-center gap-1 ${match.status === 'live' ? 'text-red-500 animate-pulse' : match.status === 'finished' ? 'text-green-500' : ''}`}>
                                                {match.status === 'live' && <span className="material-symbols-outlined text-sm">fiber_manual_record</span>}
                                                {match.status === 'finished' && <span className="material-symbols-outlined text-sm">check_circle</span>}
                                                {match.status.toUpperCase()}
                                            </div>
                                        </div>

                                        {/* Scoreboard Body */}
                                        <div className="p-4">
                                            {/* Team 1 */}
                                            <div className="flex justify-between items-center mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex -space-x-2">
                                                        <div className="size-8 rounded-full border-2 border-white dark:border-surface-dark bg-cover bg-center" style={{backgroundImage: `url('${team1.player1.avatar}')`}}></div>
                                                        <div className="size-8 rounded-full border-2 border-white dark:border-surface-dark bg-cover bg-center" style={{backgroundImage: `url('${team1.player2.avatar}')`}}></div>
                                                    </div>
                                                    <span className={`font-bold text-lg ${match.winnerId === team1.id ? 'text-green-500' : 'text-text-main-light dark:text-white'}`}>{team1.name}</span>
                                                </div>
                                                <div className="flex gap-2 font-black text-xl text-text-main-light dark:text-white">
                                                    <span className={`w-8 text-center ${match.score[0].team1 > match.score[0].team2 ? 'text-primary' : 'opacity-60'}`}>{match.score[0].team1}</span>
                                                    <span className={`w-8 text-center ${match.score[1].team1 > match.score[1].team2 ? 'text-primary' : 'opacity-60'}`}>{match.score[1].team1}</span>
                                                    {match.score[2].team1 > 0 || match.score[2].team2 > 0 ? (
                                                        <span className={`w-8 text-center ${match.score[2].team1 > match.score[2].team2 ? 'text-primary' : 'opacity-60'}`}>{match.score[2].team1}</span>
                                                    ) : <span className="w-8"></span>}
                                                </div>
                                            </div>

                                            {/* Team 2 */}
                                            <div className="flex justify-between items-center">
                                                <div className="flex items-center gap-3">
                                                    <div className="flex -space-x-2">
                                                        <div className="size-8 rounded-full border-2 border-white dark:border-surface-dark bg-cover bg-center" style={{backgroundImage: `url('${team2.player1.avatar}')`}}></div>
                                                        <div className="size-8 rounded-full border-2 border-white dark:border-surface-dark bg-cover bg-center" style={{backgroundImage: `url('${team2.player2.avatar}')`}}></div>
                                                    </div>
                                                    <span className={`font-bold text-lg ${match.winnerId === team2.id ? 'text-green-500' : 'text-text-main-light dark:text-white'}`}>{team2.name}</span>
                                                </div>
                                                <div className="flex gap-2 font-black text-xl text-text-main-light dark:text-white">
                                                    <span className={`w-8 text-center ${match.score[0].team2 > match.score[0].team1 ? 'text-primary' : 'opacity-60'}`}>{match.score[0].team2}</span>
                                                    <span className={`w-8 text-center ${match.score[1].team2 > match.score[1].team1 ? 'text-primary' : 'opacity-60'}`}>{match.score[1].team2}</span>
                                                    {match.score[2].team1 > 0 || match.score[2].team2 > 0 ? (
                                                        <span className={`w-8 text-center ${match.score[2].team2 > match.score[2].team1 ? 'text-primary' : 'opacity-60'}`}>{match.score[2].team2}</span>
                                                    ) : <span className="w-8"></span>}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Action Footer */}
                                        {isOwner && match.status !== 'finished' && (
                                            <div className="p-2 border-t border-border-light dark:border-border-dark bg-background-light/50 dark:bg-white/5 backdrop-blur-sm flex justify-end">
                                                <button 
                                                    onClick={() => setEditingMatch(match)}
                                                    className="text-xs font-bold bg-primary text-black px-4 py-2 rounded-lg hover:bg-primary-hover transition-colors flex items-center gap-1"
                                                >
                                                    <span className="material-symbols-outlined text-sm">edit</span> Update
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                );
                            }) : (
                                <div className="col-span-full py-16 text-center border-2 border-dashed border-border-light dark:border-border-dark rounded-3xl bg-background-light/50 dark:bg-white/5">
                                    <div className="size-16 bg-background-light dark:bg-white/10 rounded-full flex items-center justify-center mx-auto mb-4 text-text-muted-light">
                                        <span className="material-symbols-outlined text-3xl">sports_tennis</span>
                                    </div>
                                    <p className="text-text-main-light dark:text-white font-bold text-lg mb-1">No scheduled matches</p>
                                    <p className="text-text-muted-light text-sm mb-4">Add teams and generate the fixture automatically.</p>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {activeTab === 'teams' && (
                    <div className="space-y-4">
                        <div className="flex gap-2">
                            {/* "Hub" Feature: Join Button for Public/Registration Tournaments */}
                            {pozo.status === 'registration' && (
                                <button 
                                    onClick={() => setIsJoinModalOpen(true)}
                                    className="flex-1 py-4 rounded-xl bg-gradient-to-r from-primary to-green-600 text-white font-bold hover:shadow-lg transition-all flex items-center justify-center gap-2 transform active:scale-95 shadow-primary/30"
                                >
                                    <span className="material-symbols-outlined">person_add</span>
                                    Join Tournament
                                </button>
                            )}
                            {isOwner && (
                                <button onClick={() => setIsAddTeamModalOpen(true)} className="flex-1 py-4 rounded-xl border-2 border-dashed border-primary/50 text-primary font-bold hover:bg-primary/5 transition-colors flex items-center justify-center gap-2">
                                    <span className="material-symbols-outlined">add</span>
                                    Add Team (Admin)
                                </button>
                            )}
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
                            {pozo.teams.map(team => (
                                <div key={team.id} className="bg-surface-light dark:bg-surface-dark p-6 rounded-2xl border border-border-light dark:border-border-dark flex flex-col items-center text-center shadow-sm">
                                    <div className="flex -space-x-4 mb-4">
                                        <div className="size-16 rounded-full border-4 border-white dark:border-surface-dark bg-cover bg-center z-0" style={{backgroundImage: `url('${team.player1.avatar}')`}}></div>
                                        <div className="size-16 rounded-full border-4 border-white dark:border-surface-dark bg-cover bg-center z-10" style={{backgroundImage: `url('${team.player2.avatar}')`}}></div>
                                    </div>
                                    <h3 className="font-black text-xl text-text-main-light dark:text-white mb-1">{team.name}</h3>
                                    <p className="text-sm text-text-muted-light font-medium mb-4">{team.player1.name} & {team.player2.name}</p>
                                    <div className="flex gap-4 w-full justify-center border-t border-border-light dark:border-border-dark pt-4">
                                        <div className="text-center">
                                            <span className="block text-xs font-bold text-text-muted-light uppercase">Won</span>
                                            <span className="block text-lg font-black text-green-500">{team.stats.won}</span>
                                        </div>
                                        <div className="text-center">
                                            <span className="block text-xs font-bold text-text-muted-light uppercase">Lost</span>
                                            <span className="block text-lg font-black text-red-500">{team.stats.lost}</span>
                                        </div>
                                        <div className="text-center">
                                            <span className="block text-xs font-bold text-text-muted-light uppercase">Pts</span>
                                            <span className="block text-lg font-black text-primary">{team.stats.points}</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Modals Layer */}
            {editingMatch && (
                <ScoreModal 
                    match={editingMatch} 
                    team1Name={getTeam(editingMatch.team1Id)?.name || 'Team 1'} 
                    team2Name={getTeam(editingMatch.team2Id)?.name || 'Team 2'}
                    onClose={() => setEditingMatch(null)}
                    onUpdate={(newScore) => updateMatchScore(pozo.id, editingMatch.id, newScore)}
                    onFinish={() => {
                        finishMatch(pozo.id, editingMatch.id);
                        setEditingMatch(null);
                    }}
                />
            )}
            
            {isEditModalOpen && (
                <PozoModal 
                    initialData={pozo}
                    onClose={() => setIsEditModalOpen(false)}
                    onSave={(data) => updatePozo(pozo.id, data)}
                />
            )}

            {isAddTeamModalOpen && (
                <AddTeamModal 
                    onClose={() => setIsAddTeamModalOpen(false)}
                    onSave={(name, p1, p2) => addTeam(pozo.id, name, p1, p2)}
                />
            )}

            {isJoinModalOpen && (
                <AddTeamModal 
                    isJoinMode
                    onClose={() => setIsJoinModalOpen(false)}
                    onSave={(name, p1, p2) => {
                        addTeam(pozo.id, name, p1, p2);
                        pushNotification("Success! 🎉", "You have registered for the tournament.", "success");
                    }}
                />
            )}

            {isAddMatchModalOpen && (
                <AddMatchModal 
                    teams={pozo.teams}
                    onClose={() => setIsAddMatchModalOpen(false)}
                    onSave={(t1, t2, court, time, round) => addMatch(pozo.id, t1, t2, court, time, round)}
                />
            )}
        </div>
    );
};

export const PozoPage: React.FC = () => {
    const { t } = useLanguage();
    const { pozos, createPozo, deletePozo } = usePozo();
    const { user } = useUser();
    const [selectedPozo, setSelectedPozo] = useState<PozoType | null>(null);
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    // Check for ID in URL to simulate "Shared Link" behavior
    useEffect(() => {
        const idFromUrl = searchParams.get('id');
        if (idFromUrl) {
            // Logic to handle shared links: if user not logged in, force redirect to auth
            if (!user.isAuthenticated) {
                navigate(`/auth?mode=signup&returnUrl=${encodeURIComponent(`/pozo?id=${idFromUrl}`)}`);
                return;
            }

            const found = pozos.find(p => p.id === idFromUrl);
            if (found) setSelectedPozo(found);
        }
    }, [searchParams, pozos, user.isAuthenticated, navigate]);

    if (selectedPozo) {
        // Need to find the updated pozo object from context to ensure data is fresh
        const freshPozo = pozos.find(p => p.id === selectedPozo.id) || selectedPozo;
        return (
            <DashboardLayout>
                <div className="max-w-[1200px] mx-auto animate-fade-in pb-12">
                    <TournamentDetail pozo={freshPozo} onBack={() => setSelectedPozo(null)} />
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="max-w-[1200px] mx-auto space-y-8 animate-fade-in pb-12">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                    <div className="flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                            <h1 className="text-3xl md:text-5xl font-black leading-tight tracking-[-0.033em] uppercase italic text-text-main-light dark:text-white">
                                {t('pozo.title')}
                            </h1>
                            {user.isAdmin && (
                                <span className="bg-primary text-black text-xs font-black px-2 py-1 rounded uppercase tracking-wider">
                                    ADMIN MODE
                                </span>
                            )}
                        </div>
                        <p className="text-text-muted-light dark:text-gray-400 text-lg font-medium">
                            {t('pozo.subtitle')}
                        </p>
                    </div>
                    {/* Allow all authenticated users to create a tournament */}
                    <button 
                        onClick={() => setIsCreateModalOpen(true)}
                        className="bg-primary hover:bg-primary-hover text-white px-8 py-3 rounded-full font-bold text-lg transition-all shadow-lg shadow-primary/30 hover:shadow-primary/50 flex items-center gap-2 hover:-translate-y-0.5"
                    >
                        <span className="material-symbols-outlined">add_circle</span>
                        {t('pozo.create')}
                    </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {pozos.map(pozo => {
                        const isOwner = user.isAdmin || pozo.creatorId === user.name;
                        return (
                            <div key={pozo.id} className="group bg-surface-light dark:bg-surface-dark rounded-3xl overflow-hidden shadow-soft hover:shadow-hover border border-border-light dark:border-border-dark cursor-pointer transition-all duration-300 hover:-translate-y-1 flex flex-col h-full" onClick={() => setSelectedPozo(pozo)}>
                                <div className="h-48 bg-cover bg-center relative" style={{backgroundImage: `url('${pozo.banner}')`}}>
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                                    <div className="absolute top-4 right-4 flex gap-2">
                                        {pozo.privacy === 'private' && (
                                            <div className="bg-black/60 backdrop-blur-md text-white px-2 py-1 rounded-lg text-xs font-bold uppercase border border-white/10 flex items-center gap-1">
                                                <span className="material-symbols-outlined text-xs">lock</span>
                                            </div>
                                        )}
                                        <div className="bg-black/60 backdrop-blur-md text-white px-2 py-1 rounded-lg text-xs font-bold uppercase border border-white/10">
                                            {pozo.status}
                                        </div>
                                    </div>
                                    <div className="absolute bottom-4 left-4 right-4">
                                        <span className="bg-primary text-black text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-widest mb-1 inline-block">
                                            {pozo.category}
                                        </span>
                                        <h3 className="text-xl font-black text-white leading-tight uppercase italic truncate">{pozo.title}</h3>
                                        <p className="text-gray-300 text-xs flex items-center gap-1 mt-1">
                                            <span className="material-symbols-outlined text-xs">location_on</span> {pozo.club}
                                        </p>
                                    </div>
                                </div>
                                <div className="p-5 flex-1 flex flex-col gap-4">
                                    <div className="grid grid-cols-3 gap-2 py-2 border-b border-border-light dark:border-border-dark">
                                        <div className="text-center">
                                            <span className="block text-xs font-bold text-text-muted-light uppercase">Teams</span>
                                            <span className="block text-lg font-black text-text-main-light dark:text-white">{pozo.teams.length}</span>
                                        </div>
                                        <div className="text-center border-x border-border-light dark:border-border-dark px-2">
                                            <span className="block text-xs font-bold text-text-muted-light uppercase">Matches</span>
                                            <span className="block text-lg font-black text-text-main-light dark:text-white">{pozo.matches.length}</span>
                                        </div>
                                        <div className="text-center">
                                            <span className="block text-xs font-bold text-text-muted-light uppercase">Courts</span>
                                            <span className="block text-lg font-black text-text-main-light dark:text-white">{pozo.config.courtsAvailable}</span>
                                        </div>
                                    </div>
                                    <div className="mt-auto flex gap-3">
                                        <button className="flex-1 py-3 rounded-xl bg-background-light dark:bg-white/5 font-bold text-sm hover:bg-primary hover:text-white transition-colors">
                                            View Details
                                        </button>
                                        {isOwner && (
                                            <button 
                                                onClick={(e) => { e.stopPropagation(); deletePozo(pozo.id); }}
                                                className="p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-500 hover:bg-red-500 hover:text-white transition-colors"
                                            >
                                                <span className="material-symbols-outlined text-lg">delete</span>
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                    {pozos.length === 0 && (
                         <div className="col-span-full py-20 text-center text-text-muted-light border-2 border-dashed border-border-light dark:border-border-dark rounded-3xl">
                            <span className="material-symbols-outlined text-4xl mb-2">emoji_events</span>
                            <p className="text-lg font-bold">{t('pozo.noPozos')}</p>
                            <p className="text-sm">{t('pozo.createDesc')}</p>
                        </div>
                    )}
                </div>

                {isCreateModalOpen && (
                    <PozoModal 
                        onClose={() => setIsCreateModalOpen(false)}
                        onSave={(data) => createPozo({ ...data, creatorId: user.name })}
                    />
                )}
            </div>
        </DashboardLayout>
    );
};