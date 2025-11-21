
import React, { useMemo, useState } from 'react';
import type { CandidateResult } from '../types';
import CandidateCard from './CandidateCard';
import { CheckCircleIcon, XCircleIcon, DocumentTextIcon, DownloadIcon, PrinterIcon, CalendarIcon } from './Icons';

// Declare html2pdf as it is loaded via CDN
declare const html2pdf: any;

interface ResultsStepProps {
  results: CandidateResult[];
  onReset: () => void;
  onToggleInterview: (id: string, isScheduled: boolean) => void;
}

interface KPIProps {
    icon: React.ReactNode;
    label: string;
    value: number;
    colorClass: string;
    bgClass: string;
    className?: string;
}

const KPI = ({ icon, label, value, colorClass, bgClass, className }: KPIProps) => (
    <div className={`bg-white p-4 rounded-xl flex items-center shadow-lg border border-gray-100 print:border-gray-300 print:shadow-none print:p-2 h-full print:flex-col print:justify-center print:text-center ${className || ''}`}>
        <div className={`p-3 rounded-full shrink-0 ${bgClass} print:bg-gray-100 print:p-2`}>
            {icon}
        </div>
        <div className="ml-3 flex-1 min-w-0 print:ml-0 print:mt-1">
            <p className="text-gray-500 text-xs font-bold uppercase tracking-wide break-words leading-tight print:text-[10px]">{label}</p>
            <p className={`text-2xl lg:text-3xl font-extrabold ${colorClass} mt-1 print:text-xl`}>{value}</p>
        </div>
    </div>
);

