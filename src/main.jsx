import { createRoot } from 'react-dom/client'
import './index.css'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import Login from './components/Login.jsx'
import Register from './components/Register.jsx'
import Conversation from './components/Conversation.jsx'

createRoot(document.getElementById('root')).render(
    <BrowserRouter>
    <Routes>
      <Route path="*" element={<Navigate to="/conversation" replace/>}/>
      <Route path="login" element={<Login/>}/>
      <Route path="register" element={<Register/>}/>
      <Route path="conversation" element={<Conversation/>}/>
    </Routes>
    </BrowserRouter>
)
