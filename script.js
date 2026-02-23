document.addEventListener('DOMContentLoaded', () => {

    // --- 1. State Management (The Showroom Database) ---
    // Think of this as your primary Data Table or Struct in UE5
    const showroomData = [
        { id: 1, name: 'Kumo Lounge', category: 'seating', price: 850, img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?q=80&w=800&auto=format&fit=crop' },
        { id: 2, name: 'Akari Pendant', category: 'lighting', price: 320, img: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?q=80&w=800&auto=format&fit=crop' },
        { id: 3, name: 'Wabi Side Table', category: 'decor', price: 410, img: 'https://images.unsplash.com/photo-1604578762246-41134e37f9cc?q=80&w=800&auto=format&fit=crop' },
        { id: 4, name: 'Senza Sofa', category: 'seating', price: 1200, img: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?q=80&w=800&auto=format&fit=crop' },
        { id: 5, name: 'Tsuchi Vase', category: 'decor', price: 150, img: 'https://images.unsplash.com/photo-1613545325278-f24b0cae1224?q=80&w=800&auto=format&fit=crop' },
        { id: 6, name: 'Hikari Floor Lamp', category: 'lighting', price: 580, img: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=80&w=800&auto=format&fit=crop' }
    ];

    let cartCount = 0;
    let exitIntentTriggered = false;

    // --- DOM Elements ---
    const gridContainer = document.getElementById('showroom-grid');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const cursor = document.getElementById('custom-cursor');
    
    // Modal Elements
    const itemModal = document.getElementById('item-modal');
    const modalImg = document.getElementById('modal-img');
    const modalTitle = document.getElementById('modal-title');
    const modalCat = document.getElementById('modal-cat');
    const modalPrice = document.getElementById('modal-price');
    const closeModalBtn = document.getElementById('close-modal');
    const addToBlueprintBtn = document.getElementById('add-to-blueprint');
    const cartDisplay = document.getElementById('cart-count');

    // --- 2. Custom Cursor Logic (Player Controller Input) ---
    document.addEventListener('mousemove', (e) => {
        // Update cursor position directly to mouse coordinates
        cursor.style.transform = `translate(calc(${e.clientX}px - 50%), calc(${e.clientY}px - 50%))`;
    });

    // Morph cursor on interactive elements (Hit Detection)
    const attachCursorEvents = () => {
        // We select all newly added interactive classes: nav links, lookbook items, footer forms
        const interactives = document.querySelectorAll('.interactive, button, .grid-item, a, input');
        
        interactives.forEach(el => {
            // Remove old listeners first to prevent memory leaks if re-rendered
            el.removeEventListener('mouseenter', addCursorHover);
            el.removeEventListener('mouseleave', removeCursorHover);
            
            // Add fresh listeners
            el.addEventListener('mouseenter', addCursorHover);
            el.addEventListener('mouseleave', removeCursorHover);
        });
    };

    const addCursorHover = () => cursor.classList.add('hover-state');
    const removeCursorHover = () => cursor.classList.remove('hover-state');

    // --- 3. 3D Hero Tracking (Physics Math) ---
    const heroSection = document.getElementById('hero-section');
    const heroImg = document.getElementById('hero-img');

    if(heroSection && heroImg) {
        heroSection.addEventListener('mousemove', (e) => {
            // Calculating the delta from the center of the screen
            const xAxis = (window.innerWidth / 2 - e.pageX) / 40; 
            const yAxis = (window.innerHeight / 2 - e.pageY) / 40;
            // Applying rotational transform to simulate depth
            heroImg.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
        });

        heroSection.addEventListener('mouseleave', () => {
            // Snap back smoothly when the "player" leaves the trigger volume
            heroImg.style.transform = `rotateY(0deg) rotateX(0deg)`;
            heroImg.style.transition = `transform 0.8s ease`; 
        });
        
        heroSection.addEventListener('mouseenter', () => {
            // Resume tight, responsive tracking
            heroImg.style.transition = `transform 0.1s ease-out`; 
        });
    }

    // --- 4. Parallax Scroll Effect (Event Tick equivalent) ---
    // Adds a subtle upward sweep to the philosophy image as you scroll down
    const parallaxImg = document.querySelector('.parallax-img');
    window.addEventListener('scroll', () => {
        if(parallaxImg) {
            let scrollPos = window.scrollY;
            // The multiplier (0.1) controls the speed of the parallax relative to scroll
            parallaxImg.style.transform = `translateY(${scrollPos * 0.1}px) scale(1.05)`;
        }
    });

    // --- 5. Render & Filter System (Dynamic Spawning) ---
    const renderGrid = (filter = 'all') => {
        gridContainer.innerHTML = ''; // Clear current actors
        
        const filteredData = filter === 'all' 
            ? showroomData 
            : showroomData.filter(item => item.category === filter);
        
        filteredData.forEach((item, index) => {
            const delay = index * 0.1; // Staggered animation delay
            const el = document.createElement('div');
            el.className = 'grid-item interactive';
            el.style.animationDelay = `${delay}s`;
            
            el.innerHTML = `
                <div class="item-img-wrapper">
                    <img src="${item.img}" alt="${item.name}">
                </div>
                <div class="item-meta">
                    <span>${item.name}</span>
                    <span>$${item.price}</span>
                </div>
            `;
            
            // Bind click event to open specific modal with this item's data
            el.addEventListener('click', () => openModal(item));
            gridContainer.appendChild(el);
        });
        
        // Rebind cursor morphing to the newly spawned DOM nodes
        attachCursorEvents(); 
    };

    filterBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // State management for active filter button
            filterBtns.forEach(b => b.classList.remove('active'));
            e.target.classList.add('active');
            renderGrid(e.target.getAttribute('data-filter'));
        });
    });

    // --- 6. Modal & Cart Functionality (UI Overlay Logic) ---
    const openModal = (item) => {
        modalImg.src = item.img;
        modalTitle.textContent = item.name;
        modalCat.textContent = item.category;
        modalPrice.textContent = `$${item.price}`;
        itemModal.classList.add('active'); // Triggers CSS transition
    };

    closeModalBtn.addEventListener('click', () => {
        itemModal.classList.remove('active');
    });

    // Close modal if clicking on the overlay background (outside the modal content)
    itemModal.addEventListener('click', (e) => {
        if (e.target === itemModal) {
            itemModal.classList.remove('active');
        }
    });

    addToBlueprintBtn.addEventListener('click', () => {
        cartCount++;
        cartDisplay.textContent = cartCount;
        addToBlueprintBtn.textContent = 'Added';
        addToBlueprintBtn.style.background = 'var(--wood-warm)';
        
        // Visual feedback reset
        setTimeout(() => {
            addToBlueprintBtn.textContent = 'Add to Blueprint';
            addToBlueprintBtn.style.background = 'var(--charcoal)';
            itemModal.classList.remove('active');
        }, 800);
    });

    // --- 7. Exit Intent Trigger (Collision Box at top of screen) ---
    const exitModal = document.getElementById('exit-modal');
    const closeExitModalBtn = document.getElementById('close-exit-modal');
    const returnToStudioBtn = document.getElementById('return-to-studio');

    document.addEventListener('mouseleave', (e) => {
        // Trigger only if mouse goes out the top of the viewport (Y < 0) and hasn't triggered yet
        if (e.clientY < 0 && !exitIntentTriggered) {
            exitIntentTriggered = true;
            exitModal.classList.add('active');
        }
    });

    const closeExitModal = () => exitModal.classList.remove('active');
    closeExitModalBtn.addEventListener('click', closeExitModal);
    returnToStudioBtn.addEventListener('click', closeExitModal);

    // --- Initialization ---
    // Fire off the initial setup sequence
    renderGrid();
    attachCursorEvents();
});