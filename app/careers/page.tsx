"use client";

import { useState, useRef } from "react";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  Loader2,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Sparkles,
  Upload,
  User,
  Wrench,
  Network,
  ClipboardCheck,
  Code2,
} from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { Button } from "@/components/ui/button";

const OPEN_ROLES = [
  {
    id: "CCTV & Security Field Technician",
    title: "CCTV & Security Field Technician",
    type: "Full-Time",
    location: "Bangalore",
    experience: "1–4 Years",
    icon: Wrench,
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    description:
      "Install, configure, and troubleshoot IP/HD CCTV cameras, NVR/DVR systems, and biometric access control across residential & commercial sites.",
  },
  {
    id: "Network & IT Support Engineer",
    title: "Network & IT Support Engineer",
    type: "Full-Time",
    location: "Bangalore",
    experience: "1–5 Years",
    icon: Network,
    badgeColor: "bg-cyan-50 text-cyan-700 border-cyan-200",
    description:
      "Deploy enterprise Wi-Fi, structured Cat6 cabling, managed switches, routers, firewalls, and handle L1/L2 IT AMC support tickets.",
  },
  {
    id: "Sales & Site Survey Executive",
    title: "Sales & Site Survey Executive",
    type: "Full-Time",
    location: "Bangalore",
    experience: "0–3 Years",
    icon: ClipboardCheck,
    badgeColor: "bg-amber-50 text-amber-800 border-amber-200",
    description:
      "Conduct on-site technical surveys, gather client requirements for CCTV/Networking/AMC, and prepare accurate solution proposals.",
  },
  {
    id: "Full-Stack / Digital Marketing Intern",
    title: "Full-Stack / Digital Marketing Intern",
    type: "Internship / Hybrid",
    location: "Bangalore",
    experience: "0–1 Years",
    icon: Code2,
    badgeColor: "bg-purple-50 text-purple-700 border-purple-200",
    description:
      "Work with our product & growth team on Next.js/Node.js web apps, SEO, performance campaigns, and podcast/content production.",
  },
] as const;

