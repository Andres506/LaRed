import React from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from './pages/Landing';
import { AuthPage } from './pages/Auth';
import { ProfileSetup } from './pages/Setup';
import { Dashboard } from './pages/Dashboard';
import { FindMatch } from './pages/FindMatch';
import { Profile } from './pages/Profile';
import { Marketplace } from './pages/Marketplace';
import { SettingsPage } from './pages/Settings';
import { LeaderboardPage } from './pages/Leaderboard';
import { PozoPage } from './pages/Pozo';
import { AboutPage, PrivacyPage, TermsPage, FAQPage } from './pages/InfoPages';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { UserProvider, useUser } from './contexts/UserContext';
import { MarketProvider } from './contexts/MarketContext';
import { MatchProvider } from './contexts/MatchContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { AdProvider } from './contexts/AdContext';
import { GamificationProvider } from './contexts/GamificationContext';
import { PozoProvider } from './contexts/PozoContext';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { user } = useUser();
    // In a real app we might want to wait for auth check to complete, 
    // but here we rely on the state being fast enough or defaulting safe.
    if (!user.isAuthenticated) {
        return <Navigate to="/auth?mode=login" replace />;
    }
    return <>{children}</>;
};

const App: React.FC = () => {
    return (
        <ThemeProvider>
            <LanguageProvider>
                <UserProvider>
                    <NotificationProvider>
                        <AdProvider>
                            <GamificationProvider>
                                <PozoProvider>
                                    <MarketProvider>
                                        <MatchProvider>
                                            <HashRouter>
                                                <Routes>
                                                    {/* Public Routes */}
                                                    <Route path="/" element={<LandingPage />} />
                                                    <Route path="/auth" element={<AuthPage />} />
                                                    <Route path="/about" element={<AboutPage />} />
                                                    <Route path="/privacy" element={<PrivacyPage />} />
                                                    <Route path="/terms" element={<TermsPage />} />
                                                    <Route path="/faq" element={<FAQPage />} />
                                                    <Route path="/market" element={<Marketplace />} />

                                                    {/* Protected Routes */}
                                                    <Route path="/setup" element={<ProtectedRoute><ProfileSetup /></ProtectedRoute>} />
                                                    <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
                                                    <Route path="/find-match" element={<ProtectedRoute><FindMatch /></ProtectedRoute>} />
                                                    <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                                                    <Route path="/leaderboard" element={<ProtectedRoute><LeaderboardPage /></ProtectedRoute>} />
                                                    <Route path="/pozo" element={<ProtectedRoute><PozoPage /></ProtectedRoute>} />
                                                    <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
                                                </Routes>
                                            </HashRouter>
                                        </MatchProvider>
                                    </MarketProvider>
                                </PozoProvider>
                            </GamificationProvider>
                        </AdProvider>
                    </NotificationProvider>
                </UserProvider>
            </LanguageProvider>
        </ThemeProvider>
    );
};

export default App;