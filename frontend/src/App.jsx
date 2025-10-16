import './styles/App.css'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./pages/AuthContext";
import Home from "./pages/Home"
import Navbar from './pages/Navbar';
import Register from './pages/Register';
import Login from './pages/Login'
import Tasks from './pages/BrowseTasks'
import PostTask from './pages/PostTask'
import MyTasks from './pages/MyTasks'
import Profile from './pages/Profile';
import ReviewsBrowse from "./pages/ReviewsBrowse";
import ReviewAdd from "./pages/ReviewAdd";
import AdminShell from "./pages/AdminShell";
import AdministrationPanel from "./pages/AdministrationPanel";
<<<<<<< Updated upstream
import AdminJobs from "./pages/AdminJobs";      
import AdminReviews from "./pages/AdminReviews";  
import AdminUsers from "./pages/AdminUsers";  
=======
import AdminJobs from "./pages/AdminJobs";
import AdminReviews from "./pages/AdminReviews";
import AdminUsers from "./pages/AdminUsers";
>>>>>>> Stashed changes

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
       <Route path="tasks" element={<Tasks />} /> 
       <Route path="post-task" element={<PostTask />} />
       <Route path="my-tasks" element={<MyTasks />} />
       <Route path="profile" element={<Profile />}/>
       <Route path="reviews" element={<ReviewsBrowse />} />
       <Route path="reviews/add" element={<ReviewAdd />} />

       <Route path="admin" element={<AdminShell />}>
          <Route path="panel" element={<AdministrationPanel />} />
          <Route path="jobs" element={<AdminJobs />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="users" element={<AdminUsers />} />
       </Route>
     </Route>
   </Routes>
   </BrowserRouter> 
   </AuthProvider>
   </div>
  )
}

export default App
