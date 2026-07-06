import {GoogleGenAI} from '@google/genai'
import {ChatMistralAI} from '@langchain/mistralai'

const ai = new GoogleGenAI({
 apiKey:process.env.GEMINI_API_KEY
})

const mistalAI = new ChatMistralAI({
 model:'mistral-medium-latest',
 apiKey:process.env.MISTRAL_API_KEY,
}) 

export async function generateAIContent(prompt:string) {
 const response = await ai.models.generateContent({
  model:'gemini-3.5-flash',
  contents: prompt
 })
 return response.text
}

export async function generateMistralContent(prompt:string) {
 const response = await mistalAI.invoke(prompt);
 return response.text;
}