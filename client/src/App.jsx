import React from "react"
import {BrowserRouter, Routes, Route, Navigate} from 'react-router-dom'

import { Navigation } from "./components/layout/Navigation"
import { Home } from "./pages/Home"
import { IndexPage } from "./pages/IndexPage"
import { Profile } from "./pages/Profile"
import { PublicationFormPage } from "./pages/PublicationFormPage"
import { UpdatePublication } from "./features/publications/components/UpdatePublication"
import { AuthProvider } from "./features/auth/authContext"

function App() {

  return (
    <AuthProvider>
      <BrowserRouter>
      <Navigation/>
          <Routes>
            <Route path="/" element={<Navigate to="/indexpage" />}/>
            <Route path="/indexpage" element={<IndexPage />}/>
            <Route path="/profile/:username" element={<Profile />} />
            <Route path="/home" element={<Home />}/>
            <Route path="/upload-publication" element={<PublicationFormPage/>}/>
            <Route path="/update-publication/:id" element={<UpdatePublication/>} />
          </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
