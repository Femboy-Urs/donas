
/* =========================================
   DONAS — APP.JS
   Navegación, productos, carrito y escena 3D
========================================= */


/* =========================================
   1. CONFIGURACIÓN
========================================= */

const CONFIG = {
  // Ruta del modelo 3D
  MODEL_PATH: "./assets/donut-shop.glb",

  // Número de WhatsApp con código de país
  WHATSAPP_NUMBER: "593999999999",

  // Tamaño visual deseado del modelo normalizado
  MODEL_SIZE: 4.2,

  // Separación de cámara respecto al modelo
  CAMERA_PADDING: 1.35
};


/* =========================================
   2. UTILIDADES
========================================= */

const $ = (selector, parent = document) =>
  parent.querySelector(selector);

const $$ = (selector, parent = document) =>
  [...parent.querySelectorAll(selector)];

const money = value =>
  `$${Number(value).toFixed(2)}`;

const escapeHTML = value =>
  String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[character]);

function refreshIcons() {
  if (window.lucide?.createIcons) {
    window.lucide.createIcons();
  }
}


/* =========================================
   3. NAVEGACIÓN
========================================= */

const menuToggle = $(".menu-toggle");
const mainNav = $(".main-nav");
const navLinks = $$(".nav-link");

function closeMobileMenu() {
  mainNav?.classList.remove("open");

  if (menuToggle) {
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");
    menuToggle.innerHTML = '<i data-lucide="menu"></i>';
    refreshIcons();
  }
}

menuToggle?.addEventListener("click", () => {
  const isOpen = mainNav.classList.toggle("open");

  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute(
    "aria-label",
    isOpen ? "Cerrar menú" : "Abrir menú"
  );

  menuToggle.innerHTML = isOpen
    ? '<i data-lucide="x"></i>'
    : '<i data-lucide="menu"></i>';

  refreshIcons();
});

navLinks.forEach(link => {
  link.addEventListener("click", closeMobileMenu);
});

$$(".main-nav a").forEach(link => {
  link.addEventListener("click", closeMobileMenu);
});


// Resaltar sección actual en la navegación
const pageSections = $$("#inicio, #productos, #especiales, #nosotros, #contacto");

if ("IntersectionObserver" in window) {
  const navigationObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      navLinks.forEach(link => {
        const isActive =
          link.getAttribute("href") === `#${entry.target.id}`;

        link.classList.toggle("active", isActive);
      });
    });
  }, {
    root: null,
    threshold: 0.25,
    rootMargin: "-15% 0px -50% 0px"
  });

  pageSections.forEach(section => {
    navigationObserver.observe(section);
  });
}


/* =========================================
   4. NOTIFICACIONES
========================================= */

const toast = $("#toast");
let toastTimeout;

function showToast(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add("show");

  clearTimeout(toastTimeout);

  toastTimeout = setTimeout(() => {
    toast.classList.remove("show");
  }, 2400);
}


/* =========================================
   5. FILTROS DE PRODUCTOS
========================================= */

const filterButtons = $$(".filter-button");
const productCards = $$(".product-card");
const productCount = $("#productCount");

function filterProducts(category) {
  let visibleCount = 0;

  productCards.forEach(card => {
    const matches =
      category === "all" ||
      card.dataset.category === category;

    card.hidden = !matches;

    if (matches) visibleCount++;
  });

  filterButtons.forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.filter === category
    );
  });

  if (productCount) {
    productCount.textContent =
      `${visibleCount} ${visibleCount === 1 ? "producto" : "productos"}`;
  }

  // Volver al inicio del carrusel al cambiar categoría
  $("#productGrid")?.scrollTo({
    left: 0,
    behavior: "smooth"
  });
}

filterButtons.forEach(button => {
  button.addEventListener("click", () => {
    filterProducts(button.dataset.filter || "all");
  });
});

filterProducts("all");


/* =========================================
   6. CARRUSEL DE PRODUCTOS
========================================= */

const productGrid = $("#productGrid");

