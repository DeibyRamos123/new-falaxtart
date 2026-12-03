import React from "react"
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import { Navigation } from "./components/layout/Navigation"
import { Home } from "./pages/Home"
import { IndexPage } from "./pages/IndexPage"
import { Profile } from "./pages/Profile"
import { PublicationFormPage } from "./pages/PublicationFormPage"
import { UpdatePublication } from "./features/publications/components/UpdatePublication"
import { AuthProvider } from "./features/auth/authContext"
import { Notifications } from "./pages/Notifications"
import { FollowList } from "./pages/FollowList"
import { ForgotPassword } from "./pages/ForgotPassword"
import { ResetPassword } from "./pages/ResetPassword"
import { ControlPanel } from "./pages/ControlPanel"
import ProtectedRoute from "./features/auth/components/ProtectedRoute"
import AccountSettings from "./features/settings/components/AccountSettings"
import SecuritySettings from "./features/settings/components/SecuritySettings"
import PrivacySettings from "./features/settings/components/PrivacySettings"
import SettingsLayout from "./features/settings/components/SettingsLayout"
import { SearchPage } from "./pages/SearchPage"

function App() {

  return (
    <AuthProvider>
      <BrowserRouter>
        <Navigation />
        <Routes>
          <Route path="/" element={<Navigate to="/indexpage" />} />
          <Route path="/indexpage" element={<IndexPage />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password/:uid/:token" element={<ResetPassword />} />
          <Route path="/profile/:username" element={<Profile />} />
          <Route path="/home" element={<Home />} />
          <Route path="/upload-publication" element={<PublicationFormPage />} />
          <Route path="/update-publication/:id" element={<UpdatePublication />} />
          <Route path="/profile/:username/follows/:tab" element={<FollowList />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/settings" element={<ProtectedRoute><SettingsLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="account" replace />} />
            <Route path="account" element={<AccountSettings />} />
            <Route path="security" element={<SecuritySettings />} />
            <Route path="privacy" element={<PrivacySettings />} />
          </Route>
          <Route
            path="/control-panel"
            element={<ProtectedRoute roles={['staff', 'admin']}><ControlPanel /></ProtectedRoute>}
          />
          <Route path="/search" element={<SearchPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
