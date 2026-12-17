// Data referensi mahasiswa untuk fitur rekomendasi nama (mudah ditambah/diubah)
const daftarMahasiswa = [
    { nama: "Adi Pratama", nim: "24051001" },
    { nama: "Aulia Rahman", nim: "24051002" },
    { nama: "Bagas Wijaya", nim: "24051003" },
    { nama: "Budi Santoso", nim: "24051004" },
    { nama: "Citra Lestari", nim: "24051005" },
    { nama: "Dimas Saputra", nim: "24051006" },
    { nama: "Dina Kartika", nim: "24051007" },
    { nama: "Fajar Nugroho", nim: "24051008" },
    { nama: "Farah Azzahra", nim: "24051009" },
    { nama: "Galih Ramadhan", nim: "24051010" },
    { nama: "Hendra Kusuma", nim: "24051011" },
    { nama: "Kevin Mahendra", nim: "24051012" },
    { nama: "Maya Puspita", nim: "24051013" },
    { nama: "Muhammad Rizky", nim: "24051014" },
    { nama: "Nadia Putri", nim: "24051015" },
    { nama: "Nurul Hidayah", nim: "24051016" },
    { nama: "Putra Mahesa", nim: "24051017" },
    { nama: "Raka Pratama", nim: "24051018" },
    { nama: "Rani Permata", nim: "24051019" },
    { nama: "Salsabila Rahma", nim: "24051020" },
    { nama: "Satria Wibowo", nim: "24051021" },
    { nama: "Tari Wulandari", nim: "24051022" },
    { nama: "Yoga Prasetyo", nim: "24051023" }
];

const form = document.getElementById("registrasi-form");
const namaInput = document.getElementById("nama");
const nimInput = document.getElementById("nim");
const matkulSelect = document.getElementById("matkul");
const dosenSelect = document.getElementById("dosen");

const autocompleteBox = document.getElementById("autocomplete-nama");
const suggestionsList = document.getElementById("nama-suggestions");
const clearNamaBtn = document.getElementById("clear-nama");

const hasilSection = document.getElementById("hasil-section");
const hasilList = document.getElementById("hasil-list");
const hasilCount = document.getElementById("hasil-count");

const modalOverlay = document.getElementById("modal-overlay");
const modalSummary = document.getElementById("modal-summary");
const modalCloseBtn = document.getElementById("modal-close");

let currentMatches = [];
let activeIndex = -1;
let lastAutoNim = "";
const dataRegistrasi = [];

// Buat inisial nama untuk avatar di daftar rekomendasi
function getInitials(fullName) {
    return fullName
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join("");
}

// Sorot huruf yang cocok secara aman tanpa innerHTML
function appendHighlightedText(container, text, keyword) {
    const lowerText = text.toLowerCase();
    const lowerKey = keyword.toLowerCase();
    let start = 0;

    while (start < text.length) {
        const matchIndex = lowerText.indexOf(lowerKey, start);
        if (matchIndex === -1) {
            container.appendChild(document.createTextNode(text.slice(start)));
            break;
        }
        if (matchIndex > start) {
            container.appendChild(document.createTextNode(text.slice(start, matchIndex)));
        }
        const mark = document.createElement("mark");
        mark.textContent = text.slice(matchIndex, matchIndex + keyword.length);
        container.appendChild(mark);
        start = matchIndex + keyword.length;
    }
}

function closeSuggestions() {
    suggestionsList.hidden = true;
    suggestionsList.replaceChildren();
    namaInput.setAttribute("aria-expanded", "false");
    namaInput.removeAttribute("aria-activedescendant");
    currentMatches = [];
    activeIndex = -1;
}

function updateActiveItem() {
    const items = suggestionsList.querySelectorAll(".suggestion-item");
    items.forEach((item, index) => {
        const isActive = index === activeIndex;
        item.classList.toggle("is-active", isActive);
        item.setAttribute("aria-selected", String(isActive));
        if (isActive) {
            namaInput.setAttribute("aria-activedescendant", item.id);
            item.scrollIntoView({ block: "nearest" });
        }
    });
}

function selectStudent(student) {
    namaInput.value = student.nama;
    nimInput.value = student.nim;
    lastAutoNim = student.nim;

    // Efek highlight halus agar user sadar NIM terisi otomatis
    nimInput.classList.remove("is-autofilled");
    void nimInput.offsetWidth;
    nimInput.classList.add("is-autofilled");

    clearNamaBtn.hidden = false;
    clearFieldError("nama");
    clearFieldError("nim");
    closeSuggestions();
    matkulSelect.focus();
}

