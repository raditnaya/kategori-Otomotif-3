/* ==========================================================================
   EVCharge — main.js
   Vanilla JavaScript (tanpa framework / library eksternal)
   Modul:
   1. Navbar mobile toggle
   2. Kalkulator simulasi hemat BBM vs Listrik
   3. Filter + pagination katalog EV
   4. Akordeon FAQ
   5. Pencarian & filter SPKLU
   6. Validasi form (kemitraan & kontak)
   7. Modal Detail Spesifikasi EV
   ========================================================================== */

(function () {
  "use strict";

  /* ----------------------------------------------------------------------
     1. NAVBAR MOBILE TOGGLE
     ---------------------------------------------------------------------- */
  function initNavbar() {
    const navbar = document.getElementById("navbar");
    const toggle = document.getElementById("navToggle");
    const menu = document.getElementById("navMenu");

    if (navbar) {
      const onScroll = () => {
        navbar.classList.toggle("is-scrolled", window.scrollY > 10);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }

    if (!toggle || !menu) return;

    const closeMenu = () => {
      menu.classList.remove("is-open");
      toggle.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
    };

    const openMenu = () => {
      menu.classList.add("is-open");
      toggle.classList.add("is-open");
      toggle.setAttribute("aria-expanded", "true");
    };

    toggle.addEventListener("click", function (e) {
      e.stopPropagation();
      if (menu.classList.contains("is-open")) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("click", function (e) {
      if (!menu.contains(e.target) && !toggle.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 960) closeMenu();
    });
  }

  /* ----------------------------------------------------------------------
     2. KALKULATOR HEMAT BBM vs LISTRIK
     ---------------------------------------------------------------------- */
  function initCalculator() {
    const kmInput = document.getElementById("calcKm");
    if (!kmInput) return;

    const fuelPriceInput = document.getElementById("calcFuelPrice");
    const fuelEffInput = document.getElementById("calcFuelEff");
    const tariffInput = document.getElementById("calcTariff");
    const evEffInput = document.getElementById("calcEvEff");

    const outBbm = document.getElementById("outBbm");
    const outEv = document.getElementById("outEv");
    const outCo2Bbm = document.getElementById("outCo2Bbm");
    const outCo2Ev = document.getElementById("outCo2Ev");
    const outSaving = document.getElementById("outSaving");
    const outSavingYear = document.getElementById("outSavingYear");
    const outCo2Saved = document.getElementById("outCo2Saved");

    const DAYS_PER_MONTH = 30;
    const CO2_PER_LITER_FUEL = 2.31;
    const CO2_PER_KWH_GRID = 0.85;

    const rupiah = new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    });

    const number = new Intl.NumberFormat("id-ID", {
      maximumFractionDigits: 1,
    });

    function parseValue(input, fallback) {
      const v = parseFloat(input.value);
      return isNaN(v) || v <= 0 ? fallback : v;
    }

    function calculate() {
      const kmPerDay = parseValue(kmInput, 1);
      const fuelPrice = parseValue(fuelPriceInput, 1);
      const fuelEff = parseValue(fuelEffInput, 1);
      const tariff = parseValue(tariffInput, 1);
      const evEff = parseValue(evEffInput, 1);

      const kmPerMonth = kmPerDay * DAYS_PER_MONTH;

      const litersUsed = kmPerMonth / fuelEff;
      const kwhUsed = kmPerMonth / evEff;

      const bbmCost = litersUsed * fuelPrice;
      const evCost = kwhUsed * tariff;
      const saving = bbmCost - evCost;

      const co2Bbm = litersUsed * CO2_PER_LITER_FUEL;
      const co2Ev = kwhUsed * CO2_PER_KWH_GRID;
      const co2Saved = co2Bbm - co2Ev;

      if (outBbm) outBbm.textContent = rupiah.format(Math.round(bbmCost));
      if (outEv) outEv.textContent = rupiah.format(Math.round(evCost));
      if (outCo2Bbm) outCo2Bbm.textContent = number.format(co2Bbm) + " kg";
      if (outCo2Ev) outCo2Ev.textContent = number.format(co2Ev) + " kg";

      if (outSaving) {
        if (saving >= 0) {
          outSaving.textContent = rupiah.format(Math.round(saving));
        } else {
          outSaving.textContent = "-" + rupiah.format(Math.round(Math.abs(saving)));
        }
      }

      if (outSavingYear) {
        outSavingYear.textContent = "Setara " + rupiah.format(Math.round(Math.abs(saving) * 12)) + " per tahun";
      }

      if (outCo2Saved) {
        outCo2Saved.textContent = number.format(Math.max(co2Saved, 0)) + " kg";
      }
    }

    [kmInput, fuelPriceInput, fuelEffInput, tariffInput, evEffInput].forEach(function (el) {
      if (!el) return;
      el.addEventListener("input", calculate);
      el.addEventListener("change", calculate);
    });

    calculate();
  }

  /* ----------------------------------------------------------------------
     3. FILTER + PAGINATION KATALOG EV
     ---------------------------------------------------------------------- */
  function initCatalogFilter() {
    const grid = document.getElementById("evGrid");
    if (!grid) return;

    const cards = Array.prototype.slice.call(grid.querySelectorAll(".ev-card"));
    const typeSelect = document.getElementById("filterType");
    const portSelect = document.getElementById("filterPort");
    const rangeSelect = document.getElementById("filterRange");
    const priceSelect = document.getElementById("filterPrice");
    const resetBtn = document.getElementById("filterReset");
    const countEl = document.getElementById("evCount");
    const pager = document.getElementById("evPagination");
    const emptyEl = document.getElementById("evEmpty");

    if (!typeSelect || !portSelect || !rangeSelect || !priceSelect) return;

    const PER_PAGE = 6;
    let currentPage = 1;

    function matchesPrice(price, filter) {
      switch (filter) {
        case "under100":
          return price < 100;
        case "100-500":
          return price >= 100 && price <= 500;
        case "500-1000":
          return price > 500 && price <= 1000;
        case "above1000":
          return price > 1000;
        default:
          return true;
      }
    }

    function matches(card) {
      const type = typeSelect.value;
      const port = portSelect.value;
      const range = rangeSelect.value;
      const price = priceSelect.value;

      if (type !== "all" && card.dataset.type !== type) return false;
      if (port !== "all" && card.dataset.port !== port) return false;
      if (range !== "all" && Number(card.dataset.range) < Number(range)) return false;
      if (!matchesPrice(Number(card.dataset.price), price)) return false;

      return true;
    }

    function buildPagination(totalPages) {
      if (!pager) return;
      pager.innerHTML = "";
      if (totalPages <= 1) return;

      const makeBtn = function (label, page, disabled, isActive, ariaLabel) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "page-btn" + (isActive ? " is-active" : "");
        btn.textContent = label;
        btn.disabled = !!disabled;
        if (ariaLabel) btn.setAttribute("aria-label", ariaLabel);
        if (isActive) btn.setAttribute("aria-current", "page");
        btn.addEventListener("click", function () {
          currentPage = page;
          render();
          const section = document.getElementById("evGrid");
          if (section) {
            window.scrollTo({
              top: section.getBoundingClientRect().top + window.scrollY - 120,
              behavior: "smooth",
            });
          }
        });
        return btn;
      };

      pager.appendChild(makeBtn("‹", currentPage - 1, currentPage === 1, false, "Halaman sebelumnya"));

      for (let i = 1; i <= totalPages; i++) {
        pager.appendChild(makeBtn(String(i), i, false, i === currentPage, "Halaman " + i));
      }

      pager.appendChild(makeBtn("›", currentPage + 1, currentPage === totalPages, false, "Halaman berikutnya"));
    }

    function render() {
      const filtered = cards.filter(matches);
      const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));

      if (currentPage > totalPages) currentPage = totalPages;

      const start = (currentPage - 1) * PER_PAGE;
      const visible = filtered.slice(start, start + PER_PAGE);

      cards.forEach(function (card) {
        card.classList.add("is-hidden");
      });

      visible.forEach(function (card) {
        card.classList.remove("is-hidden");
      });

      if (countEl) {
        countEl.textContent = filtered.length === 0 ? "Tidak ada model yang cocok" : "Menampilkan " + visible.length + " dari " + filtered.length + " model";
      }

      if (emptyEl) {
        emptyEl.classList.toggle("is-visible", filtered.length === 0);
      }

      buildPagination(totalPages);
    }

    [typeSelect, portSelect, rangeSelect, priceSelect].forEach(function (select) {
      select.addEventListener("change", function () {
        currentPage = 1;
        render();
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        typeSelect.value = "all";
        portSelect.value = "all";
        rangeSelect.value = "all";
        priceSelect.value = "all";
        currentPage = 1;
        render();
      });
    }

    render();
  }

  /* ----------------------------------------------------------------------
     4. AKORDEON FAQ
     ---------------------------------------------------------------------- */
  function initAccordion() {
    const accordions = document.querySelectorAll(".accordion");
    if (!accordions.length) return;

    accordions.forEach(function (accordion) {
      const items = accordion.querySelectorAll(".acc-item");

      items.forEach(function (item) {
        const header = item.querySelector(".acc-header");
        const panel = item.querySelector(".acc-panel");
        if (!header || !panel) return;

        header.addEventListener("click", function () {
          const isOpen = item.classList.contains("is-open");

          items.forEach(function (other) {
            other.classList.remove("is-open");
            const otherPanel = other.querySelector(".acc-panel");
            const otherHeader = other.querySelector(".acc-header");
            if (otherPanel) otherPanel.style.maxHeight = null;
            if (otherHeader) otherHeader.setAttribute("aria-expanded", "false");
          });

          if (!isOpen) {
            item.classList.add("is-open");
            panel.style.maxHeight = panel.scrollHeight + "px";
            header.setAttribute("aria-expanded", "true");
          }
        });
      });
    });

    window.addEventListener("resize", function () {
      document.querySelectorAll(".acc-item.is-open .acc-panel").forEach(function (panel) {
        panel.style.maxHeight = panel.scrollHeight + "px";
      });
    });
  }

  /* ----------------------------------------------------------------------
     5. PENCARIAN & FILTER SPKLU
     ---------------------------------------------------------------------- */
  function initSpkluSearch() {
    const searchInput = document.getElementById("spkluSearch");
    if (!searchInput) return;

    const chips = document.querySelectorAll("[data-charger-filter]");
    const cards = document.querySelectorAll(".spklu-card");
    const countEl = document.getElementById("spkluCount");
    const emptyEl = document.getElementById("spkluEmpty");

    let activeType = "all";

    function apply() {
      const query = searchInput.value.trim().toLowerCase();
      let shown = 0;

      cards.forEach(function (card) {
        const searchable = (card.dataset.search || "").toLowerCase();
        const matchType = activeType === "all" || card.dataset.charger === activeType;
        const matchText = query === "" || searchable.indexOf(query) !== -1;
        const visible = matchType && matchText;

        card.classList.toggle("is-hidden", !visible);
        if (visible) shown++;
      });

      if (countEl) {
        countEl.textContent = shown === 0 ? "Tidak ada stasiun yang cocok" : "Menampilkan " + shown + " stasiun ditemukan";
      }

      if (emptyEl) {
        emptyEl.classList.toggle("is-visible", shown === 0);
      }
    }

    searchInput.addEventListener("input", apply);

    chips.forEach(function (chip) {
      chip.addEventListener("click", function () {
        chips.forEach(function (c) {
          c.classList.remove("is-active");
        });
        chip.classList.add("is-active");
        activeType = chip.dataset.chargerFilter;
        apply();
      });
    });

    apply();
  }

  /* ----------------------------------------------------------------------
     6. VALIDASI FORMULIR
     ---------------------------------------------------------------------- */
  function initForms() {
    const forms = [
      { formId: "partnerForm", alertId: "partnerAlert" },
      { formId: "contactForm", alertId: "contactAlert" },
    ];

    forms.forEach(function (config) {
      const form = document.getElementById(config.formId);
      const alertEl = document.getElementById(config.alertId);
      if (!form) return;

      form.addEventListener("submit", function (e) {
        e.preventDefault();

        if (!form.checkValidity()) {
          form.reportValidity();
          return;
        }

        if (alertEl) {
          alertEl.classList.add("is-visible");
          alertEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }

        form.reset();

        window.setTimeout(function () {
          if (alertEl) alertEl.classList.remove("is-visible");
        }, 8000);
      });
    });
  }

  /* ----------------------------------------------------------------------
     7. MODAL DETAIL SPESIFIKASI EV
     ---------------------------------------------------------------------- */
  function initEvModal() {
    const modal = document.getElementById("evModal");
    if (!modal) return;

    const content = document.getElementById("evModalContent");
    if (!content) return;

    const closeModal = function () {
      modal.hidden = true;
      document.body.classList.remove("modal-open");
    };

    const openModal = function (card) {
      const img = card.querySelector(".ev-card__photo");
      const typeEl = card.querySelector(".ev-card__type");
      const titleEl = card.querySelector(".ev-card__title");
      const specs = card.querySelectorAll(".spec-list .spec");
      const priceEl = card.querySelector(".ev-card__price strong");

      const specsHtml = Array.prototype.map
        .call(specs, function (spec) {
          const label = spec.querySelector(".spec__label");
          const value = spec.querySelector(".spec__value");
          return '<div class="modal-ev__row">' + '<div class="spec__label">' + (label ? label.textContent.trim() : "") + "</div>" + '<div class="spec__value">' + (value ? value.textContent.trim() : "") + "</div>" + "</div>";
        })
        .join("");

      const imgHtml = img && img.src ? '<img src="' + img.src + '" alt="' + (titleEl ? titleEl.textContent : "") + '" class="modal-ev__img" />' : "";

      content.innerHTML =
        imgHtml +
        '<span class="modal-ev__type">' +
        (typeEl ? typeEl.textContent : "") +
        "</span>" +
        '<h2 class="modal-ev__title" id="evModalTitle">' +
        (titleEl ? titleEl.textContent : "") +
        "</h2>" +
        '<div class="modal-ev__grid">' +
        specsHtml +
        "</div>" +
        '<div class="modal-ev__price">' +
        "<div>" +
        '<div class="spec__label">Harga OTR</div>' +
        "<strong>" +
        (priceEl ? priceEl.textContent : "—") +
        "</strong>" +
        "</div>" +
        "</div>" +
        '<div class="modal-ev__actions">' +
        '<a href="kalkulator-edukasi.html" class="btn btn--primary">Simulasi Hemat</a>' +
        '<button type="button" class="btn btn--outline" data-modal-close>Tutup</button>' +
        "</div>";

      content.querySelectorAll("[data-modal-close]").forEach(function (btn) {
        btn.addEventListener("click", closeModal);
      });

      modal.hidden = false;
      document.body.classList.add("modal-open");

      const closeBtn = modal.querySelector(".modal__close");
      if (closeBtn) closeBtn.focus();
    };

    document.querySelectorAll(".js-detail-btn").forEach(function (btn) {
      btn.addEventListener("click", function (e) {
        e.preventDefault();
        const card = btn.closest(".ev-card");
        if (card) openModal(card);
      });
    });

    modal.querySelectorAll("[data-modal-close]").forEach(function (el) {
      el.addEventListener("click", closeModal);
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });
  }

  /* ----------------------------------------------------------------------
     BOOTSTRAP
     ---------------------------------------------------------------------- */
  document.addEventListener("DOMContentLoaded", function () {
    initNavbar();
    initCalculator();
    initCatalogFilter();
    initAccordion();
    initSpkluSearch();
    initForms();
    initEvModal();
  });
})();
