import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { supabase } from '../lib/supabase';

export interface MatchHistoryItem {
    id: number;
    opponent: string;
    location: string;
    date: string; // ISO string or relative like "2 days ago"
    result: 'W' | 'L';
    score: string;
}

export interface UserProfile {
    name: string;
    avatar: string;
    gender: 'male' | 'female';
    level: number; // Skill level (1.0 - 7.0)
    playerLevel: number; // RPG Level (1 - 100)
    xp: number;
    maxXp: number;
    side: 'drive' | 'reves';
    wins: number;
    streak: number;
    ranking: number; // ELO
    location: string;
    bestShot: string;
    matchHistory: MatchHistoryItem[];
    unlockedAchievements: string[]; // IDs of unlocked achievements
    isPremium: boolean;
    isAdmin: boolean; // NEW: Admin Role
    isAuthenticated: boolean; // Track if user is logged in via Supabase
}

const DEFAULT_USER: UserProfile = {
    name: "New Player",
    avatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuAt9q0k8l82y5ahmSEiNG3XUr_oSP224qS1bQ0NdqHq8XSdgX5DzJQBYfuLLugUgm3g7yjNtUcNPP80sYVaWuZ2rslHOjnjnMA5f0MyqzrkmsD8n3IZFiE5AooX-aghDDj9S3RvNb23uAzQNJR6PE6jPxDQT012X8aChjBTPw6jkAyJlMmJmjSUy1Q5hzCuGIDdk6llTdxwDfvo7F7sdcHCK_Ri5uu1gTwU2VCrYFl3UpmRCiso60eUgxYKaZyOC2i8zeJCMY9uvu8z",
    gender: 'male',
    level: 2.5,
    playerLevel: 1,
    xp: 0,
    maxXp: 500,
    side: 'drive',
    wins: 0,
    streak: 0,
    ranking: 1000,
    location: "San José, Costa Rica",
    bestShot: "Volea",
    matchHistory: [],
    unlockedAchievements: [],
    isPremium: false,
    isAdmin: false,
    isAuthenticated: false
};

