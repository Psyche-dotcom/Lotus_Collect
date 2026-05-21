import { createFileRoute, notFound } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ngn } from "@/lib/format";
import { Phone, Mail, MapPin, MessageCircle, ShoppingBag } from "lucide-react";

export const Route = createFileRoute("/store/$slug")({ component: StorePage });

function StorePage() {
  const { slug } = Route.useParams();

  const { data: store, isLoading } = useQuery({
    queryKey: ["public-store", slug],
    queryFn: async () => {
      const { data } = await supabase
        .from("stores")
        .select("*")
        .eq("slug", slug)
        .eq("published", true)
        .maybeSingle();
      if (!data) throw notFound();
      return data;
    },
  });

  const { data: products = [] } = useQuery({
    queryKey: ["public-products", store?.merchant_id],
    enabled: !!store,
    queryFn: async () =>
      (
        await supabase
          .from("products")
          .select("*")
          .eq("merchant_id", store!.merchant_id)
          .order("created_at", { ascending: false })
      ).data ?? [],
  });

  if (isLoading)
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        Loading store…
      </div>
    );
  if (!store)
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Store not found</h1>
          <p className="text-muted-foreground mt-2">
            This storefront isn't published or doesn't exist.
          </p>
        </div>
      </div>
    );

  const theme = store.theme_color || "#0f1b3d";
  const isBoutique = store.template === "boutique";
  const isMarket = store.template === "market";

  return (
    <div className="min-h-screen bg-background" style={{ "--st": theme } as any}>
      <header className="border-b" style={{ background: theme, color: "white" }}>
        <div className="max-w-6xl mx-auto px-6 py-12 md:py-20">
          <div className={isBoutique ? "font-serif" : ""}>
            <h1 className="text-4xl md:text-6xl font-bold">{store.name}</h1>
            {store.tagline && (
              <p className="mt-3 text-lg md:text-xl opacity-90 max-w-2xl">{store.tagline}</p>
            )}
          </div>
          <div className="mt-6 flex flex-wrap gap-4 text-sm opacity-90">
            {store.contact_phone && (
              <span className="flex items-center gap-1.5">
                <Phone className="h-4 w-4" />
                {store.contact_phone}
              </span>
            )}
            {store.contact_email && (
              <span className="flex items-center gap-1.5">
                <Mail className="h-4 w-4" />
                {store.contact_email}
              </span>
            )}
            {store.address && (
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4" />
                {store.address}
              </span>
            )}
          </div>
        </div>
        {store.hero_image && (
          <div
            className="h-64 md:h-96 bg-cover bg-center"
            style={{ backgroundImage: `url(${store.hero_image})` }}
          />
        )}
      </header>

      {store.about && (
        <section className="max-w-4xl mx-auto px-6 py-12">
          <p className={`text-lg ${isBoutique ? "font-serif" : ""}`}>{store.about}</p>
        </section>
      )}

      <section className="max-w-6xl mx-auto px-6 py-12">
        <h2 className={`text-2xl md:text-3xl font-bold mb-8 ${isBoutique ? "font-serif" : ""}`}>
          Shop
        </h2>
        {products.length === 0 ? (
          <div className="text-center py-20 text-muted-foreground">
            <ShoppingBag className="h-10 w-10 mx-auto" />
            <p className="mt-3">No products available yet.</p>
          </div>
        ) : (
          <div
            className={`grid gap-6 ${isMarket ? "sm:grid-cols-3 lg:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3"}`}
          >
            {(products as any[]).map((p) => (
              <div
                key={p.id}
                className="rounded-xl border bg-card overflow-hidden hover:shadow-md transition-shadow"
              >
                {p.image_url ? (
                  <div
                    className="aspect-square bg-cover bg-center"
                    style={{ backgroundImage: `url(${p.image_url})` }}
                  />
                ) : (
                  <div
                    className="aspect-square flex items-center justify-center text-muted-foreground"
                    style={{ background: `${theme}10` }}
                  >
                    <ShoppingBag className="h-12 w-12 opacity-30" />
                  </div>
                )}
                <div className="p-4">
                  <div className={`font-semibold ${isBoutique ? "font-serif" : ""}`}>{p.name}</div>
                  {p.description && (
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {p.description}
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between">
                    <div className="font-bold text-lg" style={{ color: theme }}>
                      {ngn(Number(p.price))}
                    </div>
                    {p.stock > 0 ? (
                      <span className="text-xs text-muted-foreground">{p.stock} in stock</span>
                    ) : (
                      <span className="text-xs text-destructive">Sold out</span>
                    )}
                  </div>
                  {store.whatsapp && p.stock > 0 && (
                    <a
                      href={`https://wa.me/${store.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Hi, I'd like to order ${p.name} (${ngn(Number(p.price))})`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-3 inline-flex items-center justify-center w-full rounded-md px-3 py-2 text-sm font-medium text-white"
                      style={{ background: theme }}
                    >
                      <MessageCircle className="h-4 w-4 mr-1.5" /> Order on WhatsApp
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="border-t py-8 mt-12">
        <div className="max-w-6xl mx-auto px-6 text-center text-sm text-muted-foreground">
          Powered by Lotus Collect · © {new Date().getFullYear()} {store.name}
        </div>
      </footer>
    </div>
  );
}
