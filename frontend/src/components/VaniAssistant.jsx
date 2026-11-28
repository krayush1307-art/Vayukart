import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  X,
  Send,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Minimize2,
  LoaderCircle,
  Sparkles,
  ShoppingCart,
} from "lucide-react";

import { useTheme } from "./ThemeContext";
import { useCart } from "./CartContext";
import VaniAvatar from "./VaniAvatar";

const API_URL = "https://vayukart-backend.onrender.com/api/vani/chat";

const getSpeechLanguage = (language) => {
  if (language === "Hindi" || language === "Hinglish") return "hi-IN";
  return "en-IN";
};

const findPreferredVoice = (voices, language) => {
  const lang = getSpeechLanguage(language).slice(0, 2);

  const matchingVoices = voices.filter((voice) =>
    voice.lang.toLowerCase().startsWith(lang),
  );

  if (!matchingVoices.length) return null;

  const femaleKeywords =
    /female|woman|zira|samantha|susan|karen|heera|priya|neerja|swara|veena/i;

  return (
    matchingVoices.find((voice) => femaleKeywords.test(voice.name)) ||
    matchingVoices.find((voice) => voice.localService) ||
    matchingVoices[0]
  );
};

const initialMessage = {
  role: "assistant",
  content:
    "Namaste! Main VANI hoon, VayuKart ki shopping assistant. Aap kya dhoondh rahe hain?",
  language: "Hinglish",
};

