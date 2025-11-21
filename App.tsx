
import React, { useState, useCallback } from 'react';
import ReactDOM from 'react-dom/client';
import ConfigurationStep from './components/ConfigurationStep';
import ProcessingStep from './components/ProcessingStep';
import ResultsStep from './components/ResultsStep';
import { extractTextFromPDF } from './services/pdfParser';
import { analyzeResume } from './services/geminiService';
import { AppStep, CandidateResult, Criterion, OutputLanguage } from './types';
import { LogoIcon } from './components/Icons';

function App() {
  const [step, setStep] = useState<AppStep>(AppStep.CONFIGURATION);
  const [resumeFiles, setResumeFiles] = useState<File[]>([]);
  const [criteria, setCriteria] = useState<Criterion[]>([]);
  const [language, setLanguage] = useState<OutputLanguage>('Português');
  const [results, setResults] = useState<CandidateResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [processingState, setProcessingState] = useState({
    currentIndex: 0,
    total: 0,
    currentFile: '',
  });

  const handleStartScreening = useCallback(async () => {
    if (resumeFiles.length === 0 || criteria.length === 0) {
      setError('Por favor, carregue currículos e defina critérios de seleção.');
      return;
    }
    setError(null);
    setStep(AppStep.PROCESSING);
    setProcessingState({ currentIndex: 0, total: resumeFiles.length, currentFile: resumeFiles[0].name });

    const newResults: CandidateResult[] = [];
    for (let i = 0; i < resumeFiles.length; i++) {
      const file = resumeFiles[i];
      try {
        setProcessingState({ currentIndex: i, total: resumeFiles.length, currentFile: file.name });
        const resumeText = await extractTextFromPDF(file);
        if (!resumeText) {
          throw new Error('Não foi possível extrair texto do PDF.');
        }
        
        // Passamos o idioma selecionado para o serviço de IA
        const analysis = await analyzeResume(resumeText, criteria, language);
        
        const uniqueId = typeof crypto !== 'undefined' && crypto.randomUUID 
            ? crypto.randomUUID() 
            : `${Date.now()}-${i}-${Math.random().toString(36).substr(2, 9)}`;
        
        newResults.push({ 
            ...analysis, 
            fileName: file.name,
            id: uniqueId,
            scheduledForInterview: false
        });
      } catch (e) {
        const errorMessage = e instanceof Error ? e.message : 'Ocorreu um erro desconhecido.';
        console.error(`Erro ao processar ${file.name}:`, e);
        newResults.push({
          id: `error-${Date.now()}-${i}`,
          candidateName: `Erro ao processar`,
          fileName: file.name,
          score: 0,
          summary: `Falha ao analisar o currículo. ${errorMessage}`,
          isSelected: false,
          foundKeywords: [],
          scheduledForInterview: false
        });
      }
    }

    setResults(newResults);
    setStep(AppStep.RESULTS);
  }, [resumeFiles, criteria, language]);

  const handleToggleInterview = useCallback((id: string, isScheduled: boolean) => {
    setResults(prevResults => 
      prevResults.map(result => {
        if (result.id === id) {
            return { ...result, scheduledForInterview: isScheduled };
        }
        return result;
      })
    );
  }, []);

  const handleReset = () => {
    setStep(AppStep.CONFIGURATION);
    setResumeFiles([]);
    setCriteria([]);
    setResults([]);
    setError(null);
    setProcessingState({ currentIndex: 0, total: 0, currentFile: '' });
  };

  const renderStep = () => {
    switch (step) {
      case AppStep.CONFIGURATION:
        return (
          <ConfigurationStep
            files={resumeFiles}
            setFiles={setResumeFiles}
            criteria={criteria}
            setCriteria={setCriteria}
            language={language}
            setLanguage={setLanguage}
            onStart={handleStartScreening}
            error={error}
            setError={setError}
          />
        );
      case AppStep.PROCESSING:
        return <ProcessingStep {...processingState} />;
      case AppStep.RESULTS:
        return (
          <ResultsStep 
            results={results} 
            onReset={handleReset} 
            onToggleInterview={handleToggleInterview}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[rgb(255,222,83)] print:bg-white text-gray-900 flex flex-col items-center p-4 sm:p-6 md:p-8 print:p-0 relative">
      
      {/* Header com Autor no Canto Superior Direito */}
      <header className="w-full max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between mb-8 print:hidden">
        <div className="flex items-center justify-center md:justify-start w-full md:w-auto">
            <div className="bg-white p-2 rounded-full shadow-md shrink-0">
                <LogoIcon className="h-8 w-8 text-gray-900" />
            </div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold ml-4 text-gray-900 tracking-tight text-center md:text-left">
            Triagem de Currículos com IA
            </h1>
        </div>
        <div className="mt-4 md:mt-0 text-gray-800 font-bold text-sm bg-white/50 px-4 py-2 rounded-lg border border-yellow-600/20 shadow-sm">
            Author: Carlos Reis, 2025
        </div>
      </header>
      
      <main className="w-full max-w-5xl print:max-w-full mx-auto pb-16">{renderStep()}</main>
      
      <footer className="w-full max-w-5xl mx-auto mt-12 print:hidden flex justify-center text-gray-700 font-medium text-sm border-t border-yellow-500/30 pt-4">
        <p>Desenvolvido com React, TailwindCSS e Gemini API.</p>
      </footer>
    </div>
  );
}

export default App;
