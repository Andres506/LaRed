import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { Match, MatchParticipant, User, ChatMessage } from '../types';
import { useUser } from './UserContext';
import { useNotification } from './NotificationContext';

// Helper to generate dummy participants
const DUMMY_AVATARS = [
    "https://lh3.googleusercontent.com/aida-public/AB6AXuAt9q0k8l82y5ahmSEiNG3XUr_oSP224qS1bQ0NdqHq8XSdgX5DzJQBYfuLLugUgm3g7yjNtUcNPP80sYVaWuZ2rslHOjnjnMA5f0MyqzrkmsD8n3IZFiE5AooX-aghDDj9S3RvNb23uAzQNJR6PE6jPxDQT012X8aChjBTPw6jkAyJlMmJmjSUy1Q5hzCuGIDdk6llTdxwDfvo7F7sdcHCK_Ri5uu1gTwU2VCrYFl3UpmRCiso60eUgxYKaZyOC2i8zeJCMY9uvu8z",
    "https://lh3.googleusercontent.com/aida-public/AB6AXuBFuvgTjUGu5Op4rQyPdJ58HkJJ6PiBY3tAxpbHFitEdwb69u93Lc6nbYzjoTPDDZl6pVZdzEFByKIHpMMd3VEPWfgTPT3hbza-wgf6HrLGcY-I9xWgA0OqnVMoVW0L8S_tnqwGWQUsI_J-AiIFgrZxSR-TQJV2VXzVXmBomtryxeNh_kVpHWqUieC_5EWAHsv3ErU9RUDSjFkrDJRKBvQSXQRVCh9PU4jzqIUpefVAZocomQ0wae_nIiblx6KZpreZXEdZkEd-KH-J",
    "https://lh3.googleusercontent.com/aida-public/AB6AXuDXNyyYzDdtL7zEj4Khk69Set3cNZiIf16GKo57N5mE6ypMPZG3VzawA9d7MEjVsrpXC_rv28Z4YXir7794jMYWBg6GTy2g7C5CpbbrWnJB6W256Pf58hlJxBiJiQHUuTtXUISKc0WH0s08XJ4IrwO6qvkTgiRXF5HtumkSjebnmVPgBj3EdmIeyorgo-rwkldzGGQqrP0qsVUJR2xoYYa7zuAwnCjvprvbmr2l1L7X_ll74OcHMStx6OgxWaGnGRwLGkAzERaGaFJu"
];

const SIM_NAMES = ["Marco", "Sofia", "Diego", "Valeria", "Hugo", "Martina", "Lucas", "Daniela", "Alvaro", "Paula"];

const getTodayDate = () => new Date().toISOString().split('T')[0];
const getTomorrowDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split('T')[0];
};

const generateParticipants = (count: number): MatchParticipant[] => {
    return Array.from({ length: count }).map((_, i) => ({
        id: `dummy-${Date.now()}-${i}`,
        name: `Player ${i + 1}`,
        avatar: DUMMY_AVATARS[i % DUMMY_AVATARS.length]
    }));
};

const INITIAL_MATCHES: Match[] = [
    { id: 1, title: "Padel Center Madrid", date: getTodayDate(), time: "18:30", type: "Indoor", gender: "mixed", court: "Pista 4", elo: "1200 - 1400", price: "$6.50", urgent: true, players: 3, participants: generateParticipants(3), chat: [], status: 'scheduled', votes: [] },
    { id: 2, title: "Club Deportivo Somontes", date: getTodayDate(), time: "19:00", type: "Outdoor", gender: "male", court: "Pista 1", elo: "1000 - 1200", price: "$5.00", urgent: false, players: 2, participants: generateParticipants(2), chat: [], status: 'scheduled', votes: [] },
    { id: 3, title: "Ciudad de la Raqueta", date: getTomorrowDate(), time: "20:30", type: "Indoor", gender: "mixed", court: "Pista Central", elo: "1800+", price: "$8.00", urgent: false, players: 3, special: "Competición", participants: generateParticipants(3), chat: [], status: 'scheduled', votes: [] },
    { id: 4, title: "Volea Padel Indoor", date: getTomorrowDate(), time: "10:00", type: "Indoor", gender: "female", court: "Pista 2", elo: "1400 - 1600", price: "$5.50", urgent: false, players: 1, participants: generateParticipants(1), chat: [], status: 'scheduled', votes: [] },
    { id: 5, title: "Club Padel La Moraleja", date: getTodayDate(), time: "11:30", type: "Outdoor", gender: "male", court: "Pista 8", elo: "1200 - 1400", price: "$7.00", urgent: false, players: 2, participants: generateParticipants(2), chat: [], status: 'scheduled', votes: [] },
    { id: 6, title: "Club de Campo Villa", date: getTodayDate(), time: "18:00", type: "Indoor", gender: "mixed", court: "Pista 10", elo: "1400 - 1600", price: "$7.50", urgent: true, players: 3, participants: generateParticipants(3), chat: [], status: 'scheduled', votes: [] },
];

