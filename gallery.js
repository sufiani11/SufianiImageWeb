// Polaroid Gallery - Main JavaScript
// One transform system owns each card's transform (rotation + parallax + flip),
// while position is driven through left/top. This avoids the transforms fighting
// each other, which previously caused cards to drift off-screen.

class PolaroidGallery {
    constructor() {
        this.polaroids = [];
        this.currentMode = 'freeform';
        this.isDragging = false;
        this.currentDragCard = null;
        this.dragOffset = { x: 0, y: 0 };
        this.slideshowIndex = 0;
        this.slideshowInterval = null;

        // Parallax state (eased toward target each frame)
        this.parallax = { x: 0, y: 0, tx: 0, ty: 0 };

        this.polaroidData = [
            { id: 'moriyama_01', photographer: 'Daido Moriyama', style: 'Gritty black & white street photography with are-bure-boke aesthetic', year: '1970s-1980s', caption: 'Tokyo alleyway', image: 'resources/polaroids/moriyama_01.png' },
            { id: 'moriyama_02', photographer: 'Daido Moriyama', style: 'Are-bure-boke: grainy, blurry, out-of-focus street scenes', year: '1970s-1980s', caption: 'Urban energy', image: 'resources/polaroids/moriyama_02.png' },
            { id: 'araki_01', photographer: 'Nobuyoshi Araki', style: 'Intimate diary photography with flowers and personal moments', year: '1980s-1990s', caption: 'Cherry blossoms', image: 'resources/polaroids/araki_01.png' },
            { id: 'araki_02', photographer: 'Nobuyoshi Araki', style: 'Kinbaku-inspired artistic restraint and intimate expression', year: '1980s-1990s', caption: 'Bound flowers', image: 'resources/polaroids/araki_02.png' },
            { id: 'ninagawa_01', photographer: 'Mika Ninagawa', style: 'Vivid Ninagawa Color with explosive floral compositions', year: '2000s-present', caption: 'Explosive blossoms', image: 'resources/polaroids/ninagawa_01.png' },
            { id: 'ninagawa_02', photographer: 'Mika Ninagawa', style: 'Hyper-saturated colors blurring reality and fantasy', year: '2000s-present', caption: 'Surreal flowers', image: 'resources/polaroids/ninagawa_02.png' },
            { id: 'sugimoto_01', photographer: 'Hiroshi Sugimoto', style: 'Minimalist seascapes with zen simplicity', year: '1980s-present', caption: 'Timeless sea', image: 'resources/polaroids/sugimoto_01.png' },
            { id: 'sugimoto_02', photographer: 'Hiroshi Sugimoto', style: 'Long exposure ocean horizons with infinite variations', year: '1980s-present', caption: 'Ocean horizon', image: 'resources/polaroids/sugimoto_02.png' },
            { id: 'arbus_01', photographer: 'Diane Arbus', style: 'Unusual subjects revealing human vulnerability', year: '1960s-1970s', caption: 'Unique soul', image: 'resources/polaroids/arbus_01.png' },
            { id: 'arbus_02', photographer: 'Diane Arbus', style: 'Strange portraits with psychological depth', year: '1960s-1970s', caption: 'Unconventional beauty', image: 'resources/polaroids/arbus_02.png' },
            { id: 'adams_01', photographer: 'Ansel Adams', style: 'Majestic landscapes with Zone System mastery', year: '1920s-1980s', caption: 'Mountain majesty', image: 'resources/polaroids/adams_01.png' },
            { id: 'adams_02', photographer: 'Ansel Adams', style: 'Environmental grandeur with perfect tonal control', year: '1920s-1980s', caption: 'Forest sanctuary', image: 'resources/polaroids/adams_02.png' }
        ];

        this.init();
    }

    init() {
        this.setupEventListeners();
        this.createPolaroids();
        this.arrangeFreeform();
        this.startSlideshow();
        this.startRenderLoop();
        this.hideHeaderOnInactivity();
    }

