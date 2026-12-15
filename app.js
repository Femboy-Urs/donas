
/* ============================================
   DONAS — APP.JS
   Versión completa y corregida
============================================ */


/* ============================================
   1. CONFIGURACIÓN
============================================ */

const CONFIG = {
  MODEL_PATH: "./assets/donut-shop.glb",
  WHATSAPP_NUMBER: "593999999999",
  MODEL_SIZE: 4.2,
  CAMERA_PADDING: 1.4
};


/* ============================================
   2. UTILIDADES
============================================ */

const $ = (selector, parent = document) =>
  parent.querySelector(selector);

const $$ = (selector, parent = document) =>
  [...parent.querySelectorAll(selector)];

const money = value =>
  `$${Number(value).toFixed(2)}`;

const escapeHTML = value =>
  String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);

function refreshIcons() {
  window.lucide?.createIcons?.();
}


/* ============================================
   3. NAVEGACIÓN
============================================ */

const menuToggle = $(".menu-toggle");
const mainNav = $(".main-nav");
const navLinks = $$(".nav-link");

function closeMobileMenu() {
  mainNav?.classList.remove("open");

  menuToggle?.setAttribute("aria-expanded", "false");

  if (menuToggle) {
    menuToggle.innerHTML = '<i data-lucide="menu"></i>';
  }

  document.body.classList.remove("menu-open");

  refreshIcons();
}

menuToggle?.addEventListener("click", () => {
  const opened = mainNav.classList.toggle("open");

  menuToggle.setAttribute("aria-expanded", String(opened));

  menuToggle.innerHTML = opened
    ? '<i data-lucide="x"></i>'
    : '<i data-lucide="menu"></i>';

  document.body.classList.toggle("menu-open", opened);

  refreshIcons();
});

$$(".main-nav a").forEach(link => {
  link.addEventListener("click", closeMobileMenu);
});


// Navegación activa
if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      navLinks.forEach(link => {
        link.classList.toggle(
          "active",
          link.getAttribute("href") === `#${entry.target.id}`
        );
      });
    });
  }, {
    threshold: 0.2,
    rootMargin: "-15% 0px -50% 0px"
  });

  $$("#inicio, #productos, #especiales, #nosotros, #contacto")
    .forEach(section => sectionObserver.observe(section));
}


/* ============================================
   4. SCROLL NATURAL
============================================ */

// No utilizamos scroll-snap ni contenedores con
// altura fija para el desplazamiento vertical.

function enableNaturalScroll() {
  document.documentElement.style.height = "auto";
  document.documentElement.style.overflowY = "auto";

  document.body.style.height = "auto";
  document.body.style.overflowX = "hidden";

  const container = $(".page-container");

  if (container) {
    container.style.height = "auto";
    container.style.maxHeight = "none";
    container.style.overflowY = "visible";
    container.style.overflowX = "visible";
    container.style.scrollSnapType = "none";
  }

  $$(".page-section").forEach(section => {
    section.style.scrollSnapAlign = "none";
  });
}

// Ejecutar al iniciar
enableNaturalScroll();

// Permitir que los enlaces internos hagan scroll natural
$$('a[href^="#"]').forEach(link => {
  link.addEventListener("click", event => {
    const target = $(link.getAttribute("href"));

    if (!target) return;

    event.preventDefault();

    closeMobileMenu();

    target.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

    history.replaceState(null, "", link.getAttribute("href"));
  });
});


/* ============================================
   5. TOAST
============================================ */

const toast = $("#toast");
let toastTimer;

function showToast(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2300);
}


/* ============================================
   6. FILTROS DE PRODUCTOS
============================================ */

const filterButtons = $$(".filter-button");
const productCards = $$(".product-card");
const productCount = $("#productCount");

const productGrid = $("#productGrid");

