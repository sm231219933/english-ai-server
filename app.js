// ZUBAAN WEB APP ROUTER, PWA MANAGER & CONTENT PROTECTION LAYER
const REPO_BASE_URL = "https://raw.githubusercontent.com/sm231219933/english-ai-server/main/";

let currentCategory = null;
let currentClass = null;
let currentSubject = null;
let currentSubBook = null;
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
    if (e.ctrlKey && (e.key === "c" || e.key === "u" || e.key === "s" || e.key === "a")) {
        e.preventDefault();
    }
    if (e.key === "F12") {
        e.preventDefault();
    }
});

// OFFICIAL NCERT CLASS & SUBJECT DATA ARCHITECTURE
const classCategories = {
    primary: {
        title: "Primary Classes (Class 1st to 5th)",
        classes: [
            { level: 1, name: "Class 1st", icon: "🎒" },
            { level: 2, name: "Class 2nd", icon: "🎒" },
            { level: 3, name: "Class 3rd", icon: "🎒" },
            { level: 4, name: "Class 4th", icon: "🎒" },
            { level: 5, name: "Class 5th", icon: "🎒" }
        ],
        subjects: [
            { id: "maths", name: "Mathematics (गणित)", icon: "🔢", color: "#2563EB" },
            { id: "evs", name: "Environmental Studies - EVS (पर्यावरण)", icon: "🌿", color: "#059669" },
            { id: "english", name: "English (अंग्रेज़ी)", icon: "📚", color: "#8B5CF6" },
            { id: "hindi", name: "Hindi (हिंदी)", icon: "📝", color: "#D97706" }
        ]
    },
    middle: {
        title: "Middle & Secondary (Class 6th to 10th)",
        classes: [
            { level: 6, name: "Class 6th", icon: "🎒" },
            { level: 7, name: "Class 7th", icon: "🎒" },
            { level: 8, name: "Class 8th", icon: "🎒" },
            { level: 9, name: "Class 9th", icon: "🎓" },
            { level: 10, name: "Class 10th", icon: "🎓" }
        ],
        subjects: [
            { id: "maths", name: "Mathematics (गणित)", icon: "📐", color: "#2563EB" },
            { id: "science", name: "Science (विज्ञान)", icon: "🔬", color: "#059669" },
            { id: "sst", name: "Social Science (सामाजिक विज्ञान)", icon: "🌍", color: "#E11D48" },
            { id: "english", name: "English (अंग्रेज़ी)", icon: "📚", color: "#8B5CF6" },
            { id: "hindi", name: "Hindi (हिंदी)", icon: "📝", color: "#D97706" },
            { id: "sanskrit", name: "Sanskrit (संस्कृत)", icon: "📜", color: "#0284C7" },
            { id: "computer", name: "Computer / IT (कंप्यूटर)", icon: "💻", color: "#4F46E5" }
        ]
    },
    senior: {
        title: "Senior Secondary (Class 11th & 12th)",
        classes: [
            { level: 11, name: "Class 11th", icon: "🚀" },
            { level: 12, name: "Class 12th", icon: "👑" }
        ],
        subjects: [
            { id: "science", name: "Science Stream (PCM/PCB)", icon: "🧪", color: "#059669" },
            { id: "commerce", name: "Commerce Stream", icon: "📊", color: "#8B5CF6" },
            { id: "arts", name: "Arts / Humanities Stream", icon: "🎨", color: "#EC4899" }
        ]
    }
};

const sstSubBooks = [
    { id: "history", name: "History (इतिहास - हमारे अतीत)", icon: "🏛️", color: "#E11D48" },
    { id: "geography", name: "Geography (भूगोल - हमारा पर्यावरण)", icon: "🗺️", color: "#0284C7" },
    { id: "civics", name: "Civics / Pol Sci (नागरिक शास्त्र)", icon: "⚖️", color: "#D97706" },
    { id: "economics", name: "Economics (अर्थशास्त्र)", icon: "📊", color: "#059669" }
];

