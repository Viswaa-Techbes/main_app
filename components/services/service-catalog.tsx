"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, Star, Clock, ArrowRight, Camera, Network, Laptop, Monitor, Server, Zap, Home, Globe, Key, Shield, Settings, CheckCircle2, Rocket, Megaphone, Mic, Radio, Video, Sparkles } from "lucide-react";
import { ReactNode, useState, useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MarketplaceService } from "@/lib/marketplace-data";
import { fetchCategories, fetchAllSubcategories, fetchSubcategories, CatalogCategory, CatalogSubCategory } from "@/lib/catalog-api";
import { managedServiceToMarketplaceService, normalizeCategoryId } from "@/lib/cctv-api";
import { Spinner } from "@/components/ui/spinner";
import { ServiceBookingConfigModal } from "@/components/booking/service-config-modal";
import { useAuth } from "@/features/auth/context/auth-context";
import { QUOTATION_CATEGORIES } from "@/lib/service-quotation-data";
import { openAiAssistant } from "@/components/ai-assistant/useAiAssistant";
import { getServiceVisual, isAmcService } from "@/lib/service-visuals";

type SortOption = "popular" | "price-low" | "top-rated";

export function ServiceCatalog() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { isAuthenticated } = useAuth();

  const urlCategory = searchParams.get("category");
  const initialCategory = (urlCategory && urlCategory !== "all") ? urlCategory : "cctv";

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const urlTab = searchParams.get("tab") || searchParams.get("sub");
  const [digitalMarketingTab, setDigitalMarketingTab] = useState<"marketing" | "podcasting">(
    urlTab === "podcasting" || searchParams.get("booking")?.includes("podcast") || searchParams.get("service")?.includes("podcast")
      ? "podcasting"
      : "marketing"
  );
  const [minRating, setMinRating] = useState(0);
  const [maxPrice, setMaxPrice] = useState(30000);
  const [durationFilter, setDurationFilter] = useState("all");
  const [sortBy, setSortBy] = useState<SortOption>("popular");
  const [showFilters, setShowFilters] = useState(false);

  // Inline CCTV Booking modal state
  const [bookingService, setBookingService] = useState<any | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const isClosingModalRef = useRef(false);
  const lastOpenedSlugRef = useRef<string | null>(null);

  // Dynamic Catalog State
  const [dbCategories, setDbCategories] = useState<CatalogCategory[]>([]);
  const [dbSubcategories, setDbSubcategories] = useState<CatalogSubCategory[]>([]);
  const [loading, setLoading] = useState(true);

  const ALLOWED_CATEGORY_SLUGS = ["cctv", "networking", "website-development", "web-designing", "digital-marketing"];

  const fallbackCategories = [
    { _id: "cctv", name: "CCTV", slug: "cctv", description: "", icon: "Camera", image: "", color: "", gradient: "", isActive: true, sortOrder: 1 },
    { _id: "networking", name: "Networking", slug: "networking", description: "", icon: "Network", image: "", color: "", gradient: "", isActive: true, sortOrder: 2 },
    { _id: "website-development", name: "Web Designing", slug: "website-development", description: "", icon: "Globe", image: "", color: "", gradient: "", isActive: true, sortOrder: 3 },
    { _id: "digital-marketing", name: "Digital Marketing", slug: "digital-marketing", description: "", icon: "Megaphone", image: "", color: "", gradient: "", isActive: true, sortOrder: 4 },
  ];

  const categoriesToUse = (() => {
    const list = dbCategories.length > 0 ? [...dbCategories] : [...fallbackCategories];
    const filtered = list.filter((c) => ALLOWED_CATEGORY_SLUGS.includes(c.slug.toLowerCase()));
    if (!filtered.some((c) => c.slug.toLowerCase() === "digital-marketing")) {
      filtered.push(fallbackCategories[3]);
    }
    return filtered.map((c) => {
      if (c.slug.toLowerCase() === "website-development" || c.name.toLowerCase().includes("website")) {
        return { ...c, name: "Web Designing" };
      }
      return c;
    });
  })();

  // Keep selectedCategory and digitalMarketingTab synced if URL changes
  useEffect(() => {
    const cat = searchParams.get("category");
    if (cat && cat !== "all" && ALLOWED_CATEGORY_SLUGS.includes(cat.toLowerCase())) {
      setSelectedCategory(cat);
    }
    const tab = searchParams.get("tab") || searchParams.get("sub");
    if (tab === "podcasting" || searchParams.get("booking")?.includes("podcast") || searchParams.get("service")?.includes("podcast")) {
      setDigitalMarketingTab("podcasting");
    } else if (tab === "marketing") {
      setDigitalMarketingTab("marketing");
    }
  }, [searchParams]);

  // Load categories list on mount
  useEffect(() => {
    async function loadCats() {
      try {
        const cats = await fetchCategories();
        if (cats && cats.length > 0) {
          const filtered = cats.filter((c) => ALLOWED_CATEGORY_SLUGS.includes(c.slug.toLowerCase()));
          setDbCategories(filtered);
        }
      } catch (err) {
        console.error("Failed to load categories", err);
      }
    }
    loadCats();
  }, []);

  // Load subcategories dynamically based on selectedCategory selection
  useEffect(() => {
    async function loadSubs() {
      setLoading(true);
      try {
        if (selectedCategory === "all") {
          const subs = await fetchAllSubcategories();
          const allowedSubs = subs.filter((sub) => {
            const catSlug = typeof sub.categoryId === "object" && sub.categoryId !== null
              ? (sub.categoryId as any).slug
              : sub.categoryId;
            return ALLOWED_CATEGORY_SLUGS.includes(String(catSlug).toLowerCase()) ||
              categoriesToUse.some(c => c._id === sub.categoryId || c.slug === sub.categoryId);
          });
          setDbSubcategories(allowedSubs);
        } else {
          const subs = await fetchSubcategories(selectedCategory);
          setDbSubcategories(subs);
        }
      } catch (err) {
        console.error("Failed to load subcategories for category:", selectedCategory, err);
        setDbSubcategories([]);
      } finally {
        setLoading(false);
      }
    }
    loadSubs();
  }, [selectedCategory]);


  // Map backend subcategories to frontend marketplace service shape
  const dynamicServices = dbSubcategories.map((sub, index) => {
    let categoryName = "Other";
    let categorySlug = "other";

    if (typeof sub.categoryId === "object" && sub.categoryId !== null) {
      categoryName = (sub.categoryId as any).name || "Other";
      categorySlug = (sub.categoryId as any).slug || "other";
    } else if (typeof sub.categoryId === "string") {
      const foundCat = categoriesToUse.find(c => c._id === sub.categoryId || c.slug === sub.categoryId);
      if (foundCat) {
        categoryName = foundCat.name;
        categorySlug = foundCat.slug;
      }
    }

    const cctvSlugsList = ["cctv-installation", "install-new-cctv", "repair-existing-cctv", "cctv-repair", "maintenance-amc", "cctv-maintenance", "upgrade-existing-cctv", "buy-cctv-products", "free-site-survey"];
    if (cctvSlugsList.includes(sub.slug)) {
      categoryName = "CCTV";
      categorySlug = "cctv";
    }

    return managedServiceToMarketplaceService({
      ...sub,
      categoryId: {
        _id: typeof sub.categoryId === "object" ? (sub.categoryId as any)._id : sub.categoryId,
        name: categoryName,
        slug: categorySlug,
        description: "",
      }
    } as any, index);
  });

  // Canonical fallback to guarantee all 37 services (6 CCTV, 12 Networking, 19 Web Designing)
  const canonicalServices: MarketplaceService[] = QUOTATION_CATEGORIES.flatMap((cat, catIdx) =>
    cat.services.map((svc, svcIdx) => ({
      id: catIdx * 100 + svcIdx + 1,
      slug: svc.slug,
      title: svc.name,
      categoryId: cat.slug,
      category: cat.name,
      tagline: svc.description,
      description: svc.description,
      price: svc.slug.includes("podcast") ? (svc.slug === "podcasting" ? "From Rs. 2,999" : "From Rs. 1,499") : "From Rs. 499",
      priceValue: svc.slug.includes("podcast") ? (svc.slug === "podcasting" ? 2999 : 1499) : 499,
      rating: 4.9,
      reviewCount: 120 + svcIdx * 8,
      duration: "Flexible",
      durationMinutes: 120,
      image:
        cat.slug === "cctv"
          ? "https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800&fit=crop"
          : cat.slug === "networking"
          ? "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=800&fit=crop"
          : cat.slug === "digital-marketing"
          ? (svc.slug === "podcasting" || svc.slug === "podcast-studio-recording"
              ? "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800&fit=crop"
              : svc.slug === "podcast-editing-mastering"
              ? "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&fit=crop"
              : svc.slug === "podcast-shorts-reels"
              ? "https://images.unsplash.com/photo-1611162617474-5b21e879e113?w=800&fit=crop"
              : svc.slug === "podcast-distribution-seo"
              ? "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&fit=crop"
              : svc.slug === "remote-podcast-production"
              ? "https://images.unsplash.com/photo-1589903308904-1010c2294adc?w=800&fit=crop"
              : "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&fit=crop")
          : "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&fit=crop",
      gallery: [],
      features: [svc.description],
      includes: ["Verified Technician", "Transparent Estimation", "Workmanship Warranty"],
      steps: ["Select Service", "Submit Quotation Request", "Technician Review"],
      faqs: [],
      reviews: [],
      recommendedFor: ["Offices", "Residences", "Commercial"],
      timeSlots: ["10:00 AM", "02:00 PM"],
    }))
  );

  const servicesToUse = (() => {
    if (selectedCategory === "digital-marketing") {
      const existingSlugs = new Set(dynamicServices.map((s) => s.slug));
      const missing = canonicalServices.filter((s) => s.categoryId === "digital-marketing" && !existingSlugs.has(s.slug));
      return [...dynamicServices, ...missing];
    }
    if (dynamicServices.length >= 37) return dynamicServices;
    const existingSlugs = new Set(dynamicServices.map((s) => s.slug));
    const missing = canonicalServices.filter((s) => !existingSlugs.has(s.slug));
    return [...dynamicServices, ...missing];
  })();

  const bookingSlug = searchParams.get("booking") || searchParams.get("service") || searchParams.get("slug");

  useEffect(() => {
    if (!bookingSlug) {
      lastOpenedSlugRef.current = null;
      isClosingModalRef.current = false;
      return;
    }

    if (isClosingModalRef.current) return;
    if (lastOpenedSlugRef.current === bookingSlug) return;

    if (servicesToUse.length > 0) {
      const foundService = servicesToUse.find((s) => s.slug === bookingSlug);
      if (foundService) {
        const serviceObj = foundService.managedService || {
          _id: foundService.slug,
          slug: foundService.slug,
          name: foundService.title,
          categoryId: foundService.categoryId || "general",
          shortDescription: foundService.tagline,
          overview: foundService.description,
          suitableFor: foundService.recommendedFor,
          includedServices: foundService.includes,
          excludedServices: [],
          cameraTypes: [],
          cableTypes: [],
          installationProcess: foundService.steps,
          installationTime: foundService.duration,
          warranty: "30-day workmanship warranty. Product warranty depends on device brand and invoice.",
          faqs: foundService.faqs,
          pricingStartsFrom: foundService.priceValue,
          image: foundService.image,
          supportedAddons: (foundService as any).supportedAddons || [],
          supportedProducts: (foundService as any).supportedProducts || [],
          supportedSpareParts: (foundService as any).supportedSpareParts || [],
        };

        lastOpenedSlugRef.current = bookingSlug;
        setBookingService(serviceObj);
        setBookingOpen(true);
      }
    }
  }, [bookingSlug, servicesToUse]);

  // Handle browser back navigation to close quotation modal gracefully
  useEffect(() => {
    const handlePopState = () => {
      const currentParams = new URLSearchParams(window.location.search);
      const currentBooking = currentParams.get("booking") || currentParams.get("service") || currentParams.get("slug");
      if (!currentBooking && bookingOpen) {
        isClosingModalRef.current = true;
        lastOpenedSlugRef.current = null;
        setBookingOpen(false);
        setBookingService(null);
      }
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [bookingOpen]);

  const handleServiceClick = (clickedService: MarketplaceService) => {
    isClosingModalRef.current = false;
    lastOpenedSlugRef.current = clickedService.slug;
    const serviceObj = clickedService.managedService || {
      _id: clickedService.slug,
      slug: clickedService.slug,
      name: clickedService.title,
      categoryId: clickedService.categoryId || "general",
      shortDescription: clickedService.tagline,
      overview: clickedService.description,
      suitableFor: clickedService.recommendedFor,
      includedServices: clickedService.includes,
      excludedServices: [],
      cameraTypes: [],
      cableTypes: [],
      installationProcess: clickedService.steps,
      installationTime: clickedService.duration,
      warranty: "30-day workmanship warranty. Product warranty depends on device brand and invoice.",
      faqs: clickedService.faqs,
      pricingStartsFrom: clickedService.priceValue,
      image: clickedService.image,
      supportedAddons: (clickedService as any).supportedAddons || [],
      supportedProducts: (clickedService as any).supportedProducts || [],
      supportedSpareParts: (clickedService as any).supportedSpareParts || [],
    };

    setBookingService(serviceObj);
    setBookingOpen(true);

    // Update browser URL query parameter to preserve category & service state without full page reload
    const catParam = selectedCategory !== "all" ? selectedCategory : clickedService.categoryId;
    const targetUrl = `/services?category=${encodeURIComponent(catParam)}&booking=${encodeURIComponent(clickedService.slug)}`;
    router.replace(targetUrl, { scroll: false });
  };

  const handleBookingOpenChange = (open: boolean) => {
    if (!open) {
      isClosingModalRef.current = true;
      lastOpenedSlugRef.current = null;
      setBookingOpen(false);
      setBookingService(null);

      // Cleanly remove booking/service/slug parameter from URL via router.replace
      const nextParams = new URLSearchParams(searchParams.toString());
      nextParams.delete("booking");
      nextParams.delete("service");
      nextParams.delete("slug");
      if (selectedCategory && selectedCategory !== "all" && !nextParams.get("category")) {
        nextParams.set("category", selectedCategory);
      }
      const queryStr = nextParams.toString();
      const targetUrl = queryStr ? `/services?${queryStr}` : "/services";
      router.replace(targetUrl, { scroll: false });
      setTimeout(() => {
        isClosingModalRef.current = false;
      }, 300);
    } else {
      setBookingOpen(true);
    }
  };

  let filteredServices = servicesToUse.filter((service) => {
    const matchesSearch =
      search.length === 0 ||
      service.title.toLowerCase().includes(search.toLowerCase()) ||
      service.category.toLowerCase().includes(search.toLowerCase()) ||
      service.tagline.toLowerCase().includes(search.toLowerCase());
    const matchesCategory =
      selectedCategory === "all"
        ? true
        : (service.categoryId === selectedCategory ||
           normalizeCategoryId(service.categoryId) === normalizeCategoryId(selectedCategory) ||
           (selectedCategory === "website-development" && (service.categoryId === "web-designing" || service.category.toLowerCase().includes("web"))) ||
           (selectedCategory === "digital-marketing" && (service.categoryId === "digital-marketing" || service.category.toLowerCase().includes("market") || service.category.toLowerCase().includes("podcast"))));
    const matchesRating = service.rating >= minRating;
    const matchesPrice = service.priceValue <= maxPrice;
    const matchesDuration =
      durationFilter === "all" ||
      (durationFilter === "short" && service.durationMinutes > 0 && service.durationMinutes <= 180) ||
      (durationFilter === "medium" && service.durationMinutes > 180 && service.durationMinutes <= 360) ||
      (durationFilter === "long" && service.durationMinutes > 360);

    return matchesSearch && matchesCategory && matchesRating && matchesPrice && matchesDuration;
  });

  if (selectedCategory === "digital-marketing") {
    filteredServices = filteredServices.filter((s) => {
      const isPodcast = s.slug.includes("podcast") || s.title.toLowerCase().includes("podcast");
      return digitalMarketingTab === "marketing" ? !isPodcast : isPodcast;
    });
  }

  const dmAllServices = servicesToUse.filter((s) =>
    s.categoryId === "digital-marketing" || s.category.toLowerCase().includes("market") || s.category.toLowerCase().includes("podcast")
  );
  const podcastCount = dmAllServices.filter((s) => s.slug.includes("podcast") || s.title.toLowerCase().includes("podcast")).length;
  const marketingCount = dmAllServices.filter((s) => !s.slug.includes("podcast") && !s.title.toLowerCase().includes("podcast")).length;

  if (sortBy === "popular") filteredServices = [...filteredServices].sort((a, b) => b.reviewCount - a.reviewCount);
  if (sortBy === "price-low") filteredServices = [...filteredServices].sort((a, b) => a.priceValue - b.priceValue);
  if (sortBy === "top-rated") filteredServices = [...filteredServices].sort((a, b) => b.rating - a.rating);

  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Search and Hero Card */}
      <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm sm:p-8">
        <div className="inline-flex items-center gap-1 bg-blue-50 px-3 py-1 rounded-full text-[10px] font-bold text-blue-700 uppercase tracking-wider">
          Marketplace
        </div>
        <div className="mt-4 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight sm:text-3xl">Professional IT Services</h1>
            <p className="mt-2 text-xs leading-relaxed text-slate-500">
              Filter by category, budget, duration, and ratings to find the right certified technician.
            </p>
          </div>
          <div className="flex w-full flex-col gap-2.5 sm:flex-row lg:w-auto lg:min-w-[24rem]">
            <div className="relative w-full flex-1">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-11 rounded-xl pl-10 text-xs border-slate-200 focus:ring-blue-500/20 bg-slate-50"
                placeholder="Search services..."
              />
            </div>
            <Button variant="outline" className="rounded-xl lg:hidden h-11 text-xs font-semibold" onClick={() => setShowFilters((current) => !current)}>
              <SlidersHorizontal className="h-4 w-4 mr-1.5" />
              Filters
            </Button>
          </div>
        </div>
      </div>

      {/* AI Recommendation Banner */}
      <div className="mt-4 rounded-2xl bg-gradient-to-r from-blue-950 via-blue-900 to-indigo-950 p-4 sm:p-5 text-white shadow-md flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-blue-800/40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-300 border border-amber-400/30 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white tracking-tight flex items-center gap-1.5">
              Not sure what you need? Ask AI
            </h3>
            <p className="text-xs text-blue-200 font-medium">
              Explain in English, தமிழ் or ಕನ್ನಡ — get 2–3 suitable packages with transparent pricing &amp; stock availability.
            </p>
          </div>
        </div>
        <Button
          type="button"
          onClick={() => openAiAssistant({ serviceCategory: selectedCategory })}
          className="h-10 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs shrink-0 shadow-sm transition hover:scale-105"
        >
          <Sparkles className="w-3.5 h-3.5 mr-1 text-slate-950" />
          Get AI Recommendations
        </Button>
      </div>

      <div className="mt-8 flex flex-col gap-6 lg:flex-row lg:items-start">
        {/* Filters Sidebar */}
        <aside className={`${showFilters ? "block" : "hidden"} w-full lg:block lg:w-72 shrink-0`}>
          <div className="sticky top-28 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h2 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider">Categories</h2>
              <button
                className="text-xs font-bold text-blue-600 hover:text-blue-800 transition"
                onClick={() => {
                  setSelectedCategory("cctv");
                  setMinRating(0);
                  setMaxPrice(30000);
                  setDurationFilter("all");
                }}
              >
                Reset All
              </button>
            </div>

            <FilterGroup label="Category">
              <div className="flex flex-col gap-1">
                {categoriesToUse.map((category) => {
                  const categoryId = category.slug;
                  const label = category.name;
                  const isSelected = selectedCategory === categoryId;
                  const isCatAmc = isAmcService(label, categoryId, label);
                  return (
                    <button
                      key={categoryId}
                      onClick={() => {
                        setSelectedCategory(categoryId);
                        router.replace(`/services?category=${encodeURIComponent(categoryId)}`, { scroll: false });
                      }}
                      className={`w-full rounded-xl px-3 py-2 text-left text-xs font-semibold transition flex items-center justify-between ${
                        isSelected
                          ? isCatAmc
                            ? "bg-gradient-to-r from-amber-500 to-amber-600 text-white shadow-sm"
                            : "bg-blue-600 text-white shadow-sm"
                          : isCatAmc
                          ? "bg-amber-50/70 text-amber-900 border border-amber-200/80 hover:bg-amber-100/70"
                          : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                      }`}
                    >
                      <span>{label}</span>
                      {isCatAmc && (
                        <span className={`text-[9px] font-black uppercase px-1.5 py-0.5 rounded-full ${isSelected ? "bg-white/20 text-white" : "bg-amber-200/80 text-amber-900"}`}>
                          AMC
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </FilterGroup>

            <FilterGroup label="Price Range">
              <input
                type="range"
                min={499}
                max={30000}
                step={500}
                value={maxPrice}
                onChange={(event) => setMaxPrice(Number(event.target.value))}
                className="w-full accent-blue-600 cursor-pointer"
              />
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-semibold mt-1">
                <span>Rs. 499</span>
                <span className="text-slate-800">Up to Rs. {maxPrice.toLocaleString("en-IN")}</span>
              </div>
            </FilterGroup>

            <FilterGroup label="Rating">
              <div className="flex flex-col gap-1">
                {[0, 4, 4.5, 4.8].map((rating) => (
                  <button
                    key={rating}
                    onClick={() => setMinRating(rating)}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${
                      minRating === rating
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <span>{rating === 0 ? "Any Rating" : `${rating}+ Stars`}</span>
                    <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                  </button>
                ))}
              </div>
            </FilterGroup>

            <FilterGroup label="Service Duration">
              <div className="flex flex-col gap-1">
                {[
                  { value: "all", label: "Any Duration" },
                  { value: "short", label: "Quick Fix (Up to 3 hrs)" },
                  { value: "medium", label: "Standard (3 to 6 hrs)" },
                  { value: "long", label: "Complex (6+ hrs)" },
                ].map((option) => (
                  <button
                    key={option.value}
                    onClick={() => setDurationFilter(option.value)}
                    className={`w-full rounded-xl px-3 py-2 text-left text-xs font-semibold transition ${
                      durationFilter === option.value
                        ? "bg-blue-50 text-blue-700"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </FilterGroup>
          </div>
        </aside>

        {/* Catalog Grid */}
        <div className="min-w-0 flex-1">
          {selectedCategory !== "all" && !ALLOWED_CATEGORY_SLUGS.includes(selectedCategory.toLowerCase()) ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-slate-100 bg-white px-8 py-20 text-center shadow-sm">
              <div className="rounded-full bg-blue-50 p-6 mb-6">
                <Rocket className="h-10 w-10 text-blue-600" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900">Launching Soon</h2>
              <p className="mt-3 max-w-sm text-sm text-slate-500">
                We're currently preparing services for this category. They'll be available very soon.
              </p>
              <Button 
                className="mt-8 rounded-xl font-bold"
                onClick={() => setSelectedCategory("cctv")}
              >
                Browse Other Services
              </Button>
            </div>
          ) : (
            <>
          {/* Dual Tabs for Digital Marketing Category */}
          {selectedCategory === "digital-marketing" && (
            <div className="mb-6 space-y-4">
              <div className="flex border-b border-slate-200 gap-1">
                <button
                  type="button"
                  id="tab-digital-marketing"
                  onClick={() => {
                    setDigitalMarketingTab("marketing");
                    const current = new URLSearchParams(searchParams.toString());
                    current.set("category", "digital-marketing");
                    current.set("tab", "marketing");
                    window.history.replaceState(null, "", `/services?${current.toString()}`);
                  }}
                  className={`flex items-center gap-2 py-3 px-5 text-xs font-extrabold border-b-2 transition-all cursor-pointer ${
                    digitalMarketingTab === "marketing"
                      ? "border-blue-600 text-blue-600 bg-blue-50/50 rounded-t-xl shadow-xs"
                      : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  <Megaphone className="h-4 w-4" />
                  <span>Digital Marketing</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    digitalMarketingTab === "marketing" ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-600"
                  }`}>
                    {marketingCount}
                  </span>
                </button>
                <button
                  type="button"
                  id="tab-podcasting"
                  onClick={() => {
                    setDigitalMarketingTab("podcasting");
                    const current = new URLSearchParams(searchParams.toString());
                    current.set("category", "digital-marketing");
                    current.set("tab", "podcasting");
                    window.history.replaceState(null, "", `/services?${current.toString()}`);
                  }}
                  className={`flex items-center gap-2 py-3 px-5 text-xs font-extrabold border-b-2 transition-all cursor-pointer ${
                    digitalMarketingTab === "podcasting"
                      ? "border-purple-600 text-purple-600 bg-purple-50/50 rounded-t-xl shadow-xs"
                      : "border-transparent text-slate-500 hover:text-slate-800 hover:bg-slate-50"
                  }`}
                >
                  <Mic className="h-4 w-4" />
                  <span>Podcasting</span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    digitalMarketingTab === "podcasting" ? "bg-purple-100 text-purple-700" : "bg-slate-100 text-slate-600"
                  }`}>
                    {podcastCount}
                  </span>
                </button>
              </div>

              {digitalMarketingTab === "marketing" ? (
                <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/70 via-indigo-50/30 to-white p-6 shadow-sm">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
                    <div className="space-y-2 max-w-2xl">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-[10px] font-bold text-blue-700 uppercase tracking-wider">
                        <Sparkles className="h-3 w-3" />
                        Performance &amp; Growth
                      </div>
                      <h2 className="text-xl font-extrabold text-slate-900 tracking-tight sm:text-2xl">
                        Data-Driven Digital Marketing Campaigns
                      </h2>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed">
                        Scale your inbound leads, Google ranking, and qualified sales with high-conversion PPC Search, Meta Ads, and on-page SEO strategies tailored for your business.
                      </p>
                      <div className="flex flex-wrap gap-2 pt-2">
                        {["Google Ads & PPC", "Meta (IG/FB) Ads", "SEO & Local Maps", "GA4 Conversion Tracking", "ROI-Driven Copy"].map((tag) => (
                          <span key={tag} className="text-[10px] font-bold text-slate-700 bg-white border border-slate-200 rounded-lg px-2.5 py-1 shadow-xs">
                            ✓ {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="shrink-0">
                      <Button
                        onClick={() => {
                          const mktService = servicesToUse.find((s) => s.slug === "digital-marketing") || servicesToUse[0];
                          if (mktService) handleServiceClick(mktService);
                        }}
                        className="h-11 px-6 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-md transition-all hover:scale-102 flex items-center gap-2"
                      >
                        <Megaphone className="h-4 w-4" />
                        Submit Requirements
                      </Button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl border border-purple-100 bg-gradient-to-br from-purple-50/70 via-pink-50/30 to-white p-6 shadow-sm">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
                    <div className="space-y-2 max-w-2xl">
                      <div className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1 text-[10px] font-bold text-purple-700 uppercase tracking-wider">
                        <Video className="h-3 w-3" />
                        Acoustic Recording Studio
                      </div>
                      <h2 className="text-xl font-extrabold text-slate-900 tracking-tight sm:text-2xl">
                        Professional Podcasting Studio &amp; Production
                      </h2>
                      <p className="text-xs text-slate-600 font-medium leading-relaxed">
                        Full-service podcast production in Bangalore. Multi-camera 4K filming, broadcast-quality audio with Shure mics, color-graded editing, and viral shorts clipping.
                      </p>
                      <div className="flex flex-wrap gap-2 pt-2">
                        {["Acoustic Studio Bangalore", "4K Multi-Camera Setup", "Audio Mastering", "Spotify & YouTube Uploads", "Shorts/Reels Clipping"].map((tag) => (
                          <span key={tag} className="text-[10px] font-bold text-slate-700 bg-white border border-slate-200 rounded-lg px-2.5 py-1 shadow-xs">
                            ✓ {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="shrink-0">
                      <Button
                        onClick={() => {
                          const podService = servicesToUse.find((s) => s.slug === "podcasting") || servicesToUse[0];
                          if (podService) handleServiceClick(podService);
                        }}
                        className="h-11 px-6 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shadow-md transition-all hover:scale-102 flex items-center gap-2"
                      >
                        <Mic className="h-4 w-4" />
                        Submit Requirements
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="mb-4 flex items-center justify-between rounded-2xl border border-slate-100 bg-white px-5 py-3 shadow-sm">
            <p className="text-xs text-slate-500 font-semibold">
              Showing <span className="text-slate-800 font-bold">{filteredServices.length}</span> services
            </p>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-400 font-semibold">Sort:</span>
              <select
                value={sortBy}
                onChange={(event) => setSortBy(event.target.value as SortOption)}
                className="h-8 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-bold text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                <option value="popular">Popularity</option>
                <option value="price-low">Price: Low to High</option>
                <option value="top-rated">Top Rated</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex h-64 items-center justify-center">
              <Spinner className="h-8 w-8 text-blue-600" />
            </div>
          ) : dbSubcategories.length === 0 && selectedCategory !== "digital-marketing" ? (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-8 py-16 text-center">
              <h3 className="text-base font-bold text-slate-800">No services available under this category</h3>
              <p className="mt-2 text-xs text-slate-400">Please check back later or choose another category.</p>
            </div>
          ) : filteredServices.length > 0 ? (
            <div className="grid gap-4 grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
              {filteredServices.map((service) => (
                <CatalogCard
                  key={service.slug}
                  service={service}
                  selectedCategory={selectedCategory}
                  onServiceClick={handleServiceClick}
                  onCctvClick={handleServiceClick}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-200 bg-white px-8 py-16 text-center">
              <h3 className="text-base font-bold text-slate-800">No Services Found</h3>
              <p className="mt-2 text-xs text-slate-400">Try adjusting your pricing or rating filter.</p>
              <Button
                className="mt-4 rounded-xl text-xs font-bold"
                variant="outline"
                onClick={() => {
                  setSearch("");
                  setSelectedCategory("all");
                  setMinRating(0);
                  setMaxPrice(30000);
                  setDurationFilter("all");
                }}
              >
                Clear Filters
              </Button>
            </div>
          )}
            </>
          )}
        </div>
      </div>
      {bookingService && (
        <ServiceBookingConfigModal
          open={bookingOpen}
          onOpenChange={handleBookingOpenChange}
          service={bookingService}
        />
      )}
    </section>
  );
}

function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{label}</h3>
      {children}
    </div>
  );
}

const categoryIcons: Record<string, any> = {
  cctv: Camera,
  networking: Network,
  laptop: Laptop,
  desktop: Monitor,
  server: Server,
  "electronic-contracts": Zap,
  "home-automation": Home,
  "website-development": Globe,
  "software-licensing": Key,
  "cyber-security": Shield,
};

function CatalogCard({
  service,
  selectedCategory,
  isActive = false,
  onServiceClick,
  onCctvClick,
}: {
  service: MarketplaceService;
  selectedCategory?: string;
  isActive?: boolean;
  onServiceClick?: (s: MarketplaceService) => void;
  onCctvClick?: (s: MarketplaceService) => void;
}) {
  const visual = getServiceVisual(service.title, service.category || service.categoryId, service.slug);
  const Icon = visual.icon;
  const isAmc = Boolean(visual.isAmc);

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (onServiceClick) {
      onServiceClick(service);
    } else if (onCctvClick) {
      onCctvClick(service);
    }
  };

  const catParam = selectedCategory && selectedCategory !== "all" ? selectedCategory : service.categoryId;

  return (
    <Link
      href={`/services?category=${encodeURIComponent(catParam)}&booking=${encodeURIComponent(service.slug)}`}
      onClick={handleClick}
      className={`group relative flex flex-col items-center text-center p-4 rounded-[18px] border transition-all duration-300 ease-out hover:-translate-y-[6px] ${
        isAmc
          ? "border-amber-400/90 bg-gradient-to-b from-amber-50/80 via-amber-50/30 to-white ring-1 ring-amber-300/60 shadow-[0_6px_18px_rgba(245,158,11,0.14)] hover:border-amber-500 hover:shadow-[0_14px_30px_rgba(245,158,11,0.22)]"
          : isActive 
          ? "border-blue-600 bg-blue-50 shadow-[0_4px_12px_rgba(15,23,42,0.06)]" 
          : "border-slate-200 bg-white shadow-[0_4px_12px_rgba(15,23,42,0.06)] hover:border-blue-600 hover:shadow-[0_14px_30px_rgba(37,99,235,0.18)]"
      }`}
    >
      {/* Background glow on hover */}
      <div
        className={`absolute inset-0 rounded-[18px] opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity duration-300 ${
          isAmc
            ? "bg-[radial-gradient(ellipse_at_center,rgba(245,158,11,0.10),transparent_60%)]"
            : "bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.08),transparent_60%)]"
        }`}
      />
      
      {/* Priority AMC Badge */}
      {isAmc && (
        <span className="relative z-10 mb-2 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-500 to-emerald-600 px-2.5 py-0.5 text-[9px] font-black uppercase tracking-wider text-white shadow-xs">
          PRIORITY AMC PLAN
        </span>
      )}

      {/* Active Indicator */}
      {isActive && (
        <div className="absolute top-3 right-3 h-5 w-5 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-sm">
          <CheckCircle2 className="h-3 w-3" />
        </div>
      )}

      {/* Icon Container */}
      <div className={`relative z-10 rounded-2xl p-3.5 transition-transform duration-300 group-hover:scale-[1.08] shadow-sm ${visual.bgClass} ${visual.textClass}`}>
        <div className={`absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 blur-md transition-opacity duration-300 ${visual.glowClass}`} />
        <Icon className="relative z-10 h-6 w-6" />
      </div>

      <h3 className="relative z-10 mt-3 text-[13px] font-[700] text-slate-900 transition-colors truncate w-full">{service.title}</h3>
      <p className="relative z-10 mt-1 text-[10px] leading-relaxed text-slate-600 font-medium line-clamp-2 h-7">{service.tagline || service.description}</p>
      <div className={`relative z-10 mt-3 pt-2 w-full border-t flex items-center justify-between text-[11px] font-bold ${
        isAmc ? "border-amber-200/70 text-amber-800 group-hover:text-amber-900" : "border-slate-100 text-blue-600 group-hover:text-blue-700"
      }`}>
        <span>{isAmc ? "Explore AMC Plan" : "Get Quotation"}</span>
        <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
      </div>
    </Link>
  );
}
