import {
  ArrowUpCircle,
  Building2,
  Cable,
  Camera,
  Cctv,
  ClipboardCheck,
  Code2,
  Cpu,
  Database,
  Globe,
  HardDrive,
  Headphones,
  Layers,
  Layout,
  Lock,
  Megaphone,
  Mic,
  Monitor,
  Network,
  Package,
  Palette,
  Radio,
  Router,
  Scissors,
  SearchCheck,
  Server,
  Settings,
  Share2,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sparkles,
  TrendingUp,
  Video,
  Wifi,
  Wrench,
  Zap,
  type LucideIcon,
} from "lucide-react";

export interface ServiceVisual {
  icon: LucideIcon;
  bgClass: string;
  textClass: string;
  glowClass: string;
  isAmc?: boolean;
}

export function isAmcService(title: string = "", slug: string = "", category: string = ""): boolean {
  const combined = `${title} ${slug} ${category}`.toLowerCase();
  return /\bamc\b|annual\s*maintenance|maintenance\s*\(amc\)/i.test(combined);
}

export function getServiceVisual(
  serviceTitle: string = "",
  category: string = "",
  slug: string = ""
): ServiceVisual {
  const title = serviceTitle.toLowerCase();
  const sl = slug.toLowerCase();
  const cat = category.toLowerCase();
  const key = `${title} ${sl}`;

  // 1. AMC / Annual Maintenance Contract (highest priority)
  if (isAmcService(serviceTitle, slug, category)) {
    return {
      icon: ShieldCheck,
      bgClass: "bg-gradient-to-br from-emerald-50 via-amber-50 to-amber-100 border border-amber-200/80",
      textClass: "text-emerald-700",
      glowClass: "bg-amber-400/25",
      isAmc: true,
    };
  }

  // 2. Specific CCTV Services
  if (key.includes("install") && (key.includes("cctv") || cat.includes("cctv"))) {
    return {
      icon: Cctv,
      bgClass: "bg-gradient-to-br from-blue-50 to-blue-100",
      textClass: "text-blue-600",
      glowClass: "bg-blue-400/20",
    };
  }
  if (key.includes("repair") && (key.includes("cctv") || cat.includes("cctv"))) {
    return {
      icon: Wrench,
      bgClass: "bg-gradient-to-br from-orange-50 to-amber-100",
      textClass: "text-orange-600",
      glowClass: "bg-orange-400/20",
    };
  }
  if (key.includes("upgrade") && (key.includes("cctv") || cat.includes("cctv"))) {
    return {
      icon: ArrowUpCircle,
      bgClass: "bg-gradient-to-br from-indigo-50 to-indigo-100",
      textClass: "text-indigo-600",
      glowClass: "bg-indigo-400/20",
    };
  }
  if (key.includes("buy") || key.includes("product")) {
    return {
      icon: ShoppingBag,
      bgClass: "bg-gradient-to-br from-teal-50 to-teal-100",
      textClass: "text-teal-600",
      glowClass: "bg-teal-400/20",
    };
  }
  if (key.includes("survey") || key.includes("inspection")) {
    return {
      icon: ClipboardCheck,
      bgClass: "bg-gradient-to-br from-violet-50 to-violet-100",
      textClass: "text-violet-600",
      glowClass: "bg-violet-400/20",
    };
  }

  // 3. Specific Networking Services
  if (key.includes("server") || key.includes("nas")) {
    return {
      icon: Server,
      bgClass: "bg-gradient-to-br from-slate-100 to-blue-100",
      textClass: "text-slate-700",
      glowClass: "bg-slate-400/20",
    };
  }
  if (key.includes("office network") || key.includes("deployment")) {
    return {
      icon: Building2,
      bgClass: "bg-gradient-to-br from-cyan-50 to-cyan-100",
      textClass: "text-cyan-700",
      glowClass: "bg-cyan-400/20",
    };
  }
  if (key.includes("wifi") || key.includes("wi-fi") || key.includes("internet") || key.includes("wireless")) {
    return {
      icon: Wifi,
      bgClass: "bg-gradient-to-br from-sky-50 to-sky-100",
      textClass: "text-sky-600",
      glowClass: "bg-sky-400/20",
    };
  }
  if (key.includes("router") || key.includes("modem") || key.includes("access point")) {
    return {
      icon: Router,
      bgClass: "bg-gradient-to-br from-indigo-50 to-blue-100",
      textClass: "text-indigo-600",
      glowClass: "bg-indigo-400/20",
    };
  }
  if (key.includes("cabling") || key.includes("cat6") || key.includes("fiber") || key.includes("rack")) {
    return {
      icon: Cable,
      bgClass: "bg-gradient-to-br from-amber-50 to-yellow-100",
      textClass: "text-amber-700",
      glowClass: "bg-amber-400/20",
    };
  }
  if (key.includes("security") || key.includes("firewall") || key.includes("vpn")) {
    return {
      icon: ShieldAlert,
      bgClass: "bg-gradient-to-br from-rose-50 to-red-100",
      textClass: "text-rose-600",
      glowClass: "bg-rose-400/20",
    };
  }
  if (key.includes("lan") || key.includes("switch") || key.includes("patch")) {
    return {
      icon: Network,
      bgClass: "bg-gradient-to-br from-blue-50 to-cyan-100",
      textClass: "text-blue-700",
      glowClass: "bg-blue-400/20",
    };
  }
  if (key.includes("intercom") || key.includes("epabx")) {
    return {
      icon: Headphones,
      bgClass: "bg-gradient-to-br from-emerald-50 to-teal-100",
      textClass: "text-emerald-600",
      glowClass: "bg-emerald-400/20",
    };
  }
  if (key.includes("biometric") || key.includes("attendance") || key.includes("door")) {
    return {
      icon: Lock,
      bgClass: "bg-gradient-to-br from-purple-50 to-violet-100",
      textClass: "text-purple-600",
      glowClass: "bg-purple-400/20",
    };
  }

  // 4. Digital Marketing & Podcasting
  if (key.includes("podcast") && (key.includes("edit") || key.includes("master"))) {
    return {
      icon: Scissors,
      bgClass: "bg-gradient-to-br from-fuchsia-50 to-pink-100",
      textClass: "text-fuchsia-600",
      glowClass: "bg-fuchsia-400/20",
    };
  }
  if (key.includes("short") || key.includes("reel")) {
    return {
      icon: Video,
      bgClass: "bg-gradient-to-br from-pink-50 to-rose-100",
      textClass: "text-pink-600",
      glowClass: "bg-pink-400/20",
    };
  }
  if (key.includes("distribution") || key.includes("remote")) {
    return {
      icon: Radio,
      bgClass: "bg-gradient-to-br from-violet-50 to-purple-100",
      textClass: "text-violet-600",
      glowClass: "bg-violet-400/20",
    };
  }
  if (key.includes("podcast")) {
    return {
      icon: Mic,
      bgClass: "bg-gradient-to-br from-purple-50 to-fuchsia-100",
      textClass: "text-purple-600",
      glowClass: "bg-purple-400/20",
    };
  }
  if (key.includes("seo") || key.includes("search")) {
    return {
      icon: SearchCheck,
      bgClass: "bg-gradient-to-br from-emerald-50 to-green-100",
      textClass: "text-emerald-600",
      glowClass: "bg-emerald-400/20",
    };
  }
  if (key.includes("social") || key.includes("meta") || key.includes("instagram")) {
    return {
      icon: Share2,
      bgClass: "bg-gradient-to-br from-pink-50 to-orange-100",
      textClass: "text-pink-600",
      glowClass: "bg-pink-400/20",
    };
  }
  if (key.includes("ads") || key.includes("ppc") || key.includes("growth") || key.includes("lead")) {
    return {
      icon: TrendingUp,
      bgClass: "bg-gradient-to-br from-blue-50 to-indigo-100",
      textClass: "text-blue-600",
      glowClass: "bg-blue-400/20",
    };
  }
  if (cat.includes("market") || key.includes("market") || key.includes("campaign")) {
    return {
      icon: Megaphone,
      bgClass: "bg-gradient-to-br from-orange-50 to-rose-100",
      textClass: "text-orange-600",
      glowClass: "bg-orange-400/20",
    };
  }

  // 5. Web Designing & Development
  if (key.includes("ecommerce") || key.includes("e-commerce") || key.includes("store") || key.includes("shop")) {
    return {
      icon: ShoppingCart,
      bgClass: "bg-gradient-to-br from-emerald-50 to-teal-100",
      textClass: "text-emerald-600",
      glowClass: "bg-emerald-400/20",
    };
  }
  if (key.includes("landing") || key.includes("ui") || key.includes("ux") || key.includes("redesign")) {
    return {
      icon: Layout,
      bgClass: "bg-gradient-to-br from-violet-50 to-indigo-100",
      textClass: "text-violet-600",
      glowClass: "bg-violet-400/20",
    };
  }
  if (key.includes("mobile") || key.includes("app")) {
    return {
      icon: Smartphone,
      bgClass: "bg-gradient-to-br from-sky-50 to-blue-100",
      textClass: "text-sky-600",
      glowClass: "bg-sky-400/20",
    };
  }
  if (key.includes("custom") || key.includes("portal") || key.includes("api") || key.includes("crm")) {
    return {
      icon: Code2,
      bgClass: "bg-gradient-to-br from-slate-100 to-indigo-100",
      textClass: "text-indigo-700",
      glowClass: "bg-indigo-400/20",
    };
  }
  if (key.includes("brand") || key.includes("graphic") || key.includes("portfolio")) {
    return {
      icon: Palette,
      bgClass: "bg-gradient-to-br from-rose-50 to-pink-100",
      textClass: "text-rose-600",
      glowClass: "bg-rose-400/20",
    };
  }
  if (key.includes("hosting") || key.includes("domain") || key.includes("cloud")) {
    return {
      icon: Database,
      bgClass: "bg-gradient-to-br from-cyan-50 to-sky-100",
      textClass: "text-cyan-700",
      glowClass: "bg-cyan-400/20",
    };
  }
  if (cat.includes("web") || key.includes("website") || key.includes("web")) {
    return {
      icon: Globe,
      bgClass: "bg-gradient-to-br from-blue-50 to-sky-100",
      textClass: "text-blue-600",
      glowClass: "bg-blue-400/20",
    };
  }

  // Fallbacks by category
  if (cat.includes("cctv")) {
    return {
      icon: Camera,
      bgClass: "bg-gradient-to-br from-blue-50 to-blue-100",
      textClass: "text-blue-600",
      glowClass: "bg-blue-400/20",
    };
  }
  if (cat.includes("network")) {
    return {
      icon: Network,
      bgClass: "bg-gradient-to-br from-cyan-50 to-blue-100",
      textClass: "text-cyan-700",
      glowClass: "bg-cyan-400/20",
    };
  }

  return {
    icon: Settings,
    bgClass: "bg-gradient-to-br from-slate-100 to-slate-200",
    textClass: "text-slate-700",
    glowClass: "bg-slate-400/20",
  };
}