const productsPrev = $("#productsPrev");
const productsNext = $("#productsNext");

function scrollProducts(direction) {
  if (!productGrid) return;

  const firstVisibleCard = productCards.find(card => !card.hidden);

  const cardWidth = firstVisibleCard
    ? firstVisibleCard.getBoundingClientRect().width
    : 270;

  const gap = 22;

  productGrid.scrollBy({
    left: direction * (cardWidth + gap) * 2,
    behavior: "smooth"
  });
}

productsPrev?.addEventListener("click", () => {
  scrollProducts(-1);
});

productsNext?.addEventListener("click", () => {
  scrollProducts(1);
});


/* =========================================
   7. CARRITO
========================================= */

const cartDrawer = $("#cartDrawer");
const cartBackdrop = $("#cartBackdrop");

const bagButton = $("#bagButton");
const closeCartButton = $("#closeCart");

const cartItemsContainer = $("#cartItems");
const cartCount = $("#cartCount");
const cartTotal = $("#cartTotal");
const checkoutButton = $("#checkout");

let cart = [];


function openCart() {
  cartDrawer?.classList.add("open");
  cartBackdrop?.classList.add("open");

  document.body.style.overflow = "hidden";
}

function closeCart() {
  cartDrawer?.classList.remove("open");
  cartBackdrop?.classList.remove("open");

  document.body.style.overflow = "";
}

bagButton?.addEventListener("click", openCart);
closeCartButton?.addEventListener("click", closeCart);
cartBackdrop?.addEventListener("click", closeCart);


function addToCart(name, price) {
  const existingItem = cart.find(item => item.name === name);

  if (existingItem) {
    existingItem.quantity++;
  } else {
    cart.push({
      name,
      price: Number(price),
      quantity: 1
    });
  }

  updateCart();
  showToast(`${name} agregado al carrito`);
}


function removeFromCart(name) {
  cart = cart.filter(item => item.name !== name);
  updateCart();
}


function changeQuantity(name, amount) {
  const item = cart.find(product => product.name === name);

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

  const totalItems = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  if (cartCount) {
    cartCount.textContent = totalItems;
  }

  if (cartTotal) {
    cartTotal.textContent = money(totalPrice);
  }

  if (cart.length === 0) {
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
          = <strong>${money(item.price * item.quantity)}</strong>
        </p>

        <div class="cart-quantity">
          <button
            type="button"
            data-action="decrease"
            data-name="${escapeHTML(item.name)}"
            aria-label="Disminuir cantidad"
          >−</button>

          <span>${item.quantity}</span>

          <button
            type="button"
            data-action="increase"
            data-name="${escapeHTML(item.name)}"
            aria-label="Aumentar cantidad"
          >+</button>
        </div>
      </div>

      <button
        type="button"
        data-action="remove"
        data-name="${escapeHTML(item.name)}"
        aria-label="Eliminar ${escapeHTML(item.name)}"
      >
        <i data-lucide="trash-2"></i>
      </button>
    </div>
  `).join("");

  refreshIcons();
}


// Delegación de eventos para los controles del carrito
cartItemsContainer?.addEventListener("click", event => {
  const button = event.target.closest("button[data-action]");

  if (!button) return;

  const name = button.dataset.name;
  const action = button.dataset.action;

  if (action === "increase") {
    changeQuantity(name, 1);
  }

  if (action === "decrease") {
    changeQuantity(name, -1);
  }

  if (action === "remove") {
    removeFromCart(name);
  }
});


// Agregar productos
$$(".add-button, .product-add").forEach(button => {
  button.addEventListener("click", () => {
    const name = button.dataset.name;
    const price = button.dataset.price;

    if (!name || !Number.isFinite(Number(price))) {
      console.warn("Producto con información incompleta:", button);
      return;
    }

    addToCart(name, price);
  });
});


/* =========================================
   8. PEDIDOS POR WHATSAPP
========================================= */

checkoutButton?.addEventListener("click", () => {
  if (cart.length === 0) {
    showToast("Primero agrega algo al carrito");
    return;
  }

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  let message = "¡Hola! Quiero realizar este pedido 🍩\n\n";

  cart.forEach(item => {
    message +=
      `• ${item.name} x${item.quantity} — ${money(item.price * item.quantity)}\n`;
  });

  message += `\nTotal: ${money(total)}`;
  message += "\n\n¡Muchas gracias!";

  const url =
    `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  window.open(url, "_blank", "noopener,noreferrer");
});


