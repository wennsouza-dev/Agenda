import { GoogleGenAI } from "@google/genai";
import { BookingState } from "../types";
import { MONTHS_MAP } from "../constants";
import { getSettings } from "./storage";

export const generateBookingConfirmation = async (booking: BookingState): Promise<{ message: string; tips: string }> => {
  const settings = getSettings();
  const serviceNames = booking.services.map(sId => settings.services.find(s => s.id === sId)?.name).join(' e ');
  
  const dateStr = booking.selectedDate 
    ? `${booking.selectedDate.getDate()} de ${MONTHS_MAP[booking.selectedDate.getMonth()]}` 
    : 'Data desconhecida';
  
  const prompt = `
    Você é uma recepcionista virtual de um salão de beleza elegante chamado "BellaAgenda".
    
    Dados do agendamento:
    Cliente: ${booking.clientName}
    Serviços: ${serviceNames}
    Data: ${dateStr}
    Horário: ${booking.selectedTimeSlot}

    Tarefa 1: Crie uma mensagem curta, educada e calorosa confirmando o agendamento para ser enviada via WhatsApp.
    Tarefa 2: Forneça uma dica rápida e útil de beleza relacionada aos serviços escolhidos.

    Responda EXATAMENTE neste formato JSON:
    {
      "message": "Texto da mensagem aqui...",
      "tips": "Dica de beleza aqui..."
    }
  `;

  try {
    // Initialize inside function to ensure environment is ready and avoid top-level side effects
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");

    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini API Error:", error);
    // Fallback in case of error
    return {
      message: `Olá ${booking.clientName}, seu agendamento para ${serviceNames} no dia ${dateStr} às ${booking.selectedTimeSlot} está confirmado!`,
      tips: "Dica: Hidrate bem suas mãos e pés antes do atendimento para um melhor resultado."
    };
  }
};