"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { categories, photos, type Category, type Photo } from "@/data/portfolio";

const categoryLabel: Record<Exclude<Category, "all">, string> = {
  food: "Gastronomia",
  moda: "Moda",
  profissional: "Profissional",
};

const services = [
  {
    num: "01",
    title: "Fotografia gastronômica",
    text: "Imagens que ressaltam cor, textura e apetência para restaurantes, marcas e cardápios.",
    items: ["Cardápios e delivery", "Campanhas para redes sociais", "Direção de cena e styling"],
  },
  {
    num: "02",
    title: "Moda e editorial",
    text: "Ensaios com estética forte, presença e narrativa visual para marcas, coleções e portfólios.",
    items: ["Lookbook e campanha", "Editorial de moda", "Direção de pose e imagem"],
  },
  {
    num: "03",
    title: "Retrato profissional",
    text: "Retratos que transmitem confiança e personalidade para perfis corporativos e pessoais.",
    items: ["LinkedIn e posicionamento", "Retratos corporativos", "Imagem pessoal de marca"],
  },
];

function arrangePhotos(list: Photo[]): Photo[] {
  // Greedy ordering: avoid placing two tall portraits adjacent in the 3-col desktop grid.
  const landscape = list.filter((p) => p.height <= p.width);
  const portrait = list.filter((p) => p.height > p.width);
  const result: Photo[] = [];
  let p = 0;
  let l = 0;
  while (p < portrait.length || l < landscape.length) {
    const pos = result.length % 3;
    const prevIsPortrait = result.length > 0 && result[result.length - 1].height > result[result.length - 1].width;
    // At column 1 or 2, avoid adjacent portrait after portrait; prefer landscape.
    if (pos !== 0 && prevIsPortrait && l < landscape.length) {
      result.push(landscape[l++]);
    } else if (p < portrait.length && (pos === 0 || l === 0 || !prevIsPortrait)) {
      // Place portraits at column start when possible, or interleave.
      if (pos === 0 || l >= landscape.length) {
        result.push(portrait[p++]);
      } else {
        result.push(landscape[l++]);
      }
    } else if (l < landscape.length) {
      result.push(landscape[l++]);
    } else {
      result.push(portrait[p++]);
    }
  }
  return result;
}

