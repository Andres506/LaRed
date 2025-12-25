import React from 'react';
import { DashboardLayout } from '../components/Layout';
import { useGamification, LeaderboardUser } from '../contexts/GamificationContext';
import { useUser } from '../contexts/UserContext';
import { useLanguage } from '../contexts/LanguageContext';

const PodiumStep: React.FC<{ user: LeaderboardUser; rank: number; isMe?: boolean }> = ({ user, rank, isMe }) => {
    let heightClass = 'h-32';
    let colorClass = 'bg-orange-100 border-orange-200 dark:bg-orange-900/20 dark:border-orange-900';
    let iconColor = 'text-orange-500';
    let icon = 'military_tech'; // Bronze

    if (rank === 1) {
        heightClass = 'h-48';
        colorClass = 'bg-yellow-100 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-900 shadow-[0_0_20px_rgba(234,179,8,0.3)]';
        iconColor = 'text-yellow-500';
        icon = 'trophy'; // Gold
    } else if (rank === 2) {
        heightClass = 'h-40';
        colorClass = 'bg-gray-100 border-gray-200 dark:bg-gray-800 dark:border-gray-700';
        iconColor = 'text-gray-400';
        icon = 'military_tech'; // Silver
    }

    return (
        <div className={`flex flex-col items-center justify-end ${rank === 1 ? 'order-2' : rank === 2 ? 'order-1' : 'order-3'}`}>
            <div className="relative mb-4">
                <div className={`size-16 md:size-24 rounded-full border-4 ${isMe ? 'border-primary' : 'border-white dark:border-surface-dark'} shadow-lg bg-cover bg-center z-10 relative`} style={{ backgroundImage: `url('${user.avatar}')` }}></div>
                <div className={`absolute -top-3 -right-3 size-8 md:size-10 rounded-full bg-white dark:bg-surface-dark flex items-center justify-center shadow-md ${iconColor}`}>
                    <span className="material-symbols-outlined text-xl md:text-2xl icon-filled">{icon}</span>
                </div>
                <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-black/80 text-white text-[10px] px-2 py-0.5 rounded-full whitespace-nowrap">
                    {user.ranking} ELO
                </div>
            </div>
            
            <div className={`w-full ${heightClass} ${colorClass} rounded-t-3xl border-x border-t flex flex-col items-center pt-4 pb-2 px-2 relative`}>
                <span className={`text-4xl font-black ${iconColor} opacity-50 absolute bottom-2`}>{rank}</span>
                <p className={`font-bold text-sm md:text-lg text-center leading-tight ${isMe ? 'text-primary' : 'text-text-main-light dark:text-white'}`}>
                    {user.name} {isMe && '(You)'}
                </p>
                <p className="text-xs text-text-muted-light font-medium mt-1">{user.wins} Wins</p>
            </div>
        </div>
    );
};

export const LeaderboardPage: React.FC = () => {
    const { leaderboard } = useGamification();
    const { user } = useUser();
    const { t } = useLanguage();

    // Insert current user into leaderboard for display logic
    const currentUserAsLeaderboard: LeaderboardUser = {
        id: 'me',
        name: user.name,
        avatar: user.avatar,
        ranking: user.ranking,
        trend: user.streak > 2 ? 'up' : user.streak < 0 ? 'down' : 'neutral',
        wins: user.wins
    };

    const allPlayers = [...leaderboard, currentUserAsLeaderboard].sort((a, b) => b.ranking - a.ranking);
    const top3 = allPlayers.slice(0, 3);
    const rest = allPlayers.slice(3);

    return (
        <DashboardLayout>
            <div className="max-w-3xl mx-auto space-y-8 animate-fade-in pb-12">
                <div className="text-center space-y-2">
                    <h1 className="text-3xl md:text-5xl font-black uppercase italic text-text-main-light dark:text-white">
                        {t('leaderboard.title')}
                    </h1>
                    <p className="text-text-muted-light dark:text-gray-400 font-medium">
                        {t('leaderboard.subtitle')}
                    </p>
                </div>

                {/* Podium */}
                <div className="flex justify-center items-end gap-2 md:gap-4 px-4 py-8">
                    {top3[1] && <PodiumStep user={top3[1]} rank={2} isMe={top3[1].id === 'me'} />}
                    {top3[0] && <PodiumStep user={top3[0]} rank={1} isMe={top3[0].id === 'me'} />}
                    {top3[2] && <PodiumStep user={top3[2]} rank={3} isMe={top3[2].id === 'me'} />}
                </div>

                {/* List */}
                <div className="bg-white dark:bg-surface-dark rounded-3xl shadow-soft border border-border-light dark:border-border-dark overflow-hidden">
                    <div className="p-4 border-b border-border-light dark:border-border-dark bg-background-light dark:bg-white/5 flex justify-between text-xs font-bold text-text-muted-light uppercase tracking-wider">
                        <div className="pl-2">Rank & Player</div>
                        <div className="pr-4">Stats</div>
                    </div>
                    <div className="divide-y divide-border-light dark:divide-border-dark">
                        {rest.map((player, index) => {
                            const rank = index + 4;
                            const isMe = player.id === 'me';
                            return (
                                <div key={player.id} className={`flex items-center justify-between p-4 hover:bg-background-light dark:hover:bg-white/5 transition-colors ${isMe ? 'bg-primary/5' : ''}`}>
                                    <div className="flex items-center gap-4">
                                        <span className="w-6 text-center font-black text-text-muted-light">{rank}</span>
                                        <div className={`size-10 rounded-full bg-cover bg-center border ${isMe ? 'border-primary' : 'border-border-light dark:border-border-dark'}`} style={{ backgroundImage: `url('${player.avatar}')` }}></div>
                                        <div>
                                            <p className={`font-bold ${isMe ? 'text-primary' : 'text-text-main-light dark:text-white'}`}>
                                                {player.name} {isMe && <span className="text-[10px] bg-primary text-white px-1.5 py-0.5 rounded ml-1">YOU</span>}
                                            </p>
                                            <p className="text-xs text-text-muted-light">{t('dashboard.wins')}: {player.wins}</p>
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="font-black text-lg text-text-main-light dark:text-white">{player.ranking}</div>
                                        <div className={`text-xs font-bold flex items-center justify-end gap-1 ${
                                            player.trend === 'up' ? 'text-green-500' : player.trend === 'down' ? 'text-red-500' : 'text-text-muted-light'
                                        }`}>
                                            {player.trend === 'up' && <span className="material-symbols-outlined text-sm">trending_up</span>}
                                            {player.trend === 'down' && <span className="material-symbols-outlined text-sm">trending_down</span>}
                                            {player.trend === 'neutral' && <span className="material-symbols-outlined text-sm">remove</span>}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </DashboardLayout>
    );
};
