import React, { createContext, useContext, useState, ReactNode, useMemo } from 'react';
import { useLanguage } from './LanguageContext';

export interface LeaderboardUser {
    id: string;
    name: string;
    avatar: string;
    ranking: number; // ELO
    trend: 'up' | 'down' | 'neutral';
    wins: number;
}

export interface Achievement {
    id: string;
    title: string;
    description: string;
    icon: string;
    xpReward: number;
}

// Static data (Icon and XP are the same for all languages)
const ACHIEVEMENT_META: Record<string, { icon: string; xpReward: number }> = {
    'first-win': { icon: 'trophy', xpReward: 100 },
    'streak-3': { icon: 'local_fire_department', xpReward: 300 },
    'profile-complete': { icon: 'badge', xpReward: 50 },
    'social-butterfly': { icon: 'group', xpReward: 200 },
    'early-bird': { icon: 'wb_sunny', xpReward: 150 },
    'market-seller': { icon: 'storefront', xpReward: 100 },
    'sniper': { icon: 'gps_fixed', xpReward: 500 },
};

// Translations
const ACHIEVEMENT_TRANSLATIONS = {
    en: {
        'first-win': { title: 'First Blood', description: 'Win your first match' },
        'streak-3': { title: 'On Fire', description: 'Win 3 matches in a row' },
        'profile-complete': { title: 'Identity', description: 'Complete your profile setup' },
        'social-butterfly': { title: 'Social Butterfly', description: 'Play with 5 different partners' },
        'early-bird': { title: 'Early Bird', description: 'Play a match before 9 AM' },
        'market-seller': { title: 'Entrepreneur', description: 'List an item on the marketplace' },
        'sniper': { title: 'Sniper', description: 'Win a match without losing a set' },
    },
    es: {
        'first-win': { title: 'Primera Victoria', description: 'Gana tu primer partido' },
        'streak-3': { title: 'En Racha', description: 'Gana 3 partidos seguidos' },
        'profile-complete': { title: 'Identidad', description: 'Completa la configuración de tu perfil' },
        'social-butterfly': { title: 'Sociable', description: 'Juega con 5 compañeros diferentes' },
        'early-bird': { title: 'Madrugador', description: 'Juega un partido antes de las 9 AM' },
        'market-seller': { title: 'Emprendedor', description: 'Publica un artículo en la tienda' },
        'sniper': { title: 'Francotirador', description: 'Gana un partido sin perder un set' },
    }
};

