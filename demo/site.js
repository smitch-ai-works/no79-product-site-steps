const motion = matchMedia("(prefers-reduced-motion: reduce)");
const stage = document.querySelector(".stage");
const hero = document.querySelector(".hero");
const intro = document.querySelector(".intro");
const photo = document.querySelector(".fallback");
const box = document.querySelector(".product-image");
const tagline = document.querySelector(".tagline");
const canvas = document.querySelector("#product-view");
const mode = new URLSearchParams(location.search);

if (mode.get("layout") === "desktop") document.body.classList.add("fixed-desktop");

let scene, product, renderer, camera;
let progress = 0;
let renderedSize = "";
let ready = false;

async function initializeProduct() {
  // A direct file can use the same image with CSS. WebGL textures load over HTTP.
  if (location.protocol !== "file:" && window.AER_THREE) {
    const THREE = window.AER_THREE;
    try {
      renderer = new THREE.WebGLRenderer({canvas, alpha: true, antialias: true});
      renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(31, 1, .1, 300);
      camera.position.z = 7.2;
      const texture = await new THREE.TextureLoader().loadAsync(photo.src);
      texture.colorSpace = THREE.SRGBColorSpace;
      const ratio = texture.image.width / texture.image.height;
      product = new THREE.Mesh(
        new THREE.PlaneGeometry(3.6 * ratio, 3.6),
        new THREE.MeshBasicMaterial({map: texture, transparent: true, depthWrite: false, side: THREE.DoubleSide})
      );
      scene.add(product);
      document.body.classList.add("webgl-ready");
    } catch {
      renderer = null;
    }
  }
  ready = true;
  render();
}

function render() {
  const fraction = motion.matches ? 0 : progress;
  const pace = mode.get("rotation") === "original" ? fraction : (fraction ** 1.26) * .75;
  const revealStart = mode.get("title") === "early" ? .10 : .52;
  const reveal = Math.max(0, Math.min(1, (fraction - revealStart) * 5));
  stage.style.setProperty("--hero-tone", String(pace));
  tagline.style.opacity = motion.matches ? "1" : String(reveal);
  intro.style.opacity = String(1 - .25 * Math.max(0, (fraction - .81) / .19));

  if (!renderer || !product) return;
  const width = box.clientWidth;
  const height = box.clientHeight;
  const size = `${width}:${height}`;
  if (renderedSize !== size && height) {
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.fov = width < height ? 37 : 31;
    camera.updateProjectionMatrix();
    renderedSize = size;
  }
  product.scale.setScalar(Math.min(1, camera.aspect * 1.33) * (.90 + .24 * pace));
  product.position.x = .34 * Math.sin(pace * Math.PI) - .14 * pace;
  product.position.y = -.01 + .29 * Math.sin(pace * Math.PI);
  product.rotation.set(-.034 - .19 * pace, -.21 + .72 * pace, -.13 + .28 * pace);
  renderer.render(scene, camera);
}

function update(value) {
  progress = value;
  render();
}

function measureScroll() {
  const distance = Math.max(1, hero.clientHeight - innerHeight);
  const offset = hero.getBoundingClientRect().top;
  update(Math.max(0, Math.min(1, -offset / distance)));
}

if (window.gsap && window.ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.create({trigger: hero, start: "top top", end: "bottom bottom", onUpdate: (event) => update(event.progress)});
} else {
  addEventListener("scroll", measureScroll, {passive: true});
}
addEventListener("resize", render);
motion.addEventListener("change", measureScroll);
window.reelCapture = {
  ready: () => ready,
  apply: () => {
    window.ScrollTrigger?.update();
    measureScroll();
    return {progress, webgl: Boolean(renderer && product)};
  },
};
initializeProduct();
