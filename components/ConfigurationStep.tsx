
import React, { useState, useCallback, useRef, useMemo } from 'react';
import { UploadIcon, TrashIcon, XIcon } from './Icons';
import { Criterion, OutputLanguage } from '../types';

interface ConfigurationStepProps {
  files: File[];
  setFiles: React.Dispatch<React.SetStateAction<File[]>>;
  criteria: Criterion[];
  setCriteria: React.Dispatch<React.SetStateAction<Criterion[]>>;
  language: OutputLanguage;
  setLanguage: React.Dispatch<React.SetStateAction<OutputLanguage>>;
  onStart: () => void;
  error: string | null;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
}

interface FileListItemProps {
  file: File;
  onRemove: () => void;
}

const FileListItem: React.FC<FileListItemProps> = ({ file, onRemove }) => (
  <div className="flex justify-between items-center bg-gray-100 p-2 rounded-md animate-fade-in border border-gray-200">
    <span className="truncate text-gray-700 text-sm font-medium">{file.name}</span>
    <button onClick={onRemove} className="p-1 text-gray-400 hover:text-red-500 transition-colors">
      <TrashIcon className="h-4 w-4" />
    </button>
  </div>
);

interface CriterionTagProps {
  criterion: Criterion;
  onRemove: () => void;
}

const CriterionTag: React.FC<CriterionTagProps> = ({ criterion, onRemove }) => (
  <div className="flex items-center bg-gray-900 text-white text-sm font-medium px-3 py-1 rounded-full animate-fade-in shadow-sm border border-gray-700">
    <span className="mr-2">{criterion.term}</span>
    <span className={`text-xs px-1.5 py-0.5 rounded ${criterion.weight >= 70 ? 'bg-green-500 text-white' : criterion.weight >= 40 ? 'bg-yellow-500 text-black' : 'bg-red-500 text-white'}`}>
        {criterion.weight}%
    </span>
    <button onClick={onRemove} className="ml-2 text-gray-300 hover:text-white">
      <XIcon className="h-3 w-3" />
    </button>
  </div>
);