const MOCK_LEADERBOARD: LeaderboardUser[] = [
    { id: '1', name: 'Ale Galán', avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBFuvgTjUGu5Op4rQyPdJ58HkJJ6PiBY3tAxpbHFitEdwb69u93Lc6nbYzjoTPDDZl6pVZdzEFByKIHpMMd3VEPWfgTPT3hbza-wgf6HrLGcY-I9xWgA0OqnVMoVW0L8S_tnqwGWQUsI_J-AiIFgrZxSR-TQJV2VXzVXmBomtryxeNh_kVpHWqUieC_5EWAHsv3ErU9RUDSjFkrDJRKBvQSXQRVCh9PU4jzqIUpefVAZocomQ0wae_nIiblx6KZpreZXEdZkEd-KH-J', ranking: 2800, trend: 'up', wins: 45 },
    { id: '2', name: 'Juan Lebrón', avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAt9q0k8l82y5ahmSEiNG3XUr_oSP224qS1bQ0NdqHq8XSdgX5DzJQBYfuLLugUgm3g7yjNtUcNPP80sYVaWuZ2rslHOjnjnMA5f0MyqzrkmsD8n3IZFiE5AooX-aghDDj9S3RvNb23uAzQNJR6PE6jPxDQT012X8aChjBTPw6jkAyJlMmJmjSUy1Q5hzCuGIDdk6llTdxwDfvo7F7sdcHCK_Ri5uu1gTwU2VCrYFl3UpmRCiso60eUgxYKaZyOC2i8zeJCMY9uvu8z', ranking: 2750, trend: 'neutral', wins: 42 },
    { id: '3', name: 'Paquito Navarro', avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDXNyyYzDdtL7zEj4Khk69Set3cNZiIf16GKo57N5mE6ypMPZG3VzawA9d7MEjVsrpXC_rv28Z4YXir7794jMYWBg6GTy2g7C5CpbbrWnJB6W256Pf58hlJxBiJiQHUuTtXUISKc0WH0s08XJ4IrwO6qvkTgiRXF5HtumkSjebnmVPgBj3EdmIeyorgo-rwkldzGGQqrP0qsVUJR2xoYYa7zuAwnCjvprvbmr2l1L7X_ll74OcHMStx6OgxWaGnGRwLGkAzERaGaFJu', ranking: 2600, trend: 'down', wins: 38 },
    { id: '4', name: 'Arturo Coello', avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD2RcD0tNe0hh68XYw5ZAUGmXeBobY7SWREj63j1otHbIJ_l528FCNuSfWN0_oCJ7GPKXxmpZMrneeLdwV0-mP31lGRie27u2Ucf0wKZ0ROFvamCetjjQxi-uxY2uuBWfkH2tcJcJPXDt-lU7CN6ikN_r1W4qRG1fCS8FEvYw_9iJ-8-Lp5U_cFnAGhFFDqF_ZcOiK6Kj8MK5nSD_b59vGhrnyGYQ8b_DuO5pmqGC2d3K2lWh2A2OxRpm_re4kCAwGkl6ypxr1vMSra', ranking: 2550, trend: 'up', wins: 35 },
    { id: '5', name: 'Martin Di Nenno', avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDmOgJawq4JCMMP_GUvLNDVE-CorryKvjCdfOphPtx373Kh9l6XpVHHb_zenTwetm3HuyeJCaVT06Dg42K4bQXRtq2czMqRsxUcNjKvluuB-40JGCWfRFZ_jhL4Z0hhRBhcs0lWBDeJuetXdKxxFl0ekubHlMMO3V3j7BY2JegHMG5KNQYX2qCmVf54VIfg_9Mq_7TjKf54aseSXYNHqqJosLmYOls-FC142286stHVlZW23EXGVwLajnm-yBNWdILLPJ5mX3x9Irei', ranking: 2400, trend: 'up', wins: 30 },
];

interface GamificationContextType {
    leaderboard: LeaderboardUser[];
    achievements: Achievement[];
    getRank: (elo: number) => number;
}

const GamificationContext = createContext<GamificationContextType>({
    leaderboard: MOCK_LEADERBOARD,
    achievements: [],
    getRank: () => 0
});

export const GamificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const { language } = useLanguage();
    
    // In a real app, we would merge the current user into this list and sort dynamically
    const leaderboard = MOCK_LEADERBOARD;

    const achievements = useMemo(() => {
        const langCode = language === 'es' ? 'es' : 'en';
        return Object.entries(ACHIEVEMENT_META).map(([id, meta]) => {
            const texts = ACHIEVEMENT_TRANSLATIONS[langCode][id as keyof typeof ACHIEVEMENT_TRANSLATIONS['en']];
            return {
                id,
                ...meta,
                ...texts
            };
        });
    }, [language]);

    const getRank = (elo: number) => {
        // Simple logic to determine rank based on ELO relative to mock data
        // For simplicity, we just check where they fit in the static list
        const allElos = [...leaderboard.map(u => u.ranking), elo].sort((a, b) => b - a);
        return allElos.indexOf(elo) + 1;
    };

    return (
        <GamificationContext.Provider value={{ leaderboard, achievements, getRank }}>
            {children}
        </GamificationContext.Provider>
    );
};

export const useGamification = () => useContext(GamificationContext);