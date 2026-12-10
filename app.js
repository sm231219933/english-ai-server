// ZUBAAN WEB APP ROUTER, PWA MANAGER & CONTENT PROTECTION LAYER
const REPO_BASE_URL = "https://raw.githubusercontent.com/sm231219933/english-ai-server/main/";

let currentClass = null;
let currentSubject = null;
let deferredPrompt = null;

// PWA SERVICE WORKER REGISTRATION
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js").then((reg) => {
            console.log("Service Worker registered successfully!", reg);
        }).catch((err) => {
            console.log("Service Worker registration failed:", err);
        });
    });
}

// PWA INSTALL PROMPT HANDLER
window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    const btnInstall = document.getElementById("btnPwaInstall");
    if (btnInstall) btnInstall.style.display = "block";
});

function installPWA() {
    if (deferredPrompt) {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choice) => {
            if (choice.outcome === "accepted") {
                console.log("PWA Installed successfully!");
            }
            deferredPrompt = null;
            document.getElementById("btnPwaInstall").style.display = "none";
        });
    }
}

// ANTI-COPY / ANTI-RIGHT-CLICK / ANTI-KEYBOARD-DOWNLOAD SECURITY
document.addEventListener("contextmenu", (e) => e.preventDefault());
document.addEventListener("keydown", (e) => {
    // Disable Ctrl+C, Ctrl+U, Ctrl+S, F12
    if (e.ctrlKey && (e.key === "c" || e.key === "u" || e.key === "s" || e.key === "a")) {
        e.preventDefault();
    }
    if (e.key === "F12") {
        e.preventDefault();
    }
});

// NAVIGATION DATA
const classData = [
    { level: 1, name: "Class 1st", icon: "🎒" },
    { level: 2, name: "Class 2nd", icon: "🎒" },
    { level: 3, name: "Class 3rd", icon: "🎒" },
    { level: 4, name: "Class 4th", icon: "🎒" },
    { level: 5, name: "Class 5th", icon: "🎒" },
    { level: 6, name: "Class 6th", icon: "🎒" },
    { level: 7, name: "Class 7th", icon: "🎒" },
    { level: 8, name: "Class 8th", icon: "🎒" },
    { level: 9, name: "Class 9th", icon: "🎓" },
    { level: 10, name: "Class 10th", icon: "🎓" },
    { level: 11, name: "Class 11th", icon: "🚀" },
    { level: 12, name: "Class 12th", icon: "👑" }
];

const subjectData = [
    { id: "maths", name: "Mathematics", icon: "📐", color: "#2563EB" },
    { id: "science", name: "Science", icon: "🔬", color: "#059669" },
    { id: "commerce", name: "Commerce", icon: "📊", color: "#8B5CF6" },
    { id: "arts", name: "Arts / Humanities", icon: "🎨", color: "#EC4899" },
    { id: "hobbies", name: "Dance / Music / Hobbies", icon: "💃", color: "#D97706" },
    { id: "sst", name: "Social Science", icon: "🌍", color: "#E11D48" } // Placed last
];

// INITIALIZE APP
window.addEventListener("DOMContentLoaded", () => {
    renderClassGrid();
});

function renderClassGrid() {
    const grid = document.getElementById("classGrid");
    grid.innerHTML = "";
    classData.forEach((cls) => {
        const card = document.createElement("div");
        card.className = "card-item";
        card.innerHTML = `<div class="icon">${cls.icon}</div><div class="title">${cls.name}</div><div class="sub">NCERT Concepts</div>`;
        card.onclick = () => selectClass(cls.level);
        grid.appendChild(card);
    });
}

function selectClass(level) {
    currentClass = level;
    document.getElementById("txtSubjectHeader").innerText = `Class ${level}th Subjects`;
    renderSubjectGrid();
    showScreen("screenSubjects");
    document.getElementById("btnNavBack").style.display = "inline-block";
}

function renderSubjectGrid() {
    const grid = document.getElementById("subjectGrid");
    grid.innerHTML = "";
    subjectData.forEach((sub) => {
        const card = document.createElement("div");
        card.className = "card-item";
        card.style.borderLeft = `4px solid ${sub.color}`;
        card.innerHTML = `<div class="icon">${sub.icon}</div><div class="title" style="color:${sub.color}">${sub.name}</div><div class="sub">Explore Concepts</div>`;
        card.onclick = () => selectSubject(sub.id, sub.name);
        grid.appendChild(card);
    });
}

function selectSubject(subId, subName) {
    currentSubject = subId;
    document.getElementById("txtChapterHeader").innerText = `Class ${currentClass}th ${subName}`;
    renderChapterList(subId);
    showScreen("screenChapters");
}

function renderChapterList(subId) {
    const list = document.getElementById("chapterList");
    list.innerHTML = "";

    // Sample 5 Chapters
    for (let i = 1; i <= 5; i++) {
        const card = document.createElement("div");
        card.className = "chapter-card";
        card.innerHTML = `
            <div class="chapter-info">
                <h3>Chapter ${i} Concept Lessons</h3>
                <p>Interactive Concept &amp; Embedded Video View</p>
            </div>
            <div class="chapter-badge">Ch ${i} ▶</div>
        `;
        card.onclick = () => openChapterViewer(i);
        list.appendChild(card);
    }
}

function openChapterViewer(chNum) {
    showScreen("screenViewer");
    const container = document.getElementById("viewerContainer");
    container.innerHTML = `<div class="loading-box"><div class="spinner"></div><p>Fetching Concept from GitHub...</p></div>`;

    const rawUrl = `${REPO_BASE_URL}class_${currentClass}/${currentSubject}/ch${chNum}.html`;

    fetch(rawUrl)
        .then((res) => {
            if (!res.ok) throw new Error("Network error or file not found on GitHub");
            return res.text();
        })
        .then((html) => {
            container.innerHTML = html;
        })
        .catch((err) => {
            container.innerHTML = `
                <div style="text-align:center; padding:20px; color:#D97706;">
                    <h3>📖 GitHub Concept Loading</h3>
                    <p>Internet connection needed to fetch latest concept HTML from GitHub repository.</p>
                    <p style="font-size:11px; color:#94A3B8;">URL: ${rawUrl}</p>
                </div>
            `;
        });
}

function showScreen(screenId) {
    document.querySelectorAll(".screen-view").forEach((s) => s.classList.remove("active"));
    document.getElementById(screenId).classList.add("active");
}

function navigateBack() {
    const activeScreen = document.querySelector(".screen-view.active").id;
    if (activeScreen === "screenViewer") {
        showScreen("screenChapters");
    } else if (activeScreen === "screenChapters") {
        showScreen("screenSubjects");
    } else if (activeScreen === "screenSubjects") {
        showScreen("screenClasses");
        document.getElementById("btnNavBack").style.display = "none";
    }
}

function shareWebApp() {
    if (navigator.share) {
        navigator.share({
            title: "Zubaan Interactive Web App 🚀",
            text: "Learn Class 1st to 12th NCERT Concepts, Maths, Science & Subjects on Zubaan Web App!",
            url: window.location.href
        }).catch(() => {});
    } else {
        alert("Zubaan Web App Link: " + window.location.href);
    }
}
