const dataMerk = {
    Desktop: ["Dell", "HP", "Lenovo", "Asus", "Acer", "Apple"],
    Laptop: ["Asus", "Lenovo", "HP", "Dell", "Acer", "Apple", "MSI"],
    Smartphone: ["Samsung", "Apple", "Xiaomi", "Oppo", "Vivo", "Realme"]
};

const jenisSelect = document.getElementById("jenis");
const merkSelect = document.getElementById("merk");
const hasilBox = document.getElementById("hasil");
const hasilTeks = document.getElementById("hasil-teks");

// Isi ulang dropdown Merk setiap kali Jenis Produk berubah
jenisSelect.addEventListener("change", () => {
    const jenis = jenisSelect.value;

    merkSelect.replaceChildren(new Option("Pilih Merk", ""));
    hasilBox.hidden = true;

    if (!jenis) {
        merkSelect.disabled = true;
        return;
    }

    dataMerk[jenis].forEach((merk) => {
        merkSelect.appendChild(new Option(merk, merk));
    });
    merkSelect.disabled = false;
});

// Tampilkan ringkasan singkat setelah Merk dipilih
merkSelect.addEventListener("change", () => {
    if (jenisSelect.value && merkSelect.value) {
        hasilTeks.textContent = `${jenisSelect.value} — ${merkSelect.value}`;
        hasilBox.hidden = false;
    } else {
        hasilBox.hidden = true;
    }
});