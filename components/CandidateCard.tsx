
import React, { useState } from 'react';
import type { CandidateResult } from '../types';
import { CheckCircleIcon, XCircleIcon, ChevronDownIcon, CalendarIcon, TrashIcon } from './Icons';

interface CandidateCardProps {
  result: CandidateResult;
  onToggleInterview: (id: string, isScheduled: boolean) => void;
}

const getScoreColor = (score: number) => {
  if (score >= 75) return 'bg-green-500';
  if (score >= 50) return 'bg-yellow-500';
  return 'bg-red-500';
};

const getScoreBorderColor = (score: number) => {
  if (score >= 75) return 'border-green-500';
  if (score >= 50) return 'border-yellow-500';
  return 'border-red-500';
};

const getScoreTextColor = (score: number) => {
  if (score >= 75) return 'text-green-600';
  if (score >= 50) return 'text-yellow-600';
  return 'text-red-600';
};

const CandidateCard: React.FC<CandidateCardProps> = ({ result, onToggleInterview }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const scoreColor = getScoreColor(result.score);
  const scoreBorderColor = getScoreBorderColor(result.score);
  const scoreTextColor = getScoreTextColor(result.score);

  // Visual feedback for scheduled interviews
  const isScheduled = result.scheduledForInterview;

  // Se marcado, sobrescreve a borda para roxo e adiciona fundo sutil, senão usa a cor do score
  const cardBorderClass = isScheduled
    ? 'border-indigo-600 bg-indigo-50/30' 
    : `${scoreBorderColor} bg-white`;

  const handleToggle = () => {
    onToggleInterview(result.id, !isScheduled);
  };

  return (
    <div className={`rounded-xl border-l-8 ${cardBorderClass} p-6 shadow-lg hover:shadow-xl transition-all duration-300 break-inside-avoid print:shadow-none print:border print:border-gray-300 print:rounded-none print:mb-4 print:p-4 relative group pt-8 print:pt-4 print:mt-0`}>
      
      {/* --- BADGE DE IMPRESSÃO (SIMPLES) --- */}
      {isScheduled && (
         <div className="hidden print:block absolute top-2 right-2">
             <span className="font-bold text-xs border border-black px-2 py-1 rounded-full bg-black text-white uppercase">Entrevista</span>
         </div>
      )}

      {/* --- BADGE FLUTUANTE (TELA) --- */}
      {isScheduled && (
        <div className="print:hidden absolute -top-[1px] -left-[8px] bg-indigo-600 text-white px-3 py-1 rounded-br-lg rounded-tl-lg shadow-lg z-20 pointer-events-none">
           <span className="text-[10px] uppercase font-bold leading-tight tracking-wider flex items-center">
             <CalendarIcon className="h-3 w-3 mr-1" />
             Entrevista Agendada
           </span>
        </div>
      )}

      <div className="flex items-start justify-between mt-2 print:mt-0">
        <div className="flex-1 pr-4">
          <h3 className="text-xl font-bold text-gray-900 truncate">{result.candidateName}</h3>
          <p className="text-sm text-gray-500 truncate font-medium">{result.fileName}</p>
        </div>
        <div className="flex items-center ml-2 bg-gray-50 p-2 rounded-full print:bg-transparent print:p-0">
          {result.isSelected ? (
            <CheckCircleIcon className="h-8 w-8 text-green-500" />
          ) : (
            <XCircleIcon className="h-8 w-8 text-red-500" />
          )}
        </div>
      </div>
      
      {/* Score Bar */}
      <div className="mt-6 print:mt-2">
        <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-bold text-gray-600 uppercase tracking-wider">Relevância</span>
            <span className={`text-lg font-extrabold ${scoreTextColor}`}>{result.score}/100</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3 print:border print:border-gray-300 print:bg-gray-100">
          <div
            className={`${scoreColor} h-3 rounded-full transition-width duration-1000 ease-out shadow-sm print:print-color-adjust`}
            style={{ width: `${result.score}%` }}
          ></div>
        </div>
      </div>

      {/* ----- BOTÃO SIMPLES DE AGENDAMENTO (TELA) ----- */}
      <div className="mt-5 print:hidden">
        <button 
            onClick={handleToggle}
            className={`w-full flex items-center justify-center py-2 px-4 rounded-lg font-bold text-sm transition-all shadow-sm ${
                isScheduled 
                ? 'bg-white text-red-600 border border-red-200 hover:bg-red-50' 
                : 'bg-white text-indigo-700 border border-indigo-200 hover:bg-indigo-50 hover:border-indigo-300'
            }`}
        >
            {isScheduled ? (
                <>
                    <TrashIcon className="h-4 w-4 mr-2" />
                    Cancelar Agendamento
                </>
            ) : (
                <>
                    <CalendarIcon className="h-4 w-4 mr-2" />
                    Agendar Entrevista
                </>
            )}
        </button>
      </div>

      {/* Found Keywords */}
      {result.foundKeywords && result.foundKeywords.length > 0 && (
        <div className="mt-5">
            <h4 className="text-xs font-bold text-gray-400 uppercase mb-2 tracking-wide">Palavras-chave Encontradas</h4>
            <div className="flex flex-wrap gap-2">
                {result.foundKeywords.map((kw, index) => (
                    <span key={index} className="bg-gray-100 text-gray-800 text-xs font-bold px-2.5 py-1.5 rounded-md border border-gray-200 print:bg-white print:border-gray-400 print:text-black">
                        {kw}
                    </span>
                ))}
            </div>
        </div>
      )}

      {/* INTERACTIVE Summary for SCREEN (Hidden on print) */}
      <div className="mt-6 pt-4 border-t border-gray-100 print:hidden">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex justify-between items-center text-left text-sm font-bold text-gray-700 hover:text-black transition-colors group"
        >
          <span className="group-hover:underline">{isExpanded ? 'Ocultar Análise da IA' : 'Ver Análise da IA'}</span>
          <ChevronDownIcon className={`h-5 w-5 text-gray-400 group-hover:text-black transition-transform ${isExpanded ? 'rotate-180' : ''}`} />
        </button>
        
        <div className={`mt-3 p-4 bg-gray-50 rounded-lg border border-gray-100 text-gray-700 text-sm leading-relaxed animate-fade-in-fast ${isExpanded ? 'block' : 'hidden'}`}>
            <p>{result.summary}</p>
        </div>
      </div>

      {/* STATIC Summary for PRINT (Always visible on print, hidden on screen) */}
      <div className="hidden print:block mt-4 pt-2 border-t border-gray-300">
          <p className="text-xs font-bold text-gray-500 uppercase mb-1">Análise Detalhada:</p>
          <p className="text-sm text-black text-justify leading-relaxed">{result.summary}</p>
      </div>
    </div>
  );
};

export default CandidateCard;
