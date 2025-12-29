import Header from './component/Header'
import HomeCard from './component/HomeCard'
import Blog from './component/Blog'
import './App.css'
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import BlogPostDetail from './component/BlogById';
import CreateAuthorForm from "./component/AddUser"
import Login from './component/LoginPage';
import CreateBlogForm from './component/NewBlog'
import AdminRoute from './component/AdminRoute'; 
import { AuthCheck } from './component/AuthCheck';
import Profile from './component/Profile';
import AuthorsList from './component/AuthorsList';
import AuthorPublicProfile from './component/AuthorPublicProfile';
import Footer from './component/Footer';


function App() {
  return (
    // CHANGE 1: Removed 'px-24'. Added 'flex flex-col' to handle sticky footer.
    <div className="min-h-screen bg-gray-50 flex flex-col">
      
      {/* 1. Header */}
      <Header />

      {/* CHANGE 2: Added 'flex-grow'. This pushes the footer to the bottom if content is short. */}
      {/* The 'px-24' was essentially moved here implicitly by the max-w-7xl constraint */}
      <main className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-20 grow">
        <Routes>
          
          {/* 2. HOME ROUTE */}
          <Route path="/" element={
            <>
              <HomeCard />
              <Blog />
              
              {/* Optional: Add back your Welcome/Add Blog logic here if needed */}
              
            </>
          } />

          {/* 3. OTHER ROUTES */}
          <Route path="/blog/:id" element={<BlogPostDetail />} />
          <Route path="/register" element={<CreateAuthorForm />} />
          <Route path="/login" element={<Login />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/authors" element={<AuthorsList />} />
          <Route path='/author/:id' element={<AuthorPublicProfile />} />
          
          <Route 
            path="/profile" 
            element={
              <AuthCheck fallback={<Navigate to="/login" replace />}>
                <Profile />
              </AuthCheck>
            } 
          />
          
          <Route 
            path="/new-blog" 
            element={
              <AdminRoute>
                <CreateBlogForm/>
              </AdminRoute>
            } 
          />
        
        </Routes>
      </main>

      {/* 4. Footer - Now sits outside the padded main area */}
      <Footer />
    </div>
  )
}

export default App