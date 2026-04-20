/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useCallback } from 'react';
import 'katex/dist/katex.min.css';
import { InlineMath, BlockMath } from 'react-katex';
import { 
  FileUp, 
  Settings2, 
  Wand2, 
  FileText, 
  Download, 
  CheckCircle2, 
  Trash2,
  BrainCircuit,
  FileQuestion,
  Presentation,
  Layers,
  ChevronRight,
  Loader2,
  FileBadge,
  Pencil
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import * as pdfjs from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';
import { cn } from './lib/utils';
import { generateEducationalContent } from './services/geminiService';
import { exportToWord, exportToPDF, exportToPowerPoint } from './services/exportService';
import { GenerationType, GeneratedContent } from './types';

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = pdfWorker;

const ExamPreview = ({ generatedContent }: { generatedContent: GeneratedContent }) => {
  const renderTextWithMath = (text: string) => {
    const parts = text.split(/(\$\$.*?\$\$|\$.*?\$)/g);
    return parts.map((part, index) => {
      if (part.startsWith('$$') && part.endsWith('$$')) {
        return <BlockMath key={index} math={part.slice(2, -2)} />;
      } else if (part.startsWith('$') && part.endsWith('$')) {
        return <InlineMath key={index} math={part.slice(1, -1)} />;
      }
      return <span key={index}>{part}</span>;
    });
  };

  const mcqs = generatedContent.content.questions?.filter(q => q.options && q.options.length > 0) || [];
  const theoryQuestions = generatedContent.content.questions?.filter(q => !q.options || q.options.length === 0) || [];

  return (
    <div className="space-y-12">
      {/* Professional Exam Header */}
      <div className="p-8 border-2 border-slate-200 rounded-[2rem] bg-white shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-bl-[5rem] -mr-8 -mt-8 opacity-50" />
        <div className="relative">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8 border-b border-slate-100 pb-6">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight text-[1.5rem]">[SCHOOL NAME]</h2>
              <p className="text-slate-500 font-medium uppercase tracking-widest text-[0.7rem]">{generatedContent.metadata?.subject || "Department of Academics"}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold text-slate-400 uppercase tracking-widest">{new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
              <p className="text-indigo-600 font-bold tracking-tight text-lg">{generatedContent.title}</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-[10px] font-black text-slate-400 uppercase">Student Name:</span>
              <div className="flex-1 border-b border-slate-300 border-dashed h-5" />
            </div>
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-[10px] font-black text-slate-400 uppercase">Student ID / Roll No:</span>
              <div className="flex-1 border-b border-slate-300 border-dashed h-5" />
            </div>
          </div>
          
          <div className="mt-6 p-4 bg-indigo-50/50 rounded-2xl border border-indigo-100">
            <p className="text-xs text-indigo-700 italic font-bold">
              Instructions: Answer all questions. Use of non-programmable calculators is permitted. Express scientific answers in correct symbols.
            </p>
          </div>
        </div>
      </div>

      {mcqs.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-2">
            <div className="h-4 w-1 bg-indigo-500 rounded-full" />
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Section A: Multiple Choice Questions</h3>
          </div>
          <div className="grid grid-cols-1 gap-4">
            {mcqs.map((q, i) => (
              <div key={i} className="p-6 border border-slate-100 rounded-[2rem] hover:bg-slate-50 transition-colors bg-white">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest bg-indigo-50 px-2 py-1 rounded-lg">Question {i+1}</span>
                  {q.points && <span className="text-[10px] font-bold text-slate-400">[{q.points} pts]</span>}
                </div>
                <h5 className="font-bold text-slate-800 text-lg leading-snug">{renderTextWithMath(q.question)}</h5>
                
                <div className="mt-6 grid grid-cols-1 gap-2">
                  {q.options?.map((opt, oi) => (
                    <div key={oi} className="flex items-start gap-3 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
                      <span className="w-6 h-6 shrink-0 flex items-center justify-center bg-white border border-slate-200 rounded-lg text-[10px] font-black text-slate-400">
                        {String.fromCharCode(97 + oi)}
                      </span>
                      <span className="text-sm text-slate-600 font-medium">{renderTextWithMath(opt)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {theoryQuestions.length > 0 && (
        <div className="space-y-6 pt-8 border-t border-slate-100">
          <div className="flex items-center gap-3 px-2">
            <div className="h-4 w-1 bg-emerald-500 rounded-full" />
            <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em]">Section B: Short Answer & Theory</h3>
          </div>
          <div className="grid grid-cols-1 gap-6">
            {theoryQuestions.map((q, i) => (
              <div key={i} className="p-8 border-2 border-slate-100 rounded-[2.5rem] bg-white">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest bg-emerald-50 px-2 py-1 rounded-lg">Problem {i+mcqs.length+1}</span>
                  {q.points && <span className="text-[10px] font-bold text-slate-400">[{q.points} Marks]</span>}
                </div>
                <h5 className="font-bold text-slate-900 text-xl leading-relaxed mb-6">{renderTextWithMath(q.question)}</h5>
                
                <div className="border-2 border-slate-50 rounded-3xl p-12 bg-slate-50/30 flex flex-col items-center justify-center min-h-[160px] relative">
                  <div className="absolute top-4 left-4 text-[10px] font-black text-slate-200 tracking-tighter uppercase underline decoration-slate-200">Workspace / Notes</div>
                  <Pencil className="w-8 h-8 text-slate-200" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState<string>('');
  const [isParsing, setIsParsing] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);
  const [activeTab, setActiveTab] = useState<GenerationType>('exam');
  const [difficulty, setDifficulty] = useState('intermediate');
  const [prompt, setPrompt] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const parsePDF = async (file: File) => {
    setIsParsing(true);
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjs.getDocument({ data: arrayBuffer }).promise;
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const pageText = content.items.map((item: any) => item.str).join(' ');
        fullText += pageText + '\n';
      }
      setText(fullText);
    } catch (error) {
      console.error('Error parsing PDF:', error);
      alert('Failed to parse PDF. Please try a text file or paste text manually.');
    } finally {
      setIsParsing(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      if (selectedFile.type === 'application/pdf') {
        parsePDF(selectedFile);
      } else {
        const reader = new FileReader();
        reader.onload = (re) => setText(re.target?.result as string);
        reader.readAsText(selectedFile);
      }
    }
  };

  const handleGenerate = async () => {
    if (!text && !prompt) return;
    setIsGenerating(true);
    try {
      const result = await generateEducationalContent(activeTab, text || 'No source provided', prompt, difficulty);
      setGeneratedContent(result);
    } catch (error) {
      console.error('Generation failed:', error);
      alert('Failed to generate content. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 font-sans selection:bg-indigo-100">
      {/* Header */}
      <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
              <BrainCircuit size={20} />
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-800">Scholar<span className="text-indigo-600">Gen</span></span>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-2 text-sm font-medium text-slate-500">
              <span className="px-2 py-1 bg-indigo-50 text-indigo-700 rounded border border-indigo-100">Pro Account</span>
              <span className="hidden lg:inline">Dr. Julian Vane</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden flex items-center justify-center text-slate-400">
               <BrainCircuit size={20} />
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-12 gap-6 auto-rows-fr">
        
        {/* 01. Source Upload Area */}
        <section className="col-span-12 lg:col-span-4 bg-white rounded-[2rem] border border-slate-200 p-8 flex flex-col shadow-sm">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">01. Knowledge Base</h3>
          <div 
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "flex-1 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer p-6",
              file ? "border-green-200 bg-green-50/30" : "border-slate-200 bg-slate-50 hover:bg-slate-100/50"
            )}
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept=".pdf,.txt,.docx"
            />
            {isParsing ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="animate-spin text-indigo-600" size={32} />
                <p className="text-xs font-semibold text-slate-500">Analyzing content...</p>
              </div>
            ) : file ? (
              <div className="flex flex-col items-center gap-3 text-center">
                <div className="w-12 h-12 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                  <CheckCircle2 size={24} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800 truncate max-w-[200px]">{file.name}</p>
                  <button 
                    onClick={(e) => { e.stopPropagation(); setFile(null); setText(''); }}
                    className="text-[10px] text-red-500 font-bold uppercase mt-2 hover:underline"
                  >
                    Replace Document
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-center">
                <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center mb-4 mx-auto">
                  <FileUp size={24} />
                </div>
                <p className="text-sm font-bold text-slate-700">Upload Materials</p>
                <p className="text-[10px] text-slate-400 mt-1 uppercase tracking-tighter">PDF, Word, or TXT</p>
              </div>
            )}
          </div>
          
          <div className="mt-6">
            <textarea 
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Or paste text content directly here..."
              className="w-full h-24 bg-slate-50 border border-slate-100 rounded-xl p-3 text-sm text-slate-600 focus:ring-2 focus:ring-indigo-500 focus:bg-white outline-none transition-all resize-none"
            />
          </div>
        </section>

        {/* 02. Generation Parameters */}
        <section className="col-span-12 lg:col-span-8 bg-white rounded-[2rem] border border-slate-200 p-8 flex flex-col shadow-sm relative overflow-hidden">
          <div className="absolute -top-10 -right-10 opacity-[0.03] text-indigo-900 pointer-events-none">
            <Wand2 size={240} />
          </div>
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">02. Generation Parameters</h3>
          <div className="flex-1 flex flex-col gap-6">
            <div className="flex-1">
              <textarea 
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. Generate 10 multiple choice questions focusing on Chapter 4. Ensure the tone is rigorous yet clear for college students."
                className="w-full h-full min-h-[120px] bg-slate-50 border-0 rounded-2xl p-6 text-slate-700 text-lg resize-none focus:ring-2 focus:ring-indigo-500 transition-all outline-none"
              />
            </div>
            
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <button 
                onClick={handleGenerate}
                disabled={isGenerating || (!text && !prompt)}
                className="w-full sm:flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-indigo-100 transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-50"
              >
                {isGenerating ? (
                  <><Loader2 className="animate-spin" size={20} /> AI Processing...</>
                ) : (
                  <><Wand2 size={20} /> Start AI Engine</>
                )}
              </button>
              
              <div className="px-6 py-4 bg-slate-100 rounded-2xl flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse"></span>
                <div>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">Model Active</p>
                  <p className="text-xs font-bold text-slate-700 mt-1">Gemini Pro Education</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 03. Output Types Selector */}
        <section className="col-span-12 lg:col-span-3 bg-[#1e1b4b] rounded-[2rem] p-8 flex flex-col text-white shadow-sm">
          <h3 className="text-xs font-bold text-indigo-300 uppercase tracking-widest mb-6">Output Types</h3>
          <div className="flex flex-col gap-3 flex-1">
            {[
              { id: 'exam', label: 'Full Exam', icon: FileBadge },
              { id: 'quiz', label: 'Study Quiz', icon: FileQuestion },
              { id: 'slides', label: 'Lecture Slides', icon: Presentation },
              { id: 'flashcards', label: 'Flashcards', icon: Layers },
            ].map((type) => (
              <button
                key={type.id}
                onClick={() => setActiveTab(type.id as GenerationType)}
                className={cn(
                  "p-4 rounded-2xl border transition-all flex items-center justify-between group",
                  activeTab === type.id 
                    ? "bg-white text-indigo-900 border-white shadow-xl shadow-indigo-950/20" 
                    : "bg-white/5 border-white/10 hover:bg-white/10 text-white/70"
                )}
              >
                <div className="flex items-center gap-3">
                  <type.icon size={18} className={activeTab === type.id ? "text-indigo-600" : "text-indigo-400"} />
                  <span className="text-sm font-bold">{type.label}</span>
                </div>
                <div className={cn(
                  "w-4 h-4 rounded-full border-2 flex items-center justify-center transition-colors",
                  activeTab === type.id ? "border-indigo-600 bg-indigo-600" : "border-white/20"
                )}>
                  {activeTab === type.id && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                </div>
              </button>
            ))}
          </div>
          
          <div className="mt-8">
            <h3 className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mb-3">Difficulty</h3>
            <div className="flex p-1 bg-white/5 rounded-xl border border-white/10">
              {['easy', 'med', 'adv'].map((lvl, i) => (
                <button
                  key={lvl}
                  onClick={() => setDifficulty(['easy', 'intermediate', 'advanced'][i])}
                  className={cn(
                    "flex-1 py-2 rounded-lg text-[10px] font-black uppercase transition-all",
                    (difficulty === 'intermediate' && lvl === 'med') || (difficulty === lvl) || (difficulty === 'advanced' && lvl === 'adv')
                      ? "bg-white text-indigo-900 shadow-sm" 
                      : "text-white/40 hover:text-white/60"
                  )}
                >
                  {lvl}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* 04. Export Options */}
        <section className="col-span-12 lg:col-span-3 bg-white rounded-[2rem] border border-slate-200 p-8 flex flex-col shadow-sm">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">03. Export Options</h3>
          <div className="grid grid-cols-2 gap-4 flex-1">
            <button 
              onClick={() => generatedContent && exportToWord(generatedContent)}
              disabled={!generatedContent}
              className="flex flex-col items-center justify-center gap-2 bg-slate-50 border border-slate-100 rounded-2xl hover:border-indigo-300 hover:bg-slate-100/50 transition-all group disabled:opacity-50"
            >
              <div className="w-8 h-8 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <FileText size={16} />
              </div>
              <span className="text-xs font-black text-slate-700">WORD</span>
              <span className="text-[9px] text-slate-400 uppercase font-bold tracking-tighter">.docx</span>
            </button>
            
            <button 
              onClick={() => generatedContent && exportToPDF(generatedContent)}
              disabled={!generatedContent}
              className="flex flex-col items-center justify-center gap-2 bg-slate-50 border border-slate-100 rounded-2xl hover:border-indigo-300 hover:bg-slate-100/50 transition-all group disabled:opacity-50"
            >
              <div className="w-8 h-8 rounded-full bg-red-50 text-red-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <FileBadge size={16} />
              </div>
              <span className="text-xs font-black text-slate-700">PDF</span>
              <span className="text-[9px] text-slate-400 uppercase font-bold tracking-tighter">.pdf</span>
            </button>

            <button 
              onClick={() => generatedContent && exportToPowerPoint(generatedContent)}
              disabled={!generatedContent}
              className="flex flex-col items-center justify-center gap-2 bg-slate-50 border border-slate-100 rounded-2xl hover:border-indigo-300 hover:bg-slate-100/50 transition-all group disabled:opacity-50"
            >
              <div className="w-8 h-8 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Presentation size={16} />
              </div>
              <span className="text-xs font-black text-slate-700">PPT</span>
              <span className="text-[9px] text-slate-400 uppercase font-bold tracking-tighter">.pptx</span>
            </button>

            <div className="flex flex-col items-center justify-center gap-2 bg-slate-50 border-2 border-indigo-100 rounded-2xl opacity-40">
              <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-400 flex items-center justify-center">
                <Download size={16} />
              </div>
              <span className="text-xs font-black text-indigo-400">JSON</span>
              <span className="text-[9px] text-indigo-300 uppercase font-bold tracking-tighter">Ready</span>
            </div>
          </div>
          
          <p className="mt-6 text-[10px] text-slate-400 font-medium text-center italic">
            Exports are optimized for educational LMS systems.
          </p>
        </section>

        {/* 05. Generation Results Preview */}
        <section className="col-span-12 lg:col-span-6 bg-white rounded-[2rem] border border-slate-200 p-8 flex flex-col shadow-sm min-h-[400px]">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">Generated Content</h3>
          
          <div className="flex-1 overflow-y-auto max-h-[500px] pr-2 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
            <AnimatePresence mode="wait">
              {generatedContent ? (
                <motion.div
                  key="results"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="space-y-6"
                >
                  <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100">
                    <h4 className="text-xl font-bold text-slate-900 mb-2">{generatedContent.title}</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">{generatedContent.description}</p>
                  </div>

                  {/* Results lists based on type */}
                  <div className="space-y-4">
                    {generatedContent.type === 'slides' && generatedContent.content.slides?.map((s, i) => (
                      <div key={i} className="p-5 border border-slate-100 rounded-2xl hover:bg-slate-50 transition-colors">
                        <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest">SLIDE {i+1}</span>
                        <h5 className="font-bold text-slate-800 mt-1">{s.title}</h5>
                        <ul className="mt-3 space-y-2">
                          {s.bulletPoints.map((bp, bi) => (
                            <li key={bi} className="text-xs text-slate-600 flex gap-2">
                              <span className="w-1.5 h-1.5 bg-slate-300 rounded-full mt-1.5 shrink-0" />
                              {bp}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}

                    {(generatedContent.type === 'exam' || generatedContent.type === 'quiz') && (
                      <ExamPreview generatedContent={generatedContent} />
                    )}

                    {generatedContent.type === 'flashcards' && (
                      <div className="grid grid-cols-1 gap-3">
                        {generatedContent.content.flashcards?.map((c, i) => (
                          <div key={i} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex items-center justify-between">
                            <div className="max-w-[150px]">
                              <p className="text-[9px] font-black text-slate-300 uppercase tracking-widest">FRONT</p>
                              <p className="text-xs font-bold text-slate-700 truncate">{c.front}</p>
                            </div>
                            <ChevronRight size={14} className="text-slate-300" />
                            <div className="max-w-[150px] text-right">
                              <p className="text-[9px] font-black text-indigo-300 uppercase tracking-widest">BACK</p>
                              <p className="text-xs font-bold text-indigo-900 truncate">{c.back}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center py-20 opacity-30">
                  <div className="w-16 h-16 rounded-3xl bg-slate-100 flex items-center justify-center mb-4 italic font-black text-3xl">
                    ?
                  </div>
                  <p className="text-sm font-bold text-slate-500">Awaiting AI Generation...</p>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mt-1">Configure parameters to begin</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </section>

      </main>

      <footer className="max-w-7xl mx-auto px-8 py-10 flex items-center justify-between text-slate-400">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-slate-200 rounded flex items-center justify-center">
            <BrainCircuit size={14} />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest">ScholarGen Platform v2.4</span>
        </div>
        <div className="flex gap-6 text-[10px] font-bold uppercase tracking-widest">
          <a href="#" className="hover:text-indigo-600 transition-colors">Privacy</a>
          <a href="#" className="hover:text-indigo-600 transition-colors">Documentation</a>
          <a href="#" className="hover:text-indigo-600 transition-colors">Support</a>
        </div>
      </footer>
    </div>
  );
}

