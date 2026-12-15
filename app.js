
/* =========================================
   DONAS® — INTERACTIVE EXPERIENCE
   Three.js / Navigation / Shopping cart
========================================= */

import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

/* =========================================
   1. INTRO ANIMATION
========================================= */

const intro = document.getElementById("intro");

window.addEventListener("load", () => {
  setTimeout(() => {
    intro?.classList.add("hidden");
  }, 2200);
});


/* =========================================
   2. 3D DONUT SHOP
========================================= */

// Modelo externo de una tiendita de donas.
// No construimos el edificio: cargamos un modelo GLB.

const MODEL_PATH = "./assets/donut-shop.glb";

const shopContainer = document.getElementById("shopScene");

let scene;
let camera;
let renderer;
let shopModel;
let animationFrame;
let mouseX = 0;
let mouseY = 0;

function initShop() {
  if (!shopContainer) return;

  scene = new THREE.Scene();

  scene.background = new THREE.Color("#11100e");

  // Cámara elevada: perspectiva isométrica.
  camera = new THREE.PerspectiveCamera(
    32,
    shopContainer.clientWidth / shopContainer.clientHeight,
    0.1,
    1000
  );

  camera.position.set(7, 6, 8);
  camera.lookAt(0, 0.7, 0);

  // Renderizador.
  renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
  });

  renderer.setSize(
    shopContainer.clientWidth,
    shopContainer.clientHeight
  );

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  renderer.outputColorSpace = THREE.SRGBColorSpace;

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  shopContainer.appendChild(renderer.domElement);

  // Iluminación ambiente.
  const ambientLight = new THREE.AmbientLight(
    0xffffff,
    2
  );

  scene.add(ambientLight);

  // Luz principal cálida.
  const mainLight = new THREE.DirectionalLight(
    0xffd5aa,
    3
  );

  mainLight.position.set(5, 10, 5);
  mainLight.castShadow = true;

  scene.add(mainLight);

  // Luz lateral suave.
  const sideLight = new THREE.PointLight(
    0xc77d48,
    25,
    30
  );

  sideLight.position.set(-5, 4, -3);
  scene.add(sideLight);

  // Suelo ambiental, no es parte del modelo.
  const floorGeometry = new THREE.PlaneGeometry(
    200,
    200
  );

  const floorMaterial = new THREE.MeshStandardMaterial({
    color: "#171512",
    roughness: 1
  });

  const floor = new THREE.Mesh(
    floorGeometry,
    floorMaterial
  );

  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.05;
  floor.receiveShadow = true;

  scene.add(floor);

  // Cargador de modelos GLB.
  const loader = new GLTFLoader();

  loader.load(
    MODEL_PATH,

    (gltf) => {
      shopModel = gltf.scene;

      // Activar sombras en el modelo.
      shopModel.traverse((object) => {
        if (object.isMesh) {
          object.castShadow = true;
          object.receiveShadow = true;

          if (object.material) {
            object.material.needsUpdate = true;
          }
        }
      });

      // Centrar automáticamente el modelo.
      const box = new THREE.Box3().setFromObject(shopModel);

      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());

      shopModel.position.x -= center.x;
      shopModel.position.z -= center.z;
      shopModel.position.y -= box.min.y;

      // Ajustar tamaño sin deformar.
      const maxDimension = Math.max(
        size.x,
        size.y,
        size.z
      );

      const targetSize = 5.5;
      const scale = targetSize / maxDimension;

      shopModel.scale.setScalar(scale);

      scene.add(shopModel);

      // Encuadrar la tienda.
      const scaledHeight = size.y * scale;

      camera.position.set(
        7,
        scaledHeight * 1.25 + 3,
        8
      );

      camera.lookAt(
        0,
        scaledHeight * 0.42,
        0
      );

      // Quitar indicador de carga.
      const loading = shopContainer.querySelector(
        ".scene-loading"
      );

      if (loading) {
        loading.style.display = "none";
      }

      console.log("DONAS® — 3D Shop loaded");
    },

    undefined,

    (error) => {
      console.error(
        "No se pudo cargar el modelo 3D:",
        error
      );

      const loading = shopContainer.querySelector(
        ".scene-loading"
      );

      if (loading) {
        loading.innerHTML = `
          <span></span>
          NO SE PUDO CARGAR EL MODELO 3D
          <br>
          <small>
            Revisa assets/donut-shop.glb
          </small>
        `;
      }
    }
  );

  // Animación continua.
  const clock = new THREE.Clock();

  function animate() {
    animationFrame = requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();

    if (shopModel) {
      // Movimiento ambiental muy sutil.
      shopModel.position.y =
        Math.sin(elapsed * 0.8) * 0.025;
    }

    // Movimiento de cámara con mouse.
    if (camera) {
      camera.position.x +=
        (7 + mouseX * 0.45 - camera.position.x) * 0.025;

      camera.position.z +=
        (8 + mouseY * 0.25 - camera.position.z) * 0.025;
    }

    renderer.render(scene, camera);
  }

  animate();

  // Interacción con mouse.
  shopContainer.addEventListener("pointermove", (event) => {
    const rect = shopContainer.getBoundingClientRect();

    mouseX =
      ((event.clientX - rect.left) / rect.width - 0.5) * 2;

    mouseY =
      ((event.clientY - rect.top) / rect.height - 0.5) * 2;
  });

  shopContainer.addEventListener("pointerleave", () => {
    mouseX = 0;
    mouseY = 0;
  });

  // Responsive.
  window.addEventListener("resize", resizeShop);
}