export default function Portfolio() {
  const [activeFilter, setActiveFilter] = useState<Category>("all");
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [progress, setProgress] = useState(0);
  const [activeSection, setActiveSection] = useState("inicio");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [formStatus, setFormStatus] = useState<"idle" | "error" | "success">("idle");
  const [formMsg, setFormMsg] = useState("");

  const filtered = useMemo(() => {
    const list = activeFilter === "all" ? photos : photos.filter((p) => p.category === activeFilter);
    return arrangePhotos(list);
  }, [activeFilter]);

  const counts = useMemo(() => {
    const base: Record<Category, number> = { all: photos.length, food: 0, moda: 0, profissional: 0 };
    for (const p of photos) base[p.category] += 1;
    return base;
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      setScrolled(y > 24);
      const h = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(h > 0 ? Math.min(100, Math.max(0, (y / h) * 100)) : 0);
      const sections = ["inicio", "portfolio", "sobre", "servicos", "contato"];
      let current = "inicio";
      for (const id of sections) {
        const el = document.getElementById(id);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= 140 && rect.bottom > 140) current = id;
        }
      }
      setActiveSection(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = lightboxIndex !== null ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [lightboxIndex]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        if (lightboxIndex !== null) setLightboxIndex(null);
      }
      if (lightboxIndex !== null) {
        if (e.key === "ArrowRight") setLightboxIndex((i) => (i === null ? 0 : (i + 1) % filtered.length));
        if (e.key === "ArrowLeft") setLightboxIndex((i) => (i === null ? 0 : (i - 1 + filtered.length) % filtered.length));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIndex, filtered.length]);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    els.forEach((el) => { if (!el.classList.contains("is-visible")) io.observe(el); });
    return () => io.disconnect();
  }, [filtered, activeFilter]);

  const openLightbox = (photo: Photo) => {
    const idx = filtered.findIndex((p) => p.id === photo.id);
    setLightboxIndex(idx >= 0 ? idx : 0);
  };

  const selectService = (service: string) => {
    const select = document.getElementById("projeto") as HTMLSelectElement | null;
    const msg = document.getElementById("mensagem") as HTMLTextAreaElement | null;
    if (select) {
      const opt = Array.from(select.options).find((o) => o.textContent?.trim() === service);
      if (opt) select.value = opt.value;
    }
    if (msg && !msg.value.trim()) msg.value = `Olá, Ruben. Gostaria de solicitar um orçamento para ${service.toLowerCase()}.`;
    document.getElementById("contato")?.scrollIntoView({ behavior: "smooth", block: "start" });
    setTimeout(() => (document.getElementById("nome") as HTMLInputElement | null)?.focus(), 350);
  };

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const nome = String(fd.get("nome") || "").trim();
    const email = String(fd.get("email") || "").trim();
    const projeto = String(fd.get("projeto") || "").trim();
    const mensagem = String(fd.get("mensagem") || "").trim();
    if (!nome || !email || !mensagem) {
      setFormStatus("error");
      setFormMsg("Preencha nome, e-mail e mensagem para montar a solicitação.");
      return;
    }
    const subject = encodeURIComponent(`Orçamento — ${projeto} — ${nome}`);
    const body = encodeURIComponent(`Nome: ${nome}\nE-mail: ${email}\nTipo de projeto: ${projeto}\n\nMensagem:\n${mensagem}`);
    setFormStatus("success");
    setFormMsg("Solicitação pronta. Abrindo seu e-mail para envio.");
    window.location.href = `mailto:contato@rubenariza.example?subject=${subject}&body=${body}`;
  };

  const navLink = (href: string, label: string) => {
    const id = href.replace("#", "");
    return (
      <a href={href} className={activeSection === id ? "is-current" : ""} onClick={() => setMenuOpen(false)}>
        {label}
      </a>
    );
  };

  const activePhoto = lightboxIndex !== null ? filtered[lightboxIndex] : null;

  return (
    <>
      <div className="scroll-progress" aria-hidden="true">
        <span className="scroll-progress-bar" style={{ width: `${progress}%` }} />
      </div>

      <header className={`site-header ${scrolled ? "is-scrolled" : ""}`}>
        <div className="wrap nav">
          <a className="brand" href="#inicio" aria-label="Ruben Ariza, início">
            <span className="brand-mark" aria-hidden="true">RA</span>
            <span className="brand-name">Ruben Ariza</span>
          </a>
          <button
            className="menu-toggle"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="site-nav"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span></span><span></span>
          </button>
          <nav className={`site-nav ${menuOpen ? "is-open" : ""}`} id="site-nav" aria-label="Principal">
            {navLink("#portfolio", "Portfólio")}
            {navLink("#sobre", "Sobre")}
            {navLink("#servicos", "Serviços")}
            <a href="#contato" className="nav-cta" onClick={() => setMenuOpen(false)}>Solicitar orçamento</a>
          </nav>
        </div>
      </header>

      <main id="conteudo">
        <section className="hero" id="inicio" aria-label="Apresentação">
          <div className="hero-media">
            <Image src="/photos/food-01.jpg" alt="Prato gastronômico fotografado por Ruben Ariza" fill priority sizes="100vw" style={{ objectFit: "cover" }} />
            <div className="hero-overlay" />
          </div>
          <div className="wrap hero-grid">
            <div className="hero-copy" data-reveal>
              <p className="eyebrow">Fotografia profissional</p>
              <h1>Imagens que dão <em>sabor, forma</em> e presença à sua marca.</h1>
              <p className="hero-lead">Ruben Ariza cria fotografias gastronômicas, de moda e retratos profissionais com direção de luz, composição precisa e identidade visual forte.</p>
              <div className="hero-actions">
                <a className="btn btn-primary" href="#portfolio">Ver portfólio</a>
                <a className="btn btn-ghost" href="#contato">Solicitar orçamento</a>
              </div>
              <div className="hero-stats" aria-label="Áreas de atuação">
                <div className="stat"><span className="stat-value">Food</span><span className="stat-label">Gastronomia</span></div>
                <div className="stat"><span className="stat-value">Moda</span><span className="stat-label">Editorial &amp; campanha</span></div>
                <div className="stat"><span className="stat-value">Retrato</span><span className="stat-label">Imagem profissional</span></div>
              </div>
            </div>
            <div className="hero-frame" data-reveal>
              <figure className="frame-card">
                <Image src="/photos/moda-01.jpg" alt="Retrato de moda em estúdio" width={1067} height={1600} priority sizes="(max-width: 1100px) 520px, 430px" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </figure>
            </div>
          </div>
          <a className="scroll-cue" href="#portfolio" aria-label="Ir para o portfólio">
            <span>Explorar</span>
            <svg width="16" height="24" viewBox="0 0 16 24" fill="none" aria-hidden="true"><path d="M8 4v15m0 0l5-5m-5 5l-5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </a>
        </section>

        <section className="section portfolio" id="portfolio" aria-labelledby="portfolio-title">
          <div className="wrap">
            <div className="section-head" data-reveal>
              <p className="eyebrow">Portfólio selecionado</p>
              <div className="section-head-grid">
                <h2 id="portfolio-title">Três olhares, uma assinatura visual.</h2>
                <p className="section-lead">Cada projeto é construído com atenção ao detalhe: textura, luz e composição a serviço da imagem que sua marca precisa transmitir.</p>
              </div>
            </div>

            <div className="portfolio-controls" data-reveal>
              <div className="filter-bar" role="tablist" aria-label="Filtrar portfólio">
                {categories.map((c) => (
                  <button
                    key={c.key}
                    className={`filter-btn ${activeFilter === c.key ? "is-active" : ""}`}
                    role="tab"
                    aria-selected={activeFilter === c.key}
                    onClick={() => setActiveFilter(c.key)}
                  >
                    {c.label} <span className="filter-count">{counts[c.key]}</span>
                  </button>
                ))}
              </div>
              <p className="portfolio-status" aria-live="polite"><span>{filtered.length}</span> trabalhos em exibição</p>
            </div>

            <div className="gallery">
              {filtered.map((photo) => {
                const portrait = photo.height > photo.width;
                return (
                  <figure key={photo.id} className={`gallery-item ${portrait ? "tall" : ""}`} data-reveal>
                    <button className="gallery-trigger" type="button" onClick={() => openLightbox(photo)}>
                      <Image
                        src={photo.src}
                        alt={photo.alt}
                        width={photo.width}
                        height={photo.height}
                        loading="lazy"
                        sizes="(max-width: 680px) 100vw, (max-width: 900px) 50vw, 33vw"
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                      />
                      <span className="gallery-tag">{categoryLabel[photo.category]}</span>
                    </button>
                  </figure>
                );
              })}
            </div>
          </div>
        </section>

        <section className="section about" id="sobre" aria-labelledby="sobre-title">
          <div className="wrap about-grid">
            <div className="about-media" data-reveal>
              <figure className="about-photo">
                <Image src="/photos/prof-02.jpg" alt="Retrato profissional em estilo editorial" width={1067} height={1600} loading="lazy" sizes="(max-width: 1100px) 100vw, 45vw" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              </figure>
              <div className="about-accent" aria-hidden="true"><span>Ruben</span><span>Ariza</span></div>
            </div>
            <div className="about-copy" data-reveal>
              <p className="eyebrow">Sobre</p>
              <h2 id="sobre-title">Fotografia com intenção, técnica e identidade.</h2>
              <p className="about-lead">A fotografia de Ruben Ariza combina direção de luz, sensibilidade estética e olhar comercial. O resultado são imagens que valorizam produtos, pessoas e marcas com clareza e impacto.</p>
              <div className="about-details">
                <div className="detail"><h3>Direção de luz</h3><p>Controle de sombras, textura e contraste para destacar o que importa em cada cena.</p></div>
                <div className="detail"><h3>Composição editorial</h3><p>Enquadramentos pensados para comunicar valor, estilo e personalidade visual.</p></div>
                <div className="detail"><h3>Olhar de marca</h3><p>Imagens criadas para fortalecer presença digital, campanhas e materiais profissionais.</p></div>
              </div>
            </div>
          </div>
        </section>

        <section className="section services" id="servicos" aria-labelledby="servicos-title">
          <div className="wrap">
            <div className="section-head" data-reveal>
              <p className="eyebrow">Serviços</p>
              <div className="section-head-grid">
                <h2 id="servicos-title">Fotografia pensada para o objetivo de cada projeto.</h2>
                <p className="section-lead">Do cardápio ao editorial, cada sessão é planejada para entregar imagens prontas para comunicar, vender e posicionar.</p>
              </div>
            </div>
            <div className="service-grid">
              {services.map((s) => (
                <article className="service-card" data-reveal key={s.num}>
                  <div className="service-num">{s.num}</div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                  <ul className="service-list">{s.items.map((it) => <li key={it}>{it}</li>)}</ul>
                  <button className="service-select" type="button" onClick={() => selectService(s.title)}>Solicitar este serviço</button>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section contact" id="contato" aria-labelledby="contato-title">
          <div className="wrap contact-grid">
            <div className="contact-copy" data-reveal>
              <p className="eyebrow">Contato</p>
              <h2 id="contato-title">Vamos criar a próxima imagem da sua marca.</h2>
              <p className="contact-lead">Conte sobre seu projeto, o tipo de fotografia que você precisa e o objetivo das imagens. Eu retorno com uma proposta alinhada ao seu briefing.</p>
              <div className="contact-actions">
                <a className="btn btn-primary" href="mailto:contato@rubenariza.example">Solicitar orçamento</a>
                <a className="btn btn-ghost" href="#portfolio">Ver trabalhos</a>
              </div>
              <div className="contact-info">
                <div className="contact-item"><span className="contact-label">E-mail</span><a href="mailto:contato@rubenariza.example">contato@rubenariza.example</a></div>
                <div className="contact-item"><span className="contact-label">Atendimento</span><span>Projetos sob agendamento</span></div>
              </div>
            </div>
            <div className="contact-panel" data-reveal>
              <form className="contact-form" onSubmit={onSubmit} noValidate>
                <label className="field"><span>Nome</span><input type="text" name="nome" id="nome" autoComplete="name" required /></label>
                <label className="field"><span>E-mail</span><input type="email" name="email" id="email" autoComplete="email" required /></label>
                <label className="field"><span>Tipo de projeto</span>
                  <select name="projeto" id="projeto">
                    <option>Fotografia gastronômica</option>
                    <option>Moda e editorial</option>
                    <option>Retrato profissional</option>
                    <option>Outro projeto</option>
                  </select>
                </label>
                <label className="field"><span>Mensagem</span><textarea name="mensagem" id="mensagem" rows={4} placeholder="Descreva o que você precisa" required /></label>
                <button className="btn btn-primary btn-full" type="submit">Montar solicitação</button>
                <p className={`form-feedback ${formStatus === "error" ? "is-error" : formStatus === "success" ? "is-success" : ""}`} aria-live="polite">{formMsg}</p>
              </form>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="wrap footer-grid">
          <div className="footer-brand">
            <a className="brand" href="#inicio" aria-label="Ruben Ariza, início"><span className="brand-mark" aria-hidden="true">RA</span><span className="brand-name">Ruben Ariza</span></a>
            <p>Fotografia gastronômica, moda e retratos profissionais.</p>
          </div>
          <div className="footer-nav" aria-label="Rodapé">
            <a href="#portfolio">Portfólio</a><a href="#sobre">Sobre</a><a href="#servicos">Serviços</a><a href="#contato">Contato</a>
          </div>
          <div className="footer-meta">
            <p>&copy; 2026 Ruben Ariza. Todos os direitos reservados.</p>
            <p className="footer-credit">Fotografias: acervo de Ruben Ariza.</p>
          </div>
        </div>
      </footer>

      {activePhoto && (
        <div className="lightbox is-open" role="dialog" aria-modal="true" aria-label="Imagem ampliada" onClick={(e) => { if (e.target === e.currentTarget) setLightboxIndex(null); }}>
          <div className="lightbox-dialog">
            <button className="lightbox-close" type="button" aria-label="Fechar imagem" onClick={() => setLightboxIndex(null)}>&times;</button>
            <button className="lightbox-nav lightbox-prev" type="button" aria-label="Imagem anterior" onClick={() => setLightboxIndex((i) => (i === null ? 0 : (i - 1 + filtered.length) % filtered.length))}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
            <figure className="lightbox-figure">
              <Image src={activePhoto.src} alt={activePhoto.alt} width={activePhoto.width} height={activePhoto.height} sizes="100vw" style={{ width: "100%", height: "auto", maxHeight: "calc(100vh - 140px)", objectFit: "contain" }} />
              <figcaption className="lightbox-caption">
                <span className="lightbox-counter">{lightboxIndex! + 1} / {filtered.length}</span>
                <span className="lightbox-alt">{activePhoto.alt}</span>
              </figcaption>
            </figure>
            <button className="lightbox-nav lightbox-next" type="button" aria-label="Próxima imagem" onClick={() => setLightboxIndex((i) => (i === null ? 0 : (i + 1) % filtered.length))}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>
        </div>
      )}
    </>
  );
}