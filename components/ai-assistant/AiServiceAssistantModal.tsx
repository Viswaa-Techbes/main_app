"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Sparkles,
  X,
  RotateCcw,
  Bot,
  User,
  ShieldCheck,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  Sliders,
  Camera,
  Layers,
  HardDrive,
  Info,
  PackageCheck,
  Globe,
  Phone,
  MapPin,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { VoiceSpeechInput, AssistantLocale } from "./VoiceSpeechInput";
import {
  PackageCustomizerModal,
  RecommendationPackage,
} from "./PackageCustomizerModal";

export interface AiQuotationItem {
  name: string;
  category: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  notes?: string;
}

export interface AiQuotationData {
  mode: "chat" | "quotation";
  message: string;
  summary?: string;
  items: AiQuotationItem[];
  subtotal: number;
  gstRate: number;
  gstAmount: number;
  estimatedTotal: number;
  recommendations?: string[];
  provider?: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  quotation?: AiQuotationData;
  recommendations?: RecommendationPackage[];
  clarificationQuestions?: Array<{
    id: string;
    title: string;
    question: string;
    options: Array<{ label: string; value: string }>;
  }>;
  stage?: "gathering_requirements" | "recommendations";
  appliedFilters?: Array<{ key: string; label: string; value: any }>;
  budgetNote?: string | null;
  timestamp: string;
}

const WELCOME_MESSAGES: Record<AssistantLocale, ChatMessage> = {
  "en-IN": {
    id: "welcome-en",
    role: "assistant",
    content:
      "Hello & Welcome! 🙏 I am your **TechBes Smart AI Service Advisor**.\n\n" +
      "Explain what service you need in **English, தமிழ் (Tamil), or ಕನ್ನಡ (Kannada)** without any technical jargon.\n\n" +
      "*Examples:*\n" +
      "• *\"I need 4 CCTV cameras for my duplex home\"*\n" +
      "• *\"ನನಗೆ ಮನೆಯ CCTV ಬೇಕು\"*\n" +
      "• *\"En veetuku camera venum\"*\n" +
      "• *\"Office-ku WiFi coverage venum\"*\n\n" +
      "How can I help you today?",
    clarificationQuestions: [
      {
        id: "quick_start_en",
        title: "Popular Requirements",
        question: "Quick start with common requirements:",
        options: [
          { label: "🏠 Home CCTV (4 Cameras)", value: "I need 4 CCTV cameras for my home" },
          { label: "🛍️ Shop / Store CCTV", value: "Need CCTV setup for my retail shop" },
          { label: "🏢 Office Wi-Fi / LAN", value: "Need high-speed office WiFi coverage" },
          { label: "❓ Unsure (Help me plan)", value: "I don't know how many cameras I need, help me plan" },
        ],
      },
    ],
    timestamp: new Date().toISOString(),
  },
  "kn-IN": {
    id: "welcome-kn",
    role: "assistant",
    content:
      "ನಮಸ್ಕಾರ! 🙏 ನಾನು ನಿಮ್ಮ **TechBes ಸ್ಮಾರ್ಟ್ AI ಸೇವಾ ಸಹಾಯಕ**.\n\n" +
      "ಯಾವುದೇ ತಾಂತ್ರಿಕ ಗೊಂದಲವಿಲ್ಲದೆ ನಿಮ್ಮ ಅಗತ್ಯವನ್ನು ಸರಳ **ಕನ್ನಡದಲ್ಲಿ** ತಿಳಿಸಿ.\n\n" +
      "*ಉದಾಹರಣೆಗಳು:*\n" +
      "• *\"ನನಗೆ ಮನೆಯ CCTV ಬೇಕು\"*\n" +
      "• *\"ನನ್ನ ಮನೆಗೆ ಕ್ಯಾಮೆರಾ ಹಾಕಿಸಬೇಕು\"*\n" +
      "• *\"ನಾಲ್ಕು ಕ್ಯಾಮೆರಾ ಬೇಕು\"*\n" +
      "• *\"ನನಗೆ WiFi ಬೇಕು\"*\n\n" +
      "ಇಂದು ನಿಮಗೆ ಯಾವ ಸೇವೆ ಬೇಕಾಗಿದೆ?",
    clarificationQuestions: [
      {
        id: "quick_start_kn",
        title: "ಜನಪ್ರಿಯ ಅಗತ್ಯಗಳು (Quick Start)",
        question: "ಸಾಮಾನ್ಯ ಸೇವೆಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ:",
        options: [
          { label: "🏠 ಮನೆಗೆ CCTV (4 ಕ್ಯಾಮೆರಾ)", value: "ನನಗೆ ಮನೆಯ CCTV ಬೇಕು, 4 ಕ್ಯಾಮೆರಾ" },
          { label: "🛍️ ಅಂಗಡಿಗೆ ಕ್ಯಾಮೆರಾ", value: "ನನ್ನ ಅಂಗಡಿಗೆ ಕ್ಯಾಮೆರಾ ಹಾಕಿಸಬೇಕು" },
          { label: "🏢 ಆಫೀಸ್ Wi-Fi / ನೆಟ್‌ವರ್ಕ್", value: "ನನಗೆ WiFi ಬೇಕು ಆಫೀಸ್‌ಗೆ" },
          { label: "❓ ಅಂದಾಜು ಮಾಡಲು ಸಹಾಯ ಮಾಡಿ", value: "ಎಷ್ಟು ಕ್ಯಾಮೆರಾ ಬೇಕು ತಿಳಿಯುತ್ತಿಲ್ಲ, ಸಹಾಯ ಮಾಡಿ" },
        ],
      },
    ],
    timestamp: new Date().toISOString(),
  },
  "ta-IN": {
    id: "welcome-ta",
    role: "assistant",
    content:
      "வணக்கம்! 🙏 நான் உங்கள் **TechBes Smart AI Service Advisor**.\n\n" +
      "உங்கள் தேவையை எளிய **தமிழில்** கூறுங்கள்.\n\n" +
      "*உதாரணங்கள்:*\n" +
      "• *\"En veetuku camera venum\"*\n" +
      "• *\"வீட்டுக்கு 4 கேமரா வேண்டும்\"*\n" +
      "• *\"Office-ku WiFi coverage venum\"*\n\n" +
      "நான் உங்களுக்கு எவ்வாறு உதவ முடியும்?",
    clarificationQuestions: [
      {
        id: "quick_start_ta",
        title: "முக்கிய தேவைகள்",
        question: "தேவைகளை நேரடியாக தேர்வு செய்யவும்:",
        options: [
          { label: "🏠 வீட்டுக்கு CCTV (4 கேமரா)", value: "En veetuku 4 camera venum" },
          { label: "🛍️ கடைக்கு CCTV", value: "Kadai-ku camera setup theva" },
          { label: "🏢 Office Wi-Fi / LAN", value: "Office-ku WiFi coverage venum" },
          { label: "❓ முடிவு செய்ய உதவி தேவை", value: "Ethana camera venum therila, help pannunga" },
        ],
      },
    ],
    timestamp: new Date().toISOString(),
  },
};