function resizeShop() {
  if (!renderer || !camera || !shopContainer) return;

  const width = shopContainer.clientWidth;
  const height = shopContainer.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
}

// Inicializar escena.
initShop();


/* =========================================
   3. MOBILE NAVIGATION
========================================= */

const mobileMenu = document.getElementById("mobileMenu");
const mainNav = document.querySelector(".main-nav");

mobileMenu?.addEventListener("click", () => {
  mainNav?.classList.toggle("open");

  const isOpen = mainNav?.classList.contains("open");

  mobileMenu.textContent = isOpen ? "✕" : "☰";
});

// Cerrar menú al seleccionar una sección.
document.querySelectorAll(".main-nav a").forEach((link) => {
  link.addEventListener("click", () => {
    mainNav?.classList.remove("open");

    if (mobileMenu) {
      mobileMenu.textContent = "☰";
    }
  });
});


/* =========================================
   4. PRODUCT FILTERS
========================================= */

const filterButtons = document.querySelectorAll(".filter");
const productCards = document.querySelectorAll(".product-card");

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {

    // Estado visual de filtros.
    filterButtons.forEach((item) => {
      item.classList.remove("active");
    });

    button.classList.add("active");

    const selectedCategory = button.dataset.filter;

    // Mostrar productos correspondientes.
    productCards.forEach((card) => {
      const category = card.dataset.category;

      const shouldShow =
        selectedCategory === "all" ||
        selectedCategory === category;

      card.classList.toggle("hidden", !shouldShow);
    });

  });
});


/* =========================================
   5. SHOPPING CART
========================================= */

const cart = [];

const cartButton = document.getElementById("bagButton");
const cartDrawer = document.getElementById("cartDrawer");
const closeCart = document.getElementById("closeCart");
const cartBackdrop = document.getElementById("cartBackdrop");

const cartItems = document.getElementById("cartItems");
const cartCount = document.getElementById("cartCount");
const cartTotal = document.getElementById("cartTotal");


// Abrir carrito.
function openCart() {
  cartDrawer?.classList.add("open");
  cartBackdrop?.classList.add("open");

  cartDrawer?.setAttribute("aria-hidden", "false");

  document.body.style.overflow = "hidden";
}

// Cerrar carrito.
function hideCart() {
  cartDrawer?.classList.remove("open");
  cartBackdrop?.classList.remove("open");

  cartDrawer?.setAttribute("aria-hidden", "true");

  document.body.style.overflow = "";
}

