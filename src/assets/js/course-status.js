// Courses: once a course's last day (data-end-date) lies before today (Berlin
// time), show it as "Vergangen" and move it below the current ones; on the
// homepage, show the next open course instead. The build already does this
// (chronological / openCourses in eleventy.config.js); this repeats it in the
// browser so the pages stay correct between deploys.
// Must load before load-more.js, which collects the past items on start.
(function () {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(new Date());
  const isOver = (element) => Boolean(element.dataset.endDate) && element.dataset.endDate < today;

  document.querySelectorAll("[data-course-timeline]").forEach((timeline) => {
    // Ascending by date, so each newly past course lands above the older ones.
    timeline.querySelectorAll("[data-course-item]:not([data-load-more-item])").forEach((item) => {
      if (!isOver(item)) {
        return;
      }
      const card = item.querySelector(".course-preview-card");
      card.classList.remove("course-preview-card--offen", "course-preview-card--demnaechst", "course-preview-card--ausgebucht");
      card.classList.add("course-preview-card--vergangen");
      card.querySelector(".course-preview-card__badge").textContent = "Vergangen";

      // Nothing to book anymore: drop costs and application from the modal.
      const modal = document.getElementById(card.dataset.courseModalOpen || "");
      if (modal) {
        modal.querySelectorAll("[data-course-booking]").forEach((part) => part.remove());
        card.setAttribute("aria-label", card.getAttribute("aria-label").replace(" & Anmeldung", ""));
      }

      const target = timeline.querySelector("[data-load-more-item]") || timeline.querySelector("[data-load-more-button]");
      item.setAttribute("data-load-more-item", "");
      timeline.insertBefore(item, target);
    });
  });

  document.querySelectorAll("[data-next-course]").forEach((container) => {
    const cards = [...container.querySelectorAll("[data-next-course-card]")];
    const next = cards.find((card) => !isOver(card));
    cards.forEach((card) => {
      card.hidden = card !== next;
    });
  });
})();
