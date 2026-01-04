"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Send, Bot, User, Sparkles, BookOpen, Calculator, Atom, Leaf, Copy, ThumbsUp, ThumbsDown, Mic } from "lucide-react"
import { cn } from "@/lib/utils"
import { MobileNav } from "@/components/mobile-nav"
import Link from "next/link"

const suggestedTopics = [
  { icon: Atom, label: "Physics", query: "Explain electromagnetic induction" },
  { icon: Calculator, label: "Math", query: "How to solve integration problems?" },
  { icon: BookOpen, label: "Chemistry", query: "What are organic compounds?" },
  { icon: Leaf, label: "Biology", query: "Explain DNA replication process" },
]

const subjectConfig: Record<string, { icon: any, query: string }> = {
  "Physics": { icon: Atom, query: "Explain electromagnetic induction" },
  "Mathematics": { icon: Calculator, query: "How to solve integration problems?" },
  "Chemistry": { icon: BookOpen, query: "What are organic compounds?" },
  "Biology": { icon: Leaf, query: "Explain DNA replication process" },
  "Computer Science": { icon: BookOpen, query: "Explain variables and data types" },
  "English": { icon: BookOpen, query: "How to write an essay?" },
}

interface ChatInterfaceProps {
  userName: string
  enrolledSubjects: string[]
  subjectTopics?: Record<string, { title: string, content: string }>
}

