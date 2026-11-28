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
  // CALENDARIO POSTAL INTERACTIVO (ingreso / salida sincronizado con WhatsApp)
  // ========================================================================
  const calDaysEl = document.getElementById("calDays");
  const calMonthLabel = document.getElementById("calMonthLabel");
  const calPrev = document.getElementById("calPrev");
  const calNext = document.getElementById("calNext");
  const calHint = document.getElementById("calHint");
  const calClear = document.getElementById("calClear");
  const fCheckin = document.getElementById("fCheckin");
  const fCheckout = document.getElementById("fCheckout");

  const MONTHS = [
    "Enero", "Febrero", "Marzo", "Abril", "Mayo", "Junio",
    "Julio", "Agosto", "Septiembre", "Octubre", "Noviembre", "Diciembre"
  ];

  if (calDaysEl && calMonthLabel) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    let viewYear = today.getFullYear();
    let viewMonth = today.getMonth();
    let startDate = null;
    let endDate = null;

    const fmtIso = (d) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    const fmtHuman = (d) =>
      `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`;

    const syncInputs = () => {
      if (fCheckin) fCheckin.value = startDate ? fmtHuman(startDate) + " " + startDate.getFullYear() : "";
      if (fCheckout) fCheckout.value = endDate ? fmtHuman(endDate) + " " + endDate.getFullYear() : "";
      if (calHint) {
        if (startDate && endDate) {
          calHint.textContent = `${fmtHuman(startDate)} → ${fmtHuman(endDate)}`;
        } else if (startDate) {
          calHint.textContent = `Ingreso: ${fmtHuman(startDate)} · elegí salida`;
        } else {
          calHint.textContent = "tocá ingreso y salida en el calendario";
        }
      }
    };

    const renderCal = () => {
      calMonthLabel.textContent = `${MONTHS[viewMonth]} ${viewYear}`;
      calDaysEl.innerHTML = "";

      const firstDay = new Date(viewYear, viewMonth, 1);
      // Lunes = 0 ... Domingo = 6
      const startOffset = (firstDay.getDay() + 6) % 7;
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

      for (let i = 0; i < startOffset; i++) {
        const empty = document.createElement("button");
        empty.type = "button";
        empty.className = "cal-day empty";
        empty.disabled = true;
        calDaysEl.appendChild(empty);
      }

      for (let day = 1; day <= daysInMonth; day++) {
        const d = new Date(viewYear, viewMonth, day);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cal-day";
        btn.innerHTML = `<span>${day}</span>`;
        btn.dataset.date = fmtIso(d);

        if (d < today) {
          btn.disabled = true;
        } else {
          const isStart = startDate && d.getTime() === startDate.getTime();
          const isEnd = endDate && d.getTime() === endDate.getTime();
          const inRange = startDate && endDate && d > startDate && d < endDate;
          if (isStart || isEnd) btn.classList.add("selected");
          if (inRange) btn.classList.add("in-range");

          btn.addEventListener("click", () => {
            if (!startDate || (startDate && endDate)) {
              startDate = d;
              endDate = null;
            } else if (d < startDate) {
              startDate = d;
            } else if (d.getTime() === startDate.getTime()) {
              endDate = null;
            } else {
              endDate = d;
            }
            syncInputs();
            renderCal();
          });
        }
        calDaysEl.appendChild(btn);
      }
    };

    calPrev?.addEventListener("click", () => {
      viewMonth--;
      if (viewMonth < 0) { viewMonth = 11; viewYear--; }
      renderCal();
    });
    calNext?.addEventListener("click", () => {
      viewMonth++;
      if (viewMonth > 11) { viewMonth = 0; viewYear++; }
      renderCal();
    });
    calClear?.addEventListener("click", () => {
      startDate = null;
      endDate = null;
      syncInputs();
      renderCal();
    });

    renderCal();
    syncInputs();
  }

  // Formulario -> abre WhatsApp con mensaje prearmado al 0351 258-0044
  const bookingForm = document.getElementById("bookingForm");
  if (bookingForm) {
    bookingForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = document.getElementById("fName")?.value.trim() || "";
      const guests = document.getElementById("fGuests")?.value || "";
      const checkin = document.getElementById("fCheckin")?.value || "";
      const checkout = document.getElementById("fCheckout")?.value || "";
      const message = document.getElementById("fMessage")?.value.trim() || "";

      const lines = [
        `Hola! Soy ${name}. Quisiera consultar disponibilidad en Cabañas Alma de Montaña.`,
        `• Huéspedes: ${guests}`,
      ];
      if (checkin) lines.push(`• Ingreso: ${checkin}`);
      if (checkout) lines.push(`• Salida: ${checkout}`);
      if (message) lines.push(`• Consulta: ${message}`);

      const url = `https://wa.me/5493512580044?text=${encodeURIComponent(lines.join("\n"))}`;
      window.open(url, "_blank", "noopener,noreferrer");
    });
  }
});
