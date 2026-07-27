import { useCallback, useState } from 'react'

import { buildChatPrompt } from '@/data/aiPrompt'
import { askAI } from '@/services/aiService'
import type { Message } from '@/types/conversation'

import { useSimulationStorage } from './useSimulationStorage'

export const useConversation = (simulationId: string) => {
  const storageKey = `conversations:${simulationId}`
  const { getFormData } = useSimulationStorage()

  const [messages, setMessages] = useState<Message[]>(() => {
    const stored = localStorage.getItem(storageKey)
    return stored ? (JSON.parse(stored) as Message[]) : []
  })
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const persist = useCallback(
    (updated: Message[]) => {
      localStorage.setItem(storageKey, JSON.stringify(updated))
    },
    [storageKey],
  )

  const askQuestion = useCallback(
    async (question: string, history: Message[]) => {
      const simulation = getFormData(simulationId)

      if (!simulation) {
        setError('Simulação não encontrada.')
        return
      }

      setIsSending(true)
      setError(null)

      try {
        const prompt = buildChatPrompt(simulation, history, question)
        const answer = await askAI(prompt)

        setMessages((prev) => {
          const updated: Message[] = [
            ...prev,
            {
              id: crypto.randomUUID(),
              role: 'assistant',
              content: answer,
              timestamp: Date.now(),
            },
          ]
          persist(updated)
          return updated
        })
      } catch {
        setError('Erro ao obter resposta da IA. Tente novamente.')
      } finally {
        setIsSending(false)
      }
    },
    [getFormData, simulationId, persist],
  )

  const sendMessage = (content: string) => {
    const trimmed = content.trim()

    if (!trimmed || isSending) {
      return
    }

    const previousMessages = messages
    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmed,
      timestamp: Date.now(),
    }
    const updated = [...messages, userMessage]

    setMessages(updated)
    persist(updated)

    void askQuestion(trimmed, previousMessages)
  }

  const retry = () => {
    const lastUserIndex = messages.map((m) => m.role).lastIndexOf('user')

    if (lastUserIndex === -1) {
      return
    }

    const lastUserMessage = messages[lastUserIndex]
    const context = messages.slice(0, lastUserIndex)

    void askQuestion(lastUserMessage.content, context)
  }

  return { messages, isSending, error, sendMessage, retry }
}