function selectCategory(catKey) {
    currentCategory = catKey;
    document.getElementById("txtClassCategoryHeader").innerText = classCategories[catKey].title;
    renderClassGrid(catKey);
    showScreen("screenClasses");
    document.getElementById("btnNavBack").style.display = "inline-block";
}

function renderClassGrid(catKey) {
    const grid = document.getElementById("classGrid");
    grid.innerHTML = "";
    classCategories[catKey].classes.forEach((cls) => {
        const card = document.createElement("div");
        card.className = "card-item";
        card.innerHTML = `<div class="icon">${cls.icon}</div><div class="title">${cls.name}</div><div class="sub">NCERT Concepts</div>`;
        card.onclick = () => selectClass(cls.level);
        grid.appendChild(card);
    });
}

function selectClass(level) {
    currentClass = level;
    document.getElementById("txtSubjectHeader").innerText = `Class ${level}th Official Subjects`;
    renderSubjectGrid();
    showScreen("screenSubjects");
}

function renderSubjectGrid() {
    const grid = document.getElementById("subjectGrid");
    grid.innerHTML = "";
    classCategories[currentCategory].subjects.forEach((sub) => {
        const card = document.createElement("div");
        card.className = "card-item";
        card.style.borderLeft = `4px solid ${sub.color}`;
        card.innerHTML = `<div class="icon">${sub.icon}</div><div class="title" style="color:${sub.color}">${sub.name}</div><div class="sub">NCERT Book Concepts</div>`;
        card.onclick = () => {
            if (sub.id === "sst" && (currentClass >= 6 && currentClass <= 10)) {
                renderSstSubBooks();
                showScreen("screenSstSubBooks");
            } else {
                selectSubject(sub.id, sub.name);
            }
        };
        grid.appendChild(card);
    });
}

function renderSstSubBooks() {
    const grid = document.getElementById("sstSubBookGrid");
    grid.innerHTML = "";
    sstSubBooks.forEach((book) => {
        const card = document.createElement("div");
        card.className = "card-item";
        card.style.borderLeft = `4px solid ${book.color}`;
        card.innerHTML = `<div class="icon">${book.icon}</div><div class="title" style="color:${book.color}">${book.name}</div><div class="sub">NCERT Book Chapter List</div>`;
        card.onclick = () => {
            currentSubBook = book.id;
            selectSubject(`sst_${book.id}`, book.name);
        };
        grid.appendChild(card);
    });
}

function selectSubject(subId, subName) {
    currentSubject = subId;
    document.getElementById("txtChapterHeader").innerText = `Class ${currentClass}th ${subName}`;
    renderChapterList();
    showScreen("screenChapters");
}

function renderChapterList() {
    const list = document.getElementById("chapterList");
    list.innerHTML = "";

    for (let i = 1; i <= 5; i++) {
        const card = document.createElement("div");
        card.className = "chapter-card";
        card.innerHTML = `
            <div class="chapter-info">
                <h3>Chapter ${i} Concept Lessons</h3>
                <p>NCERT Official Concept &amp; Embedded Video View</p>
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
                    <h3>📖 GitHub Concept Online Loading</h3>
                    <p>Fetching latest NCERT concepts from GitHub repository.</p>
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
        if (currentSubject.startsWith("sst_")) {
            showScreen("screenSstSubBooks");
        } else {
            showScreen("screenSubjects");
        }
    } else if (activeScreen === "screenSstSubBooks") {
        showScreen("screenSubjects");
    } else if (activeScreen === "screenSubjects") {
        showScreen("screenClasses");
    } else if (activeScreen === "screenClasses") {
        showScreen("screenCategories");
        document.getElementById("btnNavBack").style.display = "none";
    }
}

function shareWebApp() {
    if (navigator.share) {
        navigator.share({
            title: "Zubaan Interactive School App 🚀",
            text: "Learn Official NCERT Class 1st to 12th Concepts, Maths, Science & SST on Zubaan Web App!",
            url: window.location.href
        }).catch(() => {});
    } else {
        alert("Zubaan Web App Link: " + window.location.href);
    }
}