export default function CareersPage() {
  const formRef = useRef<HTMLDivElement>(null);

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<string>(OPEN_ROLES[0].title);
  const [experience, setExperience] = useState("");
  const [city, setCity] = useState("Bangalore");
  const [notes, setNotes] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSelectRole = (roleTitle: string) => {
    setRole(roleTitle);
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setError("");
    const file = e.target.files?.[0];
    if (!file) {
      setResumeFile(null);
      return;
    }
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!["pdf", "doc", "docx"].includes(ext)) {
      setError("Please upload a PDF, DOC, or DOCX resume file.");
      e.target.value = "";
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("Resume file size must be 10MB or smaller.");
      e.target.value = "";
      return;
    }
    setResumeFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedName = fullName.trim();
    const cleanedPhone = phone.replace(/\D/g, "").slice(-10);

    if (trimmedName.length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!/^\d{10}$/.test(cleanedPhone)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (!resumeFile) {
      setError("Please attach your resume (PDF, DOC, or DOCX).");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("fullName", trimmedName);
      formData.append("phone", cleanedPhone);
      formData.append("email", email.trim());
      formData.append("role", role);
      formData.append("experience", experience.trim() || "0");
      formData.append("city", city.trim() || "Bangalore");
      formData.append("notes", notes.trim());
      formData.append("resume", resumeFile);

      const res = await fetch("/api/v2/careers/apply", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.message || "Failed to submit application.");
      }

      setSubmitted(true);
      setFullName("");
      setPhone("");
      setEmail("");
      setExperience("");
      setNotes("");
      setResumeFile(null);
    } catch (err: any) {
      setError(err?.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageShell>
      <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
        {/* Hero */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 p-8 sm:p-12 text-white shadow-xl">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(59,130,246,0.22),transparent_45%)] pointer-events-none" />
          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-200">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              Careers at TechBes
            </div>
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
              Build India&apos;s Most Trusted IT &amp; Security Services Network
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
              Join our growing team of field engineers, network specialists, site survey executives, and digital builders in Bangalore.
            </p>
            <div className="flex flex-wrap gap-3 pt-2 text-xs font-semibold text-blue-100">
              <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-full">
                <MapPin className="w-3.5 h-3.5 text-blue-300" /> Bangalore HQ &amp; Field Ops
              </span>
              <span className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1.5 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" /> Performance Incentives &amp; Growth
              </span>
            </div>
          </div>
        </div>

        {/* Open Roles Grid */}
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl font-black text-slate-900 tracking-tight">Open Positions</h2>
              <p className="text-xs text-slate-500 mt-1">
                Select a role below to pre-fill your application or submit a general resume.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {OPEN_ROLES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                          <Icon className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-base font-extrabold text-slate-900 leading-snug">
                            {item.title}
                          </h3>
                          <div className="flex flex-wrap items-center gap-2 mt-1">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${item.badgeColor}`}>
                              {item.type}
                            </span>
                            <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                              <MapPin className="w-3 h-3" /> {item.location}
                            </span>
                            <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                              <Clock className="w-3 h-3" /> {item.experience}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{item.description}</p>
                  </div>

                  <Button
                    type="button"
                    onClick={() => handleSelectRole(item.title)}
                    className="w-full sm:w-fit h-9 px-4 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-xs font-bold transition-colors"
                  >
                    Apply Now
                  </Button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Application Form */}
        <div
          ref={formRef}
          className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-10 shadow-sm max-w-3xl mx-auto"
        >
          <div className="mb-6 space-y-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-blue-600">
              Submit Your Application
            </span>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">
              Apply Now / Submit Resume
            </h2>
            <p className="text-xs text-slate-500">
              Upload your resume in PDF, DOC, or DOCX format (max 10MB). Our HR team reviews every application.
            </p>
          </div>

          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-black text-slate-900">Application Received!</h3>
              <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
                Thank you for applying to TechBes. Our HR &amp; Operations team will review your resume and reach out shortly if your profile matches our current openings.
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => setSubmitted(false)}
                className="h-10 px-5 rounded-xl text-xs font-bold"
              >
                Submit Another Application
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-blue-600" />
                    Full Name <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Kiran Gowda"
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
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
                    placeholder="10-digit mobile number"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-blue-600" />
                    Email <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                    Role Applying For <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  >
                    {OPEN_ROLES.map((r) => (
                      <option key={r.id} value={r.title}>
                        {r.title}
                      </option>
                    ))}
                    <option value="Other / General Application">Other / General Application</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-blue-600" />
                    Total Experience (Years)
                  </label>
                  <input
                    type="text"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    placeholder="e.g. 2 years / Fresher"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-blue-600" />
                    Current City
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Bangalore"
                    className="w-full h-11 px-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-blue-600" />
                  Skills / Notes
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Mention your key skills (e.g., Hikvision/CP Plus, Cat6 crimping, router config, React/Node)..."
                  className="w-full p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                  <Upload className="w-3.5 h-3.5 text-blue-600" />
                  Resume Upload (PDF / DOC / DOCX, max 10MB) <span className="text-rose-500">*</span>
                </label>
                <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/70 hover:bg-blue-50/40 hover:border-blue-300 transition p-6 cursor-pointer text-center">
                  <Upload className="w-6 h-6 text-blue-600 mb-2" />
                  <span className="text-xs font-bold text-slate-800">
                    {resumeFile ? resumeFile.name : "Click to select your resume file"}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-1">
                    {resumeFile
                      ? `${(resumeFile.size / (1024 * 1024)).toFixed(2)} MB`
                      : "Supported formats: .pdf, .doc, .docx (up to 10MB)"}
                  </span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold">
                  {error}
                </div>
              )}

              <Button
                type="submit"
                disabled={submitting}
                className="w-full h-11 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs shadow-md flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Submitting Application...</span>
                  </>
                ) : (
                  <span>Submit Application</span>
                )}
              </Button>
            </form>
          )}
        </div>
      </section>
    </PageShell>
  );
}