// Helper to check if user ranking fits in ELO range
export const isLevelCompatible = (userRanking: number, eloString: string): boolean => {
    try {
        if (eloString.includes('+')) {
            const min = parseInt(eloString.replace('+', ''));
            return userRanking >= min;
        }
        const parts = eloString.split('-').map(s => s.trim());
        if (parts.length === 2) {
            const min = parseInt(parts[0]);
            const max = parseInt(parts[1]);
            return userRanking >= min && userRanking <= max;
        }
        return true; // Default allow if format is unknown
    } catch (e) {
        return true;
    }
};

const MatchContext = createContext<{
    matches: Match[];
    addMatch: (match: Omit<Match, 'id' | 'participants' | 'chat' | 'status' | 'votes'>) => void;
    joinMatch: (id: number, user: User & { ranking?: number }) => void;
    leaveMatch: (id: number, userName: string) => void;
    sendMessage: (matchId: number, text: string, user: User) => void;
    submitVote: (matchId: number, userId: string, votedTeam: 1 | 2) => { confirmed: boolean, winner?: 1 | 2 };
}>({
    matches: INITIAL_MATCHES,
    addMatch: () => {},
    joinMatch: () => {},
    leaveMatch: () => {},
    sendMessage: () => {},
    submitVote: () => ({ confirmed: false })
});

