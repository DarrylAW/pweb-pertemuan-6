const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;

// Data rekomendasi nama mahasiswa (NIM minimal 8 digit)
const daftarMahasiswa = [
    { nama: "Adi Pratama", nim: "24051001" },
    { nama: "Aulia Rahman", nim: "24051002" },
    { nama: "Bagas Wijaya", nim: "24051003" },
    { nama: "Budi Santoso", nim: "24051004" },
    { nama: "Citra Lestari", nim: "24051005" },
    { nama: "Dimas Saputra", nim: "24051006" },
    { nama: "Dina Kartika", nim: "24051007" },
    { nama: "Fajar Nugroho", nim: "24051008" },
    { nama: "Galih Ramadhan", nim: "24051010" },
    { nama: "Nadia Putri", nim: "24051015" },
    { nama: "Raka Pratama", nim: "24051018" },
    { nama: "Rani Permata", nim: "24051019" },
    { nama: "Salsabila Rahma", nim: "24051020" }
];

// Validasi NIM: hanya angka dan minimal 8 digit
function validateNim(raw) {
    if (!raw) {
        return { valid: false, message: "NIM wajib diisi (hanya angka, minimal 8 digit)." };
    }
    if (!/^\d+$/.test(raw)) {
        return { valid: false, message: "NIM hanya boleh berisi angka." };
    }
    if (raw.length < 8) {
        return { valid: false, message: `NIM minimal 8 digit (${raw.length}/8 digit).` };
    }
    return { valid: true, message: `NIM valid ✓ (${raw.length} digit)` };
}

// Validasi Email bertahap + regex wajib
function validateEmail(raw) {
    const notEmpty = raw.trim().length > 0;
    const noSpace = !/\s/.test(raw);
    const atCount = (raw.match(/@/g) || []).length;
    const singleAt = atCount === 1;

    const parts = singleAt ? raw.split("@") : ["", ""];
    const local = parts[0];
    const domain = parts[1];
    const hasDot = domain.includes(".");
    const badDots = domain.startsWith(".") || domain.endsWith(".") || domain.includes("..");
    const tld = hasDot ? domain.split(".").pop() : "";
    const validDomain = singleAt && domain.length > 0 && hasDot && !badDots && /^[A-Za-z]{2,}$/.test(tld);
    const matchesRegex = EMAIL_REGEX.test(raw);

    const rules = { notEmpty, noSpace, singleAt, validDomain, matchesRegex };

    if (!notEmpty) {
        return { valid: false, message: "Email tidak boleh kosong.", rules };
    }
    if (!noSpace) {
        return { valid: false, message: "Email tidak boleh mengandung spasi.", rules };
    }
    if (atCount === 0) {
        return { valid: false, message: "Email harus mengandung simbol '@'.", rules };
    }
    if (atCount > 1) {
        return { valid: false, message: "Email hanya boleh mengandung satu simbol '@'.", rules };
    }
    if (!local) {
        return { valid: false, message: "Masukkan nama pengguna sebelum simbol '@'.", rules };
    }
    if (!domain) {
        return { valid: false, message: "Masukkan domain setelah simbol '@'.", rules };
    }
    if (!hasDot) {
        return { valid: false, message: "Domain harus memiliki titik, contoh: gmail.com.", rules };
    }
    if (badDots) {
        return { valid: false, message: "Format titik pada domain tidak valid.", rules };
    }
    if (!/^[A-Za-z]{2,}$/.test(tld)) {
        return { valid: false, message: "TLD domain minimal 2 huruf, contoh: .com atau .id.", rules };
    }
    if (!matchesRegex) {
        return { valid: false, message: "Format email tidak valid.", rules };
    }

    return { valid: true, message: "Email valid ✓", rules };
}

// Helper tampilan status kolom (netral | ok | err)
function setFieldState(prefix, state, message = "") {
    const fieldEl = document.getElementById(`field-${prefix}`);
    const msgEl = document.getElementById(`msg-${prefix}`);
    if (!fieldEl || !msgEl) return;

    fieldEl.classList.remove("is-valid", "is-invalid");
    msgEl.classList.remove("ok", "err");
    msgEl.textContent = message;

    if (state === "ok") {
        fieldEl.classList.add("is-valid");
        msgEl.classList.add("ok");
    } else if (state === "err") {
        fieldEl.classList.add("is-invalid");
        msgEl.classList.add("err");
    }
}

