import { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import { 
  BookOpen, 
  GraduationCap, 
  LayoutDashboard,
  FlaskConical, 
  Clock, 
  UserCircle 
} from 'lucide-react';
import StudyBuddy from './components/StudyBuddy';

// Components (to be created)
import Dashboard from './pages/Dashboard';
import ExamSimulator from './pages/ExamSimulator';
import ResearchLab from './pages/ResearchLab';
import StudySpace from './pages/StudySpace';
import Profile from './pages/Profile';

function App() {
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 flex">
        {/* Sidebar */}
        <aside className={`bg-indigo-900 text-white w-64 space-y-6 py-7 px-2 absolute inset-y-0 left-0 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:relative md:translate-x-0 transition duration-200 ease-in-out z-20`}>
          <div className="flex items-center space-x-2 px-4 mb-10">
            <GraduationCap className="h-8 w-8 text-indigo-400" />
            <span className="text-2xl font-extrabold">StudyBase</span>
          </div>

          <nav className="space-y-1">
            <Link to="/" className="flex items-center space-x-3 py-2.5 px-4 rounded transition duration-200 hover:bg-indigo-800 hover:text-white">
              <LayoutDashboard size={20} />
              <span>Dashboard</span>
            </Link>
            <Link to="/exam" className="flex items-center space-x-3 py-2.5 px-4 rounded transition duration-200 hover:bg-indigo-800 hover:text-white">
              <BookOpen size={20} />
              <span>Exam Simulator</span>
            </Link>
            <Link to="/lab" className="flex items-center space-x-3 py-2.5 px-4 rounded transition duration-200 hover:bg-indigo-800 hover:text-white">
              <FlaskConical size={20} />
              <span>Research Lab</span>
            </Link>
            <Link to="/space" className="flex items-center space-x-3 py-2.5 px-4 rounded transition duration-200 hover:bg-indigo-800 hover:text-white">
              <Clock size={20} />
              <span>Study Space</span>
            </Link>
            <Link to="/profile" className="flex items-center space-x-3 py-2.5 px-4 rounded transition duration-200 hover:bg-indigo-800 hover:text-white">
              <UserCircle size={20} />
              <span>Profile</span>
            </Link>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <header className="bg-white shadow-sm h-16 flex items-center justify-between px-6 md:hidden">
             <button onClick={() => setSidebarOpen(!isSidebarOpen)}>
               <LayoutDashboard size={24} className="text-indigo-900" />
             </button>
             <span className="font-bold text-indigo-900">StudyBase</span>
             <div className="w-6"></div>
          </header>
          
            <StudyBuddy />

          <div className="p-6">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/exam" element={<ExamSimulator />} />
              <Route path="/lab" element={<ResearchLab />} />
              <Route path="/space" element={<StudySpace />} />
              <Route path="/profile" element={<Profile />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  );
}

export default App;
