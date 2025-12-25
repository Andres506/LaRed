import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Pozo, PadelTeam, TournamentMatch, SetScore } from '../types';

const DUMMY_AVATARS = [
    "https://lh3.googleusercontent.com/aida-public/AB6AXuAt9q0k8l82y5ahmSEiNG3XUr_oSP224qS1bQ0NdqHq8XSdgX5DzJQBYfuLLugUgm3g7yjNtUcNPP80sYVaWuZ2rslHOjnjnMA5f0MyqzrkmsD8n3IZFiE5AooX-aghDDj9S3RvNb23uAzQNJR6PE6jPxDQT012X8aChjBTPw6jkAyJlMmJmjSUy1Q5hzCuGIDdk6llTdxwDfvo7F7sdcHCK_Ri5uu1gTwU2VCrYFl3UpmRCiso60eUgxYKaZyOC2i8zeJCMY9uvu8z",
    "https://lh3.googleusercontent.com/aida-public/AB6AXuBFuvgTjUGu5Op4rQyPdJ58HkJJ6PiBY3tAxpbHFitEdwb69u93Lc6nbYzjoTPDDZl6pVZdzEFByKIHpMMd3VEPWfgTPT3hbza-wgf6HrLGcY-I9xWgA0OqnVMoVW0L8S_tnqwGWQUsI_J-AiIFgrZxSR-TQJV2VXzVXmBomtryxeNh_kVpHWqUieC_5EWAHsv3ErU9RUDSjFkrDJRKBvQSXQRVCh9PU4jzqIUpefVAZocomQ0wae_nIiblx6KZpreZXEdZkEd-KH-J",
    "https://lh3.googleusercontent.com/aida-public/AB6AXuDXNyyYzDdtL7zEj4Khk69Set3cNZiIf16GKo57N5mE6ypMPZG3VzawA9d7MEjVsrpXC_rv28Z4YXir7794jMYWBg6GTy2g7C5CpbbrWnJB6W256Pf58hlJxBiJiQHUuTtXUISKc0WH0s08XJ4IrwO6qvkTgiRXF5HtumkSjebnmVPgBj3EdmIeyorgo-rwkldzGGQqrP0qsVUJR2xoYYa7zuAwnCjvprvbmr2l1L7X_ll74OcHMStx6OgxWaGnGRwLGkAzERaGaFJu"
];

// Mock Initial Data for a "Live" Tournament
const INITIAL_TEAMS: PadelTeam[] = [
    { id: 't1', name: "Los Galácticos", player1: { id: 'p1', name: 'Juan Lebrón', avatar: DUMMY_AVATARS[0] }, player2: { id: 'p2', name: 'Ale Galán', avatar: DUMMY_AVATARS[1] }, stats: { played: 2, won: 2, lost: 0, points: 6, setsWon: 4, setsLost: 0, gamesWon: 24, gamesLost: 10 } },
    { id: 't2', name: "Super Pibes", player1: { id: 'p3', name: 'Franco S.', avatar: DUMMY_AVATARS[2] }, player2: { id: 'p4', name: 'Martin D.', avatar: DUMMY_AVATARS[0] }, stats: { played: 2, won: 1, lost: 1, points: 3, setsWon: 2, setsLost: 2, gamesWon: 20, gamesLost: 20 } },
    { id: 't3', name: "Team Coello", player1: { id: 'p5', name: 'Arturo C.', avatar: DUMMY_AVATARS[1] }, player2: { id: 'p6', name: 'Agus Tapia', avatar: DUMMY_AVATARS[2] }, stats: { played: 2, won: 1, lost: 1, points: 3, setsWon: 2, setsLost: 3, gamesWon: 18, gamesLost: 22 } },
    { id: 't4', name: "La Leyenda", player1: { id: 'p7', name: 'Bela', avatar: DUMMY_AVATARS[0] }, player2: { id: 'p8', name: 'Sanyo', avatar: DUMMY_AVATARS[1] }, stats: { played: 2, won: 0, lost: 2, points: 0, setsWon: 1, setsLost: 4, gamesWon: 15, gamesLost: 25 } },
];

const INITIAL_MATCHES: TournamentMatch[] = [
    { 
        id: 'm1', round: 'Ronda 1', team1Id: 't1', team2Id: 't2', court: 'Pista 1', time: '10:00', status: 'finished', 
        score: [{ team1: 6, team2: 4 }, { team1: 6, team2: 3 }, { team1: 0, team2: 0 }], winnerId: 't1' 
    },
    { 
        id: 'm2', round: 'Ronda 1', team1Id: 't3', team2Id: 't4', court: 'Pista 2', time: '10:00', status: 'finished', 
        score: [{ team1: 4, team2: 6 }, { team1: 6, team2: 2 }, { team1: 6, team2: 3 }], winnerId: 't3' 
    },
];