function filterProducts(category = "all") {
  let count = 0;

  productCards.forEach(card => {
    const visible =
      category === "all" ||
      card.dataset.category === category;

    card.hidden = !visible;

    if (visible) count++;
  });

  filterButtons.forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.filter === category
    );
  });

  if (productCount) {
    productCount.textContent =
      `${count} ${count === 1 ? "producto" : "productos"}`;
  }

  if (productGrid) {
    productGrid.scrollTo({
      left: 0,
      behavior: "smooth"
    });
  }
}

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    filterProducts(button.dataset.filter);
  });
});

filterProducts();


/* ============================================
   7. CARRUSEL
============================================ */

function moveCarousel(direction) {
  if (!productGrid) return;

  const visibleCard = productCards.find(card => !card.hidden);

  const width = visibleCard
    ? visibleCard.getBoundingClientRect().width
    : 270;

  const gap = 22;

  productGrid.scrollBy({
    left: direction * (width + gap) * 2,
    behavior: "smooth"
  });
}

$("#productsPrev")?.addEventListener("click", () => {
  moveCarousel(-1);
});

$("#productsNext")?.addEventListener("click", () => {
  moveCarousel(1);
});


/* ============================================
   8. CARRITO
============================================ */

const cartDrawer = $("#cartDrawer");
const cartBackdrop = $("#cartBackdrop");

const bagButton = $("#bagButton");
const closeCartButton = $("#closeCart");

const cartItemsContainer = $("#cartItems");
const cartCount = $("#cartCount");
const cartTotal = $("#cartTotal");

let cart = [];

function openCart() {
  cartDrawer?.classList.add("open");
  cartBackdrop?.classList.add("open");

  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartDrawer?.classList.remove("open");
  cartBackdrop?.classList.remove("open");

  // Restaurar el scroll natural
  document.body.style.overflow = "";
  document.documentElement.style.overflowY = "auto";
}

bagButton?.addEventListener("click", openCart);
closeCartButton?.addEventListener("click", closeCart);
cartBackdrop?.addEventListener("click", closeCart);


function addToCart(name, price) {
  const existing = cart.find(item => item.name === name);

  if (existing) {
    existing.quantity++;
  } else {
    cart.push({
      name,
      price: Number(price),
      quantity: 1
    });
  }

  updateCart();
  showToast(`${name} agregado 🍩`);
}


function removeFromCart(name) {
  cart = cart.filter(item => item.name !== name);
  updateCart();
}


function changeQuantity(name, amount) {
  const item = cart.find(item => item.name === name);

  if (!item) return;

  item.quantity += amount;

  if (item.quantity <= 0) {
    removeFromCart(name);
    return;
  }

  updateCart();
}


function updateCart() {
  if (!cartItemsContainer) return;

  const quantity = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  if (cartCount) cartCount.textContent = quantity;
  if (cartTotal) cartTotal.textContent = money(total);

  if (!cart.length) {
    cartItemsContainer.innerHTML = `
      <div class="cart-empty">
        <span>🍩</span>
        <p>Tu carrito está vacío.</p>
        <small>¡Agrega algo delicioso!</small>
      </div>
    `;

    return;
  }

  cartItemsContainer.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div>
        <h4>${escapeHTML(item.name)}</h4>
        <p>
          ${money(item.price)} × ${item.quantity}
          = ${money(item.price * item.quantity)}
        </p>

        <div class="cart-quantity">
          <button
            type="button"
            data-action="decrease"
            data-name="${escapeHTML(item.name)}"
          >−</button>

          <span>${item.quantity}</span>

          <button
            type="button"
            data-action="increase"
            data-name="${escapeHTML(item.name)}"
          >+</button>
        </div>
      </div>

      <button
        type="button"
        data-action="remove"
        data-name="${escapeHTML(item.name)}"
        aria-label="Eliminar producto"
      >
        <i data-lucide="trash-2"></i>
      </button>
    </div>
  `).join("");

  refreshIcons();
}


// Botones de los productos
$$(".add-button, .product-add").forEach(button => {
  button.addEventListener("click", () => {
    const name = button.dataset.name;
    const price = Number(button.dataset.price);

    if (!name || !Number.isFinite(price)) {
      console.error("Producto inválido:", button);
      return;
    }

    addToCart(name, price);
  });
});


// Acciones dentro del carrito
cartItemsContainer?.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");

  if (!button) return;

  const name = button.dataset.name;

  switch (button.dataset.action) {
    case "increase":
      changeQuantity(name, 1);
      break;

    case "decrease":
      changeQuantity(name, -1);
      break;

    case "remove":
      removeFromCart(name);
      break;
  }
});


/* ============================================
   9. WHATSAPP
============================================ */

$("#checkout")?.addEventListener("click", () => {
  if (!cart.length) {
    showToast("Tu carrito está vacío");
    return;
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  let message = "¡Hola! Quiero hacer un pedido 🍩\n\n";

  cart.forEach(item => {
    message +=
      `• ${item.name} x${item.quantity} — ${money(item.price * item.quantity)}\n`;
  });

  message += `\nTOTAL: ${money(total)}`;
  message += "\n\n¡Gracias!";

  const url =
    `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  window.open(url, "_blank", "noopener,noreferrer");
});