interface AiServiceAssistantModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialServiceCategory?: string;
  initialPrompt?: string;
  initialSessionContext?: Record<string, any>;
}

export interface AiCustomerDetails {
  name: string;
  phone: string;
  city: string;
}

const AI_LEAD_STORAGE_KEY = "techbes_ai_lead";

function buildPersonalizedWelcome(loc: AssistantLocale, customerName?: string): ChatMessage {
  const base = WELCOME_MESSAGES[loc] || WELCOME_MESSAGES["en-IN"];
  if (!customerName) return base;
  const greetingPrefix =
    loc === "kn-IN"
      ? `ನಮಸ್ಕಾರ **${customerName}**! 🙏 ನಿಮಗೆ ಏನು ಬೇಕು ಅಥವಾ ಯಾವ ಸಮಸ್ಯೆ ಎದುರಿಸುತ್ತಿದ್ದೀರಿ ಎಂದು ತಿಳಿಸಿ...\n\n`
      : loc === "ta-IN"
      ? `வணக்கம் **${customerName}**! 🙏 உங்களுக்கு என்ன தேவை அல்லது என்ன பிரச்சனை என்பதைக் கூறுங்கள்...\n\n`
      : `Hi **${customerName}**, tell me what you need or what issue you're facing...\n\n`;
  return {
    ...base,
    id: `welcome-${loc}-${Date.now()}`,
    content: greetingPrefix + base.content.split("\n\n").slice(1).join("\n\n"),
  };
}