export const MatchProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [matches, setMatches] = useState<Match[]>(INITIAL_MATCHES);
    const { user: currentUser } = useUser(); 
    const { pushNotification } = useNotification();

    // Simulation Effect: Updates matches with random joins/leaves
    useEffect(() => {
        const interval = setInterval(() => {
            setMatches(prevMatches => {
                const idx = Math.floor(Math.random() * prevMatches.length);
                const match = prevMatches[idx];
                
                // If match is pending review or finished, ignore simulation
                if (match.status !== 'scheduled') return prevMatches;

                // Decide action: 60% Join, 40% Leave (bias towards filling matches)
                const isFull = match.players >= 4;
                const hasSimPlayers = match.participants.some(p => String(p.id).startsWith('dummy') || String(p.id).startsWith('sim'));
                
                let action: 'join' | 'leave' = Math.random() > 0.4 ? 'join' : 'leave';
                
                // Constraints
                if (isFull) action = 'leave';
                if (!hasSimPlayers && action === 'leave') action = 'join'; // Don't remove real users if no sim users
                if (match.players === 0) action = 'join';

                if (action === 'join' && !isFull) {
                     const randomName = SIM_NAMES[Math.floor(Math.random() * SIM_NAMES.length)];
                     // Avoid duplicates in the same match
                     if (match.participants.some(p => p.name === randomName)) return prevMatches;

                     const newParticipant = {
                        id: `sim-${Date.now()}`,
                        name: randomName,
                        avatar: DUMMY_AVATARS[Math.floor(Math.random() * DUMMY_AVATARS.length)]
                     };

                     const newPlayersCount = match.players + 1;
                     
                     // Add system message if match becomes full
                     let newChat = match.chat;
                     let newStatus: Match['status'] = match.status;

                     if (newPlayersCount === 4) {
                         newChat = [...newChat, {
                             id: `sys-${Date.now()}`,
                             senderId: 'system',
                             senderName: 'System',
                             senderAvatar: '',
                             text: 'Match is full! Play the game and confirm result.',
                             timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                             isSystem: true
                         }];
                         // Simulate match moving to pending review after being full (for demo purposes)
                         // In reality this happens after match time
                         if (Math.random() > 0.7) newStatus = 'pending_review';
                     }
                     
                     const updatedMatch = {
                         ...match,
                         players: newPlayersCount,
                         participants: [...match.participants, newParticipant],
                         chat: newChat,
                         status: newStatus
                     };
                     
                     const newMatches = [...prevMatches];
                     newMatches[idx] = updatedMatch;
                     return newMatches;

                } else if (action === 'leave' && hasSimPlayers) {
                    const simPlayers = match.participants.filter(p => String(p.id).startsWith('dummy') || String(p.id).startsWith('sim'));
                    const toRemove = simPlayers[Math.floor(Math.random() * simPlayers.length)];
                    
                    const updatedMatch = {
                        ...match,
                        players: match.players - 1,
                        participants: match.participants.filter(p => p.id !== toRemove.id)
                    };

                    const newMatches = [...prevMatches];
                    newMatches[idx] = updatedMatch;
                    return newMatches;
                }

                return prevMatches;
            });
        }, 5000); 

        return () => clearInterval(interval);
    }, []);

    const addMatch = (newMatch: Omit<Match, 'id' | 'participants' | 'chat' | 'status' | 'votes'>) => {
        const match: Match = {
            ...newMatch,
            id: Date.now(),
            participants: [],
            chat: [],
            status: 'scheduled',
            votes: []
        };
        // Add to beginning of list
        setMatches([match, ...matches]);
    };

    const joinMatch = (id: number, user: User & { ranking?: number }) => {
        setMatches(prevMatches => prevMatches.map(match => {
            if (match.id === id) {
                if (match.participants.some(p => p.name === user.name)) return match;
                if (match.players >= 4) return match; 
                
                const userRank = user.ranking || 1200; 
                if (!isLevelCompatible(userRank, match.elo)) {
                    return match;
                }

                const newParticipant: MatchParticipant = {
                    id: user.name, 
                    name: user.name,
                    avatar: user.avatar
                };

                const newPlayersCount = match.players + 1;
                let newChat = match.chat;
                let newStatus = match.status;
                
                if (newPlayersCount === 4) {
                     newChat = [...newChat, {
                         id: `sys-${Date.now()}`,
                         senderId: 'system',
                         senderName: 'System',
                         senderAvatar: '',
                         text: 'Match is now full! Use this chat to coordinate.',
                         timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                         isSystem: true
                     }];
                     // Automatically move to pending review for UX flow in demo
                     newStatus = 'pending_review';
                }

                return { 
                    ...match, 
                    players: newPlayersCount,
                    participants: [...match.participants, newParticipant],
                    chat: newChat,
                    status: newStatus
                };
            }
            return match;
        }));
    };

    const leaveMatch = (id: number, userName: string) => {
        setMatches(prevMatches => prevMatches.map(match => {
            if (match.id === id) {
                const newParticipants = match.participants.filter(p => p.name !== userName);
                return {
                    ...match,
                    players: newParticipants.length,
                    participants: newParticipants
                };
            }
            return match;
        }));
    };

    const sendMessage = (matchId: number, text: string, user: User) => {
        setMatches(prevMatches => prevMatches.map(match => {
            if (match.id === matchId) {
                const newMessage: ChatMessage = {
                    id: Date.now().toString(),
                    senderId: user.name,
                    senderName: user.name,
                    senderAvatar: user.avatar,
                    text: text,
                    timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                };
                return {
                    ...match,
                    chat: [...match.chat, newMessage]
                };
            }
            return match;
        }));
    };

    const submitVote = (matchId: number, userId: string, votedTeam: 1 | 2) => {
        let result = { confirmed: false, winner: undefined as 1 | 2 | undefined };
        
        setMatches(prevMatches => prevMatches.map(match => {
            if (match.id === matchId) {
                // Filter out previous vote if exists
                const existingVotes = match.votes.filter(v => v.userId !== userId);
                const newVotes = [...existingVotes, { userId, votedForTeam: votedTeam }];
                
                // Check majority
                // Total participants is typically 4. Majority is 3.
                // If participants < 4, majority is > 50%
                const totalParticipants = match.participants.length;
                const majorityThreshold = Math.ceil((totalParticipants / 2) + 0.1); // e.g. 4->3, 3->2, 2->2
                
                const team1Votes = newVotes.filter(v => v.votedForTeam === 1).length;
                const team2Votes = newVotes.filter(v => v.votedForTeam === 2).length;

                let newStatus = match.status;
                let winner: 1 | 2 | null = null;

                if (team1Votes >= majorityThreshold) {
                    newStatus = 'finished';
                    winner = 1;
                    result = { confirmed: true, winner: 1 };
                } else if (team2Votes >= majorityThreshold) {
                    newStatus = 'finished';
                    winner = 2;
                    result = { confirmed: true, winner: 2 };
                }

                return {
                    ...match,
                    votes: newVotes,
                    status: newStatus,
                    winnerTeam: winner
                };
            }
            return match;
        }));

        return result;
    };

    return (
        <MatchContext.Provider value={{ matches, addMatch, joinMatch, leaveMatch, sendMessage, submitVote }}>
            {children}
        </MatchContext.Provider>
    );
};

export const useMatch = () => useContext(MatchContext);