/* =========================================
   9. CERRAR CON ESCAPE
========================================= */

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeCart();
    closeMobileMenu();
  }
});


/* =========================================
   10. ESCENA 3D — THREE.JS
========================================= */

const shopScene = $("#shopScene");

let THREE = null;
let renderer = null;
let scene = null;
let camera = null;

let modelPivot = null;
let modelLoaded = false;
let modelLoading = false;

let animationFrame = null;
let sceneVisible = false;
let resizeObserver = null;

let pointerX = 0;
let pointerY = 0;

let targetRotationY = 0;
let targetRotationX = 0;

let currentRotationY = 0;
let currentRotationX = 0;

let lastFrameTime = 0;


/* -----------------------------------------
   Mensajes del espacio 3D
----------------------------------------- */

function setSceneMessage(message) {
  const placeholder = $(".scene-placeholder", shopScene);

  if (!placeholder) return;

  placeholder.style.display = "flex";

  const paragraph = $("p", placeholder);

  if (paragraph) {
    paragraph.textContent = message;
  }
}


/* -----------------------------------------
   Crear iluminación
----------------------------------------- */

function createLights() {
  // Luz ambiental suave
  const ambient = new THREE.HemisphereLight(
    0xffe5cb,
    0x302017,
    2.0
  );

  scene.add(ambient);

  // Luz principal
  const mainLight = new THREE.DirectionalLight(
    0xffe0c2,
    3.2
  );

  mainLight.position.set(6, 10, 7);
  scene.add(mainLight);

  // Luz secundaria
  const fillLight = new THREE.DirectionalLight(
    0xffffff,
    1.3
  );

  fillLight.position.set(-7, 4, -5);
  scene.add(fillLight);

  // Luz cálida frontal
  const warmLight = new THREE.PointLight(
    0xffa15a,
    35,
    30
  );

  warmLight.position.set(0, 3, 7);
  scene.add(warmLight);
}


/* -----------------------------------------
   Crear renderer y cámara
----------------------------------------- */

function create3DScene() {
  if (!shopScene) {
    throw new Error("No se encontró el elemento #shopScene");
  }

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
    alpha: false,
    antialias: true,
    powerPreference: "high-performance"
  });

  renderer.setSize(width, height);

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, 1.75)
  );

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  renderer.domElement.setAttribute(
    "aria-label",
    "Vista 3D de nuestra tienda de donas"
  );

  shopScene.appendChild(renderer.domElement);

  createLights();

  // Cámara inicial mientras llega el modelo
  camera.position.set(6, 5, 8);
  camera.lookAt(0, 0, 0);

  renderer.render(scene, camera);

  resizeObserver = new ResizeObserver(() => {
    resize3D();
  });

  resizeObserver.observe(shopScene);

  window.addEventListener("resize", resize3D);
}


/* -----------------------------------------
   Ajustar cámara al tamaño del modelo
----------------------------------------- */