export function ChatInterface({ userName, enrolledSubjects, subjectTopics = {} }: ChatInterfaceProps) {
  // Determine which topics to display based on enrollment
  const displayTopics = enrolledSubjects.length > 0 
    ? enrolledSubjects.map(subject => {
        const nextTopic = subjectTopics[subject];
        const config = subjectConfig[subject] || { icon: BookOpen };
        
        return {
          icon: config.icon,
          label: subject,
          query: nextTopic ? `Explain ${nextTopic.title}` : `Tell me about ${subject}`,
          topicName: nextTopic?.title,
          content: nextTopic?.content // Store content for context
        }
      })
    : [];

  // Format subjects list for the greeting
  const subjectsList = enrolledSubjects.length > 0
    ? enrolledSubjects.length === 1 
      ? enrolledSubjects[0]
      : `${enrolledSubjects.slice(0, -1).join(", ")} and ${enrolledSubjects.slice(-1)}`
    : "your subjects";

  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: `Assalam-o-Alaikum, ${userName}! I'm your AI tutor specialized in Punjab Board syllabus for Class 9 and 10. I can help you with ${subjectsList}. What would you like to learn today?`,
    },
  ])
  const [input, setInput] = useState("")
  const [isTyping, setIsTyping] = useState(false)
  const [activeContext, setActiveContext] = useState<{ title: string, content: string } | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isTyping])

  const handleSend = async () => {
    if (!input.trim()) return

    const userMessage = { role: "user", content: input }
    setMessages((prev) => [...prev, userMessage])
    setInput("")
    setIsTyping(true)

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: input,
          topicTitle: activeContext?.title,
          topicContent: activeContext?.content
        }),
      })

      if (!response.body) throw new Error("No response body")

      const reader = response.body.getReader()
      const decoder = new TextDecoder()
      let aiResponseText = ""

      setMessages((prev) => [...prev, { role: "assistant", content: "" }])

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        aiResponseText += chunk
        
        setMessages((prev) => {
          const newMessages = [...prev]
          newMessages[newMessages.length - 1].content = aiResponseText
          return newMessages
        })
      }
    } catch (error) {
      console.error("Chat error:", error)
      setMessages((prev) => [...prev, { role: "assistant", content: "Sorry, I encountered an error. Please try again." }])
    } finally {
      setIsTyping(false)
      setActiveContext(null) // Reset context after sending
    }
  }

  const handleTopicClick = (query: string, title?: string, content?: string) => {
    setInput(query)
    if (title && content) {
      setActiveContext({ title, content })
    }
  }

  return (
    <div className="flex h-full flex-col">
      {/* Header - responsive padding and mobile nav */}
      <div className="flex items-center justify-between border-b border-border px-4 sm:px-6 py-3 sm:py-4">
        <div className="flex items-center gap-3">
          <MobileNav />
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl bg-primary">
            <Bot className="h-4 w-4 sm:h-5 sm:w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-semibold text-foreground flex items-center gap-2 text-sm sm:text-base">
              AI Tutor
              <Sparkles className="h-3 w-3 sm:h-4 sm:w-4 text-amber-500" />
            </h1>
            <p className="text-[10px] sm:text-xs text-muted-foreground">Punjab Board - Class 9 & 10</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/voice-agent">
            <Button variant="outline" size="sm" className="text-xs sm:text-sm bg-transparent border-primary/50 hover:bg-primary/10">
              <Mic className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1 sm:mr-2 text-primary" />
              Voice Agent
            </Button>
          </Link>
          <Button variant="outline" size="sm" className="text-xs sm:text-sm bg-transparent" onClick={() => setMessages([])}>
            New Chat
          </Button>
        </div>
      </div>

      {/* Messages - responsive padding */}
      <ScrollArea className="flex-1 p-4 sm:p-6">
        <div className="mx-auto max-w-3xl space-y-4 sm:space-y-6">
          {messages.map((message, index) => (
            <div key={index} className={cn("flex gap-2 sm:gap-3", message.role === "user" ? "flex-row-reverse" : "")}>
              <div
                className={cn(
                  "flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full",
                  message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted",
                )}
              >
                {message.role === "user" ? (
                  <User className="h-3 w-3 sm:h-4 sm:w-4" />
                ) : (
                  <Bot className="h-3 w-3 sm:h-4 sm:w-4" />
                )}
              </div>
              <div
                className={cn(
                  "max-w-[85%] sm:max-w-[80%] rounded-2xl px-3 sm:px-4 py-2 sm:py-3",
                  message.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted",
                )}
              >
                <p className="text-xs sm:text-sm whitespace-pre-wrap">{message.content}</p>
                {message.role === "assistant" && message.content && (
                  <div className="mt-2 flex items-center gap-1 border-t border-border/50 pt-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground hover:text-foreground"
                    >
                      <Copy className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground hover:text-foreground"
                    >
                      <ThumbsUp className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-5 w-5 sm:h-6 sm:w-6 text-muted-foreground hover:text-foreground"
                    >
                      <ThumbsDown className="h-2.5 w-2.5 sm:h-3 sm:w-3" />
                    </Button>
                  </div>
                )}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex gap-2 sm:gap-3">
              <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-full bg-muted">
                <Bot className="h-3 w-3 sm:h-4 sm:w-4" />
              </div>
              <div className="rounded-2xl bg-muted px-3 sm:px-4 py-2 sm:py-3">
                <div className="flex items-center gap-1">
                  <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 animate-bounce rounded-full bg-muted-foreground [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 sm:h-2 sm:w-2 animate-bounce rounded-full bg-muted-foreground" />
                </div>
              </div>
            </div>
          )}

          {/* Suggested Topics - single column on mobile */}
          {messages.length === 1 && displayTopics.length > 0 && (
            <div className="pt-4">
              <p className="mb-3 text-xs sm:text-sm text-muted-foreground">Quick topics to get started:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {displayTopics.map((topic) => (
                  <button
                    key={topic.label}
                    onClick={() => handleTopicClick(topic.query, topic.topicName, topic.content)}
                    className="flex items-center gap-3 rounded-xl border border-border bg-card p-2.5 sm:p-3 text-left transition-colors hover:bg-muted"
                  >
                    <div className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg bg-muted">
                      <topic.icon className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm font-medium text-foreground">{topic.label}</p>
                      <p className="text-[10px] sm:text-xs text-muted-foreground line-clamp-1">
                        {(topic as any).topicName || topic.query}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Input - responsive padding */}
      <div className="border-t border-border p-3 sm:p-4">
        <div className="mx-auto max-w-3xl">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <Input
                placeholder="Ask anything about your syllabus..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                className="pr-12 py-5 sm:py-6 text-sm sm:text-base"
              />
              <Button
                size="icon"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 h-7 w-7 sm:h-8 sm:w-8"
                onClick={handleSend}
                disabled={!input.trim()}
              >
                <Send className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </Button>
            </div>
          </div>
          <p className="mt-2 text-center text-[10px] sm:text-xs text-muted-foreground">
            AI Tutor can make mistakes. Verify important information with your textbooks.
          </p>
        </div>
      </div>
    </div>
  )
}