    // ---- card transform: single source of truth ----
    applyTransform(card) {
        const i = this.polaroids.indexOf(card);
        const rot = parseFloat(card.dataset.rot || '0');
        const flipped = card.dataset.flipped === '1';

        if (card === this.currentDragCard) {
            card.style.transform = `rotate(${rot + 4}deg) scale(1.06)`;
            return;
        }
        if (this.currentMode === 'slideshow') {
            card.style.transform = 'rotate(0deg)' + (flipped ? ' rotateY(180deg)' : '');
            return;
        }
        const depth = (i % 3 + 1) * 0.5;
        const tx = this.parallax.x * depth;
        const ty = this.parallax.y * depth;
        card.style.transform = `translate(${tx}px, ${ty}px) rotate(${rot}deg)` + (flipped ? ' rotateY(180deg)' : '');
    }

    startRenderLoop() {
        const tick = () => {
            // ease parallax toward target
            this.parallax.x += (this.parallax.tx - this.parallax.x) * 0.08;
            this.parallax.y += (this.parallax.ty - this.parallax.y) * 0.08;
            this.polaroids.forEach(card => {
                if (card === this.currentDragCard) return;
                this.applyTransform(card);
            });
            requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    }

    setupEventListeners() {
        document.querySelectorAll('.mode-button').forEach(button => {
            button.addEventListener('click', (e) => this.switchMode(e.currentTarget.dataset.mode));
        });

        document.getElementById('shuffleButton').addEventListener('click', () => this.shufflePolaroids());

        document.addEventListener('keydown', (e) => {
            switch (e.key) {
                case ' ': e.preventDefault(); this.shufflePolaroids(); break;
                case 'f': this.switchMode('freeform'); break;
                case 'g': this.switchMode('grid'); break;
                case 's': this.switchMode('slideshow'); break;
                case 'Escape': this.flipAllCards(false); break;
            }
        });

        document.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        document.addEventListener('mouseup', () => this.handleMouseUp());
        document.addEventListener('touchmove', (e) => this.handleTouchMove(e), { passive: false });
        document.addEventListener('touchend', () => this.handleMouseUp());

        // Parallax target follows pointer
        document.addEventListener('mousemove', (e) => {
            this.parallax.tx = (e.clientX / window.innerWidth - 0.5) * 18;
            this.parallax.ty = (e.clientY / window.innerHeight - 0.5) * 18;
        });

        window.addEventListener('resize', () => {
            if (this.currentMode === 'freeform') this.arrangeFreeform();
            else if (this.currentMode === 'grid') this.arrangeGrid();
            else if (this.currentMode === 'slideshow') this.centerSlideshowCards();
        });
    }

    createPolaroids() {
        const canvas = document.getElementById('galleryCanvas');

        this.polaroidData.forEach((data, index) => {
            const card = document.createElement('div');
            card.className = 'polaroid-card fade-in';
            card.dataset.id = data.id;
            card.dataset.photographer = data.photographer;
            card.dataset.rot = '0';

            card.innerHTML = `
                <div class="polaroid-front">
                    <img src="${data.image}" alt="${data.caption}" class="polaroid-image" loading="lazy">
                    <div class="polaroid-caption">${data.caption}</div>
                </div>
                <div class="polaroid-back">
                    <div class="photographer-name">${data.photographer}</div>
                    <div class="photographer-style">${data.style}</div>
                    <div class="photographer-year">${data.year}</div>
                </div>
            `;

            card.addEventListener('mousedown', (e) => this.handleMouseDown(e, card));
            card.addEventListener('touchstart', (e) => this.handleTouchStart(e, card), { passive: false });
            card.addEventListener('dblclick', () => this.flipCard(card));

            canvas.appendChild(card);
            this.polaroids.push(card);

            setTimeout(() => {
                anime({ targets: card, opacity: [0, 1], duration: 600, easing: 'easeOutQuad' });
                card.classList.remove('fade-in');
            }, index * 100);
        });
    }

    // Animate a card's position (left/top) and rotation through a proxy object,
    // so only applyTransform ever writes to card.style.transform.
    animateCard(card, x, y, rot, duration = 1000, delay = 0, easing = 'easeOutElastic(1, .8)') {
        const proxy = { rot: parseFloat(card.dataset.rot || '0') };
        anime({
            targets: card,
            left: x + 'px',
            top: y + 'px',
            duration, delay, easing
        });
        anime({
            targets: proxy,
            rot: rot,
            duration, delay, easing,
            update: () => { card.dataset.rot = proxy.rot; }
        });
    }

    arrangeFreeform() {
        const canvas = document.getElementById('galleryCanvas');
        const rect = canvas.getBoundingClientRect();
        const n = this.polaroids.length;

        this.polaroids.forEach((card, index) => {
            const angle = (index / n) * 2 * Math.PI + (Math.random() - 0.5) * 0.5;
            const radius = 150 + Math.random() * 200;
            let x = rect.width / 2 + Math.cos(angle) * radius - 100;
            let y = rect.height / 2 + Math.sin(angle) * radius - 120;
            x = Math.max(20, Math.min(x, rect.width - 220));
            y = Math.max(120, Math.min(y, rect.height - 260));
            const rotation = (Math.random() - 0.5) * 30;

            card.style.left = x + 'px';
            card.style.top = y + 'px';
            card.dataset.rot = String(rotation);
        });
    }

    arrangeGrid() {
        const cols = this.gridCols();
        const spacing = 240;
        const startX = 60;
        const startY = 140;

        this.polaroids.forEach((card, index) => {
            const col = index % cols;
            const row = Math.floor(index / cols);
            const x = startX + col * spacing;
            const y = startY + row * (spacing - 40);
            this.animateCard(card, x, y, 0, 800, index * 50, 'easeOutCubic');
        });
    }

    gridCols() {
        const w = document.getElementById('galleryCanvas').clientWidth;
        return Math.max(1, Math.min(4, Math.floor((w - 60) / 240)));
    }

    centerSlideshowCards() {
        const canvas = document.getElementById('galleryCanvas');
        const x = (canvas.clientWidth - 200) / 2;
        const y = Math.max(140, (window.innerHeight - 240) / 2);
        this.polaroids.forEach(card => {
            card.style.left = x + 'px';
            card.style.top = y + 'px';
        });
    }

    startSlideshow() {
        this.slideshowInterval = setInterval(() => {
            if (this.currentMode === 'slideshow') this.nextSlide();
        }, 4000);
    }

    nextSlide() {
        this.polaroids.forEach(card => { card.style.opacity = '0'; card.style.zIndex = '5'; });
        this.slideshowIndex = (this.slideshowIndex + 1) % this.polaroids.length;
        const active = this.polaroids[this.slideshowIndex];
        active.style.opacity = '1';
        active.style.zIndex = '10';
    }

    switchMode(mode) {
        if (!mode || mode === this.currentMode && mode !== 'slideshow') {
            // still allow re-entering, but avoid redundant work
        }
        this.currentMode = mode;

        document.querySelectorAll('.mode-button').forEach(btn => btn.classList.remove('active'));
        const btn = document.querySelector(`[data-mode="${mode}"]`);
        if (btn) btn.classList.add('active');

        const canvas = document.getElementById('galleryCanvas');
        canvas.className = `gallery-canvas ${mode}-mode`;

        // reset per-card visual state when leaving slideshow
        if (mode !== 'slideshow') {
            this.polaroids.forEach(card => { card.style.opacity = '1'; card.style.zIndex = ''; });
        }

        switch (mode) {
            case 'freeform': this.arrangeFreeform(); break;
            case 'grid': this.arrangeGrid(); break;
            case 'slideshow':
                this.centerSlideshowCards();
                this.polaroids.forEach(c => { c.style.opacity = '0'; });
                this.polaroids[this.slideshowIndex].style.opacity = '1';
                this.polaroids[this.slideshowIndex].style.zIndex = '10';
                break;
        }
    }

    shufflePolaroids() {
        if (this.currentMode === 'grid') {
            const cols = this.gridCols();
            const spacing = 240, startX = 60, startY = 140;
            const positions = this.polaroids.map((_, i) => ({
                x: startX + (i % cols) * spacing,
                y: startY + Math.floor(i / cols) * (spacing - 40)
            }));
            positions.sort(() => Math.random() - 0.5);
            this.polaroids.forEach((card, index) => {
                this.animateCard(card, positions[index].x, positions[index].y, (Math.random() - 0.5) * 10, 1000, index * 80);
            });
        } else if (this.currentMode === 'freeform') {
            const canvas = document.getElementById('galleryCanvas');
            const rect = canvas.getBoundingClientRect();
            this.polaroids.forEach((card, index) => {
                const x = Math.random() * (rect.width - 220) + 20;
                const y = Math.random() * (rect.height - 260) + 120;
                const rotation = (Math.random() - 0.5) * 45;
                this.animateCard(card, x, y, rotation, 1200, index * 60, 'easeOutElastic(1, .6)');
            });
        } else {
            // slideshow: just advance
            this.nextSlide();
        }

        const button = document.getElementById('shuffleButton');
        anime({ targets: button, scale: [1, 1.1, 1], rotate: [0, 360], duration: 600, easing: 'easeOutElastic(1, .8)' });
    }

    flipCard(card) {
        const flipped = card.dataset.flipped === '1';
        card.dataset.flipped = flipped ? '0' : '1';
        this.applyTransform(card);
    }

    flipAllCards(flipped) {
        this.polaroids.forEach(card => {
            card.dataset.flipped = flipped ? '1' : '0';
            this.applyTransform(card);
        });
    }

    handleMouseDown(e, card) {
        if (this.currentMode === 'slideshow') return;
        this.isDragging = true;
        this.currentDragCard = card;
        card.classList.add('dragging');

        const rect = card.getBoundingClientRect();
        this.dragOffset.x = e.clientX - rect.left;
        this.dragOffset.y = e.clientY - rect.top;
        this.applyTransform(card);
        e.preventDefault();
    }

    handleTouchStart(e, card) {
        if (e.touches.length === 1) {
            const t = e.touches[0];
            this.handleMouseDown({ clientX: t.clientX, clientY: t.clientY, preventDefault: () => e.preventDefault() }, card);
        }
    }

    handleMouseMove(e) {
        if (!this.isDragging || !this.currentDragCard) return;
        const canvas = document.getElementById('galleryCanvas');
        const rect = canvas.getBoundingClientRect();
        const x = e.clientX - rect.left - this.dragOffset.x;
        const y = e.clientY - rect.top - this.dragOffset.y;
        this.currentDragCard.style.left = Math.max(0, Math.min(x, rect.width - 200)) + 'px';
        this.currentDragCard.style.top = Math.max(0, Math.min(y, rect.height - 240)) + 'px';
    }

    handleTouchMove(e) {
        if (this.isDragging && e.touches.length === 1) {
            e.preventDefault();
            const t = e.touches[0];
            this.handleMouseMove({ clientX: t.clientX, clientY: t.clientY });
        }
    }

    handleMouseUp() {
        if (this.isDragging && this.currentDragCard) {
            this.currentDragCard.classList.remove('dragging');
            const card = this.currentDragCard;
            this.currentDragCard = null;
            this.isDragging = false;
            this.applyTransform(card);
        }
    }

    hideHeaderOnInactivity() {
        let timer;
        const header = document.getElementById('headerBar');
        const hint = document.getElementById('hintBar');
        const show = () => {
            header.classList.remove('hidden');
            clearTimeout(timer);
            timer = setTimeout(() => header.classList.add('hidden'), 3000);
        };
        timer = setTimeout(() => header.classList.add('hidden'), 2500);
        // fade the hint out after a few seconds
        setTimeout(() => { if (hint) anime({ targets: hint, opacity: 0, duration: 800, easing: 'linear' }); }, 5000);

        ['mousemove', 'click', 'touchstart', 'keydown'].forEach(evt =>
            document.addEventListener(evt, show)
        );
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new PolaroidGallery();
});
