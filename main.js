// main.js
const state = {
    currentStep: 1,
    student: {
        name: "",
        whatsapp: "",
        course: "",
        goal: ""
    },
    overrides: {
        extraDiscount: 0,
        scoreOverride: null,
        seatsRemaining: 3,
        timerAddedSeconds: 0
    },
    courseFees: {
        "Full Stack Development (with AI)": 75000,
        "Data Analytics (with AI)": 80000,
        "Business Analyst (with AI)": 75000,
        "Data Science with AI/ML": 80000,
        "Digital Marketing": 40000,
        "DevOps & Cloud Engineering with AI": 120000,
        "Embedded Systems (with AI)": 100000,
        "Cybersecurity (with AI)": 150000
    },
    basePrice: 75000,
    baseDiscount: 50,
    holdToken: 500,
    couponDiscount: 0,
    appliedCoupon: null
};

// Global Timer State
let holdTimer = null;
let holdSeconds = 600;

// --- Sync Mechanism ---
const channel = new BroadcastChannel('ase_sync');
channel.onmessage = (event) => {
    if (event.data.type === 'OVERRIDE_UPDATE') {
        state.overrides = { ...state.overrides, ...event.data.payload };
        updateUI();
    } else if (event.data.type === 'TIMER_EXTEND') {
        holdSeconds += event.data.payload;
    }
};

// --- Utilities ---
function formatINR(amount) {
    return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amount);
}

function updateProgressBar() {
    document.querySelectorAll('.progress-dot').forEach((dot, idx) => {
        const step = idx + 1;
        dot.classList.toggle('active', step === state.currentStep);
        dot.classList.toggle('completed', step < state.currentStep);
    });
}

// --- Navigation Engine ---
function goToStep(step) {
    if (step < 1 || step > 8) return;
    state.currentStep = step;
    document.querySelectorAll('.screen').forEach(s => s.style.display = 'none');
    const div = document.getElementById(`screen-${step}`);
    if (div) {
        div.style.display = 'block';
        initScreen(step);
    }
    updateProgressBar();
}

function initScreen(step) {
    const div = document.getElementById(`screen-${step}`);
    if (!div) return;
    
    // Clear only procedural screens
    if (step > 1) div.innerHTML = '';

    switch(step) {
        case 1: setupStep1(); break;
        case 2: renderStep2(div); break;
        case 3: renderStep3(div); break;
        case 4: renderStep4(div); break;
        case 5: renderStep5(div); break;
        case 6: renderStep6(div); break;
        case 7: renderStep7(div); break;
        case 8: renderStep8(div); break;
    }
}

// --- Screen 1 Logic ---
function setupStep1() {
    const select = document.getElementById('course');
    if (select && select.options.length <= 1) {
        // Fallback: Manually populate if empty
        console.log("Auto-populating course list...");
        Object.keys(state.courseFees).forEach(course => {
            const opt = document.createElement('option');
            opt.value = course;
            opt.innerText = course;
            select.appendChild(opt);
        });
    }

    const form = document.getElementById('form-step-1');
    const goalCards = document.querySelectorAll('.goal-card');
    
    // Persistence: Pre-fill if state exists
    if (state.student.name) document.getElementById('name').value = state.student.name;
    if (state.student.whatsapp) document.getElementById('whatsapp').value = state.student.whatsapp;
    if (state.student.course) document.getElementById('course').value = state.student.course;
    
    goalCards.forEach(card => {
        // Restore selected goal
        if (state.student.goal === card.dataset.goal) {
            card.classList.add('selected');
        }

        card.onclick = () => {
            goalCards.forEach(c => c.classList.remove('selected'));
            card.classList.add('selected');
            state.student.goal = card.dataset.goal;
        };
    });

    form.onsubmit = (e) => {
        e.preventDefault();
        state.student.name = document.getElementById('name').value;
        state.student.whatsapp = document.getElementById('whatsapp').value;
        state.student.course = document.getElementById('course').value;
        state.basePrice = state.courseFees[state.student.course] || 75000;
        
        if (!state.student.goal) return alert("Please select a career goal");
        
        state.score = state.overrides.scoreOverride || Math.floor(Math.random() * 30 + 65);
        goToStep(2);
        channel.postMessage({ type: 'SESSION_START', payload: state.student });
    };
}

