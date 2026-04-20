import { useState, useEffect } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { 
  Menu, X, Moon, Sun, ShoppingBag, ArrowRight, 
  CheckCircle, Truck, Heart, MapPin, 
  ChevronUp, Plus, Minus
} from "lucide-react";
import { useTheme } from "@/components/ThemeProvider";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

import logoPath from "@assets/logo_1776706154543.jpg";
import polo1 from "@assets/1_1776705784106.jpeg";
import polo2 from "@assets/2_1776705784106.jpeg";
import polo3 from "@assets/3_1776705784105.jpeg";
import polo4 from "@assets/4_1776705784105.jpeg";
import polo5 from "@assets/5_1776705784105.jpeg";

const products = [
  { id: 1, name: "Crimson Signature Polo", type: "Essential Collection", price: "2,800", image: polo1, colors: ["Crimson", "Maroon", "Burgundy", "Wine"], badge: "Essential", bg: "bg-red-950" },
  { id: 2, name: "Golden Prestige Polo", type: "Premium Series", price: "3,200", image: polo2, colors: ["Golden Yellow", "Mustard", "Amber", "Ochre"], badge: "Premium", bg: "bg-yellow-900" },
  { id: 3, name: "Navy Classic Polo", type: "Essential Collection", price: "2,800", image: polo3, colors: ["Navy", "Midnight Blue", "Royal Blue", "Cobalt"], badge: "Essential", bg: "bg-blue-950" },
  { id: 4, name: "Ocean Breeze Polo", type: "Premium Series", price: "3,200", image: polo4, colors: ["Teal", "Emerald", "Forest", "Sage"], badge: "Premium", bg: "bg-teal-950" },
  { id: 5, name: "Obsidian Elite Polo", type: "Limited Edition", price: "3,600", image: polo5, colors: ["Jet Black", "Charcoal", "Graphite", "Onyx"], badge: "Limited", bg: "bg-neutral-900" },
];

const contactFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  subject: z.string().min(1, "Please select a subject"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});

const orderFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  phone: z.string().min(10, "Valid phone number required"),
  address: z.string().min(10, "Delivery address required"),
  notes: z.string().optional(),
});

