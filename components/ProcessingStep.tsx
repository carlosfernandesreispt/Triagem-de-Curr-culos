
import React from 'react';

interface ProcessingStepProps {
  currentIndex: number;
  total: number;
  currentFile: string;
}

const ProcessingStep: React.FC<ProcessingStepProps> = ({ currentIndex, total, currentFile }) => {
  const progress = total > 0 ? ((currentIndex + 1) / total) * 100 : 0;

  return (
    <div className="flex flex-col items-center justify-center text-center p-10 bg-white rounded-xl border-2 border-gray-100 shadow-2xl animate-fade-in">
      <div className="relative w-24 h-24">
        <div className="absolute inset-0 border-4 border-gray-200 rounded-full"></div>
        <div 
          className="absolute inset-0 border-4 border-yellow-400 rounded-full animate-spin"
          style={{ clipPath: 'polygon(50% 0%, 100% 0%, 100% 50%, 50% 50%)' }}
        ></div>
        <div className="absolute inset-0 flex items-center justify-center text-lg font-bold text-gray-800">
          {Math.round(progress)}%
        </div>
      </div>
      <h2 className="text-2xl font-bold mt-6 text-gray-900">Analisando Currículos...</h2>
      <p className="text-gray-500 mt-2 font-medium">Por favor, aguarde enquanto a IA processa os documentos.</p>
      
      <div className="w-full max-w-md mt-8">
        <div className="relative pt-1">
          <div className="flex mb-2 items-center justify-between">
            <div>
              <span className="text-xs font-bold inline-block py-1 px-2 uppercase rounded-full text-yellow-900 bg-yellow-300">
                {currentIndex + 1} / {total}
              </span>
            </div>
          </div>
          <div className="overflow-hidden h-3 mb-4 text-xs flex rounded-full bg-gray-200">
            <div
              style={{ width: `${progress}%` }}
              className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-yellow-500 transition-all duration-500"
            ></div>
          </div>
          <p className="text-sm text-gray-600 truncate">Processando: <span className="font-bold text-gray-900">{currentFile}</span></p>
        </div>
      </div>

       <div className="mt-8 text-sm text-gray-400 space-y-1 font-medium">
          <p>Extraindo texto dos PDFs...</p>
          <p>Enviando para análise da IA...</p>
          <p>Gerando pontuações e resumos...</p>
      </div>

    </div>
  );
};

export default ProcessingStep;