const INITIAL_POZO: Pozo = {
    id: 'pozo-1',
    creatorId: 'admin', // System created
    title: "Torneo Aniversario La Red",
    club: "Padel Club Escazú",
    date: "24 Mar 2024",
    category: "1ra Categoría",
    format: "league",
    status: "active",
    privacy: "public",
    description: "El torneo más grande del año. Premios en efectivo para los ganadores. Formato todos contra todos.",
    config: {
        totalDurationMin: 120,
        matchDurationMin: 30,
        startTime: "10:00",
        courtsAvailable: 4
    },
    teams: INITIAL_TEAMS,
    matches: INITIAL_MATCHES,
    banner: "https://lh3.googleusercontent.com/aida-public/AB6AXuDcoUN7F2uR82eLuKePWCdUMXKcIjmsItiW4GRVfp2t4Pf9T8mo8d1NZHhjMVBB40n5DYR2eH_Va2uKaWV0wAFT1RemH9aIjz-sp9sxlsUovP3H-EAIsebDuOS3xVZw-FwuNpuZeCKXcgqvTqWHEvrHH1GblLG4y7zoO0KgLsYBUy6Jrhkdu2-mn32BT2QwXPHRGZ2O9Q7Q4kHx7Zlvj5RHliukkfLX8FMU027cZIBYNt1Tqt_O0kurPOpNO63z8jax4YXBisuqxtNN"
};

interface PozoContextType {
    pozos: Pozo[];
    createPozo: (data: Partial<Pozo>) => void;
    deletePozo: (id: string) => void;
    updatePozo: (id: string, data: Partial<Pozo>) => void;
    addTeam: (pozoId: string, teamName: string, p1Name: string, p2Name: string) => void;
    addMatch: (pozoId: string, team1Id: string, team2Id: string, court: string, time: string, round: string) => void;
    updateMatchScore: (pozoId: string, matchId: string, score: [SetScore, SetScore, SetScore]) => void;
    finishMatch: (pozoId: string, matchId: string) => void;
    generateFixture: (pozoId: string) => void;
}

const PozoContext = createContext<PozoContextType>({
    pozos: [INITIAL_POZO],
    createPozo: () => {},
    deletePozo: () => {},
    updatePozo: () => {},
    addTeam: () => {},
    addMatch: () => {},
    updateMatchScore: () => {},
    finishMatch: () => {},
    generateFixture: () => {},
});