// --- Screen 2: Processing ---
function renderStep2(container) {
    container.innerHTML = `
        <div class="card mx-auto" style="max-width: 600px;">
            <h2 class="mb-2 text-center">AI Evaluation</h2>
            <div class="flex justify-center mb-10">
                <lottie-player src="https://assets2.lottiefiles.com/packages/lf20_m6cuL6.json" speed="1" style="width: 250px; height: 250px;" loop autoplay></lottie-player>
            </div>
            <div id="p-bar-text" class="text-center font-bold uppercase tracking-widest text-[#F59E0B] mb-4">Initializing Security Handshake...</div>
            <div style="height: 6px; background: rgba(255,255,255,0.05); border-radius: 3px; overflow: hidden;">
                <div id="p-fill" style="width: 0%; height: 100%; background: var(--primary); transition: width 0.1s linear;"></div>
            </div>
        </div>
    `;
    let p = 0;
    const interval = setInterval(() => {
        p += 2;
        const fill = document.getElementById('p-fill');
        if (fill) fill.style.width = p + '%';
        if (p >= 100) { clearInterval(interval); setTimeout(() => goToStep(3), 500); }
    }, 100);
}

// --- Screen 3: Score ---
function renderStep3(container) {
    const score = state.overrides.scoreOverride || state.score;
    container.innerHTML = `
        <div class="card mx-auto text-center" style="max-width: 600px;">
            <div class="mb-10"><img src="./assets/trophy.png" style="width: 180px; filter: drop-shadow(0 0 30px var(--primary-glow));"></div>
            <div class="font-display" style="font-size: 100px; color: var(--white);">${score}<span class="text-sm opacity-40">/100</span></div>
            <div class="text-success font-black tracking-widest mb-10">✓ ELITE CANDIDATE PROFILE</div>
            <button onclick="window.app_next()" class="btn btn-primary btn-full glow">Claim Grant →</button>
        </div>
    `;
}

// --- Screen 4: Scarcity ---
function renderStep4(container) {
    container.innerHTML = `
        <div class="card mx-auto text-center" style="max-width: 600px;">
            <h2 class="mb-10">Inventory Check</h2>
            <div class="mb-10 p-10 bg-red-500/5 border border-red-500/20 rounded-3xl">
                <div class="font-display" style="font-size: 120px; color: #EF4444; line-height: 1;">${state.overrides.seatsRemaining}</div>
                <div class="text-xs font-bold uppercase opacity-60">Scholarship seats remaining</div>
            </div>
            <button onclick="window.app_next()" class="btn btn-primary btn-full glow">Reveal My Offer →</button>
        </div>
    `;
}

// --- Screen 5: Reveal ---
function renderStep5(container) {
    const disc = state.baseDiscount + state.overrides.extraDiscount;
    const price = Math.floor(state.basePrice * (1 - disc / 100));
    container.innerHTML = `
        <div class="card mx-auto text-center" style="max-width: 600px;">
            <h2 class="mb-10 text-success">Scholarship Approved</h2>
            <div class="mb-10 pb-10 border-b border-white/10">
                <div class="text-sm opacity-40 line-through mb-2">${formatINR(state.basePrice)}</div>
                <div class="font-display" style="font-size: 80px; color: var(--white);">${formatINR(price)}</div>
            </div>
            <button onclick="window.app_next()" class="btn btn-primary btn-full glow">Apply Extra Bonus →</button>
        </div>
    `;
}

// --- Screen 6: Coupon ---
function renderStep6(container) {
    container.innerHTML = `
        <div class="card mx-auto text-center" style="max-width: 600px; padding: 3rem;">
            <div class="mb-10 opacity-40"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M15 5v2"/><path d="M15 11v2"/><path d="M15 17v2"/><path d="M5 5h14a2 2 0 0 1 2 2v3a2 2 0 1 0 0 4v3a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-3a2 2 0 1 0 0-4V7a2 2 0 0 1 2-2z"/></svg></div>
            <h2 class="mb-10">Secret Bonus Code</h2>
            <div id="c-form">
                <input type="text" id="c-field" class="form-control mb-6" placeholder="SCD5000" style="text-align: center; font-weight: 800; font-family: var(--font-display);">
                <button onclick="window.check_c()" class="btn btn-primary btn-full mb-4">Authorize Code</button>
                <button onclick="window.app_next()" class="btn btn-ghost btn-full opacity-40">Skip for now</button>
            </div>
            <div id="c-verifying" style="display: none;">
                <div class="spinner mx-auto mb-6"></div>
                <div class="text-xs font-bold tracking-widest opacity-60">Verifying with SkillEcted BDA Panel...</div>
            </div>
            <div id="c-success" style="display: none;">
                <div class="text-success font-display mb-8" style="font-size: 2.5rem;">APPROVED</div>
                <button onclick="window.app_next()" class="btn btn-primary btn-full glow">Continue →</button>
            </div>
        </div>
        <style>
            .spinner { width: 30px; height: 30px; border: 2px solid white/10; border-top-color: var(--primary); border-radius: 50%; animation: spin 1s linear infinite; }
            @keyframes spin { to { transform: rotate(360deg); } }
        </style>
    `;
    window.check_c = () => {
        const v = document.getElementById('c-field').value.toUpperCase();
        if (!v) return;
        document.getElementById('c-form').style.display = 'none';
        document.getElementById('c-verifying').style.display = 'block';
        setTimeout(() => {
            document.getElementById('c-verifying').style.display = 'none';
            let d = 0;
            if (v.startsWith('SCD')) d = parseInt(v.replace('SCD', '')) || 0;
            else if (v.startsWith('SEMID')) d = parseInt(v.replace('SEMID', '')) || 0;
            if (d > 0) {
                state.couponDiscount = d;
                state.appliedCoupon = v;
                document.getElementById('c-success').style.display = 'block';
            } else {
                alert("Identity verification failed for code");
                document.getElementById('c-form').style.display = 'block';
            }
        }, 2500);
    };
}