const ConfigurationStep: React.FC<ConfigurationStepProps> = ({ 
    files, 
    setFiles, 
    criteria, 
    setCriteria, 
    language,
    setLanguage,
    onStart, 
    error, 
    setError 
}) => {
  const [keywordInput, setKeywordInput] = useState('');
  const [weightInput, setWeightInput] = useState(20);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const totalWeight = useMemo(() => {
    return criteria.reduce((sum, item) => sum + item.weight, 0);
  }, [criteria]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setError(null);
    if (event.target.files) {
      const newFiles = Array.from(event.target.files);
      const uniqueNewFiles = newFiles.filter((newFile: File) => !files.some((existingFile: File) => existingFile.name === newFile.name));
      setFiles(prevFiles => [...prevFiles, ...uniqueNewFiles]);
    }
  };

  const handleRemoveFile = (index: number) => {
    setFiles(prevFiles => prevFiles.filter((_, i) => i !== index));
  };
  
  const handleKeywordInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setKeywordInput(e.target.value);
  };

  const handleWeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setWeightInput(Number(e.target.value));
  };
  
  const addCriteria = useCallback(() => {
    setError(null);
    const terms = keywordInput
      .split(',')
      .map(kw => kw.trim())
      .filter(kw => kw.length > 0 && !criteria.some(c => c.term.toLowerCase() === kw.toLowerCase()));

    if (terms.length > 0) {
      const weightToAdd = terms.length * weightInput;
      const remainingWeight = 100 - totalWeight;

      if (weightToAdd > remainingWeight) {
        setError(`A soma total dos pesos não pode ser superior a 100. Total atual: ${totalWeight}. Tentativa: +${weightToAdd}. Disponível: ${remainingWeight}.`);
        return;
      }

      const newCriteria = terms.map(term => ({ term, weight: weightInput }));
      setCriteria(prev => [...prev, ...newCriteria]);
      setKeywordInput('');
    }
  }, [keywordInput, weightInput, criteria, totalWeight, setCriteria, setError]);

  const handleKeywordKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addCriteria();
    }
  };

  const handleRemoveCriterion = (index: number) => {
    setError(null);
    setCriteria(prev => prev.filter((_, i) => i !== index));
  };

  const languages: OutputLanguage[] = ['Português', 'Espanhol', 'Francês', 'Inglês'];

  return (
    <div className="space-y-8 animate-fade-in-slow">
      {/* Step 1: Upload Resumes */}
      <div className="bg-white p-6 rounded-xl border-2 border-gray-100 shadow-xl">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
          <span className="bg-[rgb(255,222,83)] text-gray-900 rounded-full h-8 w-8 flex items-center justify-center font-bold mr-3 border border-gray-200">1</span>
          Carregar Currículos (PDF)
        </h2>
        <div 
          className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-yellow-500 hover:bg-yellow-50 transition-all"
          onClick={() => fileInputRef.current?.click()}
        >
          <UploadIcon className="mx-auto h-12 w-12 text-gray-400" />
          <p className="mt-2 text-sm text-gray-500">Arraste e solte arquivos ou <span className="font-bold text-gray-900">clique para selecionar</span>.</p>
          <input
            type="file"
            multiple
            accept=".pdf"
            ref={fileInputRef}
            onChange={handleFileChange}
            className="hidden"
          />
        </div>
        {files.length > 0 && (
          <div className="mt-4 space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
            {files.map((file, index) => (
              <FileListItem key={index} file={file} onRemove={() => handleRemoveFile(index)} />
            ))}
          </div>
        )}
      </div>

      {/* Step 2: Define Criteria */}
      <div className="bg-white p-6 rounded-xl border-2 border-gray-100 shadow-xl">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center justify-between">
          <div className="flex items-center">
            <span className="bg-[rgb(255,222,83)] text-gray-900 rounded-full h-8 w-8 flex items-center justify-center font-bold mr-3 border border-gray-200">2</span>
            Definir Critérios e Pesos
          </div>
          <div className="text-sm font-medium bg-gray-100 px-3 py-1 rounded-lg border border-gray-200">
            Total: <span className={`${totalWeight > 100 ? 'text-red-600' : totalWeight === 100 ? 'text-green-600' : 'text-gray-900'} font-bold`}>{totalWeight}</span> / 100
          </div>
        </h2>
        
        <div className="w-full h-2 bg-gray-100 rounded-full mb-6 overflow-hidden">
             <div 
                className={`h-full transition-all duration-500 ${totalWeight > 100 ? 'bg-red-500' : totalWeight === 100 ? 'bg-green-500' : 'bg-gray-900'}`}
                style={{ width: `${Math.min(totalWeight, 100)}%` }}
             ></div>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="w-full md:flex-1">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1">Palavra-chave / Habilidade</label>
                <input
                    type="text"
                    value={keywordInput}
                    onChange={handleKeywordInputChange}
                    onKeyDown={handleKeywordKeyDown}
                    placeholder="Ex: Inglês, Python, Liderança..."
                    className="w-full bg-gray-50 border border-gray-300 rounded-md p-3 text-gray-900 placeholder-gray-500 focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 font-medium h-[50px]"
                />
            </div>
            
            <div className="w-full md:w-1/3">
                <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-bold text-gray-500 uppercase">Ponderador</label>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded ${weightInput >= 70 ? 'bg-green-100 text-green-800' : weightInput >= 40 ? 'bg-yellow-100 text-yellow-800' : 'bg-red-100 text-red-800'}`}>
                        {weightInput}%
                    </span>
                </div>
                <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={weightInput} 
                    onChange={handleWeightChange}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-yellow-400 h-[50px] flex items-center"
                />
            </div>

            <button 
                onClick={addCriteria}
                disabled={!keywordInput.trim()}
                className="h-[50px] px-6 bg-gray-900 text-white font-bold rounded-lg hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors shrink-0"
            >
                Adicionar
            </button>
        </div>

        {criteria.length > 0 && (
          <div className="mt-6">
            <h3 className="text-sm font-bold text-gray-700 mb-3">Critérios Definidos:</h3>
            <div className="flex flex-wrap gap-2">
                {criteria.map((criterion, index) => (
                <CriterionTag key={index} criterion={criterion} onRemove={() => handleRemoveCriterion(index)} />
                ))}
            </div>
          </div>
        )}
      </div>

      {/* Step 3: Define Language */}
      <div className="bg-white p-6 rounded-xl border-2 border-gray-100 shadow-xl">
        <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
          <span className="bg-[rgb(255,222,83)] text-gray-900 rounded-full h-8 w-8 flex items-center justify-center font-bold mr-3 border border-gray-200">3</span>
          Definir Língua de Análise dos Currículos
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {languages.map((lang) => (
                <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={`
                        py-3 px-4 rounded-lg font-bold text-sm transition-all border-2
                        ${language === lang 
                            ? 'bg-yellow-100 border-yellow-400 text-yellow-900 shadow-md scale-105' 
                            : 'bg-gray-50 border-transparent text-gray-600 hover:bg-gray-100 hover:border-gray-200'
                        }
                    `}
                >
                    {lang}
                </button>
            ))}
        </div>
      </div>
      
      {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative animate-shake text-center font-medium text-sm">{error}</div>}

      <div className="text-center pt-4">
        <button
          onClick={onStart}
          disabled={files.length === 0 || criteria.length === 0}
          className="bg-gray-900 text-white font-bold py-4 px-12 rounded-lg hover:bg-gray-800 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all transform hover:scale-105 shadow-xl"
        >
          Iniciar Triagem
        </button>
      </div>
    </div>
  );
};

export default ConfigurationStep;
