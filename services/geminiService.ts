
import { GoogleGenAI, Type } from '@google/genai';
import type { CandidateAnalysis, Criterion, OutputLanguage } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const responseSchema = {
  type: Type.OBJECT,
  properties: {
    candidateName: {
      type: Type.STRING,
      description: 'O nome completo do candidato, extraído do currículo.',
    },
    score: {
      type: Type.INTEGER,
      description: 'Uma pontuação de 0 a 100 calculada com base nos pesos dos critérios encontrados.',
    },
    summary: {
      type: Type.STRING,
      description: 'Um resumo conciso de 2-3 frases explicando por que o candidato é uma boa ou má escolha, justificando a pontuação com base nos pesos. DEVE estar no idioma solicitado.',
    },
    isSelected: {
      type: Type.BOOLEAN,
      description: 'Verdadeiro se a pontuação for 65 ou superior.',
    },
    foundKeywords: {
      type: Type.ARRAY,
      description: 'Uma lista apenas dos termos dos critérios que foram encontrados no currículo.',
      items: {
        type: Type.STRING,
      },
    },
  },
  required: ['candidateName', 'score', 'summary', 'isSelected', 'foundKeywords'],
};

export async function analyzeResume(resumeText: string, criteria: Criterion[], language: OutputLanguage): Promise<CandidateAnalysis> {
  
  const criteriaListString = criteria.map(c => `- Termo: "${c.term}" (Peso de importância: ${c.weight})`).join('\n');

  const prompt = `
    Você é um assistente de recrutamento de RH especialista. Analise o seguinte texto de currículo com base na lista de critérios ponderados fornecida.
    
    IMPORTANTE: Toda a sua análise textual (especialmente o campo 'summary') deve ser escrita em: ${language}.
    
    Seu objetivo é:
    1. Extrair o nome do candidato.
    2. Identificar quais critérios da lista estão presentes no currículo.
    3. Calcular uma pontuação de 0 a 100 baseada *estritamente* na soma ponderada e relevância dos critérios encontrados. 
       - Critérios com peso alto (perto de 100) devem impactar muito a nota.
       - Critérios com peso baixo (perto de 0) devem impactar pouco.
    4. Fornecer um resumo justificando a nota (Escrito em ${language}).
    
    Regras:
    - O nome do candidato geralmente está no topo. Se não encontrar, use "Candidato Desconhecido".
    - 'foundKeywords' deve listar os termos exatos encontrados.
    - 'isSelected' deve ser true se score >= 65.

    Texto do Currículo:
    ---
    ${resumeText}
    ---
    
    Critérios e Pesos (0-100):
    ${criteriaListString}
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ parts: [{ text: prompt }] }],
      config: {
        responseMimeType: 'application/json',
        responseSchema: responseSchema,
        temperature: 0.2,
      },
    });

    const jsonText = response.text.trim();
    const analysisResult = JSON.parse(jsonText) as CandidateAnalysis;

    if (!analysisResult.candidateName || analysisResult.candidateName.trim() === '') {
        analysisResult.candidateName = 'Candidato Desconhecido';
    }

    return analysisResult;
  } catch (error) {
    console.error('Error calling Gemini API:', error);
    throw new Error('Falha ao obter análise da IA. Verifique sua chave de API e a conexão.');
  }
}