/* ============================================
   10. TECLADO
============================================ */

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeCart();
    closeMobileMenu();
  }
});


/* ============================================
   11. THREE.JS — MODELO 3D
============================================ */

const shopScene = $("#shopScene");

let THREE = null;
let renderer = null;
let scene = null;
let camera = null;

let modelPivot = null;

let modelLoaded = false;
let modelLoading = false;
let sceneInitialized = false;

let animationFrame = null;
let sceneVisible = false;

let resizeObserver = null;

let targetRotationX = 0;
let targetRotationY = 0;

let currentRotationX = 0;
let currentRotationY = 0;

let previousTime = 0;


/* --------------------------------------------
   Mensajes de carga
-------------------------------------------- */

function setSceneMessage(message) {
  const placeholder = $(".scene-placeholder", shopScene);

  if (!placeholder) return;

  placeholder.style.display = "flex";

  const paragraph = $("p", placeholder);

  if (paragraph) {
    paragraph.textContent = message;
  }
}


/* --------------------------------------------
   Crear iluminación
-------------------------------------------- */

function addLights() {
  const ambient = new THREE.HemisphereLight(
    0xffe8d2,
    0x33241b,
    2
  );

  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight(
    0xffe1c4,
    3
  );

  keyLight.position.set(6, 9, 7);
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight(
    0xffffff,
    1.5
  );

  fillLight.position.set(-6, 4, -5);
  scene.add(fillLight);

  const warmLight = new THREE.PointLight(
    0xffa15a,
    25,
    30
  );

  warmLight.position.set(0, 3, 6);
  scene.add(warmLight);
}


/* --------------------------------------------
   Inicializar renderer
-------------------------------------------- */

function createScene() {
  const width = Math.max(shopScene.clientWidth, 1);
  const height = Math.max(shopScene.clientHeight, 1);

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x211b16);

  camera = new THREE.PerspectiveCamera(
    38,
    width / height,
    0.01,
    1000
  );

  renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    powerPreference: "high-performance"
  });

  renderer.setSize(width, height);

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, 1.5)
  );

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  shopScene.appendChild(renderer.domElement);

  addLights();

  camera.position.set(6, 5, 8);
  camera.lookAt(0, 0, 0);

  renderer.render(scene, camera);

  resizeObserver = new ResizeObserver(resizeScene);
  resizeObserver.observe(shopScene);
}


/* --------------------------------------------
   Encuadrar automáticamente el modelo
-------------------------------------------- */

