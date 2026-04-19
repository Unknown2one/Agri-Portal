import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { LanguageProvider } from './context/LanguageContext';
import { supabase } from './services/supabase';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import MapPage from './pages/MapPage';
import LogsPage from './pages/LogsPage';
import MarketPage from './pages/MarketPage';
import AdminPage from './pages/AdminPage';
import Login from './pages/Login';
import './index.css';

const queryClient = new QueryClient();

function App() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) return null;

  return (
    <LanguageProvider>
      <QueryClientProvider client={queryClient}>
        <Router>
          <Routes>
            {/* Public Route */}
            <Route 
              path="/login" 
              element={!session ? <Login /> : <Navigate to="/" />} 
            />

            {/* Protected Routes inside Layout */}
            {session ? (
              <Route element={<Layout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/map" element={<MapPage />} />
                <Route path="/logs" element={<LogsPage />} />
                <Route path="/market" element={<MarketPage />} />
                <Route path="/admin" element={<AdminPage />} />
              </Route>
            ) : (
              <Route path="*" element={<Navigate to="/login" />} />
            )}
          </Routes>
        </Router>
      </QueryClientProvider>
    </LanguageProvider>
  );
}

export default App;
