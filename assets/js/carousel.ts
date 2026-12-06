const secondsPerPhoto = 5;

function found<T>(element: T | null | undefined, what: string): T {
  if (element === null || element === undefined) {
    throw new Error(`The carousel has no ${what}`);
  }
  return element;
}

function showCarousel(carousel: HTMLElement): void {
  const find = <T extends Element>(selector: string): T => found(carousel.querySelector<T>(selector), selector);
  const track = find<HTMLElement>(".carousel-slides");
  const slides = [...track.querySelectorAll<HTMLElement>(".carousel-slide")];
  const pauseButton = find<HTMLButtonElement>("[data-carousel-pause]");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let current = 0;
  let slideshow: ReturnType<typeof setInterval> | undefined;

  function scrollLeftShowing(slide: HTMLElement): number {
    return slide.offsetLeft - (track.clientWidth - slide.clientWidth) / 2;
  }

  function markShowing(index: number): HTMLElement {
    found(slides[current], "current photo").removeAttribute("aria-current");
    current = (index + slides.length) % slides.length;
    const slide = found(slides[current], `photo ${current + 1}`);
    slide.setAttribute("aria-current", "true");
    return slide;
  }

  function show(index: number): void {
    track.scrollTo({ left: scrollLeftShowing(markShowing(index)), behavior: reducedMotion ? "instant" : "smooth" });
  }

  function navigate(index: number): void {
    show(index);
    restartSlideshow();
  }

  function photoShowing(): number {
    const distances = slides.map((slide) => Math.abs(scrollLeftShowing(slide) - track.scrollLeft));
    return distances.indexOf(Math.min(...distances));
  }

  function followScroll(): void {
    const showing = photoShowing();
    if (showing === current) return;
    markShowing(showing);
    restartSlideshow();
  }

  function pause(): void {
    clearInterval(slideshow);
    slideshow = undefined;
    pauseButton.textContent = "Play slideshow";
  }

  function restartSlideshow(): void {
    if (slideshow === undefined) return;
    clearInterval(slideshow);
    play();
  }

  function play(): void {
    slideshow = setInterval(() => show(current + 1), secondsPerPhoto * 1000);
    pauseButton.textContent = "Pause slideshow";
  }

  find("[data-carousel-previous]").addEventListener("click", () => navigate(current - 1));
  find("[data-carousel-next]").addEventListener("click", () => navigate(current + 1));
  track.addEventListener("scrollend", followScroll);
  pauseButton.addEventListener("click", () => (slideshow === undefined ? play() : pause()));
  carousel.querySelectorAll<HTMLAnchorElement>(".carousel-thumbnails a").forEach((link, index) =>
    link.addEventListener("click", (event) => {
      event.preventDefault();
      navigate(index);
    }),
  );
  find<HTMLElement>(".carousel-controls").hidden = false;
  carousel.classList.add("carousel-shown");
  show(0);
  if (reducedMotion) {
    pause();
  } else {
    play();
  }
}

document.querySelectorAll<HTMLElement>("[data-carousel]").forEach(showCarousel);