function fitModelToCamera(object) {
  if (!object || !camera) return;

  object.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(object);

  if (box.isEmpty()) {
    throw new Error("El modelo 3D está vacío.");
  }

  const originalSize = new THREE.Vector3();
  box.getSize(originalSize);

  const largestDimension = Math.max(
    originalSize.x,
    originalSize.y,
    originalSize.z
  );

  if (!Number.isFinite(largestDimension) || largestDimension <= 0) {
    throw new Error("Las dimensiones del modelo no son válidas.");
  }

  // Ajustar modelo a un tamaño normalizado
  const scale = CONFIG.MODEL_SIZE / largestDimension;

  object.scale.setScalar(scale);
  object.updateMatrixWorld(true);

  // Recalcular centro después de escalar
  const scaledBox = new THREE.Box3().setFromObject(object);
  const center = new THREE.Vector3();

  scaledBox.getCenter(center);

  // Centrar el objeto en el mundo
  object.position.sub(center);
  object.updateMatrixWorld(true);

  // Esfera envolvente para encuadre
  const finalBox = new THREE.Box3().setFromObject(object);
  const sphere = new THREE.Sphere();

  finalBox.getBoundingSphere(sphere);

  const radius = sphere.radius;

  if (!Number.isFinite(radius) || radius <= 0) {
    throw new Error("No se pudo calcular el encuadre.");
  }

  const verticalFov = THREE.MathUtils.degToRad(camera.fov);

  const aspect = Math.max(
    shopScene.clientWidth / Math.max(shopScene.clientHeight, 1),
    0.1
  );

  const horizontalFov = 2 * Math.atan(
    Math.tan(verticalFov / 2) * aspect
  );

  const limitingFov = Math.min(
    verticalFov,
    horizontalFov
  );

  const distance =
    (radius / Math.sin(limitingFov / 2)) *
    CONFIG.CAMERA_PADDING;

  const direction = new THREE.Vector3(
    1,
    0.7,
    1
  ).normalize();

  camera.position.copy(direction.multiplyScalar(distance));

  camera.near = Math.max(distance / 1000, 0.001);
  camera.far = Math.max(distance * 100, 100);

  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();

  console.info("Encuadre automático completado", {
    escala: scale,
    dimensiones: originalSize,
    radio: radius,
    distancia: distance
  });
}


/* --------------------------------------------
   Cargar archivo GLB
-------------------------------------------- */

async function loadModel() {
  if (modelLoading || modelLoaded) return;

  modelLoading = true;

  setSceneMessage("Cargando nuestra tienda 3D...");

  try {
    const { GLTFLoader } = await import(
      "three/addons/loaders/GLTFLoader.js"
    );

    const loader = new GLTFLoader();

    loader.load(
      CONFIG.MODEL_PATH,

      gltf => {
        try {
          const importedModel = gltf.scene;

          if (!importedModel) {
            throw new Error("El archivo no contiene una escena.");
          }

          const initialBox = new THREE.Box3().setFromObject(importedModel);

          if (initialBox.isEmpty()) {
            throw new Error("El modelo no contiene geometría visible.");
          }

          // Grupo que permite controlar todo el modelo
          modelPivot = new THREE.Group();

          // Centrar geometría dentro del grupo
          const initialCenter = new THREE.Vector3();
          initialBox.getCenter(initialCenter);

          importedModel.position.sub(initialCenter);

          modelPivot.add(importedModel);
          scene.add(modelPivot);

          // Ajustar cámara y escala
          fitModelToCamera(modelPivot);

          // Sombras
          importedModel.traverse(child => {
            if (!child.isMesh) return;

            child.castShadow = true;
            child.receiveShadow = true;

            const materials = Array.isArray(child.material)
              ? child.material
              : [child.material];

            materials.forEach(material => {
              if (material) material.needsUpdate = true;
            });
          });

          modelLoaded = true;
          modelLoading = false;

          const placeholder = $(".scene-placeholder", shopScene);

          if (placeholder) {
            placeholder.style.display = "none";
          }

          console.info("Modelo cargado correctamente:", CONFIG.MODEL_PATH);

          renderer.render(scene, camera);

          if (sceneVisible) {
            startAnimation();
          }

        } catch (error) {
          console.error("Error preparando el modelo:", error);

          modelLoading = false;

          setSceneMessage("El archivo se cargó, pero no se pudo mostrar.");
        }
      },

      progress => {
        if (!progress.total) return;

        const percentage = Math.round(
          progress.loaded / progress.total * 100
        );

        setSceneMessage(`Cargando tienda... ${percentage}%`);
      },

      error => {
        console.error("Error cargando modelo:", error);

        modelLoading = false;

        setSceneMessage(
          "No se encontró el modelo. Comprueba assets/donut-shop.glb."
        );
      }
    );

  } catch (error) {
    console.error("Error inicializando GLTFLoader:", error);

    modelLoading = false;

    setSceneMessage("Error iniciando el cargador 3D.");
  }
}


