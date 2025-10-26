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
import EditProfile from './pages/EditProfile';
import Settings from './pages/Setttings';
import MyContracts from './pages/MyContracts';
import ContractDetail from './pages/ContractDetail';
import ReviewsBrowse from "./pages/ReviewsBrowse";
import ReviewsUser from "./pages/ReviewsUser";
import ReviewAdd from "./pages/ReviewAdd";
import AdminShell from "./pages/AdminShell";
import AdministrationPanel from "./pages/AdministrationPanel";
import AdminTasks from "./pages/AdminTasks";
import AdminReviews from "./pages/AdminReviews";
import AdminUsers from "./pages/AdminUsers";
import NotFound from "./pages/NotFound";
<<<<<<< Updated upstream
=======
import RequireAuth from "./pages/RequireAuth";
import RequireSuperUser from "./pages/RequireSuperUser";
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
       <Route path="profile" element={<EditProfile />}/>
       <Route path="settings" element={<Settings />}/>
       <Route path="contracts" element={<MyContracts />} />
       <Route path="contracts/:id" element={<ContractDetail />} />
       <Route path="reviews" element={<ReviewsBrowse />} />
       <Route path="reviews/user/:username" element={<ReviewsUser />} />
       <Route path="reviews/add" element={<ReviewAdd />} />
<<<<<<< Updated upstream

       <Route path="admin" element={<AdminShell />}>
          <Route path="panel" element={<AdministrationPanel />} />
          <Route path="tasks" element={<AdminTasks />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="users" element={<AdminUsers />} />
       </Route>
=======
        <Route path="admin" element={
          <RequireSuperUser>
            <AdminShell />
          </RequireSuperUser>
        }
      >
        <Route path="panel" element={<AdministrationPanel />} />
        <Route path="tasks" element={<AdminTasks />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="users" element={<AdminUsers />} />
      </Route>
>>>>>>> Stashed changes
       <Route path="*" element={<NotFound />} />
     </Route>
   </Routes>
   </BrowserRouter> 
   </AuthProvider>
   </div>
  )
}

export default App