const UserContext = createContext<{
    user: UserProfile;
    updateUser: (updates: Partial<UserProfile>) => void;
    addXp: (amount: number) => void;
    togglePremium: () => void;
    toggleAdmin: () => void;
    recordMatchResult: (result: 'win' | 'loss', opponentName: string, location: string) => void;
}>({
    user: DEFAULT_USER,
    updateUser: () => {},
    addXp: () => {},
    togglePremium: () => {},
    toggleAdmin: () => {},
    recordMatchResult: () => {}
});

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<UserProfile>(DEFAULT_USER);

    // Listen to Supabase Auth Changes
    useEffect(() => {
        const loadUserFromSession = (session: any) => {
            if (session) {
                const metadata = session.user.user_metadata || {};
                const appMetadata = session.user.app_metadata || {};
                
                // Prioritize metadata name, then email prefix, then current state
                const displayName = metadata.name || session.user.email?.split('@')[0] || DEFAULT_USER.name;
                
                // Check for admin role in Supabase metadata or hardcoded email for demo
                const isAdmin = appMetadata.role === 'admin' || metadata.isAdmin === true;

                setUser(prev => ({ 
                    ...prev, 
                    isAuthenticated: true,
                    name: displayName,
                    // Load other persisted fields if they exist in metadata, otherwise keep default/prev
                    avatar: metadata.avatar_url || prev.avatar,
                    gender: metadata.gender || prev.gender,
                    location: metadata.location || prev.location,
                    level: metadata.level || prev.level,
                    side: metadata.side || prev.side,
                    bestShot: metadata.bestShot || prev.bestShot,
                    unlockedAchievements: metadata.unlockedAchievements || prev.unlockedAchievements,
                    xp: metadata.xp || prev.xp,
                    playerLevel: metadata.playerLevel || prev.playerLevel,
                    wins: metadata.wins || prev.wins,
                    streak: metadata.streak || prev.streak,
                    ranking: metadata.ranking || prev.ranking,
                    isPremium: metadata.isPremium || prev.isPremium,
                    isAdmin: isAdmin || prev.isAdmin // Keep local override if toggled in dev mode
                }));
            }
        };

        // Check active session on mount
        supabase.auth.getSession().then(({ data: { session } }) => {
            loadUserFromSession(session);
        });

        // Listen for login/logout events
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            if (session) {
                loadUserFromSession(session);
            } else {
                setUser(prev => ({ ...prev, isAuthenticated: false }));
            }
        });

        return () => subscription.unsubscribe();
    }, []);

    const updateUser = (updates: Partial<UserProfile>) => {
        setUser(prev => ({ ...prev, ...updates }));
    };

    const addXp = (amount: number) => {
        setUser(prev => {
            let newXp = prev.xp + amount;
            let newLevel = prev.playerLevel;
            let newMaxXp = prev.maxXp;

            if (newXp >= newMaxXp) {
                newXp = newXp - newMaxXp;
                newLevel += 1;
                newMaxXp = Math.floor(newMaxXp * 1.2); // Increase requirement by 20%
            }

            // Sync with Supabase (fire and forget)
            if (prev.isAuthenticated) {
                supabase.auth.updateUser({
                    data: { xp: newXp, playerLevel: newLevel }
                });
            }

            return {
                ...prev,
                xp: newXp,
                playerLevel: newLevel,
                maxXp: newMaxXp
            };
        });
    };

    const togglePremium = () => {
        setUser(prev => {
            const newState = !prev.isPremium;
            if (prev.isAuthenticated) {
                supabase.auth.updateUser({
                    data: { isPremium: newState }
                });
            }
            return { ...prev, isPremium: newState };
        });
    };

    const toggleAdmin = () => {
        setUser(prev => ({ ...prev, isAdmin: !prev.isAdmin }));
    };

    const recordMatchResult = (result: 'win' | 'loss', opponentName: string, location: string) => {
        setUser(prev => {
            const newWins = result === 'win' ? prev.wins + 1 : prev.wins;
            const newStreak = result === 'win' ? prev.streak + 1 : 0;
            const xpGain = result === 'win' ? 150 : 50; // Win: 150XP, Loss: 50XP
            
            // Calculate new Level
            let newXp = prev.xp + xpGain;
            let newLevel = prev.playerLevel;
            let newMaxXp = prev.maxXp;

            if (newXp >= newMaxXp) {
                newXp = newXp - newMaxXp;
                newLevel += 1;
                newMaxXp = Math.floor(newMaxXp * 1.2);
            }

            // Simple ELO adjustment
            const eloChange = result === 'win' ? 25 : -15;
            const newRanking = Math.max(0, prev.ranking + eloChange);

            const newHistoryItem: MatchHistoryItem = {
                id: Date.now(),
                opponent: opponentName,
                location: location,
                date: new Date().toLocaleDateString(),
                result: result === 'win' ? 'W' : 'L',
                score: result === 'win' ? '6-4 6-3' : '4-6 5-7' // Dummy score
            };

            const newState = {
                ...prev,
                wins: newWins,
                streak: newStreak,
                xp: newXp,
                playerLevel: newLevel,
                maxXp: newMaxXp,
                ranking: newRanking,
                matchHistory: [newHistoryItem, ...(prev.matchHistory || [])]
            };

            // Sync with Supabase
            if (prev.isAuthenticated) {
                supabase.auth.updateUser({
                    data: {
                        wins: newState.wins,
                        streak: newState.streak,
                        xp: newState.xp,
                        playerLevel: newState.playerLevel,
                        ranking: newState.ranking,
                        // Not syncing history to metadata to avoid size limits, usually this goes to a real DB table
                    }
                });
            }

            return newState;
        });
    };

    return (
        <UserContext.Provider value={{ user, updateUser, addXp, togglePremium, toggleAdmin, recordMatchResult }}>
            {children}
        </UserContext.Provider>
    );
};

export const useUser = () => useContext(UserContext);