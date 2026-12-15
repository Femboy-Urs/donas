
/* =========================================
   DONAS® — APP.JS
   Navegación / Productos / Carrito / 3D
========================================= */


/* =========================================
   01. UTILIDADES
========================================= */

const $ = (selector, parent = document) =>
  parent.querySelector(selector);

const $$ = (selector, parent = document) =>
  [...parent.querySelectorAll(selector)];

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}


/* =========================================
   02. NAVEGACIÓN Y SCROLL
========================================= */

const pageContainer = $('.page-container');
const sections = $$('.page-section');
const navLinks = $$('.main-nav a');

function setActiveNavigation(sectionId) {
  navLinks.forEach(link => {
    const target = link.getAttribute('href');

    link.classList.toggle(
      'active',
      target === `#${sectionId}`
    );
  });
}

// Detectar la sección visible.
if (pageContainer && sections.length) {
  const sectionObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setActiveNavigation(entry.target.id);
        }
      });
    },
    {
      root: pageContainer,
      threshold: 0.55
    }
  );

  sections.forEach(section => {
    sectionObserver.observe(section);
  });
}

// Cerrar menú móvil al navegar.
const menuToggle = $('.menu-toggle');
const mainNav = $('.main-nav');

if (menuToggle && mainNav) {
  menuToggle.addEventListener('click', () => {
    const isOpen = mainNav.classList.toggle('open');

    menuToggle.setAttribute(
      'aria-expanded',
      String(isOpen)
    );

    refreshIcons();
  });

  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      mainNav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded', 'false');
      refreshIcons();
    });
  });
}


/* =========================================
   03. NOTIFICACIONES
========================================= */

const toast = $('#toast');
let toastTimeout;

function showToast(message) {
  if (!toast) return;

  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(toastTimeout);

  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 2400);
}


/* =========================================
   04. FILTROS DE PRODUCTOS
========================================= */

const filterButtons = $$('.filter-button');
const productCards = $$('.product-card');
const productCount = $('#productCount');

function filterProducts(category = 'all') {
  let visibleCount = 0;

  productCards.forEach(card => {
    const cardCategory = card.dataset.category;

    const visible =
      category === 'all' ||
      cardCategory === category;

    card.hidden = !visible;

    if (visible) visibleCount++;
  });

  if (productCount) {
    productCount.textContent =
      `${visibleCount} productos`;
  }

  // Volver al inicio de la fila.
  const track = $('#productGrid');

  if (track) {
    track.scrollTo({
      left: 0,
      behavior: 'smooth'
    });
  }
}

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    filterButtons.forEach(item => {
      item.classList.remove('active');
    });

    button.classList.add('active');

    filterProducts(button.dataset.filter || 'all');
  });
});

// Estado inicial.
filterProducts('all');


/* =========================================
   05. DESPLAZAMIENTO HORIZONTAL
========================================= */

const productsTrack = $('#productGrid');
const productsPrev = $('#productsPrev');
const productsNext = $('#productsNext');

function scrollProducts(direction) {
  if (!productsTrack) return;

  const card = $('.product-card:not([hidden])', productsTrack);

  const amount = card
    ? card.getBoundingClientRect().width + 18
    : 280;

  productsTrack.scrollBy({
    left: amount * direction,
    behavior: 'smooth'
  });
}

productsPrev?.addEventListener('click', () => {
  scrollProducts(-1);
});

productsNext?.addEventListener('click', () => {
  scrollProducts(1);
});


/* =========================================
   06. CARRITO
========================================= */

const cartDrawer = $('#cartDrawer');
const cartBackdrop = $('#cartBackdrop');
const bagButton = $('#bagButton');
const closeCartButton = $('#closeCart');

const cartItemsContainer = $('#cartItems');
const cartCount = $('#cartCount');
const cartTotal = $('#cartTotal');
const checkoutButton = $('#checkout');

let cart = [];

function openCart() {
  cartDrawer?.classList.add('active');
  cartBackdrop?.classList.add('active');

  document.body.style.overflow = 'hidden';

  cartDrawer?.setAttribute('aria-hidden', 'false');

  refreshIcons();
}

function closeCart() {
  cartDrawer?.classList.remove('active');
  cartBackdrop?.classList.remove('active');

  document.body.style.overflow = '';

  cartDrawer?.setAttribute('aria-hidden', 'true');
}

bagButton?.addEventListener('click', openCart);
closeCartButton?.addEventListener('click', closeCart);
cartBackdrop?.addEventListener('click', closeCart);

// Cerrar con Escape.
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeCart();

    mainNav?.classList.remove('open');
    menuToggle?.setAttribute('aria-expanded', 'false');
  }
});


/* =========================================
   07. AÑADIR PRODUCTOS
========================================= */

function addToCart(name, price) {
  const existingProduct = cart.find(
    item => item.name === name
  );

  if (existingProduct) {
    existingProduct.quantity++;
  } else {
    cart.push({
      name,
      price,
      quantity: 1
    });
  }

  renderCart();

  showToast(`${name} agregado al carrito`);
}

