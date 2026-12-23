import { useState } from 'react';
import { InlineMath } from 'react-katex';
import { RotateCcw } from 'lucide-react';

const ExamSimulator = () => {
  const [mode, setMode] = useState<'practice' | 'pasco'>('practice');
  const [currentQuestion, setCurrentQuestion] = useState(0);

  const mockQuestions = [
    {
      question: "Calculate the drug dosage for a patient weighing 70kg, if the dosage is $5mg/kg$.",
      options: ["350mg", "300mg", "400mg", "250mg"],
      answer: 0
    },
    {
      question: "The formula for cardiac output is: $CO = SV \\times HR$. If $SV = 70mL$ and $HR = 70bpm$, what is the $CO$?",
      options: ["4.9 L/min", "5.0 L/min", "4.5 L/min", "5.5 L/min"],
      answer: 0
    }
  ];

  const handleNext = () => {
    if (currentQuestion < mockQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-slate-800">Exam Simulator</h1>
        <div className="flex bg-slate-200 p-1 rounded-lg">
          <button 
            onClick={() => setMode('practice')}
            className={`px-4 py-2 rounded-md transition ${mode === 'practice' ? 'bg-white shadow-sm font-medium text-indigo-600' : 'text-slate-600'}`}
          >
            Practice
          </button>
          <button 
            onClick={() => setMode('pasco')}
            className={`px-4 py-2 rounded-md transition ${mode === 'pasco' ? 'bg-white shadow-sm font-medium text-indigo-600' : 'text-slate-600'}`}
          >
            Pasco Mode
          </button>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-md border border-slate-100">
        <div className="mb-6">
          <span className="text-indigo-600 font-semibold">Question {currentQuestion + 1} of {mockQuestions.length}</span>
          <div className="mt-4 text-xl text-slate-800 leading-relaxed">
             {mockQuestions[currentQuestion].question.split('$').map((part, i) => 
               i % 2 === 0 ? <span key={i}>{part}</span> : <InlineMath key={i} math={part} />
             )}
          </div>
        </div>

        <div className="space-y-4">
          {mockQuestions[currentQuestion].options.map((option, index) => (
            <button key={index} className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-indigo-500 hover:bg-indigo-50 transition group">
              <div className="flex items-center">
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center mr-3 group-hover:bg-indigo-100 group-hover:text-indigo-600 font-medium">
                  {String.fromCharCode(65 + index)}
                </div>
                {option}
              </div>
            </button>
          ))}
        </div>

        <div className="flex justify-between mt-10">
          <button 
            onClick={() => setCurrentQuestion(0)}
            className="flex items-center space-x-2 text-slate-500 hover:text-slate-800"
          >
            <RotateCcw size={18} />
            <span>Reset</span>
          </button>
          <button 
            onClick={handleNext}
            className="bg-indigo-600 text-white px-8 py-3 rounded-xl font-bold hover:bg-indigo-700 transition"
          >
            Next Question
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExamSimulator;