cartButton?.addEventListener("click", openCart);
closeCart?.addEventListener("click", hideCart);
cartBackdrop?.addEventListener("click", hideCart);


// Añadir productos.
document.querySelectorAll(".add-button").forEach((button) => {

  button.addEventListener("click", () => {

    const name = button.dataset.name;
    const price = Number(button.dataset.price);

    if (!name || !Number.isFinite(price)) return;

    cart.push({
      name,
      price
    });

    updateCart();

    // Pequeña animación visual.
    button.textContent = "✓";

    setTimeout(() => {
      button.textContent = "+";
    }, 650);

  });

});


// Eliminar producto por posición.
function removeFromCart(index) {
  cart.splice(index, 1);
  updateCart();
}


// Actualizar carrito.
function updateCart() {

  const total = cart.reduce(
    (sum, item) => sum + item.price,
    0
  );

  // Cantidad de productos.
  if (cartCount) {
    cartCount.textContent = cart.length;
  }

  // Precio total.
  if (cartTotal) {
    cartTotal.textContent = `$${total.toFixed(2)}`;
  }

  // Carrito vacío.
  if (!cartItems) return;

  if (cart.length === 0) {

    cartItems.innerHTML = `
      <p class="empty-cart">
        Todavía no hay antojos por aquí.
      </p>
    `;

    return;
  }

  // Renderizar productos.
  cartItems.innerHTML = cart.map((item, index) => {

    return `
      <div class="cart-item">

        <div>
          <h4>${escapeHTML(item.name)}</h4>
          <p>$${item.price.toFixed(2)}</p>
        </div>

        <button
          class="remove-item"
          data-index="${index}"
          aria-label="Eliminar ${escapeHTML(item.name)}"
        >
          ×
        </button>

      </div>
    `;

  }).join("");

  // Eventos para eliminar.
  cartItems.querySelectorAll(".remove-item").forEach((button) => {

    button.addEventListener("click", () => {
      removeFromCart(Number(button.dataset.index));
    });

  });

}


// Evitar insertar nombres como HTML.
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#039;"
    };

    return entities[char];
  });
}


/* =========================================
   6. CHECKOUT
========================================= */

const checkoutButton = document.getElementById("checkout");

checkoutButton?.addEventListener("click", () => {

  if (cart.length === 0) {

    alert("Tu bolsa está vacía. ¡Agrega algo rico!");

    return;
  }

  const summary = cart.map((item) => {
    return `• ${item.name} — $${item.price.toFixed(2)}`;
  }).join("\n");

  const total = cart.reduce(
    (sum, item) => sum + item.price,
    0
  );

  alert(
    `¡Gracias por elegir DONAS®!\n\n` +
    `${summary}\n\n` +
    `TOTAL: $${total.toFixed(2)}\n\n` +
    `Este es un carrito demostrativo.`
  );

});


/* =========================================
   7. KEYBOARD INTERACTIONS
========================================= */

document.addEventListener("keydown", (event) => {

  // Escape cierra carrito.
  if (event.key === "Escape") {
    hideCart();

    mainNav?.classList.remove("open");

    if (mobileMenu) {
      mobileMenu.textContent = "☰";
    }
  }

});


/* =========================================
   8. SMOOTH NAVIGATION
========================================= */

document.querySelectorAll('a[href^="#"]').forEach((link) => {

  link.addEventListener("click", (event) => {

    const targetId = link.getAttribute("href");

    if (!targetId || targetId === "#") return;

    const target = document.querySelector(targetId);

    if (!target) return;

    event.preventDefault();

    target.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });

  });

});


/* =========================================
   9. CONSOLE BRANDING
========================================= */

console.log(
  "%c DONAS® ",
  "background:#c77d48;color:#11100e;font-size:20px;font-weight:bold;padding:10px;"
);

console.log(
  "%c BAKED FOR THE AFTER HOURS ",
  "color:#c77d48;font-size:10px;letter-spacing:3px;"
);
