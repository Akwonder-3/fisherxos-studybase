import {} from 'react';
import { motion } from 'framer-motion';

const Dashboard = () => {
  return (
    <div className="max-w-6xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <h1 className="text-3xl font-bold text-slate-800">Welcome back, Scholar!</h1>
        <p className="text-slate-600">Ready to crush your nursing exams today?</p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Quick Stats */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 text-sm font-medium uppercase">Study Hours</h3>
          <p className="text-2xl font-bold text-slate-800">12.5 hrs</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 text-sm font-medium uppercase">Avg Score</h3>
          <p className="text-2xl font-bold text-slate-800">84%</p>
        </div>
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-slate-500 text-sm font-medium uppercase">Exams Taken</h3>
          <p className="text-2xl font-bold text-slate-800">18</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