function fitCameraToModel(object) {
  if (!object || !camera) return;

  // Calcular límites reales del objeto
  const box = new THREE.Box3().setFromObject(object);

  const size = new THREE.Vector3();
  const center = new THREE.Vector3();

  box.getSize(size);
  box.getCenter(center);

  const maxDimension = Math.max(
    size.x,
    size.y,
    size.z
  );

  if (!Number.isFinite(maxDimension) || maxDimension <= 0) {
    throw new Error(
      "El modelo no tiene dimensiones válidas."
    );
  }

  // Normalizar el tamaño del modelo
  const scale = CONFIG.MODEL_SIZE / maxDimension;

  object.scale.setScalar(scale);

  // Actualizar transformaciones
  object.updateMatrixWorld(true);

  // Volver a calcular límites después de escalar
  const normalizedBox = new THREE.Box3().setFromObject(object);
  const normalizedCenter = new THREE.Vector3();

  normalizedBox.getCenter(normalizedCenter);

  // Centrar el modelo incluso si su origen está desplazado
  object.position.sub(normalizedCenter);

  object.updateMatrixWorld(true);

  // Obtener una esfera que contenga el modelo completo
  const sphere = new THREE.Sphere();

  new THREE.Box3()
    .setFromObject(object)
    .getBoundingSphere(sphere);

  if (!Number.isFinite(sphere.radius) || sphere.radius <= 0) {
    throw new Error("No se pudo calcular el tamaño del modelo.");
  }

  const radius = sphere.radius;

  // Calcular distancia de cámara según FOV y proporción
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

  // Perspectiva isométrica aproximada
  const cameraDirection = new THREE.Vector3(
    1,
    0.72,
    1
  ).normalize();

  camera.position
    .copy(cameraDirection)
    .multiplyScalar(distance);

  camera.near = Math.max(distance / 1000, 0.001);
  camera.far = Math.max(distance * 100, 100);

  camera.lookAt(0, 0, 0);
  camera.updateProjectionMatrix();

  console.info("Modelo centrado y encuadrado:", {
    dimensionesOriginales: {
      x: size.x,
      y: size.y,
      z: size.z
    },
    escalaAplicada: scale,
    radioFinal: radius,
    distanciaCamara: distance
  });
}


/* -----------------------------------------
   Cargar modelo GLB / GLTF
----------------------------------------- */

async function load3DModel() {
  if (modelLoading || modelLoaded) return;

  modelLoading = true;

  setSceneMessage("Cargando nuestra tienda 3D...");

  try {
    // Importación dinámica
    const { GLTFLoader } = await import(
      "three/addons/loaders/GLTFLoader.js"
    );

    const loader = new GLTFLoader();

    console.info("Intentando cargar modelo:", CONFIG.MODEL_PATH);

    loader.load(
      CONFIG.MODEL_PATH,

      // ÉXITO
      gltf => {
        try {
          const loadedScene = gltf.scene;

          if (!loadedScene) {
            throw new Error("El archivo no contiene una escena 3D.");
          }

          // Calcular centro original
          const originalBox = new THREE.Box3().setFromObject(loadedScene);

          if (originalBox.isEmpty()) {
            throw new Error("El modelo está vacío.");
          }

          const originalCenter = new THREE.Vector3();

          originalBox.getCenter(originalCenter);

          // Crear un grupo independiente para controlar el modelo
          modelPivot = new THREE.Group();

          // Desplazar el modelo a su propio centro
          loadedScene.position.sub(originalCenter);

          modelPivot.add(loadedScene);
          scene.add(modelPivot);

          // Ajustar escala y cámara
          fitCameraToModel(modelPivot);

          // Materiales y sombras
          loadedScene.traverse(object => {
            if (!object.isMesh) return;

            object.castShadow = true;
            object.receiveShadow = true;

            if (object.material) {
              const materials = Array.isArray(object.material)
                ? object.material
                : [object.material];

              materials.forEach(material => {
                material.needsUpdate = true;
              });
            }
          });

          modelLoaded = true;
          modelLoading = false;

          // Ocultar placeholder
          const placeholder = $(".scene-placeholder", shopScene);

          if (placeholder) {
            placeholder.style.display = "none";
          }

          console.info("¡Modelo 3D cargado correctamente!");

          // Render inmediato
          renderer.render(scene, camera);

          if (sceneVisible) {
            startAnimation();
          }

        } catch (error) {
          console.error("Error preparando el modelo:", error);

          modelLoading = false;
          setSceneMessage("No se pudo mostrar el modelo 3D.");
        }
      },

      // PROGRESO
      progress => {
        if (!progress.total) return;

        const percentage = Math.round(
          (progress.loaded / progress.total) * 100
        );

        setSceneMessage(`Cargando tienda... ${percentage}%`);
      },

      // ERROR
      error => {
        console.error(
          "No se pudo cargar el archivo 3D:",
          CONFIG.MODEL_PATH,
          error
        );

        modelLoading = false;

        setSceneMessage(
          "No se pudo cargar el modelo. Revisa assets/donut-shop.glb."
        );
      }
    );

  } catch (error) {
    console.error("Error iniciando Three.js o GLTFLoader:", error);

    modelLoading = false;

    setSceneMessage(
      "Error iniciando la escena 3D. Revisa la conexión y la consola."
    );
  }
}