function renderSuggestions(rawKeyword) {
    const keyword = rawKeyword.trim();
    clearNamaBtn.hidden = rawKeyword.length === 0;

    if (!keyword) {
        closeSuggestions();
        return;
    }

    const lowerKey = keyword.toLowerCase();

    // Prioritaskan nama yang diawali huruf ketikan, lalu yang mengandung huruf tersebut
    currentMatches = daftarMahasiswa
        .filter((mhs) => mhs.nama.toLowerCase().includes(lowerKey))
        .sort((a, b) => {
            const aStarts = a.nama.toLowerCase().startsWith(lowerKey);
            const bStarts = b.nama.toLowerCase().startsWith(lowerKey);
            if (aStarts !== bStarts) return aStarts ? -1 : 1;
            return a.nama.localeCompare(b.nama);
        });

    activeIndex = -1;
    suggestionsList.replaceChildren();

    if (currentMatches.length === 0) {
        const emptyItem = document.createElement("li");
        emptyItem.className = "suggestion-empty";
        emptyItem.textContent = "Tidak ada rekomendasi — Anda tetap bisa mengetik manual.";
        suggestionsList.appendChild(emptyItem);
    } else {
        currentMatches.forEach((student, index) => {
            const li = document.createElement("li");
            li.id = `suggestion-opt-${index}`;
            li.className = "suggestion-item";
            li.setAttribute("role", "option");
            li.setAttribute("aria-selected", "false");

            const avatar = document.createElement("span");
            avatar.className = "avatar";
            avatar.textContent = getInitials(student.nama);

            const info = document.createElement("span");
            info.className = "suggestion-info";

            const nameEl = document.createElement("span");
            nameEl.className = "suggestion-name";
            appendHighlightedText(nameEl, student.nama, keyword);

            const nimEl = document.createElement("span");
            nimEl.className = "suggestion-nim";
            nimEl.textContent = `NIM ${student.nim}`;

            info.append(nameEl, nimEl);
            li.append(avatar, info);

            // Pakai mousedown agar pilihan tidak tertutup lebih dulu oleh blur
            li.addEventListener("mousedown", (e) => {
                e.preventDefault();
                selectStudent(student);
            });

            suggestionsList.appendChild(li);
        });
    }

    suggestionsList.hidden = false;
    namaInput.setAttribute("aria-expanded", "true");
}

// Helper Validasi
function setFieldError(fieldName, message) {
    const fieldEl = document.getElementById(`field-${fieldName}`);
    const errorEl = document.getElementById(`error-${fieldName}`);
    fieldEl.classList.remove("is-invalid");
    void fieldEl.offsetWidth; // Restart animasi shake
    fieldEl.classList.add("is-invalid");
    errorEl.textContent = message;
}

function clearFieldError(fieldName) {
    const fieldEl = document.getElementById(`field-${fieldName}`);
    const errorEl = document.getElementById(`error-${fieldName}`);
    fieldEl.classList.remove("is-invalid");
    errorEl.textContent = "";
}

function renderRiwayat() {
    hasilList.replaceChildren();
    dataRegistrasi.forEach((entry) => {
        const li = document.createElement("li");
        li.className = "result-item";

        const top = document.createElement("div");
        top.className = "result-item-top";

        const nameEl = document.createElement("span");
        nameEl.className = "result-item-name";
        nameEl.textContent = entry.nama;

        const nimEl = document.createElement("span");
        nimEl.className = "result-item-nim";
        nimEl.textContent = entry.nim;

        const meta = document.createElement("div");
        meta.className = "result-item-meta";
        meta.textContent = `${entry.matkul} • ${entry.dosen}`;

        top.append(nameEl, nimEl);
        li.append(top, meta);
        hasilList.appendChild(li);
    });

    hasilCount.textContent = `${dataRegistrasi.length} data`;
    hasilSection.hidden = false;
}

