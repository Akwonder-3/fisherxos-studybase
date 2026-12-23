import {} from 'react';
import { User, Mail, GraduationCap, Settings } from 'lucide-react';

const Profile = () => {
  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">My Profile</h1>
      
      <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-8">
        <div className="flex flex-col items-center mb-10">
          <div className="w-24 h-24 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 mb-4">
            <User size={48} />
          </div>
          <h2 className="text-2xl font-bold text-slate-800">John Doe</h2>
          <p className="text-slate-500">Nursing Student - Year 3</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-6">
            <h3 className="font-bold text-slate-800 border-b pb-2">Contact Information</h3>
            <div className="flex items-center space-x-3 text-slate-600">
               <Mail size={18} />
               <span>john.doe@example.edu</span>
            </div>
          </div>
          <div className="space-y-6">
            <h3 className="font-bold text-slate-800 border-b pb-2">Academic Details</h3>
            <div className="flex items-center space-x-3 text-slate-600">
               <GraduationCap size={18} />
               <span>Bachelor of Science in Nursing</span>
            </div>
          </div>
        </div>

        <div className="mt-12 flex justify-end">
           <button className="flex items-center space-x-2 bg-slate-100 text-slate-700 px-6 py-2 rounded-lg font-medium hover:bg-slate-200 transition">
              <Settings size={18} />
              <span>Settings</span>
           </button>
        </div>
      </div>
    </div>
  );
};

export default Profile;