// --- Screen 7: EMI ---
function renderStep7(container) {
    const disc = state.baseDiscount + state.overrides.extraDiscount;
    const base = Math.floor(state.basePrice * (1 - disc / 100));
    const final = base - state.couponDiscount;
    const emi = Math.ceil(final / 8);

    container.innerHTML = `
        <div class="card mx-auto text-center" style="max-width: 650px;">
            <h2 class="mb-2">Financial Planning</h2>
            <p class="text-muted mb-10">Optimized for: ${formatINR(final)} ${state.appliedCoupon ? '<span class="text-success">(Bonus Applied)</span>' : ''}</p>
            <div class="emi-grid-luxury mb-10">
                <div class="emi-item selected">
                    <div class="text-[0.6rem] font-bold opacity-40 mb-2">0% INTEREST EMI</div>
                    <div class="font-display" style="font-size: 2rem;">${formatINR(emi)}<span class="text-sm opacity-40">/mo</span></div>
                    <div class="text-[0.6rem] font-black mt-2 text-success">8 MONTHS PLAN</div>
                </div>
            </div>
            <button onclick="window.app_next()" class="btn btn-primary btn-full glow" style="height: 70px;">Authorize & Lock Seat →</button>
        </div>
        <style>
            .emi-item { padding: 2.5rem; background: rgba(59, 130, 246, 0.08); border: 2px solid var(--primary); border-radius: 1.5rem; box-shadow: 0 0 30px var(--primary-glow); }
        </style>
    `;
}

// --- Screen 8: Lock ---
function renderStep8(container) {
    container.innerHTML = `
        <div class="card mx-auto text-center" style="max-width: 600px; padding: 3rem;">
            <div class="mb-10">
                <div class="text-[0.65rem] font-bold tracking-[0.4rem] opacity-30 mb-4">SECURITY WINDOW</div>
                <div id="h-timer" class="font-display" style="font-size: 90px; color: var(--accent); line-height: 1;">10:00</div>
            </div>
            <div class="p-8 bg-blue-500/5 border border-blue-500/20 rounded-2xl mb-10 flex justify-between items-center">
                <div class="text-left font-display text-2xl" style="color: var(--white);">${formatINR(state.holdToken)}</div>
                <div class="text-right text-[0.65rem] font-black text-success">✓ GRANT RESERVED</div>
            </div>
            <button onclick="window.pay_token()" class="btn btn-primary btn-full glow-extreme" style="height: 75px;">Secure My Future</button>
        </div>
    `;
    startHoldTimer();
}

function startHoldTimer() {
    if (holdTimer) clearInterval(holdTimer);
    const upd = () => {
        const m = Math.floor(holdSeconds / 60);
        const s = holdSeconds % 60;
        const el = document.getElementById('h-timer');
        if (el) el.innerText = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
        if (holdSeconds <= 0) clearInterval(holdTimer); else holdSeconds--;
    };
    upd();
    holdTimer = setInterval(upd, 1000);
}

// Actions
window.app_next = () => goToStep(state.currentStep + 1);
window.app_back = () => goToStep(state.currentStep - 1);
window.pay_token = () => {
    document.getElementById('screen-8').innerHTML = `
        <div class="card mx-auto text-center" style="max-width: 500px; padding: 5rem 2rem;">
            <h1 class="font-display mb-4" style="font-size: 3rem;">Locked! 🎉</h1>
            <p class="text-muted mb-10">Your seat is professionally reserved. Check WhatsApp for next steps.</p>
            <button onclick="location.reload()" class="btn btn-primary btn-full">Done</button>
        </div>
    `;
};

function updateUI() {
    initScreen(state.currentStep);
}

// Initial Kickoff
goToStep(1);
