document.addEventListener("DOMContentLoaded", () => {
  const header = document.querySelector(".site-header");
  const navLinks = document.querySelectorAll(".nav-link");
  const applyTriggers = document.querySelectorAll(".apply-trigger");
  const revealEls = document.querySelectorAll(".reveal-on-scroll");
  const yearEl = document.getElementById("currentYear");
  const form = document.getElementById("applyForm");
  const formMessage = document.getElementById("formMessage");
  const resumeInput = document.getElementById("resume");
  const resumeFileName = document.getElementById("resumeFileName");

  // Current year in footer
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // Header shrink on scroll
  const handleHeader = () => {
    if (window.scrollY > 24) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  };
  handleHeader();
  window.addEventListener("scroll", handleHeader, { passive: true });

  if (resumeInput && resumeFileName) {
    resumeInput.addEventListener("change", () => {
      if (resumeInput.files && resumeInput.files[0]) {
        resumeFileName.textContent = resumeInput.files[0].name;
      } else {
        resumeFileName.textContent = "No file chosen";
      }
    });
  }

  // Smooth scroll helper
  const smoothScrollTo = (targetSelector) => {
    const target = document.querySelector(targetSelector);
    if (!target) return;
    const rect = target.getBoundingClientRect();
    const offset = window.pageYOffset || document.documentElement.scrollTop;
    const headerOffset = header ? header.offsetHeight + 16 : 0;
    const targetY = rect.top + offset - headerOffset;

    window.scrollTo({
      top: targetY,
      behavior: "smooth",
    });
  };

  // Nav links smooth scroll
  navLinks.forEach((link) => {
    const href = link.getAttribute("href");
    if (href && href.startsWith("#")) {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        smoothScrollTo(href);
      });
    }
  });

  // Apply buttons smooth scroll to #apply
  applyTriggers.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const targetSelector = btn.getAttribute("data-scroll-target") || "#apply";
      smoothScrollTo(targetSelector);
    });
  });

  // IntersectionObserver for reveals
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("reveal");
            const headerParent = entry.target.closest(".section-header");
            if (headerParent) {
              headerParent.classList.add("revealed");
            }
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.15,
      }
    );

    revealEls.forEach((el) => observer.observe(el));
  } else {
    // Fallback
    revealEls.forEach((el) => el.classList.add("reveal"));
  }

  // Apply form validation
  if (form && formMessage) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      formMessage.textContent = "";
      formMessage.classList.remove("success", "error");

      const fullName = form.fullName.value.trim();
      const email = form.email.value.trim();
      const phone = form.phone.value.trim();
      const linkedin = form.linkedin.value.trim();
      const portfolio = form.portfolio.value.trim();
      const experience = form.experience.value.trim();
      const why = form.why.value.trim();

      const errors = [];

      if (!fullName) errors.push("Full Name is required.");
      if (!email) errors.push("Email is required.");
      if (!phone) errors.push("Phone is required.");
      if (!linkedin) {
        errors.push("LinkedIn profile URL is required.");
      } else {
        const validPrefix1 = "https://www.linkedin.com";
        const validPrefix2 = "https://linkedin.com";
        if (
          !linkedin.startsWith(validPrefix1) &&
          !linkedin.startsWith(validPrefix2)
        ) {
          errors.push(
            "LinkedIn URL must start with https://www.linkedin.com or https://linkedin.com."
          );
        }
      }
      if (!experience) errors.push("Please select your experience level.");
      if (!why) errors.push("Please tell us why you want this role.");

      if (portfolio && !isValidUrl(portfolio)) {
        errors.push("Portfolio / Website URL looks invalid.");
      }

      if (errors.length > 0) {
        formMessage.classList.add("error");
        formMessage.textContent = errors.join(" ");
        return;
      }

      try {
        const formData = new FormData();
        formData.append("fullName", fullName);
        formData.append("email", email);
        formData.append("phone", phone);
        formData.append("linkedin", linkedin);
        formData.append("portfolio", portfolio);
        formData.append("experience", experience);
        formData.append("why", why);

        if (form.resume && form.resume.files && form.resume.files[0]) {
          formData.append("resume", form.resume.files[0]);
        }

        const response = await fetch("http://localhost:5001/api/applications", {
          method: "POST",
          body: formData,
        });

        if (!response.ok) {
          const data = await response.json().catch(() => null);
          const message = data && data.message ? data.message : "Something went wrong while submitting your application.";
          formMessage.classList.add("error");
          formMessage.textContent = message;
          return;
        }

        formMessage.classList.add("success");
        formMessage.textContent =
          "Thank you! Your application has been received and stored. We’ll review it and get in touch if there’s a fit.";

        form.reset();

        setTimeout(() => {
          formMessage.textContent = "";
          formMessage.classList.remove("success");
        }, 7000);
      } catch (err) {
        formMessage.classList.add("error");
        formMessage.textContent =
          "Unable to submit your application right now. Please check your connection or try again later.";
      }
    });
  }

  function isValidUrl(value) {
    try {
      const url = new URL(value);
      return !!url.protocol && !!url.host;
    } catch {
      return false;
    }
  }
});
