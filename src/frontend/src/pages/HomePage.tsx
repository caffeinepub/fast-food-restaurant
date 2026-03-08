import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "@tanstack/react-router";
import {
  ChevronDown,
  Clock,
  Flame,
  MapPin,
  Phone,
  Star,
  UtensilsCrossed,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import type { MenuItem } from "../backend.d";
import { useGetAvailableMenuItems } from "../hooks/useQueries";

const CATEGORIES = ["All", "Burgers", "Sides", "Drinks", "Desserts"] as const;
type Category = (typeof CATEGORIES)[number];

const CATEGORY_BADGE_COLORS: Record<string, string> = {
  burgers: "bg-fire-orange/20 text-fire-orange border-fire-orange/30",
  sides: "bg-gold/20 text-gold border-gold/30",
  drinks: "bg-blue-400/20 text-blue-400 border-blue-400/30",
  desserts: "bg-pink-400/20 text-pink-400 border-pink-400/30",
};

function formatPrice(cents: bigint): string {
  const dollars = Number(cents) / 100;
  return `$${dollars.toFixed(2)}`;
}

function MenuCard({ item, index }: { item: MenuItem; index: number }) {
  const categoryKey = item.category.toLowerCase();
  const badgeClass =
    CATEGORY_BADGE_COLORS[categoryKey] ||
    "bg-muted text-muted-foreground border-border";

  return (
    <motion.article
      data-ocid={`menu.item.${index + 1}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.05 }}
      className="group relative bg-card rounded-xl border border-border overflow-hidden hover:border-fire-orange/40 transition-all duration-300 hover:shadow-card-hover"
    >
      {/* Decorative gradient top strip */}
      <div className="h-1 bg-gradient-to-r from-fire-red via-fire-orange to-gold" />

      <div className="p-5">
        <div className="flex items-start justify-between gap-3 mb-3">
          <h3 className="font-display font-semibold text-foreground text-lg leading-tight group-hover:text-fire-orange transition-colors">
            {item.name}
          </h3>
          <span className="font-display font-bold text-fire-orange text-lg shrink-0">
            {formatPrice(item.price)}
          </span>
        </div>

        <p className="text-muted-foreground text-sm leading-relaxed mb-4 line-clamp-2">
          {item.description}
        </p>

        <div className="flex items-center justify-between">
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${badgeClass}`}
          >
            {item.category.charAt(0).toUpperCase() + item.category.slice(1)}
          </span>
          {item.available && (
            <span className="flex items-center gap-1 text-xs text-emerald-400">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Available
            </span>
          )}
        </div>
      </div>
    </motion.article>
  );
}

function MenuSkeleton() {
  return (
    <div
      data-ocid="menu.loading_state"
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
    >
      {(["a", "b", "c", "d", "e", "f", "g", "h"] as const).map((id) => (
        <div
          key={`menu-skel-${id}`}
          className="bg-card rounded-xl border border-border overflow-hidden"
        >
          <div className="h-1 bg-gradient-to-r from-fire-red/30 via-fire-orange/30 to-gold/30" />
          <div className="p-5 space-y-3">
            <Skeleton className="h-5 w-3/4 bg-muted" />
            <Skeleton className="h-4 w-full bg-muted" />
            <Skeleton className="h-4 w-2/3 bg-muted" />
            <div className="flex justify-between">
              <Skeleton className="h-5 w-16 rounded-full bg-muted" />
              <Skeleton className="h-5 w-12 bg-muted" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default function HomePage() {
  const menuRef = useRef<HTMLElement>(null);
  const [activeCategory, setActiveCategory] = useState<Category>("All");
  const { data: items, isLoading } = useGetAvailableMenuItems();

  const filteredItems =
    !items || activeCategory === "All"
      ? (items ?? [])
      : items.filter(
          (item) =>
            item.category.toLowerCase() === activeCategory.toLowerCase(),
        );

  const scrollToMenu = () => {
    menuRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const currentYear = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";

  return (
    <div className="min-h-screen bg-background">
      {/* ── Navigation ── */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <a
            href="/"
            className="flex items-center gap-2 group"
            data-ocid="nav.link"
          >
            <Flame className="w-6 h-6 text-fire-orange animate-flame-pulse" />
            <span className="font-display font-bold text-xl text-foreground">
              Burger<span className="text-fire-orange">Blaze</span>
            </span>
          </a>

          <nav className="hidden md:flex items-center gap-6">
            <a
              href="#menu"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-ocid="nav.menu.link"
            >
              Menu
            </a>
            <a
              href="#about"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-ocid="nav.about.link"
            >
              About
            </a>
            <a
              href="#contact"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              data-ocid="nav.contact.link"
            >
              Contact
            </a>
            <Link
              to="/admin"
              className="text-sm text-muted-foreground hover:text-fire-orange transition-colors"
              data-ocid="nav.admin.link"
            >
              Admin
            </Link>
          </nav>

          <Button
            variant="default"
            size="sm"
            className="bg-fire-orange hover:bg-fire-orange/90 text-primary-foreground font-semibold shadow-fire-sm"
            onClick={scrollToMenu}
            data-ocid="nav.order_now_button"
          >
            Order Now
          </Button>
        </div>
      </header>

      {/* ── Hero Section ── */}
      <section
        data-ocid="hero.section"
        className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16"
      >
        {/* Background image */}
        <div className="absolute inset-0">
          <img
            src="/assets/generated/hero-banner.dim_1200x600.jpg"
            alt="Burger Blaze signature burger"
            className="w-full h-full object-cover"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/70 via-background/50 to-background" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-background/40" />
        </div>

        {/* Content */}
        <div className="relative z-10 container mx-auto px-4 py-24 flex flex-col items-start max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: "easeOut" }}
          >
            <div className="flex items-center gap-2 mb-6">
              <Flame className="w-5 h-5 text-fire-orange" />
              <span className="text-sm font-semibold uppercase tracking-widest text-fire-orange">
                Est. 2019
              </span>
            </div>

            <h1 className="font-display font-black text-6xl md:text-8xl leading-none mb-4">
              <span className="text-fire-gradient">Burger</span>
              <br />
              <span className="text-foreground">Blaze</span>
            </h1>

            <p className="font-display text-2xl md:text-3xl font-light text-muted-foreground mb-10 tracking-wide">
              Hot. Fast.{" "}
              <span className="text-gold font-semibold">Delicious.</span>
            </p>

            <div className="flex flex-wrap gap-4">
              <Button
                size="lg"
                variant="outline"
                onClick={scrollToMenu}
                className="border-foreground/30 text-foreground hover:bg-foreground/10 hover:border-fire-orange hover:text-fire-orange font-semibold px-8 transition-all"
                data-ocid="hero.view_menu_button"
              >
                View Menu
                <ChevronDown className="ml-2 w-4 h-4" />
              </Button>

              <Button
                size="lg"
                onClick={scrollToMenu}
                className="bg-fire-orange hover:bg-fire-orange/90 text-primary-foreground font-semibold px-8 shadow-fire transition-all"
                data-ocid="hero.order_now_button"
              >
                <Zap className="mr-2 w-4 h-4" />
                Order Now
              </Button>
            </div>

            {/* Stats row */}
            <div className="flex gap-8 mt-16">
              {[
                { label: "Menu Items", value: "40+" },
                { label: "Happy Customers", value: "50K+" },
                { label: "Locations", value: "3" },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="font-display font-bold text-2xl text-fire-orange">
                    {stat.value}
                  </div>
                  <div className="text-xs text-muted-foreground uppercase tracking-wider">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Number.POSITIVE_INFINITY }}
        >
          <ChevronDown className="w-6 h-6 text-muted-foreground" />
        </motion.div>
      </section>

      {/* ── Feature Bar ── */}
      <div className="bg-fire-orange/10 border-y border-fire-orange/20">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-wrap justify-center gap-x-12 gap-y-3">
            {[
              { icon: Zap, label: "Lightning Fast Service" },
              { icon: Star, label: "Premium Ingredients" },
              { icon: Flame, label: "Flame-Grilled Burgers" },
              { icon: UtensilsCrossed, label: "Made Fresh Daily" },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2 text-sm text-muted-foreground"
              >
                <Icon className="w-4 h-4 text-fire-orange" />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Menu Section ── */}
      <section
        id="menu"
        ref={menuRef}
        data-ocid="menu.section"
        className="py-20 container mx-auto px-4"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="h-px w-12 bg-fire-orange/50" />
            <span className="text-xs uppercase tracking-widest text-fire-orange font-semibold">
              Fresh & Hot
            </span>
            <div className="h-px w-12 bg-fire-orange/50" />
          </div>
          <h2 className="font-display font-black text-4xl md:text-5xl text-foreground mb-4">
            Our <span className="text-fire-gradient">Menu</span>
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto">
            Every item crafted with quality ingredients and cooked to order.
          </p>
        </motion.div>

        {/* Category Tabs */}
        <Tabs
          value={activeCategory}
          onValueChange={(v) => setActiveCategory(v as Category)}
          className="mb-10"
        >
          <TabsList
            className="flex w-full justify-start overflow-x-auto bg-card border border-border rounded-xl p-1 gap-1 h-auto"
            data-ocid="menu.tab"
          >
            {CATEGORIES.map((cat) => (
              <TabsTrigger
                key={cat}
                value={cat}
                className="flex-shrink-0 px-4 py-2 rounded-lg text-sm font-medium data-[state=active]:bg-fire-orange data-[state=active]:text-primary-foreground data-[state=active]:shadow-fire-sm text-muted-foreground hover:text-foreground transition-all"
              >
                {cat}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Menu Grid */}
        {isLoading ? (
          <MenuSkeleton />
        ) : !filteredItems.length ? (
          <motion.div
            data-ocid="menu.empty_state"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-20 text-center"
          >
            <UtensilsCrossed className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="font-display font-semibold text-xl text-foreground mb-2">
              No items in this category
            </h3>
            <p className="text-muted-foreground text-sm max-w-xs">
              Check back soon — we're always adding new favorites to the menu.
            </p>
          </motion.div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              data-ocid="menu.list"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
            >
              {filteredItems.map((item, index) => (
                <MenuCard key={String(item.id)} item={item} index={index} />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </section>

      {/* ── About Section ── */}
      <section
        id="about"
        data-ocid="about.section"
        className="py-20 bg-card border-y border-border"
      >
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <div className="flex items-center gap-2 mb-3">
                <div className="h-px w-8 bg-fire-orange/50" />
                <span className="text-xs uppercase tracking-widest text-fire-orange font-semibold">
                  Since 2019
                </span>
              </div>
              <h2 className="font-display font-black text-4xl md:text-5xl text-foreground mb-6">
                Our <span className="text-fire-gradient">Story</span>
              </h2>
              <p className="text-muted-foreground text-lg leading-relaxed">
                Burger Blaze was born from a passion for bold flavors and fast
                service. We craft every burger, fry, and shake with care —
                because good food should never make you wait.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="grid grid-cols-2 gap-4"
            >
              {[
                {
                  label: "Fresh Ingredients",
                  desc: "Sourced locally every morning",
                },
                { label: "Flame Grilled", desc: "Real fire, real flavor" },
                { label: "Made to Order", desc: "No sitting under heat lamps" },
                {
                  label: "Family Owned",
                  desc: "Proudly independent since 2019",
                },
              ].map(({ label, desc }) => (
                <div
                  key={label}
                  className="bg-background rounded-xl p-4 border border-border hover:border-fire-orange/30 transition-colors"
                >
                  <div className="w-2 h-2 rounded-full bg-fire-orange mb-3" />
                  <p className="font-display font-semibold text-foreground text-sm mb-1">
                    {label}
                  </p>
                  <p className="text-muted-foreground text-xs">{desc}</p>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* ── Contact Section ── */}
      <section
        id="contact"
        data-ocid="contact.section"
        className="py-20 container mx-auto px-4"
      >
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="h-px w-12 bg-fire-orange/50" />
            <span className="text-xs uppercase tracking-widest text-fire-orange font-semibold">
              Get In Touch
            </span>
            <div className="h-px w-12 bg-fire-orange/50" />
          </div>
          <h2 className="font-display font-black text-4xl md:text-5xl text-foreground">
            Find <span className="text-fire-gradient">Us</span>
          </h2>
        </motion.div>

        <div className="max-w-2xl mx-auto grid md:grid-cols-3 gap-6">
          {[
            {
              icon: MapPin,
              title: "Address",
              lines: ["123 Flame Street", "Grill City, FC 45678"],
            },
            {
              icon: Phone,
              title: "Phone",
              lines: ["(555) 123-4567"],
            },
            {
              icon: Clock,
              title: "Hours",
              lines: ["Mon–Fri: 10am–10pm", "Sat–Sun: 11am–11pm"],
            },
          ].map(({ icon: Icon, title, lines }) => (
            <motion.div
              key={title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4 }}
              className="bg-card rounded-xl border border-border p-6 text-center hover:border-fire-orange/30 hover:shadow-card-hover transition-all"
            >
              <div className="w-10 h-10 rounded-full bg-fire-orange/10 flex items-center justify-center mx-auto mb-4">
                <Icon className="w-5 h-5 text-fire-orange" />
              </div>
              <h3 className="font-display font-semibold text-foreground mb-2">
                {title}
              </h3>
              {lines.map((line) => (
                <p key={line} className="text-muted-foreground text-sm">
                  {line}
                </p>
              ))}
            </motion.div>
          ))}
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-card border-t border-border py-10">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-2">
              <Flame className="w-5 h-5 text-fire-orange" />
              <span className="font-display font-bold text-lg">
                Burger<span className="text-fire-orange">Blaze</span>
              </span>
            </div>

            <nav className="flex items-center gap-6">
              <a
                href="/#"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-ocid="footer.home.link"
              >
                Home
              </a>
              <a
                href="#menu"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-ocid="footer.menu.link"
              >
                Menu
              </a>
              <a
                href="#about"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-ocid="footer.about.link"
              >
                About
              </a>
              <a
                href="#contact"
                className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                data-ocid="footer.contact.link"
              >
                Contact
              </a>
            </nav>

            <p className="text-xs text-muted-foreground text-center">
              &copy; {currentYear} BurgerBlaze. Built with{" "}
              <span className="text-fire-orange">♥</span> using{" "}
              <a
                href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-fire-orange hover:underline"
              >
                caffeine.ai
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