const ResultsStep: React.FC<ResultsStepProps> = ({ results, onReset, onToggleInterview }) => {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const { selected, notSelected, markedForInterviewCount } = useMemo(() => {
    const selected: CandidateResult[] = [];
    const notSelected: CandidateResult[] = [];
    let markedCount = 0;

    results.forEach(res => {
      if (res.isSelected) {
        selected.push(res);
      } else {
        notSelected.push(res);
      }
      if (res.scheduledForInterview) {
        markedCount++;
      }
    });
    // Sort by score descending
    selected.sort((a, b) => b.score - a.score);
    notSelected.sort((a, b) => b.score - a.score);
    return { selected, notSelected, markedForInterviewCount: markedCount };
  }, [results]);

  const exportToCSV = () => {
    // Cabeçalhos do CSV
    const headers = [
        'Nome do Candidato', 
        'Arquivo', 
        'Pontuação', 
        'Status',
        'Entrevista',
        'Palavras-chave Encontradas', 
        'Resumo'
    ];

    // Converter os resultados para linhas do CSV
    const rows = results.map(r => {
        return [
            `"${r.candidateName.replace(/"/g, '""')}"`,
            `"${r.fileName.replace(/"/g, '""')}"`,
            r.score,
            r.isSelected ? 'Selecionado' : 'Não Selecionado',
            r.scheduledForInterview ? 'Agendada' : 'Não',
            `"${r.foundKeywords.join('; ')}"`,
            `"${r.summary.replace(/"/g, '""')}"`
        ];
    });

    // Unir cabeçalho e linhas com vírgulas e quebras de linha
    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.join(','))
    ].join('\n');

    // Criar o Blob com BOM para suportar caracteres acentuados no Excel
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    
    // Criar link de download
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'relatorio_triagem_curriculos.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDownloadPDF = async () => {
    const element = document.getElementById('results-container');
    if (!element) return;

    setIsGeneratingPdf(true);
    
    // Adicionar classe para simular estilos de impressão
    element.classList.add('pdf-mode');

    const opt = {
      margin: [10, 10, 15, 10], // [top, left, bottom, right]
      filename: 'relatorio_triagem_curriculos.pdf',
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true, logging: false },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    try {
        // Pequeno delay para garantir que o navegador renderizou as mudanças de classe
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Gerar PDF e adicionar numeração de páginas
        await html2pdf().set(opt).from(element).toPdf().get('pdf').then((pdf: any) => {
            const totalPages = pdf.internal.getNumberOfPages();
            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();

            for (let i = 1; i <= totalPages; i++) {
                pdf.setPage(i);
                pdf.setFontSize(8);
                pdf.setTextColor(150);
                pdf.text(`Página ${i} de ${totalPages}`, pageWidth / 2, pageHeight - 8, { align: 'center' });
            }
        }).save();

    } catch (error) {
        console.error('Erro ao gerar PDF:', error);
        alert('Não foi possível gerar o PDF. Tente novamente.');
    } finally {
        // Remover classe e restaurar estado
        element.classList.remove('pdf-mode');
        setIsGeneratingPdf(false);
    }
  };

  return (
    <div id="results-container" className="w-full animate-fade-in-slow print:animate-none">
        <div className="flex flex-col md:flex-row justify-between items-center mb-6 print:mb-4">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 md:mb-0">Dashboard de Resultados</h2>
            <div className="flex gap-3 print:hidden">
                <button 
                    onClick={exportToCSV}
                    disabled={isGeneratingPdf}
                    className="flex items-center bg-white text-gray-900 border border-gray-300 font-bold py-2 px-4 rounded-lg hover:bg-yellow-50 hover:border-yellow-400 transition-all shadow-sm disabled:opacity-50"
                >
                    <DownloadIcon className="h-5 w-5 mr-2" />
                    Baixar CSV
                </button>
                <button 
                    onClick={handleDownloadPDF}
                    disabled={isGeneratingPdf}
                    className="flex items-center bg-gray-900 text-white border border-gray-900 font-bold py-2 px-4 rounded-lg hover:bg-gray-800 transition-all shadow-sm disabled:opacity-75 disabled:cursor-wait"
                >
                    {isGeneratingPdf ? (
                        <>
                           <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                           </svg>
                           Gerando PDF...
                        </>
                    ) : (
                        <>
                            <PrinterIcon className="h-5 w-5 mr-2" />
                            Baixar PDF
                        </>
                    )}
                </button>
            </div>
        </div>

        {/* Ajuste de grid: 6 colunas no PDF para permitir larguras variáveis (1-2-2-1) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10 print:grid-cols-6 print:gap-2 print:mb-6">
            <KPI 
                icon={<DocumentTextIcon className="h-6 w-6 lg:h-8 lg:w-8 text-blue-600"/>} 
                label="Total" 
                value={results.length} 
                colorClass="text-blue-600"
                bgClass="bg-blue-100"
                className="print:col-span-1"
            />
            <KPI 
                icon={<CheckCircleIcon className="h-6 w-6 lg:h-8 lg:w-8 text-green-600"/>} 
                label="Selecionados" 
                value={selected.length} 
                colorClass="text-green-600"
                bgClass="bg-green-100"
                className="print:col-span-2"
            />
            <KPI 
                icon={<XCircleIcon className="h-6 w-6 lg:h-8 lg:w-8 text-red-600"/>} 
                label="Não Selecionados" 
                value={notSelected.length} 
                colorClass="text-red-600"
                bgClass="bg-red-100"
                className="print:col-span-2"
            />
             <KPI 
                icon={<CalendarIcon className="h-6 w-6 lg:h-8 lg:w-8 text-indigo-600"/>} 
                label="Entrevista" 
                value={markedForInterviewCount} 
                colorClass="text-indigo-600"
                bgClass="bg-indigo-100"
                className="print:col-span-1"
            />
        </div>

      <div className="space-y-10 print:space-y-6">
        {/* Selected Candidates */}
        <div className="break-inside-avoid">
          <div className="flex items-center mb-4">
            <div className="h-8 w-1 bg-green-500 mr-3 rounded-full print:border print:border-green-600"></div>
            <h2 className="text-2xl font-bold text-gray-900">Candidatos Selecionados</h2>
          </div>
          {selected.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:grid-cols-1 print:gap-4 print:block">
              {selected.map((result) => (
                <CandidateCard 
                    key={result.id} 
                    result={result} 
                    onToggleInterview={onToggleInterview}
                />
              ))}
            </div>
          ) : (
            <p className="text-gray-500 p-6 bg-white rounded-xl shadow-sm border border-gray-100 italic print:border-gray-300">Nenhum candidato atendeu aos critérios para seleção.</p>
          )}
        </div>

        {/* Not Selected Candidates */}
        <div className="break-inside-avoid">
          <div className="flex items-center mb-4">
            <div className="h-8 w-1 bg-red-500 mr-3 rounded-full print:border print:border-red-600"></div>
            <h2 className="text-2xl font-bold text-gray-900">Candidatos Não Selecionados</h2>
          </div>
          {notSelected.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 print:grid-cols-1 print:gap-4 print:block">
              {notSelected.map((result) => (
                <CandidateCard 
                    key={result.id} 
                    result={result} 
                    onToggleInterview={onToggleInterview}
                />
              ))}
            </div>
          ) : (
            <p className="text-gray-500 p-6 bg-white rounded-xl shadow-sm border border-gray-100 italic print:border-gray-300">Todos os candidatos foram selecionados!</p>
          )}
        </div>
      </div>

      <div className="mt-16 text-center print:hidden">
        <button
          onClick={onReset}
          className="bg-gray-900 text-white font-bold py-4 px-12 rounded-lg hover:bg-gray-800 transition-colors shadow-xl transform hover:scale-105"
        >
          Iniciar Nova Triagem
        </button>
      </div>
    </div>
  );
};

export default ResultsStep;
