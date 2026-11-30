// ==========================================================================
// ALMA DE MONTAÑA — INTERACCIONES EDITORIALES
// ==========================================================================

document.addEventListener("DOMContentLoaded", () => {
  // Año actual en footer
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // Header transparente -> sólido suave al hacer scroll
  const header = document.getElementById("siteHeader");
  const onScroll = () => {
    if (!header) return;
    header.classList.toggle("scrolled", window.scrollY > 40);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Menú mobile
  const navToggle = document.getElementById("navToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  if (navToggle && mobileMenu) {
    navToggle.addEventListener("click", () => {
      const open = mobileMenu.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
      mobileMenu.setAttribute("aria-hidden", String(!open));
    });
    mobileMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        mobileMenu.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
        mobileMenu.setAttribute("aria-hidden", "true");
      });
    });
  }

  // Aparición suave de secciones (IntersectionObserver)
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("visible"));
  }

  // Filtros de galería
  const filterBtns = document.querySelectorAll(".filter-btn");
  const galleryGrid = document.getElementById("galleryGrid");
  const galleryItems = [...document.querySelectorAll(".gallery-item")];

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterBtns.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");

      const filter = btn.dataset.filter;
      galleryGrid?.classList.toggle("filtered", filter !== "all");
      galleryItems.forEach((item) => {
        const match = filter === "all" || item.dataset.cat === filter;
        item.classList.toggle("hidden", !match);
      });
    });
  });

  // Lightbox para ver fotos en grande
  const lightbox = document.getElementById("lightbox");
  const lbImg = document.getElementById("lbImg");
  const lbCaption = document.getElementById("lbCaption");
  const lbClose = document.getElementById("lbClose");
  const lbPrev = document.getElementById("lbPrev");
  const lbNext = document.getElementById("lbNext");
  let visibleItems = [];
  let currentIndex = 0;

  const showLightbox = (index) => {
    visibleItems = galleryItems.filter((i) => !i.classList.contains("hidden"));
    if (!visibleItems.length) return;
    currentIndex = (index + visibleItems.length) % visibleItems.length;
    const item = visibleItems[currentIndex];
    const img = item.querySelector("img");
    const cap = item.querySelector("figcaption");
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCaption.textContent = cap ? cap.textContent : img.alt;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  };

  const closeLightbox = () => {
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  };

  galleryItems.forEach((item) => {
    item.addEventListener("click", () => {
      const vis = galleryItems.filter((i) => !i.classList.contains("hidden"));
      showLightbox(vis.indexOf(item));
    });
  });

  lbClose?.addEventListener("click", closeLightbox);
  lbPrev?.addEventListener("click", () => showLightbox(currentIndex - 1));
  lbNext?.addEventListener("click", () => showLightbox(currentIndex + 1));
  lightbox?.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (!lightbox?.classList.contains("open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") showLightbox(currentIndex - 1);
    if (e.key === "ArrowRight") showLightbox(currentIndex + 1);
  });

  // ========================================================================
  // SELECTOR SIMPLE DE FECHAS + ENVÍO DIRECTO POR WHATSAPP (0351 258-0044)
  // ========================================================================
  const fCheckin = document.getElementById("fCheckin");
  const fCheckout = document.getElementById("fCheckout");

  const today = new Date();
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

  if (fCheckin) {
    fCheckin.min = todayIso;
    fCheckin.addEventListener("change", () => {
      if (fCheckout) {
        fCheckout.min = fCheckin.value || todayIso;
        if (fCheckout.value && fCheckout.value < fCheckin.value) {
          fCheckout.value = "";
        }
      }
    });
  }
  if (fCheckout) {
    fCheckout.min = todayIso;
  }

  const fmtDateAr = (iso) => {
    if (!iso) return "";
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  };

  // Formulario -> abre WhatsApp con mensaje prearmado al 0351 258-0044
  const bookingForm = document.getElementById("bookingForm");
  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("fName")?.value.trim() || "";
      const guests = document.getElementById("fGuests")?.value || "";
      const checkin = fmtDateAr(fCheckin?.value || "");
      const checkout = fmtDateAr(fCheckout?.value || "");
      const message = document.getElementById("fMessage")?.value.trim() || "";

      const lines = [
        `Hola! Soy ${name}. Quisiera consultar disponibilidad en Cabañas Alma de Montaña.`,
        `• Huéspedes: ${guests}`,
      ];
      if (checkin && checkout) {
        lines.push(`• Fechas: del ${checkin} al ${checkout}`);
      } else {
        if (checkin) lines.push(`• Ingreso: ${checkin}`);
        if (checkout) lines.push(`• Salida: ${checkout}`);
      }
      if (message) lines.push(`• Consulta: ${message}`);

      const url = `https://wa.me/5493512580044?text=${encodeURIComponent(lines.join("\n"))}`;
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }
});
