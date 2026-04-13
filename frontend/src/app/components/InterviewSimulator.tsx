import { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "motion/react";
import {
  X, Send, User, Bot, Sparkles, MessageSquare,
  Mic, MicOff, Volume2, VolumeX, Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { chatWithInterviewer, deleteInterviewSession } from "../../lib/api";
import type { Message, InterviewSessionMeta } from "../../lib/types";

// ─── Types Web Speech API ─────────────────────────────────────────────────────
interface ISpeechRecognition extends EventTarget {
  lang:            string;
  continuous:      boolean;
  interimResults:  boolean;
  start():         void;
  stop():          void;
  abort():         void;
  onresult:  ((event: SpeechRecognitionEvent) => void) | null;
  onerror:   ((event: Event) => void) | null;
  onend:     (() => void) | null;
}
interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}
declare global {
  interface Window {
    SpeechRecognition?:       new () => ISpeechRecognition;
    webkitSpeechRecognition?: new () => ISpeechRecognition;
  }
}

interface InterviewSimulatorProps {
  onClose:         () => void;
  existingSessions?: InterviewSessionMeta[];
  onSessionsChange?: () => void;
}

export function InterviewSimulator({
  onClose,
  existingSessions = [],
  onSessionsChange,
}: InterviewSimulatorProps) {
  const [messages, setMessages]         = useState<Message[]>([]);
  const [input, setInput]               = useState("");
  const [isLoading, setIsLoading]       = useState(false);
  const [voiceMode, setVoiceMode]       = useState(false);
  const [isRecording, setIsRecording]   = useState(false);
  const [isSpeaking, setIsSpeaking]     = useState(false);
  const [interimText, setInterimText]   = useState("");
  const [sessionId, setSessionId]       = useState<number | undefined>(undefined);
  const [showSessions, setShowSessions] = useState(false);

  const scrollRef      = useRef<HTMLDivElement>(null);
  const recognitionRef = useRef<ISpeechRecognition | null>(null);

  // ── TTS ────────────────────────────────────────────────────────────────────
  const speakText = useCallback((text: string) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance  = new SpeechSynthesisUtterance(text);
    utterance.lang   = "fr-FR";
    utterance.rate   = 0.95;
    utterance.pitch  = 1.05;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend   = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }, []);

  const stopSpeaking = () => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  };

  // ── Envoi ──────────────────────────────────────────────────────────────────
  const sendMessage = useCallback(async (textOverride?: string) => {
    const text = (textOverride ?? input).trim();
    if (!text || isLoading) return;

    const nextHistory: Message[] = [...messages, { role: "user", content: text }];
    setMessages(nextHistory);
    setInput("");
    setInterimText("");
    setIsLoading(true);

    try {
      const res = await chatWithInterviewer(nextHistory, sessionId);
      setSessionId(res.session_id);
      setMessages(res.messages as Message[]);
      if (voiceMode) speakText(res.response);
      onSessionsChange?.();
    } catch {
      // L'erreur est déjà toastée par handleResponse dans api.ts
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, messages, sessionId, voiceMode, speakText, onSessionsChange]);

  // ── STT ────────────────────────────────────────────────────────────────────
  const startRecording = useCallback(() => {
    const Cls = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!Cls) {
      toast.error("Votre navigateur ne supporte pas la reconnaissance vocale. Utilisez Chrome ou Edge.");
      return;
    }
    const recognition          = new Cls();
    recognition.lang           = "fr-FR";
    recognition.continuous     = false;
    recognition.interimResults = true;

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interim = "", final = "";
      for (let i = 0; i < event.results.length; i++) {
        const r = event.results[i];
        if (r.isFinal) final += r[0].transcript;
        else interim += r[0].transcript;
      }
      setInterimText(interim);
      if (final) setInput(final);
    };
    recognition.onerror = () => setIsRecording(false);
    recognition.onend   = () => {
      setIsRecording(false);
      setInterimText("");
      setInput((prev: string) => {
        if (prev.trim()) setTimeout(() => sendMessage(prev), 0);
        return prev;
      });
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
    stopSpeaking();
  }, [sendMessage]);

  const stopRecording = useCallback(() => {
    recognitionRef.current?.stop();
    setIsRecording(false);
  }, []);

  // ── Init (nouvelle session) ────────────────────────────────────────────────
  useEffect(() => {
    const init = async () => {
      setIsLoading(true);
      try {
        const res = await chatWithInterviewer([], undefined);
        setSessionId(res.session_id);
        setMessages(res.messages as Message[]);
        if (voiceMode) speakText(res.response);
        onSessionsChange?.();
      } catch {
        // toasté automatiquement
      } finally {
        setIsLoading(false);
      }
    };
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Charger une session existante ──────────────────────────────────────────
  const loadSession = async (sid: number) => {
    setSessionId(sid);
    setShowSessions(false);
    setMessages([]);
    setIsLoading(true);
    try {
      // On envoie un message vide pour récupérer la session sans réponse IA
      const res = await chatWithInterviewer([], sid);
      setMessages(res.messages as Message[]);
    } catch {
      // toasté
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteSession = async (sid: number, e: React.MouseEvent) => {
    e.stopPropagation();
    await deleteInterviewSession(sid);
    toast.success("Session supprimée.");
    onSessionsChange?.();
    if (sid === sessionId) {
      setSessionId(undefined);
      setMessages([]);
    }
  };

  // ── Auto-scroll ────────────────────────────────────────────────────────────
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, isLoading]);

  // ── Nettoyage ──────────────────────────────────────────────────────────────
  useEffect(() => () => {
    stopSpeaking();
    recognitionRef.current?.abort();
  }, []);

  // ─────────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────────
  const modal = (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-background/60 backdrop-blur-md p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative bg-background w-full max-w-2xl h-[85vh] rounded-3xl border border-border shadow-2xl overflow-hidden flex flex-col"
      >
        {/* Header */}
        <div className="p-6 border-b border-border flex items-center justify-between bg-muted/30">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-xl bg-accent/20 flex items-center justify-center text-accent">
              <MessageSquare className="size-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Simulateur d'Entretien</h2>
              <p className="text-sm text-muted-foreground flex items-center gap-1">
                <Sparkles className="size-3" />
                {sessionId ? `Session #${sessionId}` : "Nouvelle session"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Historique des sessions */}
            {existingSessions.length > 0 && (
              <div className="relative">
                <button
                  onClick={() => setShowSessions((s) => !s)}
                  className="px-3 py-1.5 text-xs font-medium rounded-full bg-muted border border-border hover:border-accent/50 transition-colors"
                >
                  Mes sessions ({existingSessions.length})
                </button>
                <AnimatePresence>
                  {showSessions && (
                    <motion.div
                      initial={{ opacity: 0, y: -8, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -8, scale: 0.95 }}
                      className="absolute right-0 top-full mt-2 w-64 bg-background border border-border rounded-xl shadow-xl z-10 overflow-hidden"
                    >
                      {existingSessions.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => loadSession(s.id)}
                          className={`w-full text-left px-4 py-3 hover:bg-muted/50 transition-colors flex items-center justify-between group ${s.id === sessionId ? "bg-accent/10" : ""}`}
                        >
                          <div>
                            <p className="text-sm font-medium">Session #{s.id}</p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(s.updated_at).toLocaleDateString("fr-FR", {
                                day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
                              })}
                            </p>
                          </div>
                          <button
                            onClick={(e) => handleDeleteSession(s.id, e)}
                            className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-all"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}

            {/* Toggle vocal */}
            <button
              onClick={() => { if (voiceMode) stopSpeaking(); setVoiceMode((v: boolean) => !v); }}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                voiceMode
                  ? "bg-accent text-accent-foreground border-accent"
                  : "bg-muted text-muted-foreground border-border hover:border-accent/50"
              }`}
            >
              {voiceMode ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}
              {voiceMode ? "Vocal ON" : "Vocal OFF"}
            </button>

            <button onClick={onClose} className="p-2 hover:bg-muted rounded-full transition-colors">
              <X className="size-5" />
            </button>
          </div>
        </div>

        {/* Bandeau écoute */}
        <AnimatePresence>
          {isRecording && (
            <motion.div
              initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }} className="overflow-hidden"
            >
              <div className="flex items-center justify-center gap-2 bg-red-500/10 border-b border-red-500/20 py-2 text-sm text-red-500 font-medium">
                {[0, 0.15, 0.3, 0.15, 0].map((delay, i) => (
                  <motion.div key={i} className="w-1 rounded-full bg-red-500"
                    animate={{ height: ["8px", "20px", "8px"] }}
                    transition={{ duration: 0.7, repeat: Infinity, delay }} />
                ))}
                <span className="ml-1">En écoute… parlez maintenant</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bandeau TTS */}
        <AnimatePresence>
          {isSpeaking && (
            <motion.div
              initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }} className="overflow-hidden"
            >
              <div className="flex items-center justify-center gap-2 bg-accent/10 border-b border-accent/20 py-2 text-sm text-accent font-medium">
                {[0, 0.2, 0.1, 0.3, 0].map((delay, i) => (
                  <motion.div key={i} className="w-1 rounded-full bg-accent"
                    animate={{ height: ["6px", "18px", "6px"] }}
                    transition={{ duration: 0.8, repeat: Infinity, delay }} />
                ))}
                <span className="ml-1">Le recruteur parle…</span>
                <button onClick={stopSpeaking} className="ml-2 underline text-xs opacity-70 hover:opacity-100">Arrêter</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Chat */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6 bg-muted/10">
          {messages.map((msg, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: msg.role === "user" ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div className={`flex gap-3 max-w-[85%] ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}>
                <div className={`size-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  msg.role === "user"
                    ? "bg-accent text-accent-foreground"
                    : "bg-muted border border-border text-muted-foreground"
                }`}>
                  {msg.role === "user" ? <User className="size-4" /> : <Bot className="size-4" />}
                </div>
                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-accent text-accent-foreground rounded-tr-none shadow-md shadow-accent/10"
                    : "bg-background border border-border rounded-tl-none shadow-sm"
                }`}>
                  {msg.content}
                  {msg.role === "assistant" && voiceMode && (
                    <button onClick={() => speakText(msg.content)}
                      className="mt-2 flex items-center gap-1 text-[10px] opacity-50 hover:opacity-100 transition-opacity">
                      <Volume2 className="size-3" /> Rejouer
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}

          <AnimatePresence>
            {interimText && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="flex justify-end">
                <div className="px-4 py-3 bg-accent/20 text-accent rounded-2xl rounded-tr-none text-sm italic max-w-[85%]">
                  {interimText}…
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-muted/50 p-4 rounded-2xl rounded-tl-none flex gap-2">
                {[0, 0.2, 0.4].map((d) => (
                  <div key={d} className="size-2 bg-muted-foreground/30 rounded-full animate-bounce"
                    style={{ animationDelay: `${d}s` }} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="p-6 border-t border-border bg-background">
          {voiceMode ? (
            <div className="flex flex-col items-center gap-3">
              <motion.button
                onClick={() => isRecording ? stopRecording() : startRecording()}
                disabled={isLoading}
                whileTap={{ scale: 0.93 }}
                className={`relative size-20 rounded-full flex items-center justify-center transition-all shadow-lg disabled:opacity-50 ${
                  isRecording ? "bg-red-500 text-white" : "bg-accent text-accent-foreground hover:opacity-90"
                }`}
              >
                {isRecording && (
                  <motion.span className="absolute inset-0 rounded-full bg-red-500 opacity-40"
                    animate={{ scale: [1, 1.6], opacity: [0.4, 0] }}
                    transition={{ duration: 1.2, repeat: Infinity }} />
                )}
                {isRecording ? <MicOff className="size-8" /> : <Mic className="size-8" />}
              </motion.button>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-widest">
                {isLoading ? "Le recruteur réfléchit…" : isRecording ? "Appuyez pour arrêter" : "Appuyez pour parler"}
              </p>
            </div>
          ) : (
            <>
              <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} className="relative flex items-center">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Répondez au recruteur…"
                  className="w-full pl-4 pr-24 py-4 bg-muted/30 border border-border rounded-xl focus:ring-2 focus:ring-accent/50 outline-none transition-all"
                  disabled={isLoading}
                />
                <button type="button"
                  onClick={() => isRecording ? stopRecording() : startRecording()}
                  disabled={isLoading}
                  className={`absolute right-14 p-2 rounded-lg transition-colors ${
                    isRecording ? "text-red-500 bg-red-500/10" : "text-muted-foreground hover:text-accent hover:bg-accent/10"
                  }`}
                >
                  {isRecording ? <MicOff className="size-5" /> : <Mic className="size-5" />}
                </button>
                <button type="submit" disabled={!input.trim() || isLoading}
                  className="absolute right-2 p-2 bg-accent text-accent-foreground rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50">
                  <Send className="size-5" />
                </button>
              </form>
              <p className="text-[10px] text-center text-muted-foreground mt-3 uppercase font-bold tracking-widest">
                Entrée pour envoyer · Micro pour dicter
              </p>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );

  return createPortal(modal, document.body);
}
