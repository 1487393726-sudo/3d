'use client'

import { Html } from '@react-three/drei'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useI18n } from '../../../i18n'
import { importFloorPlanToScene } from '../../../lib/ai-floorplan-parser'
import {
  analyzeFloorPlanImage,
  type FloorPlanData,
  generateFloorPlanFromText,
} from '../../../lib/ai-service'
import useEditor from '../../../store/use-editor'

type Message = {
  id: string
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
  floorPlanData?: FloorPlanData
}

type Session = {
  id: string
  title: string
  messages: Message[]
  createdAt: Date
}

export const AIBuildTool: React.FC = () => {
  const { t } = useI18n()
  const [sessions, setSessions] = useState<Session[]>([
    {
      id: '1',
      title: 'AI modeling feature added to this project',
      messages: [],
      createdAt: new Date(),
    },
  ])
  const [activeSessionId, setActiveSessionId] = useState<string>('1')
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [apiConfig, setApiConfig] = useState({
    url: process.env.NEXT_PUBLIC_AI_API_URL || '/api/ai',
    apiKey: '',
  })
  const [showSettings, setShowSettings] = useState(false)

  // Load API config from localStorage on mount
  useEffect(() => {
    const storedUrl = localStorage.getItem('aiApiUrl')
    if (storedUrl) {
      setApiConfig((prev) => ({ ...prev, url: storedUrl }))
    }
  }, [])
  const abortControllerRef = useRef<AbortController | null>(null)

  const activeSession = sessions.find((s) => s.id === activeSessionId)

  const handleSendMessage = useCallback(async () => {
    if (!input.trim() && !selectedImage) return

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date(),
    }

    // Add user message to session
    setSessions((prev) =>
      prev.map((session) =>
        session.id === activeSessionId
          ? { ...session, messages: [...session.messages, userMessage] }
          : session,
      ),
    )
    setInput('')
    setIsLoading(true)
    setError(null)
    abortControllerRef.current = new AbortController()

    try {
      let result
      if (selectedImage) {
        result = await analyzeFloorPlanImage(selectedImage, {
          signal: abortControllerRef.current.signal,
        })
      } else {
        result = await generateFloorPlanFromText(input, {
          signal: abortControllerRef.current.signal,
        })
      }

      if (result.success) {
        const assistantMessage: Message = {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          content: selectedImage
            ? 'I have analyzed your floor plan. Click "Apply" to import the generated layout into the scene.'
            : 'I have generated a floor plan layout based on your description. Click "Apply" to import the layout into the scene.',
          timestamp: new Date(),
          floorPlanData: result.data,
        }
        setSessions((prev) =>
          prev.map((session) =>
            session.id === activeSessionId
              ? { ...session, messages: [...session.messages, assistantMessage] }
              : session,
          ),
        )
      } else {
        setError(result.error)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error')
    } finally {
      setIsLoading(false)
      setSelectedImage(null)
    }
  }, [input, selectedImage, activeSessionId, t])

  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = (event) => {
      const result = event.target?.result
      if (typeof result === 'string') {
        setSelectedImage(result)
      }
    }
    reader.readAsDataURL(file)
  }, [])

  const handleApply = useCallback(async (floorPlanData: FloorPlanData) => {
    try {
      await importFloorPlanToScene(floorPlanData)
      useEditor.getState().setTool('wall')
      useEditor.getState().setMode('select')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to import floor plan')
    }
  }, [])

  const handleCancel = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
    }
    useEditor.getState().setTool('wall')
    useEditor.getState().setMode('select')
  }, [])

  const handleNewSession = useCallback(() => {
    const newSession: Session = {
      id: Date.now().toString(),
      title: `New session - ${new Date().toISOString().split('T')[0]}`,
      messages: [],
      createdAt: new Date(),
    }
    setSessions((prev) => [newSession, ...prev])
    setActiveSessionId(newSession.id)
  }, [])

  return (
    <Html center zIndexRange={[100, 0]}>
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex w-96 max-h-[80vh] flex-col rounded-xl border border-zinc-700 bg-zinc-900 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 p-4">
          <h2 className="text-lg font-semibold text-white">AI Modeling Assistant</h2>
          <div className="flex items-center gap-2">
            <button
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              onClick={() => {
                const url = window.prompt('Enter AI API URL:', apiConfig.url)
                if (url !== null) {
                  setApiConfig((prev) => ({ ...prev, url }))
                  localStorage.setItem('aiApiUrl', url)
                }
              }}
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </button>
            <button
              className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              onClick={handleCancel}
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Session List */}
        <div className="border-b border-zinc-800 p-2">
          <button
            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 py-2 text-sm text-zinc-300 hover:bg-zinc-700"
            onClick={handleNewSession}
          >
            + New Session
          </button>
          <div className="mt-2 space-y-1">
            {sessions.map((session) => (
              <button
                key={session.id}
                className={`w-full rounded-lg px-3 py-2 text-left text-sm ${
                  session.id === activeSessionId
                    ? 'bg-indigo-600/20 text-indigo-300'
                    : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200'
                }`}
                onClick={() => setActiveSessionId(session.id)}
              >
                <div className="truncate">{session.title}</div>
                <div className="text-xs text-zinc-500"> {session.messages.length} messages</div>
              </button>
            ))}
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4">
          {activeSession?.messages.map((message) => (
            <div
              key={message.id}
              className={`mb-4 ${message.role === 'user' ? 'text-right' : 'text-left'}`}
            >
              <div
                className={`inline-block max-w-[80%] rounded-lg px-4 py-2 ${
                  message.role === 'user' ? 'bg-indigo-600 text-white' : 'bg-zinc-800 text-zinc-200'
                }`}
              >
                {message.content}
                {message.floorPlanData && (
                  <div className="mt-2">
                    <button
                      className="rounded bg-green-600 px-3 py-1 text-sm text-white hover:bg-green-700"
                      onClick={() => handleApply(message.floorPlanData!)}
                    >
                      Apply to scene
                    </button>
                  </div>
                )}
              </div>
              <div className="mt-1 text-xs text-zinc-500">
                {message.timestamp.toLocaleTimeString()}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className="text-left">
              <div className="inline-block rounded-lg bg-zinc-800 px-4 py-2 text-zinc-200">
                <div className="flex space-x-2">
                  <div className="h-2 w-2 animate-bounce rounded-full bg-zinc-400"></div>
                  <div
                    className="h-2 w-2 animate-bounce rounded-full bg-zinc-400"
                    style={{ animationDelay: '0.2s' }}
                  ></div>
                  <div
                    className="h-2 w-2 animate-bounce rounded-full bg-zinc-400"
                    style={{ animationDelay: '0.4s' }}
                  ></div>
                </div>
              </div>
            </div>
          )}
          {error && (
            <div className="rounded-lg bg-red-900/50 p-3 text-sm text-red-200">{error}</div>
          )}
        </div>

        {/* Input Area */}
        <div className="border-t border-zinc-800 p-4">
          {selectedImage && (
            <div className="mb-2 rounded-lg bg-zinc-800 p-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-zinc-300">Image selected</span>
                <button
                  className="text-zinc-400 hover:text-white"
                  onClick={() => setSelectedImage(null)}
                >
                  ×
                </button>
              </div>
            </div>
          )}
          <div className="flex space-x-2">
            <button
              className="rounded-lg bg-zinc-800 p-2 text-zinc-400 hover:bg-zinc-700 hover:text-white"
              onClick={() => fileInputRef.current?.click()}
            >
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
            </button>
            <input
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              type="file"
              onChange={handleImageUpload}
            />
            <textarea
              className="flex-1 resize-none rounded-lg border border-zinc-700 bg-zinc-800 p-2 text-white placeholder-zinc-500 focus:border-indigo-500 focus:outline-none"
              rows={2}
              placeholder="Describe the floor plan you want..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSendMessage()
                }
              }}
            />
            <button
              className="rounded-lg bg-indigo-600 px-4 py-2 text-white hover:bg-indigo-700 disabled:opacity-50"
              onClick={handleSendMessage}
              disabled={isLoading || (!input.trim() && !selectedImage)}
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </Html>
  )
}
