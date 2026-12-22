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
        const from = cur;
        cur = (i + items.length) % items.length;
        const isGame = items[cur].closest('.menu-games');
        items.forEach((a, j) => {
            a.classList.toggle('is-sel', j === cur);
            if (isGame) a.classList.toggle('is-shown', j === cur);
        });
        if (focus) items[cur].focus({ preventScroll: true });
        syncClips();
        guard(cur !== from);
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
        wake();
    }, { threshold: [0, 0.35] }).observe(firstScreen);

    /* ---------- The rival ----------
       A scripted square that chases the mouse, or stands guard beside the selected menu item.
       It moves only on screens with a mouse, while the first screen is showing and the tab is active. */
    const TOP_SPEED = 480;        // px per second, a bit slower than a normal mouse movement
    const ACCEL = 1500;           // low enough that it overshoots on sharp turns
    const IDLE_SPEED = 130;
    const IDLE_AFTER = 4000;      // ms without mouse movement before it slows down and circles
    const REACH = 16;             // px from the cursor that counts as a tag
    const EDGE = 20;
    const THOUGHT_GAP = 2500;     // ms between thoughts, unless the selection changes
    const THOUGHTS = {
        chase: ['HUNT: Going straight for them because the way is clear.',
                'HUNT: Taking the corners wide because I can\'t turn that fast.'],
        stopped: ['HUNT: Closing in because they stopped moving.'],
        idle: ['BAIT: Hanging back because they expect me to rush.',
               'WAIT: Circling because they have to move sometime.'],
        tag: ['HUNT: Starting again from the far side because that one counted.',
              'WAIT: Giving them a head start because I just got a tag.'],
    };

    const menuBox = firstScreen.querySelector('.menu');
    const wordEl = firstScreen.querySelector('.thought-word');
    const textEl = firstScreen.querySelector('.thought-text');
    const tagsEl = firstScreen.querySelector('.rival-tags');
    const tagPop = firstScreen.querySelector('.tag-pop');
    const toggle = firstScreen.querySelector('.rival-toggle');
    // the rival itself, then its trail: each square follows the one before it
    const squares = [1, 0.4, 0.28, 0.18, 0.1].map(opacity => {
        const el = document.createElement('span');
        el.className = 'rival';
        el.setAttribute('aria-hidden', 'true');
        el.style.opacity = opacity;
        firstScreen.prepend(el);
        return { el, x: 0, y: 0 };
    });
    const body = squares[0];

    let rivalOn = true;
    try { rivalOn = localStorage.getItem('rival') !== 'off'; } catch { /* storage blocked: start on */ }

    let frame = 0, lastTime = 0;
    let vx = 0, vy = 0, angle = 0, tags = 0, restUntil = 0;
    let mouseX = 0, mouseY = 0, movedAt = 0;
    let chasing = false;          // false = guarding the selected menu item
    let situation = 'guard';
    let size = null, box = null, post = null;
    let thoughtAt = -Infinity, thoughtTimer = 0;

    const clamp = (v, min, max) => Math.min(Math.max(v, min), max);

    function say(line) {
        clearTimeout(thoughtTimer);
        thoughtAt = performance.now();
        const [word, text] = line.split(': ');
        wordEl.textContent = word;
        textEl.textContent = text;
    }
    function think(line, now) {
        clearTimeout(thoughtTimer);
        const wait = THOUGHT_GAP - (performance.now() - thoughtAt);
        if (now || wait <= 0) say(line);
        else thoughtTimer = setTimeout(say, wait, line);
    }
    function thinkAbout(name) {
        const lines = THOUGHTS[name];
        think(lines[0]);
        lines.push(lines.shift());   // next time, the next line
    }

    function measure() {
        const s = firstScreen.getBoundingClientRect(), m = menuBox.getBoundingClientRect();
        const l = items[cur].querySelector('.menu-label').getBoundingClientRect();
        size = { w: s.width, h: s.height };
        box = { left: m.left - s.left, right: m.right - s.left, top: m.top - s.top, bottom: m.bottom - s.top };
        const first = !post;
        post = { x: box.right + EDGE, y: (l.top + l.bottom) / 2 - s.top };   // just outside the menu
        if (first) moveAll(post.x, post.y);
    }
    function moveAll(x, y) {
        vx = vy = 0;
        squares.forEach(q => { q.x = x; q.y = y; });
        draw();
    }
    function draw() {
        squares.forEach(q => { q.el.style.transform = `translate(${Math.round(q.x - 7)}px, ${Math.round(q.y - 7)}px)`; });
    }

    function tag(mx, my, now) {
        tags += 1;
        tagsEl.textContent = `Tags ${tags}`;
        tagPop.style.transform = `translate(${Math.round(clamp(mx + 14, 0, size.w - 70))}px, ${Math.round(clamp(my - 34, 0, size.h - 30))}px)`;
        tagPop.classList.add('is-on');
        setTimeout(() => tagPop.classList.remove('is-on'), 600);
        restUntil = now + 700;
        thinkAbout('tag');
        moveAll(mx < size.w / 2 ? size.w - EDGE : EDGE, my < size.h / 2 ? size.h - EDGE : EDGE);
    }

    function step(now) {
        frame = 0;
        const dt = clamp((now - lastTime) / 1000, 0, 0.04);
        lastTime = now;
        const mx = mouseX, my = mouseY + window.scrollY;   // the first screen starts at the top of the page
        const still = now - movedAt;

        const next = !chasing ? 'guard' : still > IDLE_AFTER ? 'idle' : still > 900 ? 'stopped' : 'chase';
        if (next !== situation) {
            situation = next;
            if (next === 'guard') think(items[cur].dataset.thought);
            else thinkAbout(next);
        }

        let to = { x: mx, y: my };
        if (next === 'guard') to = post;
        if (next === 'idle') {
            angle += dt * 1.1;
            to = { x: mx + Math.cos(angle) * 110, y: my + Math.sin(angle) * 110 };
        }
        const dx = clamp(to.x, EDGE, size.w - EDGE) - body.x, dy = clamp(to.y, EDGE, size.h - EDGE) - body.y;
        const dist = Math.hypot(dx, dy) || 0.001;

        if (now >= restUntil) {
            // steer: change the current speed towards the wanted one, by a limited amount per frame
            const want = next === 'guard' ? Math.min(TOP_SPEED, Math.sqrt(1600 * dist)) : next === 'idle' ? IDLE_SPEED : TOP_SPEED;
            const sx = dx / dist * want - vx, sy = dy / dist * want - vy;
            const k = Math.min(1, ACCEL * dt / (Math.hypot(sx, sy) || 1));
            vx += sx * k; vy += sy * k;
            body.x = clamp(body.x + vx * dt, EDGE, size.w - EDGE);
            body.y = clamp(body.y + vy * dt, EDGE, size.h - EDGE);
            if (next === 'guard' && dist < 2) { body.x = post.x; body.y = post.y; vx = vy = 0; }
        }
        const follow = 1 - Math.exp(-dt * 22);
        for (let i = 1; i < squares.length; i++) {
            squares[i].x += (squares[i - 1].x - squares[i].x) * follow;
            squares[i].y += (squares[i - 1].y - squares[i].y) * follow;
        }
        draw();

        if ((next === 'chase' || next === 'stopped') && now >= restUntil && Math.hypot(mx - body.x, my - body.y) < REACH) tag(mx, my, now);

        const tail = squares[squares.length - 1];
        const parked = next === 'guard' && body.x === post.x && body.y === post.y && Math.hypot(tail.x - body.x, tail.y - body.y) < 0.5;
        if (!parked) wake();   // nothing left to draw once it is parked, until something changes
    }

    function wake() {
        const canMove = rivalOn && inView && !document.hidden && previewLayout.matches && !reducedMotion;
        if (!canMove) { cancelAnimationFrame(frame); frame = 0; return; }
        if (frame) return;
        if (performance.now() - lastTime > 100) lastTime = performance.now();
        frame = requestAnimationFrame(step);
    }

    function guard(changed) {   // the selection moved: change plan and head for that item
        chasing = false;
        measure();
        if (changed) {
            situation = 'guard';
            think(items[cur].dataset.thought, true);
        }
        wake();
    }

    function showRival() {
        firstScreen.classList.toggle('rival-off', !rivalOn);
        firstScreen.classList.toggle('rival-still', !previewLayout.matches || reducedMotion);
        toggle.textContent = `Rival: ${rivalOn ? 'on' : 'off'}`;
        wake();
    }

    document.addEventListener('pointermove', e => {
        if (e.pointerType !== 'mouse') return;
        mouseX = e.clientX; mouseY = e.clientY;
        movedAt = performance.now();
        const y = mouseY + window.scrollY;
        chasing = !(mouseX >= box.left && mouseX <= box.right && y >= box.top && y <= box.bottom);
        wake();
    }, { passive: true });
    document.documentElement.addEventListener('pointerleave', () => { chasing = false; wake(); });
    document.addEventListener('visibilitychange', wake);
    toggle.addEventListener('click', () => {
        rivalOn = !rivalOn;
        try { localStorage.setItem('rival', rivalOn ? 'on' : 'off'); } catch { /* storage blocked: lasts for this visit */ }
        showRival();
    });
    previewLayout.addEventListener('change', () => { syncClips(); showRival(); });
    new ResizeObserver(() => { measure(); wake(); }).observe(firstScreen);

    // touch layout: it thinks about whichever game is in the middle of the screen
    const middle = new IntersectionObserver(entries => entries.forEach(en => {
        if (en.isIntersecting && !previewLayout.matches) think(en.target.dataset.thought);
    }), { rootMargin: '-50% 0px' });
    firstScreen.querySelectorAll('.menu-games a').forEach(a => middle.observe(a));

    selectItem(0, false);
    showRival();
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
    // no autoplay: let people start it themselves (on a card, the clip is on the game's page)
    clips.forEach(v => { v.controls = !v.closest('.level-card'); });
} else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
        entries.forEach(({ target, isIntersecting }) => {
            if (isIntersecting) target.play().catch(() => {});
            else target.pause();
        });
    }, { threshold: 0.4 });
    clips.forEach(v => io.observe(v));
}
