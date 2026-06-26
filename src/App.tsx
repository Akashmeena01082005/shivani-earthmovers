/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  HardHat,
  Truck,
  Wrench,
  MapPin,
  Phone,
  MessageSquare,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Image as ImageIcon,
  UploadCloud,
  Calendar,
  DollarSign,
  Sliders,
  LogOut,
  Check,
  Trash2,
  Lock,
  User,
  CreditCard,
  ChevronRight,
  Info,
  Plus,
  AlertTriangle,
  X
} from "lucide-react";
import { Booking, GalleryItem } from "./types";
import { INITIAL_PRICE_PER_HOUR, INITIAL_GALLERY, INITIAL_BOOKINGS } from "./data";

export default function App() {
  // --- Persistent States from LocalStorage ---
  const [pricePerHour, setPricePerHour] = useState<number>(() => {
    const saved = localStorage.getItem("shivani_price_per_hour");
    return saved ? Number(saved) : INITIAL_PRICE_PER_HOUR;
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem("shivani_bookings");
    return saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
  });

  const [gallery, setGallery] = useState<GalleryItem[]>(() => {
    const saved = localStorage.getItem("shivani_gallery");
    return saved ? JSON.parse(saved) : INITIAL_GALLERY;
  });

  // Save states to local storage on changes
  useEffect(() => {
    localStorage.setItem("shivani_price_per_hour", pricePerHour.toString());
  }, [pricePerHour]);

  useEffect(() => {
    localStorage.setItem("shivani_bookings", JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem("shivani_gallery", JSON.stringify(gallery));
  }, [gallery]);

  // --- Active Tab State ---
  const [activeTab, setActiveTab] = useState<"home" | "about" | "gallery" | "booking" | "admin">("home");

  // --- Booking Form States ---
  const [bookingName, setBookingName] = useState("");
  const [bookingPhone, setBookingPhone] = useState("");
  const [bookingDetails, setBookingDetails] = useState("");
  const [bookingHours, setBookingHours] = useState<number>(40); // default 40 hours
  const [bookingStartDate, setBookingStartDate] = useState("");
  const [uploadedProofBase64, setUploadedProofBase64] = useState<string | null>(null);
  const [showUpiModal, setShowUpiModal] = useState(false);
  const [bookingMessage, setBookingMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // --- Gallery Upload States ---
  const [newImageFile, setNewImageFile] = useState<File | null>(null);
  const [newImageBase64, setNewImageBase64] = useState<string | null>(null);
  const [newImageCaption, setNewImageCaption] = useState("");
  const [galleryMessage, setGalleryMessage] = useState<string | null>(null);

  // --- Admin Login States ---
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(() => {
    return localStorage.getItem("shivani_admin_logged_in") === "true";
  });
  const [adminError, setAdminError] = useState<string | null>(null);
  const [editingPrice, setEditingPrice] = useState<string>(pricePerHour.toString());
  const [selectedProofUrl, setSelectedProofUrl] = useState<string | null>(null); // lightbox for payment proofs

  // --- Calculator State on Home Page ---
  const [calcHours, setCalcHours] = useState<number>(50);

  // --- File Handlers ---
  const handleProofUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedProofBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGalleryUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewImageBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // --- Form Submissions ---
  const submitBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingName || !bookingPhone || !bookingDetails || !bookingStartDate) {
      setBookingMessage({ type: "error", text: "Please fill in all booking fields." });
      return;
    }

    const calculatedCost = bookingHours * pricePerHour;
    const newBooking: Booking = {
      id: "b_" + Date.now(),
      name: bookingName,
      phone: bookingPhone,
      details: bookingDetails,
      hours: bookingHours,
      startDate: bookingStartDate,
      estimatedCost: calculatedCost,
      paid: false,
      time: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
      paymentProofUrl: uploadedProofBase64 || undefined
    };

    setBookings((prev) => [newBooking, ...prev]);

    // Clear form
    setBookingName("");
    setBookingPhone("");
    setBookingDetails("");
    setBookingStartDate("");
    setUploadedProofBase64(null);
    setBookingMessage({
      type: "success",
      text: "Booking submitted successfully! Our fleet supervisor will contact you shortly."
    });

    // Auto-scroll to top of booking message
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const submitGalleryItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newImageBase64) {
      setGalleryMessage("Please select an image file first.");
      return;
    }

    const newItem: GalleryItem = {
      id: "g_" + Date.now(),
      url: newImageBase64,
      caption: newImageCaption || "Custom heavy machinery photo added by operator",
      isUserUploaded: true
    };

    setGallery((prev) => [newItem, ...prev]);
    setNewImageFile(null);
    setNewImageBase64(null);
    setNewImageCaption("");
    setGalleryMessage("Machine photo added to operational gallery!");
    setTimeout(() => setGalleryMessage(null), 4000);
  };

  // --- Admin Logic ---
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Default credentials: admin@shivani.com / admin123 (or any inputs during demonstration for simplicity)
    if (
      (adminEmail === "admin@shivani.com" && adminPassword === "admin123") ||
      (adminEmail === "admin" && adminPassword === "admin")
    ) {
      setIsAdminLoggedIn(true);
      localStorage.setItem("shivani_admin_logged_in", "true");
      setAdminError(null);
      setEditingPrice(pricePerHour.toString());
    } else {
      setAdminError("Invalid credentials. Try admin@shivani.com and admin123");
    }
  };

  const handleQuickLogin = () => {
    setIsAdminLoggedIn(true);
    localStorage.setItem("shivani_admin_logged_in", "true");
    setAdminError(null);
    setEditingPrice(pricePerHour.toString());
  };

  const handleAdminLogout = () => {
    setIsAdminLoggedIn(false);
    localStorage.removeItem("shivani_admin_logged_in");
    setAdminEmail("");
    setAdminPassword("");
  };

  const handleUpdatePrice = (e: React.FormEvent) => {
    e.preventDefault();
    const newPrice = Number(editingPrice);
    if (isNaN(newPrice) || newPrice <= 0) {
      alert("Please enter a valid positive price.");
      return;
    }
    setPricePerHour(newPrice);
    alert(`Rental base rate successfully updated to ₹${newPrice}/hour`);
  };

  const toggleBookingPaid = (id: string) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, paid: !b.paid } : b))
    );
  };

  const deleteBooking = (id: string) => {
    if (confirm("Are you sure you want to cancel and remove this booking request?")) {
      setBookings((prev) => prev.filter((b) => b.id !== id));
    }
  };

  const deleteGalleryItem = (id: string) => {
    if (confirm("Delete this photo from the gallery?")) {
      setGallery((prev) => prev.filter((g) => g.id !== id));
    }
  };

  // --- Stats calculations for Admin ---
  const statsTotalBookings = bookings.length;
  const statsTotalHours = bookings.reduce((sum, b) => sum + b.hours, 0);
  const statsProjectedRevenue = bookings.reduce((sum, b) => sum + b.estimatedCost, 0);
  const statsRealizedRevenue = bookings.reduce((sum, b) => sum + (b.paid ? b.estimatedCost : 0), 0);

  // --- External Direct Interactions ---
  const callNow = () => {
    window.location.href = "tel:+919876543210";
  };

  const openWhatsApp = () => {
    window.open("https://wa.me/919876543210?text=Hello%20Shivani%20Earthmovers,%20I%20am%20interested%20in%20renting%20a%20Motor%20Grader.", "_blank");
  };

  return (
    <div id="app_container" className="min-h-screen bg-[#0F172A] text-slate-200 font-sans selection:bg-amber-500 selection:text-slate-950 pb-16">
      
      {/* HEADER BAR */}
      <header id="app_header" className="sticky top-0 z-40 bg-slate-900/85 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center font-black text-slate-900 text-xl shadow-[0_0_15px_rgba(245,158,11,0.3)] shrink-0">
              <HardHat className="w-5.5 h-5.5 text-slate-950" />
            </div>
            <div>
              <span className="block font-display text-base font-extrabold tracking-tight text-white uppercase leading-tight">
                Shivani Earthmovers
              </span>
              <span className="block text-[9px] uppercase tracking-widest text-amber-500 font-mono font-bold leading-none mt-0.5">
                Infrastructure & Grading Solutions
              </span>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            {[
              { id: "home", label: "Dashboard" },
              { id: "about", label: "About Us" },
              { id: "gallery", label: "Fleet Gallery" },
              { id: "booking", label: "Bookings" },
              { id: "admin", label: "Admin Panel" }
            ].map((tab) => (
              <button
                key={tab.id}
                id={`nav_tab_${tab.id}`}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3 py-1.5 rounded font-semibold text-xs uppercase tracking-widest transition-colors relative ${
                  activeTab === tab.id
                    ? "text-amber-500"
                    : "text-slate-400 hover:text-amber-400"
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <motion.div
                    layoutId="activeTabUnderline"
                    className="absolute bottom-[-14px] left-2 right-2 h-0.5 bg-amber-500"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </button>
            ))}
          </nav>

          {/* Direct supervisor status action */}
          <div className="flex items-center gap-3">
            <div className="hidden lg:flex items-center gap-1.5 px-3 py-1 bg-green-500/10 border border-green-500/20 rounded text-green-500 text-[10px] font-mono font-bold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
              SYSTEM ONLINE
            </div>
            <button
              id="header_quick_call"
              onClick={callNow}
              className="px-3.5 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(245,158,11,0.2)] flex items-center gap-1.5"
            >
              <Phone className="w-3.5 h-3.5" />
              Hotline
            </button>
          </div>
        </div>

        {/* Mobile Navigation Bar */}
        <div className="md:hidden bg-slate-900 border-t border-slate-800 grid grid-cols-5 text-center py-1">
          {[
            { id: "home", label: "Dashboard" },
            { id: "about", label: "About" },
            { id: "gallery", label: "Gallery" },
            { id: "booking", label: "Book" },
            { id: "admin", label: "Admin" }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-1.5 px-1 flex flex-col items-center gap-0.5 transition-colors ${
                activeTab === tab.id ? "text-amber-500" : "text-slate-400 hover:text-amber-400"
              }`}
            >
              <span className="text-[9px] font-bold uppercase tracking-wider leading-none">{tab.label}</span>
            </button>
          ))}
        </div>
      </header>

      {/* CORE PAGES CANVAS */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        <AnimatePresence mode="wait">
          
          {/* HOME TAB */}
          {activeTab === "home" && (
            <motion.div
              key="home_tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* HERO SECTION */}
              <div className="relative rounded-xl border border-slate-800 bg-slate-900 p-6 flex flex-col md:flex-row items-center gap-6 shadow-lg">
                <div className="absolute top-0 right-0 p-8 opacity-5 select-none pointer-events-none">
                  <svg width="180" height="180" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1"><path d="M2 17h20M6 17v-4h4v4m6-10h4v10M12 7h4v10M6 7h4v10" /></svg>
                </div>
                
                <div className="flex-1 space-y-4 relative z-10">
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[10px] font-mono font-bold uppercase tracking-widest">
                    <Wrench className="w-3 h-3" /> PRECISION ROAD GRADING
                  </span>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-white uppercase leading-tight">
                    Mitsubishi MG-530 Motor Grader Fleet
                  </h1>
                  <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-xl">
                    High-precision Motor Graders optimized for heavy-duty land leveling, highway sub-base preparation, agricultural topographic correction, and infrastructure projects. Equipped with veteran certified operators.
                  </p>
                  
                  {/* Current Dynamic Price Callout */}
                  <div className="p-3 bg-slate-950/50 border border-slate-800 rounded-lg inline-flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div>
                      <span className="block text-[9px] uppercase tracking-wider text-slate-500 font-bold font-mono">Current Market Rate</span>
                      <span className="text-2xl font-mono font-bold text-amber-500">
                        ₹{pricePerHour}<span className="text-xs text-slate-500 ml-1">/HR</span>
                      </span>
                    </div>
                    <div className="w-px h-8 bg-slate-800 hidden sm:block"></div>
                    <div className="text-[10px] text-slate-400">
                      <p className="font-semibold text-white">✓ Includes Certified Machine Operator</p>
                      <p>✓ Zero Hidden Fuel Surcharges</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      id="hero_book_now"
                      onClick={() => setActiveTab("booking")}
                      className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold py-2.5 px-5 rounded-lg text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(245,158,11,0.2)]"
                    >
                      Manual Booking
                    </button>
                    <button
                      id="hero_learn_more"
                      onClick={() => setActiveTab("about")}
                      className="bg-slate-800 hover:bg-slate-700 text-white font-bold py-2.5 px-5 rounded-lg text-xs uppercase border border-slate-750 transition-all"
                    >
                      Fleet Operations Info
                    </button>
                  </div>
                </div>

                <div className="w-full md:w-80 shrink-0 relative">
                  <div className="aspect-[4/3] rounded-lg overflow-hidden border border-slate-800 shadow-md relative group">
                    <img
                      src="https://images.unsplash.com/photo-1579684389782-64d84b5e9053?auto=format&fit=crop&q=80&w=800"
                      alt="CAT Motor Grader in action"
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>
                    <span className="absolute bottom-2 left-2 bg-slate-950/90 px-2 py-0.5 rounded text-[9px] font-mono tracking-wider text-amber-500 border border-slate-800">
                      FLEET ID: MG-530-PRE
                    </span>
                  </div>
                </div>
              </div>

              {/* ESTIMATION CALCULATOR WIDGET */}
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
                <div className="flex flex-col lg:flex-row gap-6 items-center">
                  <div className="flex-1 space-y-3">
                    <h2 className="font-display text-sm font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-amber-500" /> Live Project Cost Calculator
                    </h2>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Drag the slider below to estimate your rental budget based on real-time machine deployment rates. 
                      Prices dynamically adjust based on the global rate configured by our fleet managers.
                    </p>

                    {/* Slider */}
                    <div className="space-y-1.5 pt-2">
                      <div className="flex justify-between text-[10px] text-slate-500 font-mono font-bold">
                        <span>MIN: 10 HRS</span>
                        <span className="text-amber-500 font-bold">{calcHours} HOURS CONTRACTED</span>
                        <span>MAX: 200 HRS</span>
                      </div>
                      <input
                        type="range"
                        min="10"
                        max="200"
                        step="5"
                        value={calcHours}
                        onChange={(e) => setCalcHours(Number(e.target.value))}
                        className="w-full h-1.5 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-amber-500"
                      />
                    </div>
                  </div>

                  {/* Calculator Breakdown Card */}
                  <div className="w-full lg:w-80 bg-slate-950/50 border border-slate-800 rounded-lg p-4 space-y-3.5">
                    <h3 className="text-[10px] uppercase tracking-wider text-slate-500 font-bold font-mono border-b border-slate-800 pb-1.5">Cost Breakdown</h3>
                    
                    <div className="space-y-1.5 text-xs font-mono">
                      <div className="flex justify-between">
                        <span className="text-slate-400">Base Rate:</span>
                        <span className="text-white">₹{pricePerHour} / HR</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Duration:</span>
                        <span className="text-white">{calcHours} Hrs</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-400">Operator Fee:</span>
                        <span className="text-green-400 font-bold uppercase text-[10px]">Included</span>
                      </div>
                      <div className="h-px bg-slate-800 my-1"></div>
                      <div className="flex justify-between items-baseline pt-0.5">
                        <span className="text-amber-500 font-sans font-bold text-xs uppercase tracking-wider">Total Est:</span>
                        <span className="text-xl font-bold font-mono text-white">₹{(pricePerHour * calcHours).toLocaleString("en-IN")}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setBookingHours(calcHours);
                        setActiveTab("booking");
                      }}
                      className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded text-xs uppercase tracking-wider transition-colors shadow-md"
                    >
                      Carry to Booking Form
                    </button>
                  </div>
                </div>
              </div>

              {/* CORE SERVICES */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                  <span className="w-2 h-2 bg-amber-500 rounded-full"></span> Specialized Operations
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors">
                    <div className="w-8 h-8 rounded bg-amber-500/10 flex items-center justify-center mb-3">
                      <Truck className="w-4 h-4 text-amber-500" />
                    </div>
                    <h3 className="text-amber-500 text-sm font-bold mb-1">Road Grading</h3>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Sub-base preparation with precision blade and cross-slope controls for state and national highways.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors">
                    <div className="w-8 h-8 rounded bg-amber-500/10 flex items-center justify-center mb-3">
                      <Wrench className="w-4 h-4 text-amber-500" />
                    </div>
                    <h3 className="text-amber-500 text-sm font-bold mb-1">Land Leveling</h3>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Agricultural topographic correction, industrial site clearing, and large-scale solar park base formation.
                    </p>
                  </div>

                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl hover:border-slate-700 transition-colors">
                    <div className="w-8 h-8 rounded bg-amber-500/10 flex items-center justify-center mb-3">
                      <ShieldCheck className="w-4 h-4 text-amber-500" />
                    </div>
                    <h3 className="text-amber-500 text-sm font-bold mb-1">Ditch & Slope Cutting</h3>
                    <p className="text-[11px] text-slate-400 leading-relaxed">
                      Automated side-slope maintenance, canal base shaping, and precision ditch building for drainage systems.
                    </p>
                  </div>
                </div>
              </div>

              {/* MAP AND LOCATION SECTION */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
                
                {/* Location text details */}
                <div className="lg:col-span-1 p-5 bg-slate-900 border border-slate-800 rounded-xl flex flex-col justify-between shadow-lg">
                  <div className="space-y-3">
                    <span className="text-[9px] uppercase font-mono font-bold tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      Our Headquarters
                    </span>
                    <h2 className="font-display text-lg font-bold text-white uppercase tracking-tight">Visit Our Depot</h2>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Shivani Earthmovers is strategically positioned with quick access to radial state routes and national highways, ensuring rapid machine dispatch.
                    </p>
                    
                    <div className="space-y-2.5 pt-2 text-xs font-mono">
                      <div className="flex items-start gap-2">
                        <MapPin className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-slate-300">Depot & Service Yard:</p>
                          <p className="text-slate-400 text-[11px]">Opposite NHAI Toll plaza, Udaipur-Jaipur Bypass, Rajasthan, 313001</p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2">
                        <Clock className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-slate-300">Operational Hours:</p>
                          <p className="text-slate-400 text-[11px]">06:00 AM - 09:00 PM Daily</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-slate-800 flex gap-2">
                    <button
                      onClick={openWhatsApp}
                      className="flex-1 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-mono font-bold text-[10px] rounded border border-emerald-500/20 tracking-wider uppercase transition-colors text-center"
                    >
                      WhatsApp Route
                    </button>
                    <button
                      onClick={() => alert("Simulated GPS coordinates copied to clipboard: 24.5854° N, 73.7125° E")}
                      className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono font-bold text-[10px] rounded border border-slate-700 tracking-wider uppercase transition-colors"
                    >
                      Coordinates
                    </button>
                  </div>
                </div>

                {/* Map Simulator */}
                <div className="lg:col-span-2 rounded-3xl overflow-hidden border border-slate-800 shadow-xl relative min-h-[320px] bg-slate-950 flex flex-col justify-between">
                  {/* Styled Map Graphic Background */}
                  <div className="absolute inset-0 bg-slate-950 opacity-40 mix-blend-overlay pointer-events-none"></div>
                  
                  {/* Grid background representing coordinates */}
                  <div className="absolute inset-0 bg-[linear-gradient(to_right,#020617_1px,transparent_1px),linear-gradient(to_bottom,#020617_1px,transparent_1px)] bg-[size:24px_24px] opacity-60"></div>
                  
                  {/* Fake geographical contours */}
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <svg className="w-full h-full opacity-30 text-amber-500" viewBox="0 0 100 100" preserveAspectRatio="none">
                      <path d="M-10,30 Q20,10 50,40 T110,20" fill="none" stroke="currentColor" strokeWidth="0.5" />
                      <path d="M-10,50 Q30,70 60,30 T110,60" fill="none" stroke="currentColor" strokeWidth="0.5" />
                      <path d="M-10,80 Q40,40 70,80 T110,40" fill="none" stroke="currentColor" strokeWidth="0.5" />
                    </svg>
                  </div>

                  <div className="p-4 bg-slate-900/80 backdrop-blur-sm border-b border-slate-800/80 z-10 flex justify-between items-center text-xs">
                    <span className="font-mono text-emerald-400 font-bold">🗺 Live Depot Tracking System</span>
                    <span className="font-mono text-slate-500">24.5854° N, 73.7125° E</span>
                  </div>

                  {/* Centered Map Pointer */}
                  <div className="relative flex-1 flex items-center justify-center">
                    <div className="absolute flex flex-col items-center">
                      {/* Pulse circles */}
                      <div className="absolute w-12 h-12 rounded-full bg-amber-400/20 animate-ping"></div>
                      <div className="absolute w-24 h-24 rounded-full bg-emerald-500/10 animate-pulse"></div>
                      
                      {/* Marker Card */}
                      <div className="bg-slate-900 border-2 border-amber-400 text-white text-xs px-3 py-1.5 rounded-lg shadow-2xl relative z-10 flex items-center gap-2 mb-2 whitespace-nowrap">
                        <HardHat className="w-3.5 h-3.5 text-amber-400" />
                        <div>
                          <p className="font-bold">Shivani Earthmovers Yard</p>
                          <p className="text-[10px] text-emerald-400 font-mono font-semibold">Dispatch Ready</p>
                        </div>
                      </div>
                      
                      {/* Anchor Pin */}
                      <div className="w-3 h-3 bg-amber-400 rounded-full border-2 border-slate-950 shadow-md"></div>
                    </div>

                    <p className="absolute bottom-4 left-4 right-4 text-center text-[10px] text-slate-500 max-w-sm mx-auto font-mono">
                      (Interactive GPS telemetry active. Machinery logistics dispatched across Rajasthan, Gujarat, and Haryana.)
                    </p>
                  </div>

                  {/* Map Controls */}
                  <div className="p-4 bg-slate-900/60 border-t border-slate-800/40 z-10 flex justify-end gap-2">
                    <button
                      onClick={() => window.open("https://maps.google.com/?q=24.5854,73.7125", "_blank")}
                      className="px-4 py-1.5 bg-amber-400 text-slate-950 font-bold rounded-md text-[10px] uppercase tracking-wide flex items-center gap-1 hover:bg-amber-300 transition-colors"
                    >
                      <MapPin className="w-3 h-3" /> External Navigation Link
                    </button>
                  </div>
                </div>

              </div>

            </motion.div>
          )}

          {/* ABOUT TAB */}
          {activeTab === "about" && (
            <motion.div
              key="about_tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-8"
            >
              <div className="text-center max-w-3xl mx-auto space-y-4">
                <span className="text-xs uppercase tracking-wider text-emerald-400 font-mono font-bold px-3 py-1 bg-emerald-500/10 rounded-full">Established 2011</span>
                <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-white">About Shivani Earthmovers</h1>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Serving the nation's infrastructural backbone with well-maintained heavy machinery. We specialize in precision road bed creation, grading, leveling, and highway contracting assistance.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center pt-4">
                
                {/* About Detail */}
                <div className="space-y-6">
                  <h2 className="font-display text-2xl font-bold text-white flex items-center gap-2">
                    <CheckCircle2 className="text-amber-400 w-6 h-6" /> Our Core Operations
                  </h2>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    At <b>Shivani Earthmovers</b>, we recognize that grading is the most critical element of stable road development. A micro-deviation in sub-grade leveling can compromise millions in asphalt spending. That is why we provide only calibrated machinery and veteran operators who understand grade control specifications.
                  </p>

                  <div className="p-4 bg-slate-900/30 border border-slate-800 rounded-2xl">
                    <h3 className="font-display text-sm font-bold text-amber-400 uppercase tracking-wide">Quality Guarantee</h3>
                    <p className="text-xs text-slate-400 mt-1">
                      Every machine in our fleet undergoes complete fluid diagnostic and structural integrity checks every 100 operational hours. Operating with flawless leveling components is our baseline standard.
                    </p>
                  </div>
                </div>

                {/* Grid stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-5 bg-slate-900/20 border border-slate-800 rounded-2xl space-y-2 text-center">
                    <span className="block font-mono text-3xl font-extrabold text-emerald-400">15+</span>
                    <span className="block text-[11px] uppercase tracking-wider text-slate-400 font-bold">Motor Graders</span>
                  </div>

                  <div className="p-5 bg-slate-900/20 border border-slate-800 rounded-2xl space-y-2 text-center">
                    <span className="block font-mono text-3xl font-extrabold text-amber-400">14+ Yrs</span>
                    <span className="block text-[11px] uppercase tracking-wider text-slate-400 font-bold">Industry Service</span>
                  </div>

                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-1 text-center">
                    <span className="block font-mono text-2xl font-bold text-amber-500">220+</span>
                    <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold">Projects Done</span>
                  </div>

                  <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-1 text-center">
                    <span className="block font-mono text-2xl font-bold text-emerald-500">100%</span>
                    <span className="block text-[9px] uppercase tracking-wider text-slate-400 font-bold">On-Time Dispatch</span>
                  </div>
                </div>

              </div>

              {/* Core capabilities bento list */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                
                <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
                  <span className="text-xl">🚜</span>
                  <h3 className="font-bold text-white text-sm uppercase tracking-wider">Premium Machines</h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Featuring Mitsubishi & CAT motor graders with automated board sensors and precision grade controllers.
                  </p>
                </div>

                <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
                  <span className="text-xl">👷‍♂️</span>
                  <h3 className="font-bold text-white text-sm uppercase tracking-wider">Certified Operators</h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Veterans with minimum 8 years of state and national highway grading and site excavation experience.
                  </p>
                </div>

                <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
                  <span className="text-xl">💰</span>
                  <h3 className="font-bold text-white text-sm uppercase tracking-wider">Predictable Costs</h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed">
                    Highly transparent hourly contracts with zero hidden surcharge risks for precise budgeting.
                  </p>
                </div>

              </div>

            </motion.div>
          )}

          {/* GALLERY TAB */}
          {activeTab === "gallery" && (
            <motion.div
              key="gallery_tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-3 border-b border-slate-800 pb-4">
                <div>
                  <h1 className="font-display text-xl font-bold text-white uppercase tracking-tight">Operational Grader Fleet</h1>
                  <p className="text-xs text-slate-400 mt-0.5">Real-world snapshots of our heavy machinery performing active field grading.</p>
                </div>
                <span className="text-[10px] text-amber-500 font-mono font-bold bg-amber-500/10 px-2.5 py-1 rounded border border-amber-500/20">
                  {gallery.length} ACTIVE SNAPSHOTS
                </span>
              </div>

              {/* UPLOAD FORM PANEL */}
              <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-3.5 shadow-md">
                <div className="flex items-center gap-2">
                  <ImageIcon className="w-4.5 h-4.5 text-amber-500" />
                  <h2 className="font-display text-xs font-bold text-white uppercase tracking-wider">Upload Fleet Photo (Field Staff)</h2>
                </div>
                <p className="text-[11px] text-slate-400 leading-normal">
                  Submit real-time machine photos directly from the construction yard to instantly populate our operational gallery.
                </p>

                <form onSubmit={submitGalleryItem} className="grid grid-cols-1 md:grid-cols-3 gap-3.5 items-end">
                  
                  <div className="space-y-1">
                    <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold font-mono">Select Photo File</label>
                    <div className="relative">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleGalleryUpload}
                        className="hidden"
                        id="gallery_file_input"
                      />
                      <label
                        htmlFor="gallery_file_input"
                        className="w-full flex items-center justify-center gap-2 px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-lg cursor-pointer hover:bg-slate-900 transition-colors text-xs text-slate-300 font-medium font-mono"
                      >
                        <UploadCloud className="w-4 h-4 text-amber-500" />
                        {newImageFile ? newImageFile.name : "CHOOSE IMAGE FILE"}
                      </label>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold font-mono">Location / Caption</label>
                    <input
                      type="text"
                      placeholder="e.g. MG-530 grading highway bed in Jaipur"
                      value={newImageCaption}
                      onChange={(e) => setNewImageCaption(e.target.value)}
                      className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-xs text-slate-200 rounded-lg outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs tracking-wider uppercase transition-all shadow-md flex items-center justify-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add to Showcase
                  </button>

                </form>

                {newImageBase64 && (
                  <div className="p-3 bg-slate-950 border border-slate-800 rounded-lg max-w-xs">
                    <span className="block text-[9px] text-slate-500 font-mono mb-1.5 uppercase">Preview</span>
                    <img src={newImageBase64} alt="Uploaded preview" className="w-full h-32 object-cover rounded border border-slate-800" />
                  </div>
                )}

                {galleryMessage && (
                  <div className="p-2.5 bg-green-500/10 border border-green-500/20 text-green-400 text-xs rounded-lg flex items-center gap-2 font-mono">
                    <Check className="w-3.5 h-3.5 shrink-0" />
                    <span>{galleryMessage}</span>
                  </div>
                )}
              </div>

              {/* GALLERY PHOTOS GRID */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                <AnimatePresence>
                  {gallery.map((item) => (
                    <motion.div
                      key={item.id}
                      layout
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ duration: 0.2 }}
                      className="group bg-slate-900 border border-slate-800 rounded-lg overflow-hidden flex flex-col justify-between relative shadow hover:shadow-md hover:border-slate-700 transition-all"
                    >
                      {/* Delete button (only if user uploaded, or admin logged in) */}
                      {(item.isUserUploaded || isAdminLoggedIn) && (
                        <button
                          onClick={() => deleteGalleryItem(item.id)}
                          className="absolute top-1.5 right-1.5 p-1 bg-slate-950/90 hover:bg-red-500/20 hover:text-red-400 text-slate-400 rounded border border-slate-800 z-10 transition-colors"
                          title="Remove Photo"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}

                      <div className="aspect-[4/3] w-full overflow-hidden relative">
                        <img
                          src={item.url}
                          alt={item.caption}
                          className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                        />
                        {item.isUserUploaded && (
                          <span className="absolute top-1.5 left-1.5 bg-amber-500 text-slate-950 text-[8px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded shadow-sm">
                            YARD
                          </span>
                        )}
                      </div>

                      <div className="p-3 bg-slate-950/30 flex-1 flex flex-col justify-between">
                        <p className="text-[11px] text-slate-300 leading-normal font-medium">
                          {item.caption}
                        </p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

            </motion.div>
          )}

          {/* BOOKING TAB */}
          {activeTab === "booking" && (
            <motion.div
              key="booking_tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-5"
            >
              
              {/* Left & Middle Column: Form */}
              <div className="lg:col-span-2 space-y-4">
                <div>
                  <h1 className="font-display text-xl font-bold text-white uppercase tracking-tight">Reserve Heavy Machinery</h1>
                  <p className="text-xs text-slate-400 mt-0.5">Submit your project parameters. Our dispatcher will contact you within 15 minutes to confirm logistics.</p>
                </div>

                {bookingMessage && (
                  <div
                    className={`p-3.5 rounded-lg border flex items-start gap-3 text-xs ${
                      bookingMessage.type === "success"
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                        : "bg-red-500/10 border-red-500/20 text-red-400"
                    }`}
                  >
                    {bookingMessage.type === "success" ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 shrink-0 text-red-400 mt-0.5" />
                    )}
                    <div>
                      <p className="font-bold uppercase tracking-wider text-[10px] font-mono">{bookingMessage.type === "success" ? "SUCCESS" : "ERROR ENCOUNTERED"}</p>
                      <p className="mt-0.5 leading-relaxed text-[11px]">{bookingMessage.text}</p>
                    </div>
                  </div>
                )}

                <form onSubmit={submitBooking} className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 shadow-lg">
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold font-mono">Contractor / Client Name</label>
                      <div className="relative">
                        <User className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
                        <input
                          type="text"
                          required
                          placeholder="e.g. Ramesh Chandra (NHAI Lead)"
                          value={bookingName}
                          onChange={(e) => setBookingName(e.target.value)}
                          className="w-full pl-9 pr-3.5 py-2 bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-xs text-slate-200 rounded-lg outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold font-mono">Contact Phone Number</label>
                      <div className="relative">
                        <Phone className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
                        <input
                          type="tel"
                          required
                          placeholder="e.g. +91 98765-XXXXX"
                          value={bookingPhone}
                          onChange={(e) => setBookingPhone(e.target.value)}
                          className="w-full pl-9 pr-3.5 py-2 bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-xs text-slate-200 rounded-lg outline-none transition-all"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold font-mono">Deployment Start Date</label>
                      <div className="relative">
                        <Calendar className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
                        <input
                          type="date"
                          required
                          value={bookingStartDate}
                          onChange={(e) => setBookingStartDate(e.target.value)}
                          className="w-full pl-9 pr-3.5 py-2 bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-xs text-slate-200 rounded-lg outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold font-mono">Estimated Operational Hours</label>
                      <div className="relative flex items-center bg-slate-950 border border-slate-800 rounded-lg px-3 py-1">
                        <Clock className="w-3.5 h-3.5 text-slate-500 mr-2" />
                        <input
                          type="number"
                          min="10"
                          max="500"
                          required
                          value={bookingHours}
                          onChange={(e) => setBookingHours(Number(e.target.value))}
                          className="w-full bg-transparent border-none text-xs text-slate-200 py-1 focus:outline-none"
                        />
                        <span className="text-[10px] text-slate-500 font-mono font-bold whitespace-nowrap ml-2">HRS REQ</span>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold font-mono">Project Requirements & Soil Details</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Please specify: Location details, base material type (gravel, sand, clayey), blade slope controls needed, and other grading parameters..."
                      value={bookingDetails}
                      onChange={(e) => setBookingDetails(e.target.value)}
                      className="w-full p-3 bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-400 text-xs text-slate-200 rounded-lg outline-none transition-all resize-none"
                    ></textarea>
                  </div>

                  {/* Payment Verification Block inside reservation Form */}
                  <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-lg space-y-3.5">
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                      <div>
                        <h3 className="font-display text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wide">
                          <CreditCard className="w-4 h-4 text-amber-500" /> Dispatch Deposit Verification
                        </h3>
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          A nominal ₹500 advance secures machine allocation priority. Pay via UPI QR code.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowUpiModal(true)}
                        className="px-3 py-1 bg-amber-500/15 hover:bg-amber-500/25 text-amber-400 font-mono font-bold text-[9px] rounded border border-amber-500/25 uppercase tracking-wider transition-colors"
                      >
                        Generate QR
                      </button>
                    </div>

                    <div className="h-px bg-slate-900"></div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-center">
                      <div className="space-y-1">
                        <label className="block text-[9px] uppercase tracking-wider text-slate-500 font-bold font-mono">Upload Screenshot / Receipt</label>
                        <input
                          type="file"
                          accept="image/*"
                          id="proof_upload_input"
                          onChange={handleProofUpload}
                          className="hidden"
                        />
                        <label
                          htmlFor="proof_upload_input"
                          className="flex items-center justify-center gap-2 px-3.5 py-1.5 bg-slate-900 border border-slate-800 rounded cursor-pointer hover:bg-slate-800 transition-colors text-xs text-slate-300 font-mono"
                        >
                          <UploadCloud className="w-4 h-4 text-amber-500" />
                          {uploadedProofBase64 ? "CHANGE SCREENSHOT" : "CHOOSE IMAGE proof"}
                        </label>
                      </div>

                      <div className="text-[10px]">
                        {uploadedProofBase64 ? (
                          <div className="flex items-center gap-1.5 text-emerald-400 font-mono font-bold">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                            <span>✓ PROOF CAPTURED SUCCESSFULLY</span>
                          </div>
                        ) : (
                          <p className="text-slate-500 leading-normal">
                            (Optional: Submit proof now for priority dispatch approval, or pay later.)
                          </p>
                        )}
                      </div>
                    </div>

                    {uploadedProofBase64 && (
                      <div className="p-1.5 bg-slate-900 border border-slate-800 rounded inline-block">
                        <img src={uploadedProofBase64} alt="Screenshot receipt preview" className="w-16 h-16 object-cover rounded" />
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs uppercase tracking-wider transition-all shadow-[0_0_15px_rgba(245,158,11,0.15)]"
                  >
                    Lock Machine Reservation
                  </button>

                </form>
              </div>

              {/* Right Column: Invoice / Dynamic Summary */}
              <div className="lg:col-span-1 space-y-4">
                <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-4 sticky top-24">
                  <h2 className="font-display text-xs font-bold text-slate-400 uppercase tracking-widest pb-2.5 border-b border-slate-800">
                    Live Booking Invoice
                  </h2>

                  <div className="space-y-3.5">
                    <div className="flex justify-between items-start text-xs">
                      <div>
                        <p className="font-semibold text-slate-300">Base Equipment Cost</p>
                        <p className="text-[10px] text-slate-500">₹{pricePerHour} × {bookingHours} Hours</p>
                      </div>
                      <span className="font-mono text-white text-sm">₹{(pricePerHour * bookingHours).toLocaleString("en-IN")}</span>
                    </div>

                    <div className="flex justify-between items-start text-xs">
                      <div>
                        <p className="font-semibold text-slate-300">Operator Fuel Allowance</p>
                        <p className="text-[10px] text-slate-500">Includes complete grader logistics</p>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold uppercase text-[9px] bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">Free of Cost</span>
                    </div>

                    <div className="flex justify-between items-start text-xs">
                      <div>
                        <p className="font-semibold text-slate-300">Transit Insurance</p>
                        <p className="text-[10px] text-slate-500">Fleet mechanical damage waiver</p>
                      </div>
                      <span className="font-mono text-emerald-400 font-bold uppercase text-[9px] bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">Complementary</span>
                    </div>

                    <div className="h-px bg-slate-800"></div>

                    <div className="flex justify-between items-baseline pt-1">
                      <div>
                        <p className="font-display text-xs font-bold text-white uppercase tracking-wider">Estimated Cost</p>
                        <p className="text-[9px] text-slate-500 font-mono">GST & transit extra at confirmation</p>
                      </div>
                      <span className="font-mono text-xl font-bold text-amber-500">
                        ₹{(pricePerHour * bookingHours).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <div className="p-3 bg-slate-950/50 border border-slate-800 rounded-lg space-y-2 text-xs">
                    <p className="font-semibold text-white flex items-center gap-1 uppercase tracking-wide text-[10px]">
                      <Info className="w-3.5 h-3.5 text-amber-500" /> Dispatch Notice
                    </p>
                    <ul className="space-y-1 text-slate-400 list-disc list-inside leading-relaxed text-[10px]">
                      <li>Base pricing includes 1 certified grader operator.</li>
                      <li>Transit logistics mapped from closest Rajasthan depot.</li>
                      <li>Minimum shift duration parameter is 10 hours.</li>
                    </ul>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={openWhatsApp}
                      className="flex-1 py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/25 rounded-lg font-bold font-mono text-[10px] tracking-wide uppercase transition-colors flex items-center justify-center gap-1"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
                    </button>
                    <button
                      onClick={callNow}
                      className="flex-1 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-lg font-bold font-mono text-[10px] tracking-wide uppercase border border-slate-750 transition-colors flex items-center justify-center gap-1"
                    >
                      <Phone className="w-3.5 h-3.5" /> Quick Call
                    </button>
                  </div>
                </div>
              </div>

            </motion.div>
          )}

          {/* ADMIN LOGIN & CONTROL TAB */}
          {activeTab === "admin" && (
            <motion.div
              key="admin_tab"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              
              {!isAdminLoggedIn ? (
                /* ADMIN LOGIN INTERFACE */
                <div className="max-w-md mx-auto space-y-5 py-6">
                  <div className="text-center space-y-1.5">
                    <div className="w-10 h-10 rounded bg-amber-500/10 flex items-center justify-center mx-auto border border-amber-500/20">
                      <Lock className="w-5 h-5 text-amber-400" />
                    </div>
                    <h1 className="font-display text-lg font-bold text-white uppercase tracking-tight">Superuser Operations</h1>
                    <p className="text-[11px] text-slate-400">
                      Access administrative controls to manage fleet rental rates, review project bookings, and check client advance uploads.
                    </p>
                  </div>

                  {adminError && (
                    <div className="p-2.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg text-center font-mono">
                      {adminError}
                    </div>
                  )}

                  <form onSubmit={handleAdminLogin} className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-3.5 shadow-xl">
                    <div className="space-y-1">
                      <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold font-mono">Email / Username</label>
                      <input
                        type="text"
                        required
                        placeholder="admin@shivani.com"
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-xs text-slate-200 rounded-lg outline-none"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold font-mono">Access PIN / Password</label>
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={adminPassword}
                        onChange={(e) => setAdminPassword(e.target.value)}
                        className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-xs text-slate-200 rounded-lg outline-none"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs tracking-wider uppercase transition-all shadow-md"
                    >
                      Authenticate Credentials
                    </button>

                    <div className="pt-1.5">
                      <button
                        type="button"
                        onClick={handleQuickLogin}
                        className="w-full py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-mono font-bold text-[9px] uppercase tracking-wider rounded-lg border border-emerald-500/20 transition-colors"
                      >
                        ⚡ One-Click Quick Login
                      </button>
                    </div>
                  </form>

                  <div className="p-3 bg-slate-950 border border-slate-900 rounded-lg text-center text-[10px] text-slate-500">
                    <p className="font-semibold text-slate-400">Demo Testing Credentials:</p>
                    <p className="font-mono mt-0.5">User: <span className="text-amber-500 font-bold">admin@shivani.com</span> | Pin: <span className="text-amber-500 font-bold">admin123</span></p>
                  </div>
                </div>
              ) : (
                /* ADMIN DASHBOARD CONSOLE */
                <div className="space-y-6">
                  
                  {/* Dashboard Header Bar */}
                  <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-md">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-emerald-400 font-mono font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Active Supervisor Session</span>
                      <h1 className="font-display text-xl font-bold text-white uppercase tracking-tight mt-1">Shivani Fleet Dashboard</h1>
                    </div>
                    <button
                      onClick={handleAdminLogout}
                      className="px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 font-mono font-bold text-xs rounded-lg border border-red-500/20 uppercase tracking-wide transition-colors flex items-center gap-1.5"
                    >
                      <LogOut className="w-4 h-4" /> End Session
                    </button>
                  </div>

                  {/* QUICK QUANTITATIVE STATS CARDS */}
                  <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    
                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
                      <span className="block text-[9px] uppercase tracking-wider text-slate-500 font-bold font-mono">Total Bookings</span>
                      <span className="block text-2xl font-mono font-bold text-white mt-1">{statsTotalBookings}</span>
                      <span className="block text-[9px] text-slate-400 mt-1">Active reservation pipeline</span>
                    </div>

                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
                      <span className="block text-[9px] uppercase tracking-wider text-slate-500 font-bold font-mono">Scheduled Hours</span>
                      <span className="block text-2xl font-mono font-bold text-white mt-1">{statsTotalHours} Hrs</span>
                      <span className="block text-[9px] text-slate-400 mt-1">Cumulative machinery reservation</span>
                    </div>

                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
                      <span className="block text-[9px] uppercase tracking-wider text-slate-500 font-bold font-mono">Projected Billing</span>
                      <span className="block text-2xl font-mono font-bold text-amber-500 mt-1">₹{statsProjectedRevenue.toLocaleString("en-IN")}</span>
                      <span className="block text-[9px] text-slate-400 mt-1">Expected contract value</span>
                    </div>

                    <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl">
                      <span className="block text-[9px] uppercase tracking-wider text-slate-500 font-bold font-mono">Realized Payments</span>
                      <span className="block text-2xl font-mono font-bold text-emerald-400 mt-1">₹{statsRealizedRevenue.toLocaleString("en-IN")}</span>
                      <span className="block text-[9px] text-slate-400 mt-1">Payments validated by admin</span>
                    </div>

                  </div>

                  {/* UPDATE GLOBAL RENTAL RATE */}
                  <div className="p-5 bg-slate-900 border border-slate-800 rounded-xl space-y-3 shadow-md">
                    <div className="flex items-center gap-2">
                      <Sliders className="w-4.5 h-4.5 text-amber-500" />
                      <h2 className="font-display text-xs font-bold text-white uppercase tracking-wider">Global Rental Price Rate Controller</h2>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      Adjust the default hourly rate. This rate update propagates instantly across all customer calculation widgets and booking forms.
                    </p>

                    <form onSubmit={handleUpdatePrice} className="flex flex-col sm:flex-row gap-3.5 items-end">
                      <div className="flex-1 w-full space-y-1">
                        <label className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold font-mono">Hourly Rate (₹ INR)</label>
                        <div className="relative">
                          <DollarSign className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500" />
                          <input
                            type="number"
                            required
                            placeholder="1800"
                            value={editingPrice}
                            onChange={(e) => setEditingPrice(e.target.value)}
                            className="w-full pl-9 pr-3.5 py-2 bg-slate-950 border border-slate-800 focus:border-amber-500 focus:ring-1 focus:ring-amber-500 text-xs text-slate-200 rounded-lg outline-none"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        className="py-2 px-5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs tracking-wider uppercase transition-all shadow-sm"
                      >
                        Publish New Rate Live
                      </button>
                    </form>
                  </div>

                  {/* ACTIVE BOOKINGS LOGISTICS LOG */}
                  <div className="space-y-3">
                    <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <span className="w-1.5 h-1.5 bg-amber-500 rounded-full"></span> Active Machinery Bookings Pipeline
                    </h2>
                    
                    <div className="space-y-3">
                      {bookings.length === 0 ? (
                        <div className="text-center py-8 bg-slate-900 border border-slate-800 rounded-xl text-slate-500 text-xs font-mono">
                          No booking reservations submitted yet.
                        </div>
                      ) : (
                        bookings.map((booking) => (
                          <div
                            key={booking.id}
                            className={`p-4 border rounded-xl relative transition-all bg-slate-900 ${
                              booking.paid
                                ? "border-emerald-500/20 bg-emerald-500/[0.01]"
                                : "border-slate-800 bg-slate-900"
                            }`}
                          >
                            {/* Action Buttons top right */}
                            <div className="absolute top-4.5 right-4 flex items-center gap-1.5">
                              <button
                                onClick={() => toggleBookingPaid(booking.id)}
                                className={`px-2 py-1 rounded text-[9px] font-mono font-bold tracking-wide uppercase transition-colors flex items-center gap-1 border ${
                                  booking.paid
                                    ? "bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/20"
                                    : "bg-slate-950 hover:bg-slate-800 text-slate-400 border-slate-850"
                                }`}
                              >
                                {booking.paid ? <Check className="w-2.5 h-2.5" /> : null}
                                {booking.paid ? "Marked Paid" : "Mark Paid"}
                              </button>
                              
                              <button
                                onClick={() => deleteBooking(booking.id)}
                                className="p-1 bg-slate-950 hover:bg-red-500/20 hover:text-red-400 text-slate-500 rounded border border-slate-850 transition-colors"
                                title="Cancel Booking"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Booking details body */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pr-32">
                              
                              <div className="space-y-1">
                                <span className="text-[9px] uppercase tracking-wider text-slate-500 font-mono font-bold">Client Info</span>
                                <h3 className="font-bold text-white text-sm">{booking.name}</h3>
                                <p className="text-xs text-amber-500 font-mono font-semibold">{booking.phone}</p>
                                <p className="text-[10px] text-slate-500 font-mono">Submitted: {booking.time}</p>
                              </div>

                              <div className="space-y-1">
                                <span className="text-[9px] uppercase tracking-wider text-slate-500 font-mono font-bold">Project Details</span>
                                <p className="text-xs text-slate-300 leading-relaxed">{booking.details}</p>
                                <div className="flex gap-4 pt-1 font-mono text-[9px] text-slate-400">
                                  <span>📅 {booking.startDate}</span>
                                  <span>⏱ {booking.hours} Hours Booked</span>
                                </div>
                              </div>

                              <div className="space-y-1.5 flex flex-col justify-between items-start md:items-end">
                                <div className="text-left md:text-right">
                                  <span className="text-[9px] uppercase tracking-wider text-slate-500 font-mono font-bold">Billing Status</span>
                                  <p className="text-lg font-mono font-bold text-white mt-0.5">
                                    ₹{booking.estimatedCost.toLocaleString("en-IN")}
                                  </p>
                                  <span className={`inline-flex items-center gap-1 text-[9px] font-bold uppercase mt-1 ${
                                    booking.paid ? "text-emerald-400" : "text-amber-400"
                                  }`}>
                                    <span className={`w-1.5 h-1.5 rounded-full ${booking.paid ? "bg-emerald-400" : "bg-amber-400 animate-pulse"}`}></span>
                                    {booking.paid ? "Invoice Paid" : "Awaiting Advance"}
                                  </span>
                                </div>

                                {/* Review Payment Proof Link */}
                                {booking.paymentProofUrl && (
                                  <button
                                    onClick={() => setSelectedProofUrl(booking.paymentProofUrl || null)}
                                    className="mt-1 text-[9px] font-mono font-bold text-amber-500 hover:underline flex items-center gap-1"
                                  >
                                    <ImageIcon className="w-3 h-3" /> View Proof Screenshot
                                  </button>
                                )}
                              </div>

                            </div>

                          </div>
                        ))
                      )}
                    </div>
                  </div>

                </div>
              )}

            </motion.div>
          )}

        </AnimatePresence>

      </main>

      {/* FLOAT ACTION BUTTONS */}
      <div id="float_actions" className="fixed bottom-6 right-6 flex flex-col gap-2.5 z-50">
        
        {/* Call float button */}
        <button
          onClick={callNow}
          className="w-11 h-11 rounded-lg bg-blue-600 hover:bg-blue-500 text-white flex items-center justify-center shadow-lg active:scale-95 transition-all border border-blue-500/20 animate-pulse"
          title="Call Supervisor Hotline"
        >
          <Phone className="w-4.5 h-4.5" />
        </button>

        {/* WhatsApp float button */}
        <button
          onClick={openWhatsApp}
          className="w-11 h-11 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 flex items-center justify-center shadow-lg active:scale-95 transition-all border border-emerald-400/20"
          title="Chat on WhatsApp"
        >
          <MessageSquare className="w-4.5 h-4.5" />
        </button>

      </div>

      {/* UPI QR PAYMENT SIMULATOR MODAL */}
      {showUpiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-xl p-5 relative space-y-4 shadow-2xl">
            
            <button
              onClick={() => setShowUpiModal(false)}
              className="absolute top-4 right-4 p-1 bg-slate-950 hover:bg-slate-800 text-slate-400 rounded border border-slate-850"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="text-center space-y-1">
              <span className="text-[9px] uppercase font-mono font-bold tracking-wider text-emerald-400 px-2 py-0.5 bg-emerald-500/10 rounded border border-emerald-500/20">
                BHIM UPI Instant Transfer
              </span>
              <h2 className="font-display text-sm font-bold text-white pt-2 uppercase tracking-wide">Pay Booking Advance</h2>
              <p className="text-[11px] text-slate-400 leading-normal">Scan QR Code or copy details to make a safe ₹500 token deposit.</p>
            </div>

            {/* Generated Mock QR Code Graphic */}
            <div className="p-3.5 bg-white rounded-lg max-w-[160px] mx-auto shadow-inner flex flex-col items-center justify-center">
              {/* Custom SVG styled QR representation */}
              <svg className="w-32 h-32 text-slate-900" viewBox="0 0 100 100">
                {/* Outer corners */}
                <path d="M5,5 H25 V25 H5 Z M5,10 H20 V20 H5 Z" fill="currentColor" />
                <path d="M75,5 H95 V25 H75 Z M80,10 H90 V20 H80 Z" fill="currentColor" />
                <path d="M5,75 H25 V95 H5 Z M10,80 H20 V90 H10 Z" fill="currentColor" />
                
                {/* Center marker */}
                <rect x="40" y="40" width="20" height="20" rx="3" fill="currentColor" />
                
                {/* Simulated randomized QR blocks */}
                <path d="M35,10 H45 V15 H35 Z M50,5 H65 V10 H50 Z M55,20 H70 V25 H55 Z" fill="currentColor" />
                <path d="M10,35 H25 V45 H10 Z M30,30 H50 V35 H30 Z M45,45 H55 V55 H45 Z" fill="currentColor" />
                <path d="M65,35 H85 V40 H65 Z M70,50 H90 V55 H70 Z M60,65 H75 V70 H60 Z" fill="currentColor" />
                <path d="M35,65 H45 V85 H35 Z M50,85 H65 V95 H50 Z M75,75 H90 V85 H75 Z" fill="currentColor" />
              </svg>
              <span className="text-[8px] text-slate-500 mt-1.5 font-mono font-bold tracking-wider uppercase">Shivani Earthmovers</span>
            </div>

            <div className="space-y-1.5 text-xs font-mono">
              <div className="flex justify-between p-2 bg-slate-950 border border-slate-850 rounded">
                <span className="text-slate-500">Merchant VPA:</span>
                <span className="text-white font-bold select-all text-[11px]">shivaniearth@upi</span>
              </div>
              <div className="flex justify-between p-2 bg-slate-950 border border-slate-850 rounded">
                <span className="text-slate-500">Advance Amount:</span>
                <span className="text-amber-400 font-bold text-[11px]">₹500.00 INR</span>
              </div>
            </div>

            <div className="text-center">
              <p className="text-[10px] text-slate-500 leading-normal">
                Take a screenshot of the paid receipt on your mobile UPI app and upload it to the booking portal to fast-track scheduling approval.
              </p>
            </div>

            <button
              onClick={() => setShowUpiModal(false)}
              className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-lg text-xs tracking-wider uppercase transition-all"
            >
              Done, Proceed to Upload Receipt
            </button>
          </div>
        </div>
      )}

      {/* ADMIN LIGHTBOX FOR PAYMENT PROOF SCREENSHOTS */}
      {selectedProofUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md">
          <div className="relative max-w-lg w-full bg-slate-900 border border-slate-800 rounded-xl p-5 space-y-3.5 shadow-2xl">
            <button
              onClick={() => setSelectedProofUrl(null)}
              className="absolute top-4 right-4 p-1 bg-slate-950 hover:bg-slate-800 text-slate-400 rounded border border-slate-850"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <h3 className="font-display font-bold text-white text-sm uppercase tracking-wider">Client Payment Proof Verification</h3>
            
            <div className="border border-slate-800 rounded-lg overflow-hidden bg-slate-950 max-h-[70vh] flex items-center justify-center">
              <img src={selectedProofUrl} alt="Submitted Receipt" className="max-w-full max-h-[60vh] object-contain" />
            </div>

            <div className="flex justify-end gap-2 pt-1.5">
              <button
                onClick={() => setSelectedProofUrl(null)}
                className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-[10px] font-bold rounded uppercase transition-colors"
              >
                Close View
              </button>
              <button
                onClick={() => {
                  // Find booking with this proof url and mark paid
                  const bookingWithProof = bookings.find(b => b.paymentProofUrl === selectedProofUrl);
                  if (bookingWithProof) {
                    toggleBookingPaid(bookingWithProof.id);
                  }
                  setSelectedProofUrl(null);
                }}
                className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold rounded text-[10px] tracking-wider uppercase transition-all"
              >
                Verify & Mark Paid
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