// Botones de productos.
$$('.add-button, .product-add').forEach(button => {
  button.addEventListener('click', () => {
    const name = button.dataset.name;
    const price = Number(button.dataset.price);

    if (!name || !Number.isFinite(price) || price < 0) {
      showToast('No se pudo agregar este producto');
      return;
    }

    addToCart(name, price);
  });
});


/* =========================================
   08. ELIMINAR PRODUCTOS
========================================= */

function removeFromCart(name) {
  cart = cart.filter(item => item.name !== name);
  renderCart();
}


/* =========================================
   09. ACTUALIZAR CARRITO
========================================= */

function formatPrice(value) {
  return `$${value.toFixed(2)}`;
}

function renderCart() {
  if (!cartItemsContainer) return;

  const totalQuantity = cart.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  const totalPrice = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  if (cartCount) {
    cartCount.textContent = totalQuantity;
  }

  if (cartTotal) {
    cartTotal.textContent = formatPrice(totalPrice);
  }

  if (checkoutButton) {
    checkoutButton.disabled = cart.length === 0;
  }

  if (cart.length === 0) {
    cartItemsContainer.innerHTML = `
      <div class="cart-empty">
        <i data-lucide="shopping-bag"></i>
        <p>Tu bolsa está vacía.</p>
        <p>¡Elige algo delicioso!</p>
      </div>
    `;

    refreshIcons();
    return;
  }

  cartItemsContainer.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-info">
        <span class="cart-item-name">
          ${escapeHTML(item.name)}
        </span>

        <span class="cart-item-price">
          ${formatPrice(item.price * item.quantity)}
        </span>
      </div>

      <div class="cart-item-actions">
        <span class="cart-item-quantity">
          x${item.quantity}
        </span>

        <button
          class="remove-item"
          type="button"
          data-remove="${escapeHTML(item.name)}"
          aria-label="Eliminar ${escapeHTML(item.name)}"
        >
          <i data-lucide="trash-2"></i>
        </button>
      </div>
    </div>
  `).join('');

  $$('.remove-item', cartItemsContainer).forEach(button => {
    button.addEventListener('click', () => {
      removeFromCart(button.dataset.remove);
    });
  });

  refreshIcons();
}

// Evitar insertar nombres directamente como HTML.
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  })[char]);
}

// Estado inicial.
renderCart();


/* =========================================
   10. CHECKOUT DEMO
========================================= */

checkoutButton?.addEventListener('click', () => {
  if (!cart.length) return;

  const total = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const orderSummary = cart
    .map(item =>
      `${item.quantity}x ${item.name}`
    )
    .join('\n');

  const message = [
    '¡Hola! Quiero hacer este pedido:',
    '',
    orderSummary,
    '',
    `Total: ${formatPrice(total)}`
  ].join('\n');

  // Cambia este número por el WhatsApp real de la tienda.
  const whatsappNumber = '593999999999';

  const whatsappURL =
    `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;

  window.open(whatsappURL, '_blank', 'noopener,noreferrer');

  showToast('Preparando tu pedido...');
});


/* =========================================
   11. ESCENA 3D - CARGA DIFERIDA
========================================= */

const sceneElement = $('#shopScene');
const scenePlaceholder = $('.scene-placeholder');

let renderer = null;
let animationFrame = null;
let sceneIsVisible = false;
let sceneInitialized = false;

let sceneCamera = null;
let shopScene = null;
let shopModel = null;

let pointerX = 0;
let pointerY = 0;

const MODEL_PATH = './assets/donut-shop.glb';

function updatePlaceholder(message) {
  if (!scenePlaceholder) return;

  scenePlaceholder.innerHTML = `
    <i data-lucide="store"></i>
    <p>${escapeHTML(message)}</p>
  `;

  refreshIcons();
}

