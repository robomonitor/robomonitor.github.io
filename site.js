const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

// Pause each group together so the two sides of a comparison stay aligned.
for (const group of document.querySelectorAll(".media-group")) {
  const videos = group.querySelectorAll("video");
  const toggle = document.createElement("button");
  toggle.className = "toggle";
  let paused = reducedMotion.matches;
  let visible = false;

  function refresh() {
    const label = paused ? "Play clips" : "Pause clips";
    toggle.setAttribute("aria-label", label);
    toggle.title = label;
    const path = paused ? "M6 4L20 12L6 20Z" : "M6 5H9V19H6ZM15 5H18V19H15Z";
    toggle.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`;

    for (const video of videos) {
      if (paused || !visible || video.closest("[hidden]")) {
        video.pause();
      } else {
        video.play().catch(error => {
          if (error.name === "NotAllowedError") {
            paused = true;
            refresh();
          } else if (error.name !== "AbortError") {
            console.error(error);
          }
        });
      }
    }
  }

  toggle.onclick = () => {
    paused = !paused;
    refresh();
  };
  function placeToggle() {
    const pair = group.querySelector(".pair:not([hidden])");
    (pair?.lastElementChild ?? group).append(toggle);
  }
  const choices = group.querySelectorAll(".choices button");
  for (const choice of choices) {
    choice.onclick = () => {
      for (const button of choices) {
        const selected = button === choice;
        button.setAttribute("aria-pressed", selected);
        document.getElementById(button.getAttribute("aria-controls")).hidden = !selected;
      }
      placeToggle();
      refresh();
    };
  }
  // Reflow the eight clips into two columns on narrow screens.
  if (group.id === "fine-tuning") {
    const narrow = window.matchMedia("(max-width: 680px)");
    function selectMontage() {
      const name = narrow.matches ? "fine-tuning-mobile" : "fine-tuning";
      videos[0].poster = `media/${name}.webp`;
      videos[0].src = `media/${name}.mp4`;
      refresh();
    }
    if (narrow.matches) selectMontage();
    narrow.addEventListener("change", selectMontage);
  }

  placeToggle();
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  });
  observer.observe(group);
}

const copy = document.querySelector("#copy");
copy.onclick = async () => {
  const citation = document.querySelector("#bibtex code");
  const label = copy.querySelector("span");
  try {
    await navigator.clipboard.writeText(citation.textContent);
    label.textContent = "Copied";
  } catch {
    window.getSelection().selectAllChildren(citation);
    label.textContent = "Selected for copying";
  }
  setTimeout(() => { label.textContent = "Copy"; }, 2500);
};