// Highlight huruf yang cocok di dropdown autocomplete tanpa innerHTML
function appendHighlighted(container, text, keyword) {
    const lowerText = text.toLowerCase();
    const lowerKey = keyword.toLowerCase();
    let start = 0;

    while (start < text.length) {
        const idx = lowerText.indexOf(lowerKey, start);
        if (idx === -1) {
            container.appendChild(document.createTextNode(text.slice(start)));
            break;
        }
        if (idx > start) {
            container.appendChild(document.createTextNode(text.slice(start, idx)));
        }
        const mark = document.createElement("mark");
        mark.textContent = text.slice(idx, idx + keyword.length);
        container.appendChild(mark);
        start = idx + keyword.length;
    }
}

// --- HALAMAN 1: FORM REGISTRASI (index.html) ---
const form = document.getElementById("registrasi-form");
if (form) {
    const namaInput = document.getElementById("nama");
    const nimInput = document.getElementById("nim");
    const emailInput = document.getElementById("email");
    const matkulSelect = document.getElementById("matkul");
    const dosenSelect = document.getElementById("dosen");
    const banner = document.getElementById("form-banner");
    const autoBox = document.getElementById("autocomplete-nama");
    const suggestionsList = document.getElementById("nama-suggestions");

    let matches = [];
    let activeIndex = -1;

    function hideBanner() {
        banner.hidden = true;
        banner.classList.remove("ok", "err");
        banner.textContent = "";
    }

    function showBanner(type, text) {
        banner.className = `banner ${type}`;
        banner.setAttribute("role", type === "ok" ? "status" : "alert");
        banner.textContent = text;
        banner.hidden = false;
    }

    function closeSuggestions() {
        suggestionsList.hidden = true;
        suggestionsList.replaceChildren();
        namaInput.setAttribute("aria-expanded", "false");
        matches = [];
        activeIndex = -1;
    }

    function updateActiveItem() {
        suggestionsList.querySelectorAll(".suggestion-item").forEach((item, i) => {
            const active = i === activeIndex;
            item.classList.toggle("is-active", active);
            item.setAttribute("aria-selected", String(active));
            if (active) item.scrollIntoView({ block: "nearest" });
        });
    }

    function pickStudent(mhs) {
        namaInput.value = mhs.nama;
        nimInput.value = mhs.nim;
        setFieldState("nama", "neutral");

        const nimCheck = validateNim(nimInput.value);
        setFieldState("nim", nimCheck.valid ? "ok" : "err", nimCheck.message);

        closeSuggestions();
        emailInput.focus();
    }

    function renderSuggestions(rawKey) {
        const key = rawKey.trim();
        if (!key) {
            closeSuggestions();
            return;
        }

        const lower = key.toLowerCase();
        matches = daftarMahasiswa
            .filter((m) => m.nama.toLowerCase().includes(lower))
            .sort((a, b) => {
                const aStart = a.nama.toLowerCase().startsWith(lower);
                const bStart = b.nama.toLowerCase().startsWith(lower);
                return aStart === bStart ? a.nama.localeCompare(b.nama) : aStart ? -1 : 1;
            });

        activeIndex = -1;
        suggestionsList.replaceChildren();

        if (matches.length === 0) {
            const empty = document.createElement("li");
            empty.className = "suggestion-empty";
            empty.textContent = "Tidak ada rekomendasi — silakan ketik manual.";
            suggestionsList.appendChild(empty);
        } else {
            matches.forEach((mhs) => {
                const li = document.createElement("li");
                li.className = "suggestion-item";
                li.setAttribute("role", "option");
                li.setAttribute("aria-selected", "false");

                const nameEl = document.createElement("span");
                appendHighlighted(nameEl, mhs.nama, key);

                const nimEl = document.createElement("span");
                nimEl.className = "suggestion-nim";
                nimEl.textContent = mhs.nim;

                li.append(nameEl, nimEl);
                li.addEventListener("mousedown", (e) => {
                    e.preventDefault();
                    pickStudent(mhs);
                });
                suggestionsList.appendChild(li);
            });
        }

        suggestionsList.hidden = false;
        namaInput.setAttribute("aria-expanded", "true");
    }

    // Event Autocomplete Nama
    namaInput.addEventListener("input", () => {
        hideBanner();
        renderSuggestions(namaInput.value);
        if (namaInput.value.trim()) setFieldState("nama", "neutral");
    });

    namaInput.addEventListener("keydown", (e) => {
        if (suggestionsList.hidden) return;
        if (e.key === "ArrowDown" && matches.length > 0) {
            e.preventDefault();
            activeIndex = (activeIndex + 1) % matches.length;
            updateActiveItem();
        } else if (e.key === "ArrowUp" && matches.length > 0) {
            e.preventDefault();
            activeIndex = (activeIndex - 1 + matches.length) % matches.length;
            updateActiveItem();
        } else if (e.key === "Enter" && activeIndex >= 0) {
            e.preventDefault();
            pickStudent(matches[activeIndex]);
        } else if (e.key === "Escape") {
            closeSuggestions();
        }
    });

    document.addEventListener("click", (e) => {
        if (!autoBox.contains(e.target)) closeSuggestions();
    });

    // Validasi Live NIM (langsung menyaring karakter non-angka)
    nimInput.addEventListener("input", () => {
        hideBanner();
        nimInput.value = nimInput.value.replace(/\D/g, "");
        const res = validateNim(nimInput.value);
        setFieldState("nim", res.valid ? "ok" : "err", res.message);
    });

    // Validasi Live Email
    emailInput.addEventListener("input", () => {
        hideBanner();
        const res = validateEmail(emailInput.value);
        setFieldState("email", res.valid ? "ok" : "err", res.message);
    });

    matkulSelect.addEventListener("change", () => {
        hideBanner();
        if (matkulSelect.value) setFieldState("matkul", "neutral");
    });

    dosenSelect.addEventListener("change", () => {
        hideBanner();
        if (dosenSelect.value) setFieldState("dosen", "neutral");
    });

    // Validasi Lengkap saat Klik "Daftar"
    form.addEventListener("submit", (e) => {
        e.preventDefault();
        closeSuggestions();

        const bermasalah = [];
        let firstInvalid = null;

        if (!namaInput.value.trim()) {
            setFieldState("nama", "err", "Nama wajib diisi.");
            bermasalah.push("Nama");
            firstInvalid ??= namaInput;
        } else {
            setFieldState("nama", "ok");
        }

        const nimCheck = validateNim(nimInput.value.trim());
        setFieldState("nim", nimCheck.valid ? "ok" : "err", nimCheck.message);
        if (!nimCheck.valid) {
            bermasalah.push("NIM");
            firstInvalid ??= nimInput;
        }

        const emailCheck = validateEmail(emailInput.value);
        setFieldState("email", emailCheck.valid ? "ok" : "err", emailCheck.message);
        if (!emailCheck.valid) {
            bermasalah.push("Email");
            firstInvalid ??= emailInput;
        }

        if (!matkulSelect.value) {
            setFieldState("matkul", "err", "Mata Kuliah wajib dipilih.");
            bermasalah.push("Mata Kuliah");
            firstInvalid ??= matkulSelect;
        } else {
            setFieldState("matkul", "ok");
        }

        if (!dosenSelect.value) {
            setFieldState("dosen", "err", "Dosen wajib dipilih.");
            bermasalah.push("Dosen");
            firstInvalid ??= dosenSelect;
        } else {
            setFieldState("dosen", "ok");
        }

        if (bermasalah.length > 0) {
            showBanner("err", `Lengkapi/perbaiki: ${bermasalah.join(", ")}.`);
            firstInvalid.focus();
            return;
        }

        form.reset();
        ["nama", "nim", "email", "matkul", "dosen"].forEach((id) => setFieldState(id, "neutral"));
        showBanner("ok", "Registrasi berhasil ✓");
    });
}