export default function Home() {
  const { theme, setTheme } = useTheme();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const { toast } = useToast();

  const [selectedProduct, setSelectedProduct] = useState<typeof products[0] | null>(null);
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState("M");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);

  const { scrollY } = useScroll();
  const yHero = useTransform(scrollY, [0, 500], [0, 150]);
  const opacityHero = useTransform(scrollY, [0, 300], [1, 0]);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
      setShowBackToTop(window.scrollY > 400);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      window.scrollTo({ top: el.offsetTop - 80, behavior: "smooth" });
    }
  };

  const contactForm = useForm<z.infer<typeof contactFormSchema>>({
    resolver: zodResolver(contactFormSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" }
  });

  const onContactSubmit = async (values: z.infer<typeof contactFormSchema>) => {
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, to: "info@senehas.lk" })
      });
      
      if (!res.ok) throw new Error("API failed");
      
      toast({
        title: "Message Sent Successfully",
        description: "We will get back to you shortly.",
        className: "bg-[#1A1A1A] text-[#F5F0E8] border-l-4 border-l-[#B8965A]",
      });
      contactForm.reset();
    } catch (e) {
      toast({
        title: "Couldn't reach server",
        description: "Redirecting to WhatsApp to send your message...",
        variant: "destructive",
      });
      const text = `Hi Senehas!%0A*Name:* ${values.name}%0A*Subject:* ${values.subject}%0A*Message:* ${values.message}`;
      window.open(`https://wa.me/94717652027?text=${text}`, "_blank");
    }
  };

  const orderForm = useForm<z.infer<typeof orderFormSchema>>({
    resolver: zodResolver(orderFormSchema),
    defaultValues: { name: "", email: "", phone: "", address: "", notes: "" }
  });

  const onOrderSubmit = async (values: z.infer<typeof orderFormSchema>, viaWhatsApp: boolean = false) => {
    if (!selectedProduct || !selectedColor) {
      toast({ title: "Please select a color", variant: "destructive" });
      return;
    }

    const orderDetails = `*New Order - SENEHAS*%0A%0A*Product:* ${selectedProduct.name}%0A*Color:* ${selectedColor}%0A*Size:* ${selectedSize}%0A*Quantity:* ${quantity}%0A*Total:* LKR ${Number(selectedProduct.price.replace(',', '')) * quantity}%0A%0A*Customer Info:*%0A*Name:* ${values.name}%0A*Phone:* ${values.phone}%0A*Address:* ${values.address}${values.notes ? `%0A*Notes:* ${values.notes}` : ''}`;

    if (viaWhatsApp) {
      window.open(`https://wa.me/94717652027?text=${orderDetails}`, "_blank");
      setOrderModalOpen(false);
      return;
    }

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name,
          email: values.email || "no-email@senehas.lk",
          subject: "New Website Order",
          message: decodeURIComponent(orderDetails),
          to: "info@senehas.lk"
        })
      });
      
      if (!res.ok) throw new Error("API failed");
      
      toast({
        title: "Order Placed Successfully",
        description: "Check your email for confirmation.",
        className: "bg-[#1A1A1A] text-[#F5F0E8] border-l-4 border-l-[#B8965A]",
      });
      setOrderModalOpen(false);
      orderForm.reset();
    } catch (e) {
      toast({
        title: "Server Error",
        description: "Please confirm your order via WhatsApp instead.",
        variant: "destructive",
      });
      window.open(`https://wa.me/94717652027?text=${orderDetails}`, "_blank");
    }
  };

  const openProductOrder = (product: typeof products[0]) => {
    setSelectedProduct(product);
    setSelectedColor(product.colors[0]);
    setQuantity(1);
    setSelectedSize("M");
    setOrderModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden selection:bg-primary/30 selection:text-primary">
      
      {/* Mouse Glow */}
      <div className="fixed inset-0 pointer-events-none z-[-1] opacity-50 bg-[radial-gradient(circle_at_50%_50%,rgba(184,150,90,0.05)_0%,transparent_50%)]" />

      {/* Navigation */}
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-500 ${isScrolled ? "bg-background/80 backdrop-blur-md border-b border-border/50 py-3" : "bg-transparent py-5"}`}>
        <div className="container max-w-7xl mx-auto px-4 md:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer" onClick={() => window.scrollTo(0,0)}>
            <img src={logoPath} alt="SENEHAS Logo" className="w-10 h-10 rounded-full border border-primary/20" />
            <span className="font-serif font-semibold text-xl tracking-widest">SENEHAS</span>
          </div>

          <div className="hidden md:flex items-center gap-8">
            <button onClick={() => scrollTo("collection")} className="text-sm font-medium hover:text-primary transition-colors">Collection</button>
            <button onClick={() => scrollTo("about")} className="text-sm font-medium hover:text-primary transition-colors">About</button>
            <button onClick={() => scrollTo("why-us")} className="text-sm font-medium hover:text-primary transition-colors">Why Us</button>
            <button onClick={() => scrollTo("contact")} className="text-sm font-medium hover:text-primary transition-colors">Contact</button>
          </div>

          <div className="hidden md:flex items-center gap-4">
            <div className="flex items-center gap-2 px-3 py-1 rounded-full border border-primary/20 bg-primary/5">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] uppercase tracking-wider font-semibold">Island-Wide Delivery</span>
            </div>
            <button 
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-2 rounded-full hover:bg-secondary transition-colors"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>

          <button className="md:hidden p-2" onClick={() => setMobileMenuOpen(true)}>
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-[60] bg-background/95 backdrop-blur-xl flex flex-col p-6"
          >
            <div className="flex justify-between items-center mb-12">
              <span className="font-serif font-semibold text-xl tracking-widest">SENEHAS</span>
              <button onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-full bg-secondary">
                <X className="w-6 h-6" />
              </button>
            </div>
            
            <div className="flex flex-col gap-6 items-center flex-1 justify-center">
              {['Collection', 'About', 'Why Us', 'Contact'].map((item, i) => (
                <motion.button
                  key={item}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  onClick={() => scrollTo(item.toLowerCase().replace(' ', '-'))}
                  className="font-serif text-4xl hover:text-primary transition-colors"
                >
                  {item}
                </motion.button>
              ))}
            </div>
            
            <div className="flex justify-center mt-auto pb-8">
              <button 
                onClick={() => {
                  setTheme(theme === "dark" ? "light" : "dark");
                  setMobileMenuOpen(false);
                }}
                className="flex items-center gap-2 px-6 py-3 rounded-full bg-secondary"
              >
                {theme === "dark" ? <><Sun className="w-5 h-5" /> Light Mode</> : <><Moon className="w-5 h-5" /> Dark Mode</>}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section className="relative min-h-[100dvh] flex items-center justify-center pt-20 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
        </div>
        
        <motion.div 
          style={{ y: yHero, opacity: opacityHero }}
          className="container relative z-10 px-4 text-center flex flex-col items-center"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, delay: 0.2 }}
            className="mb-6 inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/10 backdrop-blur-sm"
          >
            <span className="text-primary text-xs font-semibold uppercase tracking-widest">Premium Sri Lankan Apparel</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="text-6xl md:text-8xl lg:text-9xl font-bold font-serif tracking-tighter mb-6"
          >
            SENE<span className="text-primary italic font-light">HAS</span>
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 font-light tracking-wide uppercase"
          >
            Crafted with Purpose &middot; Worn with Pride &middot; Made in Sri Lanka
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.8 }}
            className="flex flex-col sm:flex-row items-center gap-4"
          >
            <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 h-14 px-8 rounded-none text-sm tracking-widest uppercase w-full sm:w-auto" onClick={() => scrollTo('collection')}>
              Shop Collection
            </Button>
            <Button size="lg" variant="outline" className="h-14 px-8 rounded-none border-primary/50 hover:bg-primary/10 text-sm tracking-widest uppercase w-full sm:w-auto" onClick={() => scrollTo('about')}>
              Our Story
            </Button>
          </motion.div>
        </motion.div>
        
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 1.2 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Scroll</span>
          <div className="w-px h-12 bg-border relative overflow-hidden">
            <motion.div 
              className="absolute top-0 left-0 w-full h-1/2 bg-primary"
              animate={{ y: [0, 48] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
            />
          </div>
        </motion.div>
      </section>

      {/* Marquee */}
      <div className="py-4 border-y border-border bg-card/50 backdrop-blur-sm overflow-hidden flex whitespace-nowrap group">
        <div className="animate-marquee flex items-center gap-8 group-hover:[animation-play-state:paused]">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="flex items-center gap-8">
              {["Premium Cotton", "Island-Wide Delivery", "Made in Sri Lanka", "Limited Editions", "Unisex Fits", "Panadura Atelier", "Custom Orders"].map((text, j) => (
                <div key={j} className="flex items-center gap-8">
                  <span className="text-sm font-medium tracking-widest uppercase text-muted-foreground">{text}</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-primary/50" />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Products Collection */}
      <section id="collection" className="py-24 md:py-32">
        <div className="container max-w-7xl mx-auto px-4 md:px-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16 md:mb-24"
          >
            <h2 className="text-4xl md:text-5xl font-serif font-medium mb-4">The Collection</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Explore our signature polos, crafted from the finest ring-spun combed cotton for an unparalleled feel.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-12">
            {products.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="group cursor-pointer flex flex-col"
                onClick={() => openProductOrder(product)}
              >
                <div className={`relative aspect-[3/4] overflow-hidden mb-6 ${product.bg} rounded-sm`}>
                  <div className="absolute top-4 left-4 z-10">
                    <span className="px-3 py-1 bg-background/80 backdrop-blur-md text-xs font-medium tracking-wider uppercase border border-border">
                      {product.badge}
                    </span>
                  </div>
                  <motion.img 
                    src={product.image} 
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <Button variant="outline" className="border-white text-white hover:bg-white hover:text-black bg-transparent">
                      Order Now
                    </Button>
                  </div>
                </div>
                
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h3 className="font-serif text-xl font-medium mb-1">{product.name}</h3>
                    <p className="text-sm text-muted-foreground">{product.type}</p>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">LKR {product.price}</p>
                  </div>
                </div>
                
                <div className="flex gap-2 mt-4">
                  {product.colors.map((c, j) => (
                    <div 
                      key={j} 
                      className="w-4 h-4 rounded-full border border-border"
                      style={{ 
                        backgroundColor: 
                          c.toLowerCase().includes('black') || c.includes('Onyx') || c.includes('Charcoal') ? '#1a1a1a' :
                          c.toLowerCase().includes('navy') || c.includes('Blue') ? '#1e3a8a' :
                          c.toLowerCase().includes('teal') || c.includes('Emerald') ? '#0f766e' :
                          c.toLowerCase().includes('yellow') || c.includes('Gold') ? '#ca8a04' :
                          c.toLowerCase().includes('crimson') || c.includes('Maroon') || c.includes('Wine') ? '#7f1d1d' : '#fff'
                      }}
                      title={c}
                    />
                  ))}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-24 bg-card/30 border-y border-border overflow-hidden">
        <div className="container max-w-7xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <motion.div
              initial={{ opacity: 0, x: -50, clipPath: "inset(0 100% 0 0)" }}
              whileInView={{ opacity: 1, x: 0, clipPath: "inset(0 0% 0 0)" }}
              viewport={{ once: true }}
              transition={{ duration: 1, ease: "easeOut" }}
              className="relative aspect-[4/5] lg:aspect-square rounded-sm overflow-hidden"
            >
              <img src={polo3} alt="SENEHAS Craftsmanship" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-8">
                <p className="text-white/90 font-serif text-2xl italic">Designed for the discerning.</p>
              </div>
            </motion.div>
            
            <div className="flex flex-col justify-center">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
              >
                <h2 className="text-sm font-semibold tracking-widest text-primary uppercase mb-4">Our Story</h2>
                <h3 className="text-4xl md:text-5xl font-serif font-medium mb-8 leading-tight">
                  Crafted by Sri Lankan hands, for Sri Lankan hearts.
                </h3>
              </motion.div>
              
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="space-y-6 text-muted-foreground text-lg font-light"
              >
                <p>
                  Senehas was founded with a singular vision: to bring world-class premium casual wear to Sri Lanka. Every stitch, every cut, every colour palette is thoughtfully considered — not mass-produced, but carefully crafted to ensure you wear something that means something.
                </p>
                <p>
                  From the coastal streets of Panadura to the heart of Colombo, Senehas has become the choice of those who understand that simplicity, when done right, is the ultimate sophistication.
                </p>
              </motion.div>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 }}
                className="grid grid-cols-2 sm:grid-cols-3 gap-8 mt-12 pt-12 border-t border-border"
              >
                <div>
                  <h4 className="text-3xl font-serif font-medium mb-2">100%</h4>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">Premium Cotton</p>
                </div>
                <div>
                  <h4 className="text-3xl font-serif font-medium mb-2">24h</h4>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">Colombo Delivery</p>
                </div>
                <div>
                  <h4 className="text-3xl font-serif font-medium mb-2">2024</h4>
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">Established</p>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Features / Why Us */}
      <section id="why-us" className="py-24">
        <div className="container max-w-7xl mx-auto px-4 md:px-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-serif font-medium mb-4">The Senehas Standard</h2>
          </motion.div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              { icon: CheckCircle, title: "Premium Quality", desc: "Finest ring-spun cotton that gets softer with every wash." },
              { icon: Truck, title: "Fast Delivery", desc: "1-2 days within Colombo. 3-4 days island-wide delivery." },
              { icon: Heart, title: "Made With Love", desc: "Ethically crafted supporting local artisans." },
              { icon: MapPin, title: "Panadura Atelier", desc: "Designed and manufactured in our dedicated workshop." },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -10 }}
                className="bg-card p-8 border border-border rounded-sm text-center flex flex-col items-center"
              >
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mb-6 text-primary">
                  <feature.icon className="w-8 h-8" />
                </div>
                <h3 className="font-serif text-xl font-medium mb-3">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-24 bg-card/30 border-t border-border">
        <div className="container max-w-7xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl md:text-5xl font-serif font-medium mb-6">Get in Touch</h2>
              <p className="text-muted-foreground text-lg mb-12 max-w-md">
                Have a question about sizing, custom orders, or need assistance? Our team is here to help you.
              </p>
              
              <div className="space-y-8">
                <div className="flex gap-4">
                  <MapPin className="w-6 h-6 text-primary shrink-0" />
                  <div>
                    <h4 className="font-medium mb-1">Our Atelier</h4>
                    <p className="text-muted-foreground text-sm">Panadura, Western Province<br/>Sri Lanka</p>
                  </div>
                </div>
                
                <div className="flex gap-4">
                  <Menu className="w-6 h-6 text-primary shrink-0" />
                  <div>
                    <h4 className="font-medium mb-1">Opening Hours</h4>
                    <p className="text-muted-foreground text-sm">Mon–Sat: 9:00 AM – 7:00 PM<br/>Sun: 10:00 AM – 4:00 PM</p>
                  </div>
                </div>
                
                <div className="pt-8 border-t border-border">
                  <Button 
                    className="bg-[#25D366] hover:bg-[#1DA851] text-white w-full sm:w-auto h-14 px-8 text-base shadow-lg"
                    onClick={() => window.open('https://wa.me/94717652027', '_blank')}
                  >
                    WhatsApp Us Directly
                  </Button>
                </div>
              </div>
            </motion.div>
            
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="bg-background border border-border p-8 rounded-sm shadow-xl"
            >
              <h3 className="text-2xl font-serif font-medium mb-6">Send a Message</h3>
              <Form {...contactForm}>
                <form onSubmit={contactForm.handleSubmit(onContactSubmit)} className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <FormField
                      control={contactForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="John Doe" className="bg-transparent border-border focus-visible:ring-primary" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={contactForm.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="john@example.com" className="bg-transparent border-border focus-visible:ring-primary" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  
                  <FormField
                    control={contactForm.control}
                    name="subject"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subject</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="bg-transparent border-border focus:ring-primary">
                              <SelectValue placeholder="Select a subject" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="Product Inquiry">Product Inquiry</SelectItem>
                            <SelectItem value="Order Status">Order Status</SelectItem>
                            <SelectItem value="Custom Order">Custom Order</SelectItem>
                            <SelectItem value="Bulk/Corporate Order">Bulk/Corporate Order</SelectItem>
                            <SelectItem value="General Question">General Question</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={contactForm.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Message</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="How can we help you?" 
                            className="min-h-[120px] bg-transparent border-border focus-visible:ring-primary" 
                            {...field} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <Button type="submit" className="w-full h-12 bg-primary text-primary-foreground hover:bg-primary/90 text-sm tracking-widest uppercase">
                    Send Message
                  </Button>
                </form>
              </Form>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border pt-16 pb-8">
        <div className="container max-w-7xl mx-auto px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <img src={logoPath} alt="SENEHAS Logo" className="w-8 h-8 rounded-full" />
                <span className="font-serif font-semibold text-lg tracking-widest">SENEHAS</span>
              </div>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Sri Lanka's premium apparel brand, hand-crafted with purpose in Panadura. Redefining everyday luxury for the modern individual.
              </p>
            </div>
            
            <div>
              <h4 className="font-medium tracking-widest uppercase text-sm mb-6">Shop</h4>
              <ul className="space-y-3">
                <li><button onClick={() => scrollTo('collection')} className="text-muted-foreground hover:text-primary transition-colors text-sm">Essential Collection</button></li>
                <li><button onClick={() => scrollTo('collection')} className="text-muted-foreground hover:text-primary transition-colors text-sm">Premium Series</button></li>
                <li><button onClick={() => scrollTo('collection')} className="text-muted-foreground hover:text-primary transition-colors text-sm">Limited Editions</button></li>
                <li><button onClick={() => scrollTo('contact')} className="text-muted-foreground hover:text-primary transition-colors text-sm">Custom Orders</button></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium tracking-widest uppercase text-sm mb-6">Company</h4>
              <ul className="space-y-3">
                <li><button onClick={() => scrollTo('about')} className="text-muted-foreground hover:text-primary transition-colors text-sm">Our Story</button></li>
                <li><button onClick={() => scrollTo('why-us')} className="text-muted-foreground hover:text-primary transition-colors text-sm">Craftsmanship</button></li>
                <li><button onClick={() => scrollTo('contact')} className="text-muted-foreground hover:text-primary transition-colors text-sm">Contact</button></li>
              </ul>
            </div>
            
            <div>
              <h4 className="font-medium tracking-widest uppercase text-sm mb-6">Connect</h4>
              <ul className="space-y-3">
                <li><a href="https://wa.me/94717652027" target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-primary transition-colors text-sm block">+94 71 765 2027</a></li>
                <li><a href="mailto:info@senehas.lk" className="text-muted-foreground hover:text-primary transition-colors text-sm block">info@senehas.lk</a></li>
                <li><span className="text-muted-foreground text-sm block mt-4">Panadura, Sri Lanka</span></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-border pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-muted-foreground">
              &copy; {new Date().getFullYear()} SENEHAS. All rights reserved.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-xs text-muted-foreground hover:text-primary transition-colors">Privacy Policy</a>
              <a href="#" className="text-xs text-muted-foreground hover:text-primary transition-colors">Terms of Service</a>
              <a href="#" className="text-xs text-muted-foreground hover:text-primary transition-colors">Shipping & Returns</a>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Elements */}
      <a 
        href="https://wa.me/94717652027" 
        target="_blank" 
        rel="noreferrer"
        className="fixed bottom-6 right-6 bg-[#25D366] text-white p-3 rounded-full shadow-2xl z-40 hover:scale-105 transition-transform flex items-center justify-center"
      >
        <svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 0 0-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z"/></svg>
      </a>

      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="fixed bottom-6 left-6 w-12 h-12 bg-background border border-primary/50 text-primary rounded-full flex items-center justify-center z-40 hover:bg-primary hover:text-primary-foreground transition-colors shadow-lg"
          >
            <ChevronUp className="w-5 h-5" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Order Modal */}
      <Dialog open={orderModalOpen} onOpenChange={setOrderModalOpen}>
        <DialogContent className="sm:max-w-[800px] p-0 overflow-hidden bg-background border-border shadow-2xl">
          {selectedProduct && (
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className={`relative h-64 md:h-full ${selectedProduct.bg}`}>
                <img 
                  src={selectedProduct.image} 
                  alt={selectedProduct.name} 
                  className="absolute inset-0 w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-6 flex flex-col justify-end">
                  <span className="inline-block px-2 py-1 bg-primary/90 text-primary-foreground text-[10px] font-bold uppercase tracking-widest w-max mb-2 rounded-sm">
                    {selectedProduct.badge}
                  </span>
                  <h2 className="text-white font-serif text-3xl mb-1">{selectedProduct.name}</h2>
                  <p className="text-white/80 font-medium">LKR {selectedProduct.price}</p>
                </div>
              </div>
              
              <div className="p-6 md:p-8 max-h-[80vh] overflow-y-auto custom-scrollbar">
                <DialogHeader className="mb-6 text-left">
                  <DialogTitle className="text-2xl font-serif">Complete Order</DialogTitle>
                  <DialogDescription>
                    Provide your details and we'll confirm via WhatsApp.
                  </DialogDescription>
                </DialogHeader>

                <div className="mb-6 space-y-5">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Color: <span className="text-muted-foreground font-normal">{selectedColor}</span></label>
                    <div className="flex gap-2 flex-wrap">
                      {selectedProduct.colors.map(color => (
                        <button
                          key={color}
                          type="button"
                          onClick={() => setSelectedColor(color)}
                          className={`px-3 py-1.5 text-xs rounded-sm border transition-colors ${selectedColor === color ? 'border-primary bg-primary/10 text-primary font-medium' : 'border-border hover:border-primary/50 text-muted-foreground'}`}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Size</label>
                    <div className="flex gap-2 flex-wrap">
                      {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(size => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`w-10 h-10 rounded-sm border flex items-center justify-center text-sm font-medium transition-colors ${selectedSize === size ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary/50 text-muted-foreground'}`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Quantity</label>
                    <div className="flex items-center border border-border rounded-sm w-32">
                      <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-10 h-10 flex items-center justify-center text-muted-foreground hover:text-foreground">
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="flex-1 text-center font-medium">{quantity}</span>
                      <button type="button" onClick={() => setQuantity(quantity + 1)} className="w-10 h-10 flex items-center justify-center text-muted-foreground hover:text-foreground">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-border/50 h-px w-full my-6" />

                <Form {...orderForm}>
                  <form className="space-y-4">
                    <FormField
                      control={orderForm.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="John Doe" className="bg-transparent border-border" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormField
                        control={orderForm.control}
                        name="phone"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Phone Number</FormLabel>
                            <FormControl>
                              <Input placeholder="07X XXX XXXX" className="bg-transparent border-border" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={orderForm.control}
                        name="email"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Email (Optional)</FormLabel>
                            <FormControl>
                              <Input placeholder="john@example.com" className="bg-transparent border-border" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={orderForm.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Delivery Address</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Full address" className="min-h-[80px] bg-transparent border-border resize-none" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={orderForm.control}
                      name="notes"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Special Notes (Optional)</FormLabel>
                          <FormControl>
                            <Input placeholder="E.g. Call before delivery" className="bg-transparent border-border" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="pt-4 flex flex-col gap-3">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-muted-foreground">Total:</span>
                        <span className="font-serif text-2xl font-semibold text-primary">LKR {Number(selectedProduct.price.replace(',', '')) * quantity}</span>
                      </div>
                      
                      <Button 
                        type="button" 
                        onClick={orderForm.handleSubmit((d) => onOrderSubmit(d, true))}
                        className="w-full bg-[#25D366] hover:bg-[#1DA851] text-white h-12 text-sm tracking-wide font-medium shadow-sm"
                      >
                        Confirm Order via WhatsApp
                      </Button>
                      <Button 
                        type="button" 
                        onClick={orderForm.handleSubmit((d) => onOrderSubmit(d, false))}
                        variant="outline" 
                        className="w-full h-12 text-sm tracking-wide border-border"
                      >
                        Send Order to Email
                      </Button>
                    </div>
                  </form>
                </Form>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