export const PozoProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [pozos, setPozos] = useState<Pozo[]>([INITIAL_POZO]);

    const createPozo = (data: Partial<Pozo>) => {
        const newPozo: Pozo = {
            id: `pozo-${Date.now()}`,
            creatorId: data.creatorId || 'unknown',
            title: data.title || "Nuevo Torneo",
            club: data.club || "Club Padel",
            date: new Date().toLocaleDateString(),
            category: data.category || "Open",
            format: 'league',
            status: 'registration',
            privacy: data.privacy || 'private',
            description: data.description || "",
            config: {
                totalDurationMin: 120,
                matchDurationMin: 20,
                startTime: "09:00",
                courtsAvailable: 3,
                ...data.config
            },
            teams: [],
            matches: [],
            banner: "https://images.unsplash.com/photo-1626245347694-e3947e221d8b?q=80&w=1000&auto=format&fit=crop",
            ...data
        };
        setPozos([newPozo, ...pozos]);
    };

    const deletePozo = (id: string) => {
        setPozos(prev => prev.filter(p => p.id !== id));
    };

    const updatePozo = (id: string, data: Partial<Pozo>) => {
        setPozos(prev => prev.map(p => p.id === id ? { ...p, ...data } : p));
    };

    const addTeam = (pozoId: string, teamName: string, p1Name: string, p2Name: string) => {
        setPozos(prev => prev.map(p => {
            if (p.id !== pozoId) return p;
            const newTeam: PadelTeam = {
                id: `t-${Date.now()}`,
                name: teamName,
                player1: { id: `p1-${Date.now()}`, name: p1Name, avatar: DUMMY_AVATARS[Math.floor(Math.random() * DUMMY_AVATARS.length)] },
                player2: { id: `p2-${Date.now()}`, name: p2Name, avatar: DUMMY_AVATARS[Math.floor(Math.random() * DUMMY_AVATARS.length)] },
                stats: { played: 0, won: 0, lost: 0, points: 0, setsWon: 0, setsLost: 0, gamesWon: 0, gamesLost: 0 }
            };
            return { ...p, teams: [...p.teams, newTeam] };
        }));
    };

    const addMatch = (pozoId: string, team1Id: string, team2Id: string, court: string, time: string, round: string) => {
        setPozos(prev => prev.map(p => {
            if (p.id !== pozoId) return p;
            const newMatch: TournamentMatch = {
                id: `m-${Date.now()}`,
                round: round || 'Fase de Grupos',
                team1Id,
                team2Id,
                court: court || 'Pista X',
                time: time || '00:00',
                status: 'scheduled',
                score: [{ team1: 0, team2: 0 }, { team1: 0, team2: 0 }, { team1: 0, team2: 0 }]
            };
            return { ...p, matches: [...p.matches, newMatch] };
        }));
    };

    const updateMatchScore = (pozoId: string, matchId: string, score: [SetScore, SetScore, SetScore]) => {
        setPozos(prev => prev.map(p => {
            if (p.id !== pozoId) return p;
            return {
                ...p,
                matches: p.matches.map(m => m.id === matchId ? { ...m, score, status: 'live' } : m)
            };
        }));
    };

    const finishMatch = (pozoId: string, matchId: string) => {
        setPozos(prev => prev.map(p => {
            if (p.id !== pozoId) return p;

            // Find match
            const match = p.matches.find(m => m.id === matchId);
            if (!match) return p;

            // Determine winner based on sets
            let sets1 = 0;
            let sets2 = 0;
            match.score.forEach(s => {
                if (s.team1 > s.team2) sets1++;
                if (s.team2 > s.team1) sets2++;
            });

            const winnerId = sets1 > sets2 ? match.team1Id : match.team2Id;

            // Update match status
            const updatedMatches = p.matches.map(m => m.id === matchId ? { ...m, status: 'finished' as const, winnerId } : m);

            // Update Standings Logic
            const updatedTeams = p.teams.map(t => {
                if (t.id === winnerId) {
                    return { ...t, stats: { ...t.stats, played: t.stats.played + 1, won: t.stats.won + 1, points: t.stats.points + 3, setsWon: t.stats.setsWon + Math.max(sets1, sets2), setsLost: t.stats.setsLost + Math.min(sets1, sets2) } };
                }
                if (t.id === match.team1Id || t.id === match.team2Id) {
                    // Loser
                    return { ...t, stats: { ...t.stats, played: t.stats.played + 1, lost: t.stats.lost + 1, setsWon: t.stats.setsWon + Math.min(sets1, sets2), setsLost: t.stats.setsLost + Math.max(sets1, sets2) } };
                }
                return t;
            });

            return { ...p, matches: updatedMatches, teams: updatedTeams };
        }));
    };

    // Helper to add minutes to a time string "HH:MM"
    const addMinutes = (time: string, mins: number): string => {
        const [h, m] = time.split(':').map(Number);
        const date = new Date();
        date.setHours(h, m, 0, 0);
        date.setMinutes(date.getMinutes() + mins);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false });
    };

    const generateFixture = (pozoId: string) => {
        setPozos(prev => prev.map(pozo => {
            if (pozo.id !== pozoId) return pozo;

            const teams = [...pozo.teams];
            const numTeams = teams.length;
            if (numTeams < 2) return pozo;

            // Round Robin Algorithm
            // If odd number of teams, add a dummy team for bye rounds
            const isOdd = numTeams % 2 !== 0;
            if (isOdd) {
                teams.push({ id: 'bye', name: 'Bye', player1: {id:'0',name:'',avatar:''}, player2: {id:'0',name:'',avatar:''}, stats: {} as any });
            }

            const totalTeams = teams.length;
            const rounds = totalTeams - 1;
            const matchesPerRound = totalTeams / 2;
            
            // Calculate how many rounds fit in the time
            const maxRoundsByTime = Math.floor(pozo.config.totalDurationMin / pozo.config.matchDurationMin);
            const roundsToGenerate = Math.min(rounds, maxRoundsByTime);

            let newMatches: TournamentMatch[] = [];
            
            // Copy team IDs for rotation
            let rotation = teams.map(t => t.id);

            for (let r = 0; r < roundsToGenerate; r++) {
                const roundName = `Ronda ${r + 1}`;
                const roundStartTime = addMinutes(pozo.config.startTime, r * pozo.config.matchDurationMin);
                
                let courtIndex = 1;

                for (let i = 0; i < matchesPerRound; i++) {
                    const t1 = rotation[i];
                    const t2 = rotation[totalTeams - 1 - i];

                    // If not a "bye" match
                    if (t1 !== 'bye' && t2 !== 'bye') {
                        newMatches.push({
                            id: `auto-${Date.now()}-${r}-${i}`,
                            round: roundName,
                            team1Id: t1,
                            team2Id: t2,
                            court: `Pista ${courtIndex}`,
                            time: roundStartTime,
                            status: 'scheduled',
                            score: [{ team1: 0, team2: 0 }, { team1: 0, team2: 0 }, { team1: 0, team2: 0 }]
                        });
                        courtIndex++;
                    }
                }

                // Rotate array: keep index 0 fixed, rotate the rest
                // [0, 1, 2, 3] -> [0, 3, 1, 2]
                const fixed = rotation[0];
                const tail = rotation.slice(1);
                tail.unshift(tail.pop()!);
                rotation = [fixed, ...tail];
            }

            return { ...pozo, matches: [...pozo.matches, ...newMatches], status: 'active' };
        }));
    };

    return (
        <PozoContext.Provider value={{ pozos, createPozo, deletePozo, updatePozo, addTeam, addMatch, updateMatchScore, finishMatch, generateFixture }}>
            {children}
        </PozoContext.Provider>
    );
};

export const usePozo = () => useContext(PozoContext);