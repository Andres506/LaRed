import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface AdPlacements {
    sidebar: boolean;
    dashboard: boolean;
}

interface AdContextType {
    adsEnabled: boolean;
    placements: AdPlacements;
    toggleAds: () => void;
    togglePlacement: (placement: keyof AdPlacements) => void;
}

const defaultPlacements: AdPlacements = {
    sidebar: true,
    dashboard: true
};

const AdContext = createContext<AdContextType>({
    adsEnabled: true,
    placements: defaultPlacements,
    toggleAds: () => {},
    togglePlacement: () => {}
});

export const AdProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [adsEnabled, setAdsEnabled] = useState<boolean>(true);
    const [placements, setPlacements] = useState<AdPlacements>(defaultPlacements);

    // Load settings from localStorage
    useEffect(() => {
        const storedEnabled = localStorage.getItem('adsEnabled');
        if (storedEnabled !== null) {
            setAdsEnabled(JSON.parse(storedEnabled));
        }
        
        const storedPlacements = localStorage.getItem('adPlacements');
        if (storedPlacements !== null) {
            setPlacements(JSON.parse(storedPlacements));
        }
    }, []);

    const toggleAds = () => {
        setAdsEnabled(prev => {
            const newValue = !prev;
            localStorage.setItem('adsEnabled', JSON.stringify(newValue));
            return newValue;
        });
    };

    const togglePlacement = (placement: keyof AdPlacements) => {
        setPlacements(prev => {
            const newPlacements = { ...prev, [placement]: !prev[placement] };
            localStorage.setItem('adPlacements', JSON.stringify(newPlacements));
            return newPlacements;
        });
    };

    return (
        <AdContext.Provider value={{ adsEnabled, placements, toggleAds, togglePlacement }}>
            {children}
        </AdContext.Provider>
    );
};

export const useAds = () => useContext(AdContext);
