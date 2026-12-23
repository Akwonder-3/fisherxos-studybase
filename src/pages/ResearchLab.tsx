import { useState } from 'react';
import { Volume2, ChevronLeft, ChevronRight, PlayCircle } from 'lucide-react';

const ResearchLab = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    { title: "Basics of Pharmacology", content: "Pharmacology is the branch of medicine concerned with the uses, effects, and modes of action of drugs." },
    { title: "Pharmacokinetics", content: "The study of how the body affects a drug: Absorption, Distribution, Metabolism, and Excretion (ADME)." },
    { title: "Pharmacodynamics", content: "The study of how a drug affects the body: the biochemical and physiological effects." },
    { title: "Drug Classifications", content: "Drugs are classified by their therapeutic use (e.g., antidepressants) or chemical structure (e.g., SSRIs)." },
    { title: "Safety and Dosage", content: "The dosage is the amount of drug to be administered. Safety involves the 'Right Patient, Right Drug, Right Dose, Right Route, Right Time'." }
  ];

  const speak = (text: string) => {
    // Cancel any ongoing speech
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    window.speechSynthesis.speak(utterance);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-slate-800 mb-8">Research Lab</h1>
      
      <div className="bg-indigo-900 text-white rounded-3xl p-12 shadow-xl min-h-[400px] flex flex-col justify-between relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
           <Volume2 size={200} />
        </div>

        <div className="relative z-10">
          <h2 className="text-4xl font-bold mb-6">{slides[currentSlide].title}</h2>
          <p className="text-2xl text-indigo-100 leading-relaxed">
            {slides[currentSlide].content}
          </p>
        </div>

        <div className="flex items-center justify-between mt-12 relative z-10">
          <div className="flex space-x-4">
             <button 
               onClick={() => speak(slides[currentSlide].content)}
               className="bg-white/20 hover:bg-white/30 p-4 rounded-full transition"
               title="Text to Speech"
             >
               <Volume2 size={24} />
             </button>
             <button className="bg-indigo-500 hover:bg-indigo-400 px-6 py-2 rounded-full font-bold flex items-center space-x-2">
               <PlayCircle size={20} />
               <span>Start Session</span>
             </button>
          </div>

          <div className="flex items-center space-x-6">
            <button 
              disabled={currentSlide === 0}
              onClick={() => setCurrentSlide(prev => prev - 1)}
              className="disabled:opacity-50 hover:text-indigo-300 transition"
            >
              <ChevronLeft size={32} />
            </button>
            <span className="font-mono text-xl">{currentSlide + 1} / {slides.length}</span>
            <button 
              disabled={currentSlide === slides.length - 1}
              onClick={() => setCurrentSlide(prev => prev + 1)}
              className="disabled:opacity-50 hover:text-indigo-300 transition"
            >
              <ChevronRight size={32} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResearchLab;
