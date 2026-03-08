import './style.css';

const html = document.documentElement;
const canvas = document.getElementById("hero-lightpass");
const context = canvas.getContext("2d");
const navbar = document.getElementById("navbar");

// There are 232 frames in total
const frameCount = 232;
const currentFrame = index => (
  `/frames/ezgif-frame-${index.toString().padStart(3, '0')}.jpg`
);

const images = [];

// Preload images into memory for zero lag
const preloadImages = () => {
  for (let i = 1; i <= frameCount; i++) {
    const img = new Image();
    img.src = currentFrame(i);
    images.push(img);
  }
};

preloadImages();

canvas.width = 1920;
canvas.height = 1080;

// Wait for the first image to load then draw it
images[0].onload = function () {
  context.drawImage(images[0], 0, 0, canvas.width, canvas.height);
};

// If the image is somehow already cached and loads instantly
if (images[0].complete) {
  context.drawImage(images[0], 0, 0, canvas.width, canvas.height);
}

function updateImage(index) {
  const img = images[index - 1];
  if (img && img.complete) {
    context.drawImage(img, 0, 0, canvas.width, canvas.height);
  }
}

// Ensure the first frame renders correctly if user is already scrolled down on refresh
setTimeout(() => updateAnimation(window.scrollY), 100);

// Handle Scroll Animation using requestAnimationFrame
let latestScrollY = 0;
let ticking = false;

window.addEventListener('scroll', () => {
  latestScrollY = window.scrollY;

  if (!ticking) {
    window.requestAnimationFrame(() => {
      updateAnimation(latestScrollY);
      ticking = false;
    });
    ticking = true;
  }
});

const heroSection = document.getElementById("hero");
const steps = document.querySelectorAll(".step");

function updateAnimation(scrollY) {
  // 1. Calculate scroll progress inside the hero section
  const heroRect = heroSection.getBoundingClientRect();
  const heroTop = heroRect.top + scrollY; // absolute top of hero section
  const heroHeight = heroRect.height;
  const maxScroll = heroHeight - window.innerHeight;

  let scrollFraction = (scrollY - heroTop) / maxScroll;
  // Clamp between 0 and 1
  scrollFraction = Math.max(0, Math.min(1, scrollFraction));

  // 2. Play video frames based on this fraction
  const frameIndex = Math.min(
    frameCount - 1,
    Math.ceil(scrollFraction * frameCount)
  );
  const safeIndex = Math.max(1, frameIndex + 1);
  requestAnimationFrame(() => updateImage(safeIndex));

  // 3. Update Text Steps (divide by number of steps)
  const numSteps = steps.length;
  const stepFraction = 1 / numSteps;

  steps.forEach((step, index) => {
    // The range for this step being fully visible
    const stepStart = index * stepFraction;
    const stepEnd = (index + 1) * stepFraction;
    const stepMiddle = (stepStart + stepEnd) / 2;

    // Calculate a simple distance from the middle of its active range to fade in/out
    const dist = Math.abs(scrollFraction - stepMiddle);
    const range = stepFraction * 0.8; // widen the fade range so they appear earlier and stay longer

    let opacity = 1 - (dist / range);
    opacity = Math.max(0, Math.min(1, Math.pow(opacity, 1.5))); // smooth ease-in-out curve

    step.style.opacity = opacity;

    if (opacity > 0) {
      if (index === 0) {
        // First step stays centered
        step.style.transform = `translate(-50%, -50%)`;
      } else {
        // Side steps slide in
        const isEven = index % 2 === 0;
        const xOffset = isEven ? -20 * (1 - opacity) : 20 * (1 - opacity);
        step.style.transform = `translate(${xOffset}%, -50%)`;
      }
      step.style.pointerEvents = 'auto';
    } else {
      step.style.pointerEvents = 'none';
      if (index === 0) {
        step.style.transform = `translate(-50%, -50%)`;
      } else {
        step.style.transform = `translate(0, -50%)`;
      }
    }
  });

  // 4. Also handle Navbar background
  if (scrollY > 50) {
    navbar.style.background = 'rgba(12, 8, 6, 0.9)';
    navbar.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.5)';
  } else {
    navbar.style.background = 'rgba(12, 8, 6, 0.4)';
    navbar.style.boxShadow = 'none';
  }

  // 5. Normal text section animations based on scroll
  const sections = document.querySelectorAll('.scroll-section .section-content');
  sections.forEach((section) => {
    const rect = section.getBoundingClientRect();
    const windowHeight = window.innerHeight;
    // Reveal when top of element is slightly below viewport bottom
    if (rect.top <= windowHeight * 0.85) {
      if (section.style.animationPlayState === 'paused') {
        section.style.animationPlayState = 'running';
      }
      section.style.opacity = '1';
      section.style.transform = 'translateY(0)';
    }
  });
}

// Initial setup
const contentSections = document.querySelectorAll('.scroll-section .section-content');
contentSections.forEach(s => {
  s.style.opacity = '0';
  s.style.transform = 'translateY(30px)';
  s.style.transition = 'all 0.8s ease-out';
});

preloadImages();
