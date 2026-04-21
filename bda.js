// bda.js
const auth = {
    password: "bda2024",
    isLoggedIn: false
};

const channel = new BroadcastChannel('ase_sync');

// DOM Elements
const loginScreen = document.getElementById('login-screen');
const loginForm = document.getElementById('login-form');
const dashboard = document.getElementById('dashboard');
const sliderDiscount = document.getElementById('slider-discount');
const sliderScore = document.getElementById('slider-score');
const sliderSeats = document.getElementById('slider-seats');
const btnAddTime = document.getElementById('btn-add-time');
const sessionInfo = document.getElementById('session-info');
const waTemplate = document.getElementById('wa-template');

// State for BDA
const bdaState = {
    student: null,
    discount: 0,
    score: 78,
    seats: 3
};

// Login Logic
loginForm.onsubmit = (e) => {
    e.preventDefault();
    const pw = document.getElementById('password').value;
    if (pw === auth.password) {
        auth.isLoggedIn = true;
        loginScreen.style.display = 'none';
        dashboard.style.display = 'grid';
    } else {
        document.getElementById('login-error').style.display = 'block';
    }
};

// Syncing Overrides
function syncOverrides() {
    channel.postMessage({
        type: 'OVERRIDE_UPDATE',
        payload: {
            extraDiscount: parseInt(bdaState.discount),
            scoreOverride: parseInt(bdaState.score),
            seatsRemaining: parseInt(bdaState.seats)
        }
    });
    updateWATemplate();
}

sliderDiscount.addEventListener('input', (e) => {
    bdaState.discount = e.target.value;
    document.getElementById('val-discount').innerText = `${e.target.value}%`;
    syncOverrides();
});

sliderScore.addEventListener('input', (e) => {
    bdaState.score = e.target.value;
    document.getElementById('val-score').innerText = e.target.value;
    syncOverrides();
});

sliderSeats.addEventListener('input', (e) => {
    bdaState.seats = e.target.value;
    document.getElementById('val-seats').innerText = e.target.value;
    syncOverrides();
});

btnAddTime.onclick = () => {
    channel.postMessage({ type: 'TIMER_EXTEND', payload: 300 }); // Add 5 mins
    alert("Added 5 minutes to student's timer");
};

// Listen for student session updates
channel.onmessage = (event) => {
    if (event.data.type === 'SESSION_START') {
        bdaState.student = event.data.payload;
        updateSessionInfo();
        updateWATemplate();
    }
};

function updateSessionInfo() {
    if (!bdaState.student) return;
    sessionInfo.innerHTML = `
        <div class="flex flex-col gap-1">
            <p><strong>Name:</strong> ${bdaState.student.name}</p>
            <p><strong>Phone:</strong> ${bdaState.student.whatsapp}</p>
            <p><strong>Course:</strong> ${bdaState.student.course}</p>
            <p><strong>Goal:</strong> ${bdaState.student.goal}</p>
        </div>
    `;
}

function updateWATemplate() {
    if (!bdaState.student) {
        waTemplate.value = "Waiting for student session...";
        return;
    }
    const finalDiscount = 50 + parseInt(bdaState.discount);
    const message = `Hi ${bdaState.student.name}! Great news! Your profile evaluation is complete. 

✅ Score: ${bdaState.score}/100
🎁 Total Scholarship: ${finalDiscount}% OFF
⏳ Expiry: 10 minutes

Lock your seat at ${finalDiscount}% discount here: [Link]`;
    
    waTemplate.value = message;
}

// WhatsApp Actions
document.getElementById('btn-copy-wa').onclick = () => {
    waTemplate.select();
    document.execCommand('copy');
    alert("Message copied to clipboard!");
};

document.getElementById('btn-send-wa').onclick = () => {
    if (!bdaState.student) return;
    const text = encodeURIComponent(waTemplate.value);
    window.open(`https://wa.me/91${bdaState.student.whatsapp}?text=${text}`, '_blank');
};

// Initial Sync
updateWATemplate();