/* --------------------------------------------
   Redimensionar escena
-------------------------------------------- */

function resizeScene() {
  if (!renderer || !camera || !shopScene) return;

  const width = Math.max(shopScene.clientWidth, 1);
  const height = Math.max(shopScene.clientHeight, 1);

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);

  if (modelPivot) {
    fitModelToCamera(modelPivot);
  }

  renderer.render(scene, camera);
}


/* --------------------------------------------
   Movimiento interactivo
-------------------------------------------- */

shopScene?.addEventListener("pointermove", event => {
  const rect = shopScene.getBoundingClientRect();

  const x = (event.clientX - rect.left) / rect.width;
  const y = (event.clientY - rect.top) / rect.height;

  targetRotationY = (x - 0.5) * 0.35;
  targetRotationX = (y - 0.5) * 0.12;
});

shopScene?.addEventListener("pointerleave", () => {
  targetRotationY = 0;
  targetRotationX = 0;
});


/* --------------------------------------------
   Animación
-------------------------------------------- */

function animate(time = 0) {
  animationFrame = null;

  if (!sceneVisible || !renderer || !modelLoaded) {
    return;
  }

  const delta = Math.min(
    (time - (previousTime || time)) / 1000,
    0.05
  );

  previousTime = time;

  currentRotationY = THREE.MathUtils.lerp(
    currentRotationY,
    targetRotationY,
    1 - Math.exp(-5 * delta)
  );

  currentRotationX = THREE.MathUtils.lerp(
    currentRotationX,
    targetRotationX,
    1 - Math.exp(-5 * delta)
  );

  if (modelPivot) {
    modelPivot.rotation.y = currentRotationY;
    modelPivot.rotation.x = currentRotationX;
  }

  renderer.render(scene, camera);

  animationFrame = requestAnimationFrame(animate);
}


function startAnimation() {
  if (animationFrame !== null || !sceneVisible || !modelLoaded) {
    return;
  }

  previousTime = 0;
  animationFrame = requestAnimationFrame(animate);
}


function stopAnimation() {
  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }

  previousTime = 0;
}


/* --------------------------------------------
   Iniciar escena 3D
-------------------------------------------- */

async function initialize3D() {
  if (sceneInitialized) {
    if (sceneVisible && modelLoaded) startAnimation();
    return;
  }

  sceneInitialized = true;

  try {
    THREE = await import("three");

    if (!shopScene) {
      throw new Error("No existe #shopScene en el HTML.");
    }

    createScene();

    await loadModel();

  } catch (error) {
    console.error("No se pudo iniciar Three.js:", error);

    sceneInitialized = false;

    setSceneMessage("No se pudo iniciar la escena 3D.");
  }
}


/* --------------------------------------------
   Carga diferida
-------------------------------------------- */

function setup3DObserver() {
  if (!shopScene) return;

  if (!("IntersectionObserver" in window)) {
    sceneVisible = true;
    initialize3D();
    return;
  }

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      sceneVisible = entry.isIntersecting;

      if (sceneVisible) {
        initialize3D();
      } else {
        stopAnimation();
      }
    });
  }, {
    rootMargin: "300px 0px",
    threshold: 0
  });

  observer.observe(shopScene);
}


/* ============================================
   12. INICIALIZACIÓN GENERAL
============================================ */

function initializeApp() {
  enableNaturalScroll();

  refreshIcons();

  updateCart();

  setup3DObserver();

  console.info("🍩 DONAS iniciado correctamente.");
}

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    initializeApp,
    { once: true }
  );
} else {
  initializeApp();
}
