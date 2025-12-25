import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Product {
    id: number;
    title: string;
    price: number;
    category: 'rackets' | 'shoes' | 'apparel' | 'accessories';
    condition: 'new' | 'like-new' | 'used';
    images: string[];
    description: string;
    sellerName: string;
    sellerAvatar: string;
    phoneNumber: string;
    location: string;
    date: string;
    status: 'available' | 'sold';
}

const INITIAL_PRODUCTS: Product[] = [
    {
        id: 1,
        title: "Bullpadel Vertex 03 2024",
        price: 90000,
        category: 'rackets',
        condition: 'like-new',
        images: ["https://lh3.googleusercontent.com/aida-public/AB6AXuD8qQFcES6M4L0GyemXSilpK0zHh2GwpIaXmTBg-jnY9zDeFoxRj8iK5wOxhhyjEEdotNKdxXfPbWoWsrZ4otOWI7wcL9i_W-RGhmKWkxSYM1FR2n3GotYkMRXqr1ivhTIOniZvOvtrVX691D77ua4q6IppKYbBM2v5EezXjEhQIAIQWYhBzX6NZtOC_cGLM0hn6d5pEAcrLg2QL8SMNKNfytfdApsx20Da2SBvl1SCWL5RlpwlaAZL3FPIXT_AiGGcrbiGvsJGOdYb"],
        description: "Solo usada en 2 mejengas. La vendo porque no me hago a ella. Está impecable, sin rasguños.",
        sellerName: "Carlos M.",
        sellerAvatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuBFuvgTjUGu5Op4rQyPdJ58HkJJ6PiBY3tAxpbHFitEdwb69u93Lc6nbYzjoTPDDZl6pVZdzEFByKIHpMMd3VEPWfgTPT3hbza-wgf6HrLGcY-I9xWgA0OqnVMoVW0L8S_tnqwGWQUsI_J-AiIFgrZxSR-TQJV2VXzVXmBomtryxeNh_kVpHWqUieC_5EWAHsv3ErU9RUDSjFkrDJRKBvQSXQRVCh9PU4jzqIUpefVAZocomQ0wae_nIiblx6KZpreZXEdZkEd-KH-J",
        phoneNumber: "600123456",
        location: "Escazú",
        date: "2h ago",
        status: 'available'
    },
    {
        id: 2,
        title: "Nox AT10 Genius Arena",
        price: 65000,
        category: 'rackets',
        condition: 'used',
        images: ["https://lh3.googleusercontent.com/aida-public/AB6AXuD2RcD0tNe0hh68XYw5ZAUGmXeBobY7SWREj63j1otHbIJ_l528FCNuSfWN0_oCJ7GPKXxmpZMrneeLdwV0-mP31lGRie27u2Ucf0wKZ0ROFvamCetjjQxi-uxY2uuBWfkH2tcJcJPXDt-lU7CN6ikN_r1W4qRG1fCS8FEvYw_9iJ-8-Lp5U_cFnAGhFFDqF_ZcOiK6Kj8MK5nSD_b59vGhrnyGYQ8b_DuO5pmqGC2d3K2lWh2A2OxRpm_re4kCAwGkl6ypxr1vMSra"],
        description: "Tiene algunos roces típicos del juego pero la estructura está perfecta. Grip nuevo.",
        sellerName: "Ana R.",
        sellerAvatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDXNyyYzDdtL7zEj4Khk69Set3cNZiIf16GKo57N5mE6ypMPZG3VzawA9d7MEjVsrpXC_rv28Z4YXir7794jMYWBg6GTy2g7C5CpbbrWnJB6W256Pf58hlJxBiJiQHUuTtXUISKc0WH0s08XJ4IrwO6qvkTgiRXF5HtumkSjebnmVPgBj3EdmIeyorgo-rwkldzGGQqrP0qsVUJR2xoYYa7zuAwnCjvprvbmr2l1L7X_ll74OcHMStx6OgxWaGnGRwLGkAzERaGaFJu",
        phoneNumber: "600654321",
        location: "Heredia",
        date: "5h ago",
        status: 'available'
    },
    {
        id: 3,
        title: "Asics Gel Padel Pro 5",
        price: 25000,
        category: 'shoes',
        condition: 'new',
        images: ["https://lh3.googleusercontent.com/aida-public/AB6AXuD4WifQnUNpT22Or0cnbCPYAmexBf1FAGDr_lpx70s24G_Irgk0-nVEQRGeu7mRTESGEmxQqIvlO_dKrIyaMXN7sGrcWmccRXtEvjCp2qO1TYAuC2Urdb6vRYNH1ZfM6rAuPzx3VGWORUm592botPUZM3CRDDPPPVjBIZLIsb8tBibgCr_0A31YzavEUO8rL131-dn3cHeIbhzohonRRM0tDTIAXCoIM1RtzHa3xXd7qtL1Q75sDC8SHOdJPNFp9iep2gxeO41QbiHc"],
        description: "Talla 43. Nuevas en caja, fue un regalo y no me valen.",
        sellerName: "David B.",
        sellerAvatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuAt9q0k8l82y5ahmSEiNG3XUr_oSP224qS1bQ0NdqHq8XSdgX5DzJQBYfuLLugUgm3g7yjNtUcNPP80sYVaWuZ2rslHOjnjnMA5f0MyqzrkmsD8n3IZFiE5AooX-aghDDj9S3RvNb23uAzQNJR6PE6jPxDQT012X8aChjBTPw6jkAyJlMmJmjSUy1Q5hzCuGIDdk6llTdxwDfvo7F7sdcHCK_Ri5uu1gTwU2VCrYFl3UpmRCiso60eUgxYKaZyOC2i8zeJCMY9uvu8z",
        phoneNumber: "600987654",
        location: "Alajuela",
        date: "1d ago",
        status: 'available'
    },
    {
        id: 4,
        title: "Paletero Adidas Multigame",
        price: 15000,
        category: 'accessories',
        condition: 'used',
        images: ["https://lh3.googleusercontent.com/aida-public/AB6AXuBFU3cutVL9q5WI1KfYrLI4tW1EteQqNHmVaDeL6DYcM-SQy8tCkCbhh3DGKGfl40bodlGV8WTCwfow6YFeHLznYHFFXwG_VhBNo_D00hcNZ-8tbem1137JsMJ3sZu7x88oSEb2n4GBg17HJwx60i372EUQ9T_nCemkgMnjKHrgM_PFkqKpC-TZHJfvBRDRf_n3759BXD7EWwwNWJCfSzcGLwblnzKLtL7oQTSuCPPA7ibqUMKbr8Ofuv51tsnUdHFRapPzrqKT9ilQ"],
        description: "Cabe de todo. Cremalleras perfectas. Un poco sucio por fuera pero se limpia fácil.",
        sellerName: "Alex",
        sellerAvatar: "https://lh3.googleusercontent.com/aida-public/AB6AXuDmOgJawq4JCMMP_GUvLNDVE-CorryKvjCdfOphPtx373Kh9l6XpVHHb_zenTwetm3HuyeJCaVT06Dg42K4bQXRtq2czMqRsxUcNjKvluuB-40JGCWfRFZ_jhL4Z0hhRBhcs0lWBDeJuetXdKxxFl0ekubHlMMO3V3j7BY2JegHMG5KNQYX2qCmVf54VIfg_9Mq_7TjKf54aseSXYNHqqJosLmYOls-FC142286stHVlZW23EXGVwLajnm-yBNWdILLPJ5mX3x9Irei",
        phoneNumber: "600111222",
        location: "Santa Ana",
        date: "2d ago",
        status: 'available'
    }
];

const MarketContext = createContext<{
    products: Product[];
    addProduct: (product: Omit<Product, 'id' | 'date' | 'status'>) => void;
    markAsSold: (id: number) => void;
}>({
    products: INITIAL_PRODUCTS,
    addProduct: () => {},
    markAsSold: () => {}
});

export const MarketProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);

    const addProduct = (newProduct: Omit<Product, 'id' | 'date' | 'status'>) => {
        const product: Product = {
            ...newProduct,
            id: Date.now(),
            date: "Just now",
            status: 'available'
        };
        setProducts([product, ...products]);
    };

    const markAsSold = (id: number) => {
        setProducts(prev => prev.map(p => 
            p.id === id ? { ...p, status: 'sold' as const } : p
        ));
    };

    return (
        <MarketContext.Provider value={{ products, addProduct, markAsSold }}>
            {children}
        </MarketContext.Provider>
    );
};

export const useMarket = () => useContext(MarketContext);