/* -----------------------------------------
   Redimensionar escena
----------------------------------------- */

function resize3D() {
  if (!renderer || !camera || !shopScene) return;

  const width = Math.max(shopScene.clientWidth, 1);
  const height = Math.max(shopScene.clientHeight, 1);

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);

  // Reencuadrar el modelo al cambiar proporciones
  if (modelPivot) {
    fitCameraToModel(modelPivot);
  }

  renderer.render(scene, camera);
}


/* -----------------------------------------
   Movimiento con el mouse
----------------------------------------- */

shopScene?.addEventListener("pointermove", event => {
  const rect = shopScene.getBoundingClientRect();

  pointerX = (
    (event.clientX - rect.left) / rect.width
  ) * 2 - 1;

  pointerY = (
    (event.clientY - rect.top) / rect.height
  ) * 2 - 1;

  targetRotationY = pointerX * 0.25;
  targetRotationX = pointerY * 0.08;
});

shopScene?.addEventListener("pointerleave", () => {
  targetRotationY = 0;
  targetRotationX = 0;
});


/* -----------------------------------------
   Animación
----------------------------------------- */

function animate(time = 0) {
  animationFrame = null;

  if (!sceneVisible || !renderer || !scene || !camera) {
    return;
  }

  const delta = Math.min(
    (time - (lastFrameTime || time)) / 1000,
    0.05
  );

  lastFrameTime = time;

  if (modelPivot) {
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

    modelPivot.rotation.y = currentRotationY;
    modelPivot.rotation.x = currentRotationX;
  }

  renderer.render(scene, camera);

  animationFrame = requestAnimationFrame(animate);
}


function startAnimation() {
  if (animationFrame !== null) return;
  if (!sceneVisible) return;

  lastFrameTime = 0;
  animationFrame = requestAnimationFrame(animate);
}


function stopAnimation() {
  if (animationFrame !== null) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }

  lastFrameTime = 0;
}


/* -----------------------------------------
   Carga diferida según visibilidad
----------------------------------------- */

function initialize3D() {
  if (!shopScene) return;

  if (!("IntersectionObserver" in window)) {
    sceneVisible = true;

    initializeThree();
    return;
  }

  const sceneObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      sceneVisible = entry.isIntersecting;

      if (sceneVisible) {
        initializeThree();
      } else {
        stopAnimation();
      }
    });
  }, {
    root: null,
    rootMargin: "300px 0px",
    threshold: 0
  });

  sceneObserver.observe(shopScene);
}


async function initializeThree() {
  if (renderer || modelLoading || modelLoaded) {
    if (sceneVisible && modelLoaded) {
      startAnimation();
    }

    return;
  }

  try {
    // Importar Three.js
    THREE = await import("three");

    // Crear escena
    create3DScene();

    // Cargar archivo
    await load3DModel();

  } catch (error) {
    console.error("No se pudo iniciar la escena:", error);

    setSceneMessage(
      "No se pudo iniciar la escena 3D."
    );
  }
}


/* =========================================
   11. INICIAR APLICACIÓN
========================================= */

function initializeApp() {
  refreshIcons();

  updateCart();

  initialize3D();

  console.info("DONAS: aplicación iniciada correctamente.");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeApp, {
    once: true
  });
} else {
  initializeApp();
}