async function initialize3D() {
  if (sceneInitialized || !sceneElement) return;

  sceneInitialized = true;

  try {
    updatePlaceholder('Preparando la tienda...');

    // Importación dinámica: Three.js no se carga al abrir la web.
    const THREE = await import('three');

    const { GLTFLoader } = await import(
      'three/addons/loaders/GLTFLoader.js'
    );

    if (!sceneElement.isConnected) return;

    shopScene = new THREE.Scene();
    shopScene.background = null;

    // Cámara ortográfica para una perspectiva isométrica.
    const aspect =
      sceneElement.clientWidth /
      Math.max(sceneElement.clientHeight, 1);

    sceneCamera = new THREE.OrthographicCamera(
      -5 * aspect,
      5 * aspect,
      5,
      -5,
      0.1,
      1000
    );

    sceneCamera.position.set(8, 9, 8);
    sceneCamera.lookAt(0, 0, 0);

    // Luces.
    const ambientLight = new THREE.AmbientLight(
      0xffffff,
      2
    );

    shopScene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(
      0xffdfbd,
      2.5
    );

    mainLight.position.set(7, 12, 8);
    shopScene.add(mainLight);

    const fillLight = new THREE.DirectionalLight(
      0xffffff,
      0.8
    );

    fillLight.position.set(-7, 5, -5);
    shopScene.add(fillLight);

    // Renderizador optimizado.
    renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: false,
      powerPreference: 'low-power'
    });

    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio || 1, 1.5)
    );

    renderer.setSize(
      sceneElement.clientWidth,
      sceneElement.clientHeight
    );

    renderer.outputColorSpace = THREE.SRGBColorSpace;

    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    sceneElement.appendChild(renderer.domElement);

    // Cargar modelo externo local.
    const loader = new GLTFLoader();

    loader.load(
      MODEL_PATH,

      gltf => {
        shopModel = gltf.scene;

        // Centrar modelo automáticamente.
        const box = new THREE.Box3().setFromObject(shopModel);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        shopModel.position.sub(center);

        // Ajustar escala visual a la cámara.
        const maxDimension = Math.max(
          size.x,
          size.y,
          size.z
        );

        const targetSize = 7;

        if (maxDimension > 0) {
          const scale = targetSize / maxDimension;
          shopModel.scale.setScalar(scale);
        }

        // Calcular centro de nuevo después de escalar.
        shopModel.position.y -= size.y * 0.05;

        shopScene.add(shopModel);

        // Mejorar materiales.
        shopModel.traverse(object => {
          if (!object.isMesh) return;

          object.castShadow = false;
          object.receiveShadow = false;

          if (object.material) {
            object.material.needsUpdate = true;
          }
        });

        if (scenePlaceholder) {
          scenePlaceholder.style.display = 'none';
        }

        resize3D();
        start3DAnimation();
      },

      undefined,

      error => {
        console.warn('No se pudo cargar el modelo 3D:', error);

        updatePlaceholder(
          'No se encontró el modelo. Revisa assets/donut-shop.glb'
        );
      }
    );

    // Redimensionar canvas cuando cambie el contenedor.
    if ('ResizeObserver' in window) {
      const resizeObserver = new ResizeObserver(resize3D);
      resizeObserver.observe(sceneElement);
    } else {
      window.addEventListener('resize', resize3D);
    }

  } catch (error) {
    console.error('Error inicializando Three.js:', error);

    updatePlaceholder(
      'No se pudo iniciar la escena 3D'
    );
  }
}


/* =========================================
   12. AJUSTAR CÁMARA
========================================= */

function resize3D() {
  if (!renderer || !sceneCamera || !sceneElement) return;

  const width = sceneElement.clientWidth;
  const height = sceneElement.clientHeight;

  if (!width || !height) return;

  const aspect = width / height;
  const viewSize = 5;

  sceneCamera.left = -viewSize * aspect;
  sceneCamera.right = viewSize * aspect;
  sceneCamera.top = viewSize;
  sceneCamera.bottom = -viewSize;

  sceneCamera.updateProjectionMatrix();

  renderer.setSize(width, height);
}


/* =========================================
   13. MOVIMIENTO DE CÁMARA
========================================= */

sceneElement?.addEventListener('pointermove', event => {
  const rect = sceneElement.getBoundingClientRect();

  pointerX =
    ((event.clientX - rect.left) / rect.width - 0.5) * 0.5;

  pointerY =
    ((event.clientY - rect.top) / rect.height - 0.5) * 0.3;
});

sceneElement?.addEventListener('pointerleave', () => {
  pointerX = 0;
  pointerY = 0;
});


/* =========================================
   14. ANIMACIÓN 3D
========================================= */

function start3DAnimation() {
  if (!renderer || !shopScene || !sceneCamera) return;
  if (!sceneIsVisible) return;
  if (animationFrame) return;

  function animate() {
    if (!sceneIsVisible) {
      animationFrame = null;
      return;
    }

    animationFrame = requestAnimationFrame(animate);

    if (shopModel) {
      // Movimiento muy sutil, sin marear.
      shopModel.rotation.y +=
        (pointerX * 0.10 - shopModel.rotation.y) * 0.025;
    }

    if (sceneCamera) {
      sceneCamera.position.x +=
        (8 + pointerX * 2 - sceneCamera.position.x) * 0.025;

      sceneCamera.position.y +=
        (9 - pointerY * 1.5 - sceneCamera.position.y) * 0.025;

      sceneCamera.lookAt(0, 0, 0);
    }

    renderer.render(shopScene, sceneCamera);
  }

  animate();
}

function stop3DAnimation() {
  if (animationFrame) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }
}


/* =========================================
   15. ACTIVAR 3D SOLO CUANDO SEA NECESARIO
========================================= */

if (sceneElement) {
  const sceneObserver = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        sceneIsVisible = entry.isIntersecting;

        if (sceneIsVisible) {
          if (!sceneInitialized) {
            initialize3D();
          } else {
            start3DAnimation();
          }
        } else {
          stop3DAnimation();
        }
      });
    },
    {
      root: pageContainer || null,
      rootMargin: '100px',
      threshold: 0.05
    }
  );

  sceneObserver.observe(sceneElement);
}


/* =========================================
   16. ICONOS
========================================= */

document.addEventListener('DOMContentLoaded', () => {
  refreshIcons();
});

// Algunos CDN cargan Lucide después del módulo.
window.addEventListener('load', refreshIcons);

console.log('DONAS® — Sitio iniciado correctamente.');