function openSuccessModal(entry) {
    modalSummary.replaceChildren();
    const rows = [
        ["Nama Mahasiswa", entry.nama],
        ["NIM", entry.nim],
        ["Mata Kuliah", entry.matkul],
        ["Dosen Pengampu", entry.dosen]
    ];

    rows.forEach(([label, value]) => {
        const row = document.createElement("div");
        row.className = "summary-row";

        const dt = document.createElement("dt");
        dt.textContent = label;

        const dd = document.createElement("dd");
        dd.textContent = value;

        row.append(dt, dd);
        modalSummary.appendChild(row);
    });

    modalOverlay.hidden = false;
    modalCloseBtn.focus();
}

function closeSuccessModal() {
    modalOverlay.hidden = true;
    namaInput.focus();
}

// Event Listeners Autocomplete
namaInput.addEventListener("input", () => {
    renderSuggestions(namaInput.value);
    if (namaInput.value.trim().length > 0) {
        clearFieldError("nama");
    }
});

namaInput.addEventListener("keydown", (e) => {
    if (suggestionsList.hidden) return;

    if (e.key === "ArrowDown" && currentMatches.length > 0) {
        e.preventDefault();
        activeIndex = (activeIndex + 1) % currentMatches.length;
        updateActiveItem();
    } else if (e.key === "ArrowUp" && currentMatches.length > 0) {
        e.preventDefault();
        activeIndex = (activeIndex - 1 + currentMatches.length) % currentMatches.length;
        updateActiveItem();
    } else if (e.key === "Enter" && activeIndex >= 0 && currentMatches[activeIndex]) {
        e.preventDefault();
        selectStudent(currentMatches[activeIndex]);
    } else if (e.key === "Escape") {
        closeSuggestions();
    }
});

clearNamaBtn.addEventListener("click", () => {
    namaInput.value = "";
    if (nimInput.value === lastAutoNim) {
        nimInput.value = "";
        lastAutoNim = "";
    }
    clearNamaBtn.hidden = true;
    closeSuggestions();
    namaInput.focus();
});

// Tutup rekomendasi saat klik di luar kotak
document.addEventListener("click", (e) => {
    if (!autocompleteBox.contains(e.target)) {
        closeSuggestions();
    }
});

// Batasi NIM hanya angka & bersihkan error secara real-time
nimInput.addEventListener("input", () => {
    nimInput.value = nimInput.value.replace(/\D/g, "");
    if (nimInput.value.length > 0) clearFieldError("nim");
});

matkulSelect.addEventListener("change", () => clearFieldError("matkul"));
dosenSelect.addEventListener("change", () => clearFieldError("dosen"));

// Validasi & Submit Form
form.addEventListener("submit", (e) => {
    e.preventDefault();
    closeSuggestions();

    const nama = namaInput.value.trim();
    const nim = nimInput.value.trim();
    const matkul = matkulSelect.value;
    const dosen = dosenSelect.value;

    let firstInvalid = null;

    if (!nama) {
        setFieldError("nama", "Nama mahasiswa tidak boleh kosong.");
        firstInvalid ??= namaInput;
    } else if (nama.length < 2) {
        setFieldError("nama", "Nama mahasiswa minimal 2 karakter.");
        firstInvalid ??= namaInput;
    } else {
        clearFieldError("nama");
    }

    if (!nim) {
        setFieldError("nim", "NIM tidak boleh kosong.");
        firstInvalid ??= nimInput;
    } else if (nim.length < 5) {
        setFieldError("nim", "NIM minimal terdiri dari 5 digit angka.");
        firstInvalid ??= nimInput;
    } else {
        clearFieldError("nim");
    }

    if (!matkul) {
        setFieldError("matkul", "Silakan pilih mata kuliah.");
        firstInvalid ??= matkulSelect;
    } else {
        clearFieldError("matkul");
    }

    if (!dosen) {
        setFieldError("dosen", "Silakan pilih dosen pengampu.");
        firstInvalid ??= dosenSelect;
    } else {
        clearFieldError("dosen");
    }

    if (firstInvalid) {
        firstInvalid.focus();
        return;
    }

    const entry = { nama, nim, matkul, dosen };
    dataRegistrasi.unshift(entry);
    renderRiwayat();
    openSuccessModal(entry);

    form.reset();
    lastAutoNim = "";
    clearNamaBtn.hidden = true;
});

// Event Modal
modalCloseBtn.addEventListener("click", closeSuccessModal);
modalOverlay.addEventListener("click", (e) => {
    if (e.target === modalOverlay) closeSuccessModal();
});
document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modalOverlay.hidden) {
        closeSuccessModal();
    }
});