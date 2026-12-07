import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { LanguageProvider } from './context/LanguageContext';
import { RootLayout } from './components/layout/RootLayout';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { AwarenessPage } from './pages/AwarenessPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { DiseaseLibraryPage } from './pages/DiseaseLibraryPage';
import { DiseaseDetailPage } from './pages/DiseaseDetailPage';
import { CareAndMedicinesPage } from './pages/CareAndMedicinesPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { SymptomCheckerPage } from './pages/SymptomCheckerPage';
import { AssessmentResultPage } from './pages/AssessmentResultPage';
import { FacilityFinderPage } from './pages/FacilityFinderPage';
import { UserDashboardPage } from './pages/UserDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';

export const App: React.FC = () => {
  return (
    <LanguageProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<RootLayout />}>
              <Route index element={<HomePage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="awareness" element={<AwarenessPage />} />
              <Route path="awareness/:slug" element={<ArticleDetailPage />} />
              <Route path="library" element={<DiseaseLibraryPage />} />
              <Route path="library/:id" element={<DiseaseDetailPage />} />
              <Route path="care" element={<CareAndMedicinesPage />} />
              <Route path="checker" element={<SymptomCheckerPage />} />
              <Route path="checker/results" element={<AssessmentResultPage />} />
              <Route path="facilities" element={<FacilityFinderPage />} />
              <Route
                path="dashboard"
                element={
                  <ProtectedRoute>
                    <UserDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route path="admin" element={<AdminDashboardPage />} />
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </LanguageProvider>
  );
};

export default App;
