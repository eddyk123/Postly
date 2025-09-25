import './styles/App.css'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./pages/AuthContext";
import Home from "./pages/Home"
import Navbar from './pages/Navbar';
import Register from './pages/Register';
import Login from './pages/Login';
import Profile from './pages/Profile';

function App() {

  return (
    <div className = "App">
  <AuthProvider>
   <BrowserRouter>
   <Routes>
    
     <Route path="/" element={<Navbar />}> 
       <Route index element={<Home />} />
       <Route path="login" element={<Login />} />
       <Route path="register" element={<Register />} />
       <Route path="profile" element={<Profile />}/>
     </Route>
   </Routes>
   </BrowserRouter> 
   </AuthProvider>
   </div>
  )
}

export default App