export function AiServiceAssistantModal({
  open,
  onOpenChange,
  initialServiceCategory,
  initialPrompt,
  initialSessionContext,
}: AiServiceAssistantModalProps) {
  const [locale, setLocale] = useState<AssistantLocale>("en-IN");
  const [customerDetails, setCustomerDetails] = useState<AiCustomerDetails | null>(null);
  const [leadName, setLeadName] = useState("");
  const [leadPhone, setLeadPhone] = useState("");
  const [leadCity, setLeadCity] = useState("Bangalore");
  const [leadError, setLeadError] = useState("");
  const [leadSubmitting, setLeadSubmitting] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MESSAGES["en-IN"]]);
  const [sessionContext, setSessionContext] = useState<Record<string, any>>(initialSessionContext || {});
  const [isLoading, setIsLoading] = useState(false);
  const [activePackageForCustomizer, setActivePackageForCustomizer] =
    useState<RecommendationPackage | null>(null);
  const [customizerOpen, setCustomizerOpen] = useState(false);
  const [expandedPackageId, setExpandedPackageId] = useState<string | null>("recommended-smart-color");

  const chatBottomRef = useRef<HTMLDivElement>(null);
  const initialPromptSentRef = useRef(false);

  // Restore saved lead details from sessionStorage on mount
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.sessionStorage.getItem(AI_LEAD_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as AiCustomerDetails;
        if (parsed?.name && parsed?.phone && parsed?.city) {
          setCustomerDetails(parsed);
          setLeadName(parsed.name);
          setLeadPhone(parsed.phone);
          setLeadCity(parsed.city);
          setMessages([buildPersonalizedWelcome(locale, parsed.name)]);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  // Auto-scroll to bottom of chat
  const scrollToBottom = () => {
    chatBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (open) {
      setTimeout(scrollToBottom, 100);
    }
  }, [open, messages]);

  // Sync initialSessionContext if passed
  useEffect(() => {
    if (open && initialSessionContext && Object.keys(initialSessionContext).length > 0) {
      setSessionContext((prev) => ({ ...prev, ...initialSessionContext }));
    }
  }, [open, initialSessionContext]);

  // Handle initialPrompt if passed (only after customerDetails are captured)
  useEffect(() => {
    if (open && customerDetails && initialPrompt && !initialPromptSentRef.current && messages.length === 1) {
      initialPromptSentRef.current = true;
      handleSendMessage(initialPrompt);
    }
  }, [open, customerDetails, initialPrompt]);

  // When locale is changed and conversation is fresh, switch welcome message
  const handleLocaleChange = (newLocale: AssistantLocale) => {
    setLocale(newLocale);
    if (messages.length <= 1) {
      setMessages([buildPersonalizedWelcome(newLocale, customerDetails?.name)]);
    }
  };

  const handleReset = () => {
    initialPromptSentRef.current = false;
    setMessages([buildPersonalizedWelcome(locale, customerDetails?.name)]);
    setExpandedPackageId("recommended-smart-color");
    setSessionContext({});
  };

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLeadError("");
    const trimmedName = leadName.trim();
    const cleanedPhone = leadPhone.replace(/\D/g, "").slice(-10);
    const trimmedCity = leadCity.trim();

    if (trimmedName.length < 2) {
      setLeadError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!/^[6-9]\d{9}$/.test(cleanedPhone) && !/^\d{10}$/.test(cleanedPhone)) {
      setLeadError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (trimmedCity.length < 2) {
      setLeadError("Please enter your city or area (e.g., Bangalore).");
      return;
    }

    const details: AiCustomerDetails = {
      name: trimmedName,
      phone: cleanedPhone,
      city: trimmedCity,
    };

    setLeadSubmitting(true);
    try {
      if (typeof window !== "undefined") {
        window.sessionStorage.setItem(AI_LEAD_STORAGE_KEY, JSON.stringify(details));
      }
      // Auto-log lead in backend (non-blocking)
      fetch("/api/v2/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: details.name,
          phone: details.phone,
          address: details.city,
          source: "AI Service Advisor",
          requiredService: initialServiceCategory || "AI Consultation",
          remarks: `AI Chat Lead Capture from ${details.city}`,
        }),
      }).catch(() => {});
    } finally {
      setLeadSubmitting(false);
    }

    setCustomerDetails(details);
    setMessages([buildPersonalizedWelcome(locale, details.name)]);

    if (initialPrompt && !initialPromptSentRef.current) {
      initialPromptSentRef.current = true;
      setTimeout(() => {
        handleSendMessage(initialPrompt, locale, details);
      }, 150);
    }
  };

  const handleSendMessage = async (
    userText: string,
    specificLocale?: AssistantLocale,
    overrideCustomer?: AiCustomerDetails
  ) => {
    if (!userText.trim() || isLoading) return;

    const activeLoc = specificLocale || locale;
    const activeCustomer = overrideCustomer || customerDetails;

    // Detect if text is in Kannada script or Tamil script and auto-sync locale
    let effectiveLocale: AssistantLocale = activeLoc;
    if (/[\u0C80-\u0CFF]/.test(userText)) {
      effectiveLocale = "kn-IN";
      if (activeLoc !== "kn-IN") setLocale("kn-IN");
    } else if (/[\u0B80-\u0BFF]/.test(userText)) {
      effectiveLocale = "ta-IN";
      if (activeLoc !== "ta-IN") setLocale("ta-IN");
    }

    const userMessage: ChatMessage = {
      id: `usr-${Date.now()}`,
      role: "user",
      content: userText.trim(),
      timestamp: new Date().toISOString(),
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setIsLoading(true);

    try {
      const payloadMessages = nextMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/v2/ai/quotation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: payloadMessages,
          serviceCategory: initialServiceCategory || null,
          customerLocale: effectiveLocale,
          customerName: activeCustomer?.name || "",
          customerPhone: activeCustomer?.phone || "",
          customerCity: activeCustomer?.city || "",
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to get AI response");
      }

      const data: AiQuotationData = json.data;
      const isQuoteMode = data?.mode === "quotation" && Array.isArray(data?.items) && data.items.length > 0;

      const assistantMessage: ChatMessage = {
        id: `asst-${Date.now()}`,
        role: "assistant",
        content: isQuoteMode ? (data.summary || data.message) : (data.message || "How can I help you today?"),
        quotation: isQuoteMode ? data : undefined,
        stage: isQuoteMode ? "recommendations" : "gathering_requirements",
        timestamp: new Date().toISOString(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error("[AI Assistant Error]:", err);
      const errorMessage: ChatMessage = {
        id: `err-${Date.now()}`,
        role: "assistant",
        content:
          activeLoc === "kn-IN"
            ? "ಸರ್ವರ್ ಸಂಪರ್ಕದಲ್ಲಿ ಸಣ್ಣ ಸಮಸ್ಯೆಯಾಗಿದೆ. ನೀವು ಕೆಳಗಿನ ಸಾಮಾನ್ಯ ಪ್ಯಾಕೇಜ್‌ಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡಬಹುದು ಅಥವಾ ನೇರವಾಗಿ ಕೊಟೇಶನ್ ಸಲ್ಲಿಸಬಹುದು."
            : "I'm experiencing a brief connection issue. You can still select from standard CCTV packages or submit an instant quotation request below.",
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSelectPackage = (pkg: RecommendationPackage) => {
    setActivePackageForCustomizer(pkg);
    setCustomizerOpen(true);
  };

  const handleAdjustQuotationQty = (msgId: string, itemIdx: number, delta: number) => {
    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== msgId || !m.quotation) return m;
        const nextItems = m.quotation.items.map((item, idx) => {
          if (idx !== itemIdx) return item;
          const nextQty = Math.max(1, item.quantity + delta);
          return {
            ...item,
            quantity: nextQty,
            totalPrice: nextQty * item.unitPrice,
          };
        });
        const subtotal = nextItems.reduce((s, it) => s + it.totalPrice, 0);
        const gstRate = m.quotation.gstRate || 18;
        const gstAmount = Math.round(subtotal * (gstRate / 100));
        return {
          ...m,
          quotation: {
            ...m.quotation,
            items: nextItems,
            subtotal,
            gstAmount,
            estimatedTotal: subtotal + gstAmount,
          },
        };
      })
    );
  };

  const handleBookQuotation = (q: AiQuotationData) => {
    const camCount = q.items.reduce((acc, i) => {
      const n = (i.name || "").toLowerCase();
      const isCam = (n.includes("camera") || n.includes("dome") || n.includes("bullet")) &&
        !n.includes("junction") && !n.includes("box") && !n.includes("bracket") &&
        !n.includes("cable") && !n.includes("installation") && !n.includes("hdd");
      return isCam ? acc + (Number(i.quantity) || 0) : acc;
    }, 0) || 4;
    const joinedNames = q.items.map((i) => i.name).join(" ");
    const detectedStorage = joinedNames.includes("4TB") ? "4TB" : joinedNames.includes("2TB") ? "2TB" : "1TB";

    const pkg: RecommendationPackage = {
      id: `ai-quote-${Date.now()}`,
      tier: "AI Custom Estimate",
      badge: "AI Grounded",
      title: "TechBes AI Custom Solution",
      tagline: q.summary || q.message,
      isAiQuotation: true,
      aiSummary: q.summary || q.message,
      cameraCount: camCount,
      cameraType: "AI Recommended",
      brand: "TechBes Certified",
      recorder: "Included",
      storage: detectedStorage,
      isPopular: true,
      items: q.items.map((i) => ({
        productName: i.name,
        variant: i.category,
        unit: "unit",
        unitPrice: i.unitPrice,
        quantity: i.quantity,
        gstRate: q.gstRate || 18,
        inStock: true,
      })),
      pricing: {
        itemsSubtotal: q.subtotal,
        subtotal: q.subtotal,
        gstRate: q.gstRate || 18,
        gstAmount: q.gstAmount,
        finalAmount: q.estimatedTotal,
        priceDisplay: `₹${q.estimatedTotal.toLocaleString("en-IN")}`,
        hasAuthoritativePricing: true,
      },
      features: q.recommendations || [],
      assumptions: ["Includes 18% GST", "Final site survey confirms cable length"],
      warranty: "1-Year Installation & OEM Warranty",
    };
    setActivePackageForCustomizer(pkg);
    setCustomizerOpen(true);
  };

  const isKannada = locale === "kn-IN";

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="!max-w-5xl sm:!max-w-5xl md:!max-w-5xl lg:!max-w-6xl w-[94vw] max-w-[1040px] h-[90dvh] max-h-[90dvh] flex flex-col p-0 overflow-hidden rounded-2xl sm:rounded-3xl bg-slate-50 border border-slate-200 shadow-2xl">
          {/* Header */}
          <DialogHeader className="px-4 sm:px-6 py-3.5 sm:py-4 bg-gradient-to-r from-blue-700 via-blue-800 to-indigo-900 text-white shrink-0 sticky top-0 z-20">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-amber-300 shadow-inner shrink-0">
                  <Sparkles className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <DialogTitle className="text-base font-black text-white tracking-tight">
                      {isKannada ? "TechBes AI ಸೇವಾ ಸಹಾಯಕ" : "TechBes AI Service Advisor"}
                    </DialogTitle>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[9px] font-black uppercase tracking-wider">
                      {isKannada ? "ಲೈವ್ ಇನ್ವೆಂಟರಿ" : "Live Grounded Data"}
                    </span>
                  </div>
                  <p className="text-[11px] text-blue-200 font-medium">
                    English • தமிழ் • ಕನ್ನಡ • Grounded in Bangalore Stock &amp; Pricing
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleReset}
                  className="p-2 rounded-xl text-blue-200 hover:text-white hover:bg-white/10 transition"
                  title="Reset conversation"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </DialogHeader>

          {/* Chat Message Scrollable Container or Step 1 Lead Capture Gate */}
          {!customerDetails ? (
            <div className="flex-1 overflow-y-auto px-4 sm:px-8 py-6 flex items-center justify-center">
              <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/90 shadow-lg p-6 sm:p-8 space-y-5">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Bot className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="inline-block px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[10px] font-black uppercase tracking-wider mb-1">
                      Step 1 of 2 • Quick Intro
                    </span>
                    <h3 className="text-base font-black text-slate-900 leading-tight">
                      Tell us who we&apos;re helping today
                    </h3>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">
                  Share your contact details once so our AI Service Advisor can tailor recommendations for your area and pre-fill your quotation request.
                </p>

                <form onSubmit={handleLeadSubmit} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5 text-blue-600" />
                      Customer Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={leadName}
                      onChange={(e) => setLeadName(e.target.value)}
                      placeholder="e.g. Rajesh Kumar"
                      required
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-blue-600" />
                      Mobile Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={leadPhone}
                      onChange={(e) => setLeadPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                      placeholder="10-digit mobile number"
                      required
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-blue-600" />
                      City / Area <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={leadCity}
                      onChange={(e) => setLeadCity(e.target.value)}
                      placeholder="e.g. Bangalore / Indiranagar"
                      required
                      className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                    />
                  </div>

                  {leadError && (
                    <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                      {leadError}
                    </div>
                  )}

                  <Button
                    type="submit"
                    disabled={leadSubmitting}
                    className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs shadow-md flex items-center justify-center gap-2"
                  >
                    <span>Start AI Consultation</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </form>
              </div>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto px-3 sm:px-6 py-4 space-y-4">
            {messages.map((msg) => (
              <div key={msg.id} className="space-y-3">
                {/* Role Row */}
                <div
                  className={`flex gap-3 ${
                    msg.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl p-4 text-xs leading-relaxed ${
                      msg.role === "user"
                        ? "bg-blue-600 text-white font-medium shadow-sm rounded-br-xs"
                        : "bg-white text-slate-800 border border-slate-200/80 shadow-xs rounded-bl-xs"
                    }`}
                  >
                    <div className="whitespace-pre-line font-normal">
                      {msg.content}
                    </div>
                  </div>

                  {msg.role === "user" && (
                    <div className="w-8 h-8 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0 mt-0.5 shadow-xs">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </div>

                {/* Clarification Chips (if present) */}
                {msg.clarificationQuestions &&
                  msg.clarificationQuestions.map((q) => (
                    <div
                      key={q.id}
                      className="ml-0 sm:ml-11 bg-white border border-slate-200/90 rounded-2xl p-3.5 space-y-2 shadow-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                          {q.question}
                        </span>
                        {msg.stage === "gathering_requirements" && (
                          <span className="text-[9px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200/60">
                            {isKannada ? "ಹಂತ ೧: ವಿವರ ಸಂಗ್ರಹಣೆ" : "Step 1: Gathering Requirements"}
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {q.options.map((opt, oIdx) => (
                          <button
                            key={oIdx}
                            type="button"
                            onClick={() => handleSendMessage(opt.value)}
                            className="px-3 py-1.5 rounded-xl border border-blue-200/70 bg-blue-50/50 hover:bg-blue-600 hover:text-white hover:border-blue-600 text-slate-700 text-xs font-bold transition-all shadow-2xs hover:scale-[1.02]"
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}

                {/* Budget Note Banner (if present and no recommendations) */}
                {msg.budgetNote && (!msg.recommendations || msg.recommendations.length === 0) && (
                  <div className="ml-0 sm:ml-11 p-3.5 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-900 text-xs font-medium flex items-start gap-2 shadow-2xs">
                    <span className="text-base leading-none">💡</span>
                    <div className="flex-1 leading-relaxed">{msg.budgetNote}</div>
                  </div>
                )}

                {/* Interactive AI Quotation Card (when mode === 'quotation') */}
                {msg.quotation && msg.quotation.items.length > 0 && (
                  <div className="ml-0 sm:ml-11 bg-white border border-blue-200 rounded-2xl shadow-md overflow-hidden">
                    <div className="px-4 py-3 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-100 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <PackageCheck className="w-4 h-4 text-blue-700" />
                        <span className="text-xs font-black uppercase tracking-wider text-blue-900">
                          Itemized TechBes AI Estimate
                        </span>
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
                        {msg.quotation.items.length} Items • GST {msg.quotation.gstRate || 18}%
                      </span>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {msg.quotation.items.map((item, idx) => (
                        <div key={`${msg.id}-item-${idx}`} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-bold text-slate-900">{item.name}</span>
                              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-slate-100 text-slate-600">
                                {item.category}
                              </span>
                            </div>
                            {item.notes && (
                              <p className="text-[11px] text-slate-500 mt-0.5">{item.notes}</p>
                            )}
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              ₹{item.unitPrice.toLocaleString("en-IN")} / unit
                            </p>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                            <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50">
                              <button
                                type="button"
                                onClick={() => handleAdjustQuotationQty(msg.id, idx, -1)}
                                className="px-2.5 py-1 text-xs font-black text-slate-600 hover:text-blue-700"
                                aria-label="Decrease quantity"
                              >
                                −
                              </button>
                              <span className="px-2.5 text-xs font-black text-slate-900">{item.quantity}</span>
                              <button
                                type="button"
                                onClick={() => handleAdjustQuotationQty(msg.id, idx, 1)}
                                className="px-2.5 py-1 text-xs font-black text-slate-600 hover:text-blue-700"
                                aria-label="Increase quantity"
                              >
                                +
                              </button>
                            </div>
                            <div className="text-right min-w-[78px]">
                              <div className="text-xs font-black text-slate-900">
                                ₹{item.totalPrice.toLocaleString("en-IN")}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {msg.quotation.recommendations && msg.quotation.recommendations.length > 0 && (
                      <div className="px-4 py-2.5 bg-amber-50/70 border-t border-amber-100 space-y-1.5">
                        <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 block">
                          Recommended Add-ons (Click to add)
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {msg.quotation.recommendations.map((rec, rIdx) => (
                            <button
                              key={rIdx}
                              type="button"
                              onClick={() => handleSendMessage(`Add ${rec}`)}
                              className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-white border border-amber-200 text-amber-900 hover:bg-amber-100 transition"
                            >
                              + {rec}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-0.5 text-xs">
                        <div className="text-slate-500">
                          Subtotal: <strong className="text-slate-800">₹{msg.quotation.subtotal.toLocaleString("en-IN")}</strong> • GST ({msg.quotation.gstRate || 18}%): <strong className="text-slate-800">₹{msg.quotation.gstAmount.toLocaleString("en-IN")}</strong>
                        </div>
                        <div className="text-sm font-black text-blue-900">
                          Estimated Total: ₹{msg.quotation.estimatedTotal.toLocaleString("en-IN")}
                        </div>
                      </div>

                      <Button
                        type="button"
                        size="sm"
                        onClick={() => handleBookQuotation(msg.quotation!)}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-black text-xs px-4 h-9 rounded-xl shadow-sm shrink-0"
                      >
                        Request Official Quote / Book Site Visit
                      </Button>
                    </div>
                  </div>
                )}

                {/* Recommendation Packages Cards (if present) */}
                {msg.recommendations && msg.recommendations.length > 0 && (
                  <div className="ml-0 sm:ml-11 space-y-3 pt-2">
                    {/* Applied Filter Chips */}
                    {msg.appliedFilters && msg.appliedFilters.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1.5 pb-1">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                          {isKannada ? "ಅನ್ವಯಿಸಲಾದ ಫಿಲ್ಟರ್‌ಗಳು:" : "Active Filters:"}
                        </span>
                        {msg.appliedFilters.map((f, fIdx) => (
                          <span
                            key={fIdx}
                            className="px-2.5 py-1 rounded-full bg-blue-50 border border-blue-200/70 text-blue-700 text-[11px] font-bold shadow-2xs"
                          >
                            {f.label}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Budget Note Alert */}
                    {msg.budgetNote && (
                      <div className="p-3.5 rounded-xl bg-amber-50/90 border border-amber-200 text-amber-900 text-xs font-medium flex items-start gap-2 shadow-2xs">
                        <span className="text-base leading-none">💡</span>
                        <div className="flex-1 leading-relaxed">{msg.budgetNote}</div>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <PackageCheck className="w-4 h-4 text-blue-600" />
                        <span className="text-xs font-black uppercase tracking-wider text-slate-800">
                          {isKannada
                            ? `ಲಭ್ಯವಿರುವ ಸ್ಟಾಕ್ ಆಧಾರಿತ ಶಿಫಾರಸುಗಳು (${msg.recommendations.length} ಪ್ಯಾಕೇಜ್‌ಗಳು)`
                            : `Recommended Configurations Grounded in Stock (${msg.recommendations.length} Tiers)`}
                        </span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-semibold">
                        {isKannada ? "ಬೆಂಗಳೂರು ಇನ್ವೆಂಟರಿ" : "Grounded in Bangalore Catalog"}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                      {msg.recommendations.map((pkg) => {
                        const isExpanded = expandedPackageId === pkg.id;
                        return (
                          <div
                            key={pkg.id}
                            className={`rounded-2xl border transition-all duration-300 flex flex-col justify-between overflow-hidden ${
                              pkg.isPopular
                                ? "bg-gradient-to-b from-blue-50/50 via-white to-white border-blue-500 shadow-lg ring-2 ring-blue-500/10"
                                : "bg-white border-slate-200 hover:border-blue-300 shadow-sm"
                            }`}
                          >
                            {/* Card Header & Badge */}
                            <div className="p-4 sm:p-5 border-b border-slate-100/90 space-y-2">
                              <div className="flex items-center justify-between gap-1">
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${
                                    pkg.isPopular
                                      ? "bg-blue-600 text-white"
                                      : pkg.tier === "Premium"
                                      ? "bg-purple-100 text-purple-800"
                                      : "bg-slate-100 text-slate-700"
                                  }`}
                                >
                                  {pkg.tier}
                                </span>
                                {pkg.badge && (
                                  <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/50 truncate">
                                    {pkg.badge}
                                  </span>
                                )}
                              </div>

                              <h4 className="text-sm font-black text-slate-900 tracking-tight leading-snug">
                                {pkg.title}
                              </h4>
                              <p className="text-xs text-slate-500 font-medium line-clamp-2">
                                {pkg.tagline}
                              </p>
                            </div>

                            {/* Card Specs Body */}
                            <div className="p-4 sm:p-5 space-y-3.5 flex-1">
                              {/* Price block */}
                              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 flex items-baseline justify-between gap-2">
                                <div>
                                  <span className="text-[10px] font-bold uppercase text-slate-400 block tracking-wider">
                                    {isKannada ? "ಅಂದಾಜು ವೆಚ್ಚ" : "Authoritative Total"}
                                  </span>
                                  <span className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
                                    {pkg.pricing?.priceDisplay || (isKannada ? "ಕೊಟೇಶನ್ ಅಗತ್ಯವಿದೆ" : "Quotation required")}
                                  </span>
                                </div>
                                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60 px-2.5 py-1 rounded-md whitespace-nowrap shrink-0">
                                  {pkg.pricing?.hasAuthoritativePricing
                                    ? (isKannada ? "GST & ಇನ್‌ಸ್ಟಾಲೇಶನ್ ಸೇರಿ" : "Incl. GST & Setup")
                                    : (isKannada ? "ಕಸ್ಟಮ್ ಸ್ಕೋಪ್" : "Custom Scope")}
                                </span>
                              </div>

                              {/* Key Highlights */}
                              <div className="space-y-2 text-xs">
                                <div className="flex items-center gap-2 text-slate-700 font-medium">
                                  <Camera className="w-4 h-4 text-blue-600 shrink-0" />
                                  <span className="truncate">{pkg.cameraType}</span>
                                </div>
                                <div className="flex items-center gap-2 text-slate-700 font-medium">
                                  <HardDrive className="w-4 h-4 text-blue-600 shrink-0" />
                                  <span className="truncate">{pkg.storage}</span>
                                </div>
                                <div className="flex items-center gap-2 text-slate-700 font-medium">
                                  <ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" />
                                  <span className="truncate">{pkg.warranty}</span>
                                </div>
                              </div>

                              {/* Toggle items accordion */}
                              <button
                                type="button"
                                onClick={() =>
                                  setExpandedPackageId(isExpanded ? null : pkg.id)
                                }
                                className="w-full text-left flex items-center justify-between text-xs font-bold text-blue-600 hover:text-blue-800 pt-1"
                              >
                                <span>
                                  {isExpanded
                                    ? (isKannada ? "ಸಾಮಗ್ರಿ ಪಟ್ಟಿ ಮರೆಮಾಡಿ" : "Hide Itemized Hardware")
                                    : (isKannada ? `ಸಾಮಗ್ರಿ ವಿವರ ವೀಕ್ಷಿಸಿ (${pkg.items.length} ಐಟಂಗಳು)` : `View Itemized Inventory (${pkg.items.length} Items)`)}
                                </span>
                                {isExpanded ? (
                                  <ChevronUp className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                )}
                              </button>

                              {isExpanded && (
                                <div className="pt-2 border-t border-slate-100 space-y-2 text-xs">
                                  {pkg.items.map((it, idx) => (
                                    <div
                                      key={idx}
                                      className="flex justify-between items-center text-slate-700 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100"
                                    >
                                      <div className="min-w-0 pr-2">
                                        <span className="font-semibold text-xs text-slate-800 block truncate" title={it.productName}>
                                          {it.productName}
                                        </span>
                                        {it.brand && (
                                          <span className="text-[10px] text-slate-400 font-medium uppercase tracking-wider block">
                                            {it.brand} {it.sku ? `• ${it.sku}` : ''}
                                          </span>
                                        )}
                                      </div>
                                      <div className="text-right shrink-0">
                                        <span className="font-black text-xs text-slate-900 block">
                                          x{it.quantity} {it.unit || ""}
                                        </span>
                                        {it.unitPrice ? (
                                          <span className="text-[10px] text-slate-400 font-medium block">
                                            ₹{Math.round(it.unitPrice)}
                                          </span>
                                        ) : null}
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Card Footer Actions */}
                            <div className="p-3.5 sm:p-4 bg-slate-50/80 border-t border-slate-100 flex flex-col sm:flex-row gap-2">
                              <button
                                type="button"
                                onClick={() => handleSelectPackage(pkg)}
                                className="flex-1 h-9 px-3 text-xs font-bold rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 hover:text-blue-600 transition flex items-center justify-center gap-1.5 shadow-2xs"
                              >
                                <Sliders className="w-3.5 h-3.5" />
                                <span>{isKannada ? "ಕಸ್ಟಮೈಸ್ ಮಾಡಿ" : "Customize Items"}</span>
                              </button>

                              <Button
                                type="button"
                                size="sm"
                                onClick={() => handleSelectPackage(pkg)}
                                className={`flex-1 h-9 text-xs font-black rounded-xl transition-all ${
                                  pkg.isPopular
                                    ? "bg-blue-600 hover:bg-blue-700 text-white shadow-sm"
                                    : "bg-slate-900 hover:bg-slate-800 text-white"
                                }`}
                              >
                                {isKannada ? "ಕೊಟೇಶನ್ ವಿನಂತಿಸಿ" : "Request Quote"}
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="flex gap-3 items-center text-xs text-slate-500 font-medium">
                <div className="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center animate-spin">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span>
                  {isKannada
                    ? "ನಿಮ್ಮ ಅಗತ್ಯವನ್ನು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ & ಸ್ಟಾಕ್ ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ..."
                    : "Analyzing requirement & matching Bangalore inventory items..."}
                </span>
              </div>
            )}

            <div ref={chatBottomRef} />
          </div>

          {/* Voice & Text Input Footer with Language Switcher */}
          <div className="p-3 sm:p-4 bg-white border-t border-slate-200 shrink-0 sticky bottom-0 z-20 shadow-lg">
            <VoiceSpeechInput
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
              locale={locale}
              onLocaleChange={handleLocaleChange}
            />
          </div>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Package Customizer & Submission Modal */}
      <PackageCustomizerModal
        open={customizerOpen}
        onOpenChange={setCustomizerOpen}
        packageData={activePackageForCustomizer}
        initialCustomer={
          customerDetails
            ? {
                fullName: customerDetails.name,
                mobile: customerDetails.phone,
                locality: customerDetails.city,
              }
            : null
        }
        onQuotationSuccess={(reqId) => {
          const confirmMsg: ChatMessage = {
            id: `quo-success-${Date.now()}`,
            role: "assistant",
            content: isKannada
              ? `🎉 **ಕೊಟೇಶನ್ ವಿನಂತಿ ಯಶಸ್ವಿಯಾಗಿ ಸಲ್ಲಿಕೆಯಾಗಿದೆ!**\n\nಉಲ್ಲೇಖ ಸಂಖ್ಯೆ (Reference ID): **${reqId}**\n\nನಮ್ಮ ತಾಂತ್ರಿಕ ಎಂಜಿನಿಯರ್ ಶೀಘ್ರದಲ್ಲೇ ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸಿ ಸೈಟ್ ಭೇಟಿಯ ಸಮಯ ಮತ್ತು ಅಂತಿಮ ಕೊಟೇಶನ್ ದೃಢೀಕರಿಸುತ್ತಾರೆ.`
              : `🎉 **Quotation Request Dispatched!**\n\nReference ID: **${reqId}**\n\nOur field engineer has received your request and will contact you shortly to confirm the site survey and finalized quote.`,
            timestamp: new Date().toISOString(),
          };
          setMessages((prev) => [...prev, confirmMsg]);
        }}
      />
    </>
  );
}
