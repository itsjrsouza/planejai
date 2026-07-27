import { Loader2, Send } from 'lucide-react'
import { type KeyboardEvent, useEffect, useRef, useState } from 'react'

import { Button } from '@/components/shared/Button'
import { useConversation } from '@/hooks/useConversation'

interface ChatProps {
  simulationId: string
}

export function Chat({ simulationId }: ChatProps) {
  const { messages, isSending, error, sendMessage, retry } =
    useConversation(simulationId)
  const [input, setInput] = useState('')
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isSending])

  const handleSend = () => {
    if (!input.trim() || isSending) {
      return
    }

    sendMessage(input)
    setInput('')
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <div className="border-border mt-5 border-t pt-4">
      <h3 className="text-foreground mb-3 text-sm font-semibold">
        💬 Converse com a IA sobre sua simulação
      </h3>

      <div className="flex h-[300px] flex-col gap-3 overflow-y-auto pr-1 [scrollbar-color:var(--border)_transparent]">
        {messages.length === 0 && (
          <p className="text-muted-foreground text-sm">
            Faça uma pergunta sobre o seu diagnóstico financeiro.
          </p>
        )}

        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex flex-col ${message.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <span className="text-muted-foreground mb-1 text-xs font-medium">
              {message.role === 'user' ? 'Você' : 'IA'}
            </span>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm leading-relaxed whitespace-pre-wrap ${
                message.role === 'user'
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-secondary-button text-foreground'
              }`}
            >
              {message.content}
            </div>
          </div>
        ))}

        {isSending && (
          <div className="flex flex-col items-start">
            <span className="text-muted-foreground mb-1 text-xs font-medium">
              IA
            </span>
            <div className="bg-secondary-button text-muted-foreground flex items-center gap-2 rounded-2xl px-4 py-2 text-sm">
              <Loader2 size={14} className="animate-spin" />
              Digitando...
            </div>
          </div>
        )}

        {error && (
          <div className="flex flex-col items-start gap-2">
            <p className="text-sm text-red-500">⚠️ {error}</p>
            <Button
              variant="secondary"
              className="px-4 py-2 text-xs"
              onClick={retry}
            >
              Tentar novamente
            </Button>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="bg-input mt-3 flex items-end gap-2 rounded-2xl p-3 shadow-[4px_4px_18px_0px_rgba(0,0,0,0.2)]">
        <textarea
          autoFocus
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Pergunte algo sobre sua simulação..."
          className="text-foreground placeholder:text-muted-foreground max-h-24 w-full resize-none bg-transparent text-sm outline-none"
        />
        <Button
          variant="primary"
          icon={Send}
          className="px-3 py-2"
          disabled={!input.trim() || isSending}
          onClick={handleSend}
        />
      </div>
    </div>
  )
}
