import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronRight, Sparkles } from 'lucide-react';

const StudyBuddy = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 1500);
    return () => clearTimeout(timer);
  }, []);

  const tourSteps = [
    {
      title: "Hey! I'm your Study Buddy",
      content: "I'll help you navigate StudyBase and get the best grades possible!",
      button: "Show me around"
    },
    {
      title: "Exam Simulator",
      content: "Use Pasco Mode to practice with real past questions and AI explanations.",
      button: "Next"
    },
    {
      title: "Research Lab",
      content: "Listen to your course materials with our high-quality Text-to-Speech reader.",
      button: "Next"
    },
    {
      title: "Ready to Start?",
      content: "Go ahead and explore. I'm always here if you need help!",
      button: "Let's Go!"
    }
  ];

  const nextStep = () => {
    if (step < tourSteps.length - 1) {
      setStep(step + 1);
    } else {
      setIsVisible(false);
    }
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end">
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            className="bg-white rounded-2xl shadow-2xl border border-indigo-100 p-6 max-w-sm mb-4 relative"
          >
            <button 
              onClick={() => setIsVisible(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X size={18} />
            </button>

            <div className="flex items-center space-x-3 mb-4">
              <div className="w-10 h-10 bg-indigo-600 rounded-full flex items-center justify-center text-white">
                 <Sparkles size={20} />
              </div>
              <h4 className="font-bold text-slate-800">{tourSteps[step].title}</h4>
            </div>

            <p className="text-slate-600 mb-6 leading-relaxed">
              {tourSteps[step].content}
            </p>

            <button 
              onClick={nextStep}
              className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold flex items-center justify-center space-x-2 hover:bg-indigo-700 transition"
            >
              <span>{tourSteps[step].button}</span>
              <ChevronRight size={18} />
            </button>
          </motion.div>
          <div className="w-16 h-16 bg-indigo-600 rounded-full shadow-lg flex items-center justify-center text-white animate-bounce cursor-pointer" onClick={() => setIsVisible(true)}>
             <Sparkles size={32} />
          </div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default StudyBuddy;
