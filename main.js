/* Shared by index.html and every page in levels/. Everything works without it;
   this only adds the menu selector and lazy media. */
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =============================================
   MAIN MENU: one selected item, moved by arrows or mouse.
   The preview shows the last selected game, and only its clip loads and plays.
   ============================================= */
const firstScreen = document.getElementById('menu');   // index.html only

if (firstScreen) {
    const items = [...firstScreen.querySelectorAll('.menu a')];
    const previewLayout = window.matchMedia('(min-width: 900px) and (hover: hover)');   // same query as style.css
    const hud = document.querySelector('.hud[data-autohide]');
    let cur = 0;
    let inView = true;

    const syncClips = () => firstScreen.querySelectorAll('.menu-clip').forEach(v => {
        const play = inView && previewLayout.matches && !reducedMotion && v.closest('a').classList.contains('is-shown');
        if (play) v.play().catch(() => {});
        else v.pause();
    });

    const selectItem = (i, focus) => {
        cur = (i + items.length) % items.length;
        const isGame = items[cur].closest('.menu-games');
        items.forEach((a, j) => {
            a.classList.toggle('is-sel', j === cur);
            if (isGame) a.classList.toggle('is-shown', j === cur);
        });
        if (focus) items[cur].focus({ preventScroll: true });
        syncClips();
    };

    items.forEach((a, i) => {
        a.addEventListener('focus', () => { if (i !== cur) selectItem(i, false); });
        a.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') selectItem(i, true); });
    });

    document.addEventListener('keydown', e => {
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        const inMenu = items.includes(e.target);
        if (!inMenu && !(e.target === document.body && inView)) return;
        const moves = { ArrowDown: cur + 1, ArrowUp: cur - 1, Home: 0, End: items.length - 1 };
        if (e.key in moves) {
            e.preventDefault();
            selectItem(moves[e.key], true);
        } else if (e.key === 'Enter' && !inMenu) {
            e.preventDefault();
            items[cur].click();
        }
    });

    // the top bar appears, and the clips stop, once most of the first screen has scrolled away
    new IntersectionObserver(([en]) => {
        inView = en.intersectionRatio >= 0.35;
        hud.classList.toggle('is-shown', !inView);
        syncClips();
    }, { threshold: [0, 0.35] }).observe(firstScreen);

    previewLayout.addEventListener('change', syncClips);
    selectItem(0, false);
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
