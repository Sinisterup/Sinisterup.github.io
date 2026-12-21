/* Shared by index.html and every page in levels/. Everything works without it;
   this only adds the title-screen shortcuts, the menu selector and lazy media. */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =============================================
   TITLE SCREEN: Enter, click or tap continues to the menu
   (scrolling just scrolls, and PRESS START is a plain #menu link)
   ============================================= */
const title = document.getElementById('home');
const menuItems = [...document.querySelectorAll('.menu-list a')];

function goToMenu() {
    if (location.hash === '#menu') document.getElementById('menu').scrollIntoView();
    else location.hash = 'menu';
    selectItem(0, true);
}

if (title) {
    title.addEventListener('click', e => {
        if (e.target.closest('a')) return;   // PRESS START handles itself
        goToMenu();
    });
    document.addEventListener('keydown', e => {
        if (e.key !== 'Enter' || e.altKey || e.ctrlKey || e.metaKey) return;
        const onTitle = e.target === document.body || title.contains(e.target);
        if (onTitle && title.getBoundingClientRect().bottom > window.innerHeight / 2) {
            e.preventDefault();
            goToMenu();
        }
    });
}

/* =============================================
   MAIN MENU: one selected item, moved by arrows, mouse or touch
   ============================================= */
function selectItem(i, focus) {
    if (!menuItems.length) return;
    const n = (i + menuItems.length) % menuItems.length;
    menuItems.forEach((a, j) => a.classList.toggle('is-sel', j === n));
    if (focus) menuItems[n].focus({ preventScroll: true });
}

if (menuItems.length) {
    const menu = document.getElementById('menu');
    let menuInView = false;
    selectItem(0, false);

    menuItems.forEach((a, i) => {
        a.addEventListener('focus', () => selectItem(i, false));
        a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') selectItem(i, true); });
    });

    if ('IntersectionObserver' in window) {
        new IntersectionObserver(([en]) => { menuInView = en.intersectionRatio > 0.5; }, { threshold: [0, 0.5, 1] })
            .observe(menu.querySelector('.menu-box'));
    }

    document.addEventListener('keydown', e => {
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        const inMenu = menu.contains(e.target);
        if (!inMenu && !(e.target === document.body && menuInView)) return;
        const cur = menuItems.findIndex(a => a.classList.contains('is-sel'));
        const moves = { ArrowDown: cur + 1, ArrowUp: cur - 1, Home: 0, End: menuItems.length - 1 };
        if (e.key in moves) {
            e.preventDefault();
            selectItem(moves[e.key], true);
        } else if (e.key === 'Enter' && !inMenu) {
            e.preventDefault();
            menuItems[cur].click();
        }
    });

    // arriving at #menu (PRESS START, back button, deep link) puts the cursor on the first item
    const focusMenuIfTarget = () => { if (location.hash === '#menu') selectItem(0, true); };
    window.addEventListener('hashchange', focusMenuIfTarget);
    focusMenuIfTarget();
}

/* =============================================
   HUD: on the index it appears once you leave the title screen
   ============================================= */
const hud = document.querySelector('.hud[data-autohide]');
if (hud && title && 'IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => {
        hud.classList.toggle('is-shown', en.intersectionRatio < 0.35);
    }, { threshold: [0, 0.35, 1] }).observe(title);
} else if (hud) {
    hud.classList.add('is-shown');
}

/* =============================================
   CLICK-TO-LOAD PLAYERS (itch.io builds, YouTube)
   Nothing third-party loads until the visitor asks for it.
   ============================================= */
// itch.io builds have a fixed canvas size, so the player keeps that size and is scaled to the box
function fitPlayer(box, iframe, w, h) {
    box.style.aspectRatio = `${w} / ${h}`;
    Object.assign(iframe.style, { width: `${w}px`, height: `${h}px`, maxWidth: 'none', transformOrigin: '0 0' });
    const fit = () => { iframe.style.transform = `scale(${box.clientWidth / w})`; };
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(box);
}

document.querySelectorAll('[data-embed]').forEach(btn => {
    btn.addEventListener('click', () => {
        const box = btn.closest('.embed');
        const iframe = document.createElement('iframe');
        iframe.src = btn.dataset.embed;
        iframe.title = btn.dataset.title || 'Embedded player';
        iframe.allow = 'autoplay; fullscreen; gamepad; encrypted-media; picture-in-picture';
        iframe.allowFullscreen = true;
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        box.replaceChildren(iframe);
        if (btn.dataset.size) fitPlayer(box, iframe, ...btn.dataset.size.split('x').map(Number));
        iframe.focus();
    });
});

/* =============================================
   SILENT LOOPS: load and play only while on screen
   ============================================= */
const clips = document.querySelectorAll('video.clip');
if (reducedMotion) {
    clips.forEach(v => { v.controls = true; });   // no autoplay: let people start it themselves
} else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
        entries.forEach(({ target, isIntersecting }) => {
            if (isIntersecting) target.play().catch(() => {});
            else target.pause();
        });
    }, { threshold: 0.4 });
    clips.forEach(v => io.observe(v));
}