// --- HALAMAN 2: DEMO VALIDASI EMAIL (latihan.html) ---
const demoForm = document.getElementById("demo-email-form");
if (demoForm) {
    const demoInput = document.getElementById("demo-email");
    const checklist = document.getElementById("email-checklist");
    const chips = document.querySelectorAll(".chip");

    function updateChecklist(rules) {
        checklist.querySelectorAll(".rule-item").forEach((item) => {
            const key = item.dataset.rule;
            const passed = Boolean(rules[key]);
            const dot = item.querySelector(".rule-dot");

            item.classList.remove("ok", "err");
            item.classList.add(passed ? "ok" : "err");
            dot.textContent = passed ? "✓" : "✕";
        });
    }

    function runDemoCheck() {
        const res = validateEmail(demoInput.value);
        setFieldState("demo-email", res.valid ? "ok" : "err", res.message);
        updateChecklist(res.rules);
    }

    demoInput.addEventListener("input", runDemoCheck);

    demoForm.addEventListener("submit", (e) => {
        e.preventDefault();
        runDemoCheck();
        demoInput.focus();
    });

    chips.forEach((chip) => {
        chip.addEventListener("click", () => {
            demoInput.value = chip.dataset.email || "";
            runDemoCheck();
            demoInput.focus();
        });
    });
}