function VaniAssistant() {
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { addToCart } = useCart();

  const isDark = theme === "dark";

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([initialMessage]);
  const [loading, setLoading] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [lastProducts, setLastProducts] = useState([]);
  const [micLanguage, setMicLanguage] = useState("hi-IN");

  const messagesEndRef = useRef(null);
  const recognitionRef = useRef(null);
  const transcriptRef = useRef("");
  const sendingRef = useRef(false);
  const voiceEnabledRef = useRef(true);
  const lastLanguageRef = useRef("Hinglish");

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
  }, [voiceEnabled]);

  useEffect(() => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    setVoiceSupported(Boolean(SpeechRecognition));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading, isOpen]);

  useEffect(() => {
    const openVani = () => setIsOpen(true);

    window.addEventListener("vani:open", openVani);

    return () => {
      window.removeEventListener("vani:open", openVani);
    };
  }, []);

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
      recognitionRef.current?.abort();
    };
  }, []);

  const speak = (text, language = "English") => {
    if (!voiceEnabledRef.current || !("speechSynthesis" in window) || !text) {
      return;
    }

    window.speechSynthesis.cancel();
    setSpeaking(false);

    const cleanText = text
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/\*(.*?)\*/g, "$1")
      .replace(/__(.*?)__/g, "$1")
      .replace(/_(.*?)_/g, "$1")
      .replace(/`{1,3}/g, "")
      .replace(/\|/g, " ")
      .replace(/#{1,6}\s?/g, "")
      .replace(/[*_~]/g, "")
      .replace(/\s+/g, " ")
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);

    utterance.lang = getSpeechLanguage(language);
    utterance.rate = 0.94;
    utterance.pitch = 1.04;
    utterance.volume = 1;

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = findPreferredVoice(voices, language);

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  const sendMessage = async (event, overrideMessage = null) => {
    event?.preventDefault();

    const message =
      typeof overrideMessage === "string"
        ? overrideMessage.trim()
        : input.trim();

    if (!message || sendingRef.current) return;

    sendingRef.current = true;

    const previousMessages = messages
      .filter((item) => ["user", "assistant"].includes(item.role))
      .slice(-20)
      .map(({ role, content }) => ({ role, content }));

    const productContext = lastProducts.slice(0, 16).map((product) => ({
      id: product.id,
      name: product.name,
      brand: product.brand || "",
      category: product.category || "",
      price: product.price,
    }));

    setMessages((previous) => [
      ...previous,
      { role: "user", content: message },
    ]);

    setInput("");
    setLoading(true);

    try {
      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message,
          history: previousMessages,
          contextProducts: productContext,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "VANI is temporarily unavailable.");
      }

      const reply = data.reply || "Sorry, could you please say that again?";

      const responseLanguage =
        data.responseLanguage || lastLanguageRef.current || "English";

      lastLanguageRef.current = responseLanguage;

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: reply,
          language: responseLanguage,
        },
      ]);

      speak(reply, responseLanguage);

      if (Array.isArray(data.products) || Array.isArray(data.alternatives)) {
        const combinedProducts = [
          ...(data.products || []),
          ...(data.alternatives || []),
        ];

        setLastProducts(combinedProducts);
      }

      // Add a product only when the backend has verified the product
      // and the customer has explicitly requested the cart action.
      if (data.cartAction?.type === "add" && data.cartAction.product) {
        const product = data.cartAction.product;

        addToCart(
          {
            ...product,
            id: Number(product.id),
            price: Number(product.price),
          },
          Number(data.cartAction.quantity) || 1,
        );

        setMessages((previous) => [
          ...previous,
          {
            role: "assistant",
            content:
              responseLanguage === "Hindi"
                ? "उत्पाद आपके कार्ट में जोड़ दिया गया है।"
                : responseLanguage === "Hinglish"
                  ? "Product aapke cart mein add ho gaya hai."
                  : "The product has been added to your cart.",
            language: responseLanguage,
          },
        ]);
      }

      // Only navigate to paths returned by the backend allowlist.
      const allowedPaths = [
        "/",
        "/products",
        "/cart",
        "/checkout",
        "/profile",
        "/wishlist",
      ];

      if (
        data.navigation?.type === "product" &&
        Number.isInteger(Number(data.navigation.productId)) &&
        Number(data.navigation.productId) > 0
      ) {
        navigate(`/products/${Number(data.navigation.productId)}`);
      } else if (
        data.navigation?.type === "search" &&
        data.navigation.path === "/products"
      ) {
        const query = new URLSearchParams(data.navigation.query || {});
        navigate(`/products?${query.toString()}`);
      } else if (
        data.navigation?.type === "page" &&
        allowedPaths.includes(data.navigation.path)
      ) {
        navigate(data.navigation.path);
      }
    } catch (error) {
      console.error("VANI chat error:", error);

      const errorMessage =
        error.message ||
        "VANI se connection nahi ho pa raha. Please try again.";

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: errorMessage,
          language: lastLanguageRef.current,
        },
      ]);
    } finally {
      sendingRef.current = false;
      setLoading(false);
    }
  };

  const startListening = () => {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition || loading || listening) return;

    window.speechSynthesis?.cancel();
    setSpeaking(false);

    transcriptRef.current = "";

    const recognition = new SpeechRecognition();

    recognition.lang = micLanguage;
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListening(true);
    };

    recognition.onresult = (event) => {
      let finalTranscript = "";
      let interimTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];

        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interimTranscript += result[0].transcript;
        }
      }

      if (finalTranscript) {
        transcriptRef.current += `${finalTranscript} `;
      }

      setInput(`${transcriptRef.current}${interimTranscript}`.trim());
    };

    recognition.onerror = (event) => {
      console.error("VANI microphone error:", event.error);
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);

      const finalMessage = transcriptRef.current.trim();

      if (finalMessage) {
        setInput("");
        sendMessage(null, finalMessage);
      }
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch (error) {
      console.error("VANI microphone start error:", error);
      setListening(false);
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
  };

  const closeAssistant = () => {
    setIsOpen(false);
    window.speechSynthesis?.cancel();
    recognitionRef.current?.abort();
    transcriptRef.current = "";
    setSpeaking(false);
    setListening(false);
  };

  const toggleVoice = () => {
    if (voiceEnabled) {
      window.speechSynthesis?.cancel();
      setSpeaking(false);
    }

    setVoiceEnabled((value) => !value);
  };

  const panelBg = isDark
    ? "border-white/10 bg-[#111A2D] text-white"
    : "border-slate-200 bg-white text-slate-900";

  const mutedText = isDark ? "text-slate-400" : "text-slate-500";

  const assistantBubble = isDark
    ? "bg-[#1D2B45] text-slate-100"
    : "bg-slate-100 text-slate-800";

  const assistantStatus = listening
    ? "Listening to you..."
    : speaking
      ? "Speaking..."
      : loading
        ? "Thinking..."
        : "Your shopping companion";

  return (
    <div className="fixed bottom-5 right-5 z-[100]">
      {isOpen && (
        <section
          className={`mb-4 flex h-[min(720px,88vh)] w-[min(400px,calc(100vw-32px))] flex-col overflow-hidden rounded-3xl border shadow-2xl ${panelBg}`}
        >
          {/* Header */}
          <div className="flex items-center justify-between bg-blue-600 px-4 py-3 text-white">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/15">
                <Sparkles size={21} />
              </div>

              <div>
                <h2 className="font-bold">VANI</h2>
                <p className="text-xs text-blue-100">
                  Your VayuKart Shopping Assistant
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleVoice}
                title={voiceEnabled ? "Mute voice" : "Enable voice"}
                aria-label={voiceEnabled ? "Mute voice" : "Enable voice"}
                className="rounded-lg p-2 transition hover:bg-white/15"
              >
                {voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
              </button>

              <button
                type="button"
                onClick={closeAssistant}
                aria-label="Minimize VANI"
                className="rounded-lg p-2 transition hover:bg-white/15"
              >
                <Minimize2 size={18} />
              </button>

              <button
                type="button"
                onClick={closeAssistant}
                aria-label="Close VANI"
                className="rounded-lg p-2 transition hover:bg-white/15"
              >
                <X size={19} />
              </button>
            </div>
          </div>

          {/* Existing avatar component retained */}
          <div
            className={`relative shrink-0 overflow-hidden ${
              isDark
                ? "bg-gradient-to-b from-[#17243D] to-[#111A2D]"
                : "bg-gradient-to-b from-blue-50 to-white"
            }`}
          >
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div
                className={`h-40 w-40 rounded-full blur-3xl ${
                  isDark ? "bg-blue-500/25" : "bg-blue-300/40"
                }`}
              />
            </div>

            <div className="relative z-10">
              <VaniAvatar speaking={speaking} height={210} />
            </div>

            <div className="absolute bottom-2 left-0 right-0 z-20 flex justify-center">
              <div
                className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs shadow-lg backdrop-blur-md ${
                  isDark
                    ? "border-white/10 bg-[#111A2D]/85 text-blue-200"
                    : "border-blue-100 bg-white/90 text-blue-700"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    listening
                      ? "animate-pulse bg-rose-500"
                      : speaking
                        ? "animate-pulse bg-green-400"
                        : loading
                          ? "animate-pulse bg-amber-400"
                          : "bg-green-500"
                  }`}
                />
                {assistantStatus}
              </div>
            </div>
          </div>

          {/* Conversation */}
          <div
            className="flex-1 space-y-4 overflow-y-auto p-4"
            aria-live="polite"
          >
            {messages.map((item, index) => (
              <div
                key={`${index}-${item.role}`}
                className={`flex ${
                  item.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-6 ${
                    item.role === "user"
                      ? "rounded-br-sm bg-blue-600 text-white"
                      : `rounded-bl-sm ${assistantBubble}`
                  }`}
                >
                  {item.content}
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-sm text-blue-500">
                <LoaderCircle size={17} className="animate-spin" />
                VANI is thinking...
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={sendMessage}
            className={`border-t p-3 ${
              isDark ? "border-white/10" : "border-slate-200"
            }`}
          >
            {listening && (
              <p className="mb-2 text-center text-xs text-rose-500">
                Listening... Speak now
              </p>
            )}

            <div className="mb-2 flex items-center justify-between">
              <span className={`text-[11px] ${mutedText}`}>
                Voice input language
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={listening}
                  onClick={() => setMicLanguage("hi-IN")}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                    micLanguage === "hi-IN"
                      ? "bg-blue-600 text-white"
                      : isDark
                        ? "bg-[#1D2B45] text-slate-300"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  हिन्दी
                </button>

                <button
                  type="button"
                  disabled={listening}
                  onClick={() => setMicLanguage("en-IN")}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${
                    micLanguage === "en-IN"
                      ? "bg-blue-600 text-white"
                      : isDark
                        ? "bg-[#1D2B45] text-slate-300"
                        : "bg-slate-100 text-slate-600"
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Talk to VANI or type here..."
                maxLength={1000}
                disabled={loading}
                className={`min-w-0 flex-1 rounded-xl border px-4 py-3 text-sm outline-none transition focus:border-blue-500 ${
                  isDark
                    ? "border-white/10 bg-[#0A1020] text-white placeholder:text-slate-500"
                    : "border-slate-200 bg-slate-50 text-slate-900 placeholder:text-slate-400"
                }`}
              />

              {voiceSupported && (
                <button
                  type="button"
                  onClick={listening ? stopListening : startListening}
                  disabled={loading}
                  aria-label={
                    listening ? "Stop microphone" : "Start microphone"
                  }
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition disabled:opacity-40 ${
                    listening
                      ? "bg-rose-500 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-blue-100 dark:bg-[#1D2B45] dark:text-slate-200"
                  }`}
                >
                  {listening ? <MicOff size={19} /> : <Mic size={19} />}
                </button>
              )}

              <button
                type="submit"
                disabled={!input.trim() || loading}
                aria-label="Send message"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {loading ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <Send size={18} />
                )}
              </button>
            </div>

            <p className={`mt-2 text-center text-[10px] ${mutedText}`}>
              <ShoppingCart size={11} className="mr-1 inline" />
              VANI can help you discover products and manage your cart.
            </p>
          </form>
        </section>
      )}

      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open VANI assistant"
          className="group relative flex h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-full border-2 border-blue-400 bg-[#17243D] shadow-xl shadow-blue-600/30 transition hover:scale-105"
        >
          <div className="pointer-events-none absolute inset-0">
            <VaniAvatar height={100} />
          </div>

          <span className="absolute -right-1 top-0 h-3 w-3 rounded-full border-2 border-white bg-green-500" />

          <span className="absolute right-[84px] whitespace-nowrap rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white opacity-0 shadow-lg transition group-hover:opacity-100">
            Chat with VANI
          </span>
        </button>
      )}
    </div>
  );
}

export default VaniAssistant;
