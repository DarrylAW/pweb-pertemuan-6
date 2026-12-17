const dataKodePos = {
    "Jawa Timur": {
        "Kota Surabaya": {
            "Sukolilo": [
                ["Keputih", "60111"],
                ["Gebang Putih", "60117"],
                ["Klampis Ngasem", "60117"],
                ["Menur Pumpungan", "60118"],
                ["Nginden Jangkungan", "60118"],
                ["Medokan Semampir", "60119"],
                ["Semolowaru", "60119"]
            ],
            "Gubeng": [
                ["Gubeng", "60281"],
                ["Kertajaya", "60282"],
                ["Pucang Sewu", "60283"],
                ["Baratajaya", "60284"],
                ["Mojo", "60285"],
                ["Airlangga", "60286"]
            ]
        },
        "Kabupaten Sidoarjo": {
            "Krian": [
                ["Barengkrajan", "61262"],
                ["Gamping", "61262"],
                ["Jatikalang", "61262"],
                ["Jerukgamping", "61262"],
                ["Junwangi", "61262"],
                ["Katerungan", "61262"],
                ["Keboharan", "61262"],
                ["Kemasan", "61262"],
                ["Kraton", "61262"],
                ["Krian", "61262"],
                ["Ponokawan", "61262"],
                ["Sedenganmijen", "61262"],
                ["Sidomojo", "61262"],
                ["Sidomulyo", "61262"],
                ["Sidorejo", "61262"],
                ["Tambakkemerakan", "61262"],
                ["Tempel", "61262"],
                ["Terik", "61262"],
                ["Terungkulon", "61262"],
                ["Terungwetan", "61262"],
                ["Tropodo", "61262"],
                ["Watugolong", "61262"]
            ]
        }
    },
    "Jawa Tengah": {
        "Kota Semarang": {
            "Semarang Timur": [
                ["Mlatibaru", "50122"],
                ["Kebonagung", "50123"],
                ["Karangturi", "50124"],
                ["Sarirejo", "50124"],
                ["Rejosari", "50125"],
                ["Bugangan", "50126"],
                ["Mlatiharjo", "50126"],
                ["Rejomulyo", "50227"],
                ["Kemijen", "50228"],
                ["Karangtempel", "50232"]
            ]
        }
    },
    "Jawa Barat": {
        "Kota Bandung": {
            "Coblong": [
                ["Cipaganti", "40131"],
                ["Lebak Siliwangi", "40132"],
                ["Lebakgede", "40132"],
                ["Sadangserang", "40133"],
                ["Sekeloa", "40134"],
                ["Dago", "40135"]
            ]
        }
    },
    "DKI Jakarta": {
        "Kota Jakarta Pusat": {
            "Gambir": [
                ["Gambir", "10110"],
                ["Kebon Kelapa", "10120"],
                ["Petojo Utara", "10130"],
                ["Duri Pulo", "10140"],
                ["Cideng", "10150"],
                ["Petojo Selatan", "10160"]
            ]
        }
    }
};

const provSelect = document.getElementById("provinsi");
const kabSelect = document.getElementById("kabkota");
const kecSelect = document.getElementById("kecamatan");
const hasilBox = document.getElementById("hasil");
const hasilKode = document.getElementById("hasil-kode");
const hasilWilayah = document.getElementById("hasil-wilayah");
const hasilList = document.getElementById("hasil-list");

function isiSelect(select, placeholder, items) {
    select.replaceChildren(new Option(placeholder, ""));
    items.sort((a, b) => a.localeCompare(b, "id")).forEach((item) => {
        select.appendChild(new Option(item, item));
    });
    select.disabled = items.length === 0;
}

// Isi pilihan Provinsi saat halaman dibuka
isiSelect(provSelect, "Pilih Provinsi", Object.keys(dataKodePos));

provSelect.addEventListener("change", () => {
    const prov = provSelect.value;
    hasilBox.hidden = true;
    isiSelect(kecSelect, "Pilih Kecamatan", []);

    if (!prov) {
        isiSelect(kabSelect, "Pilih Kabupaten / Kota", []);
        return;
    }

    isiSelect(kabSelect, "Pilih Kabupaten / Kota", Object.keys(dataKodePos[prov]));
});

kabSelect.addEventListener("change", () => {
    const prov = provSelect.value;
    const kab = kabSelect.value;
    hasilBox.hidden = true;

    if (!kab) {
        isiSelect(kecSelect, "Pilih Kecamatan", []);
        return;
    }

    isiSelect(kecSelect, "Pilih Kecamatan", Object.keys(dataKodePos[prov][kab]));
});

kecSelect.addEventListener("change", () => {
    const prov = provSelect.value;
    const kab = kabSelect.value;
    const kec = kecSelect.value;

    if (!kec) {
        hasilBox.hidden = true;
        return;
    }

    const daftar = dataKodePos[prov][kab][kec];
    const kodeUnik = [...new Set(daftar.map(([, kode]) => kode))].sort();

    hasilKode.textContent = kodeUnik.length === 1
        ? kodeUnik[0]
        : `${kodeUnik[0]} – ${kodeUnik[kodeUnik.length - 1]}`;
    hasilWilayah.textContent = `Kec. ${kec}, ${kab}, ${prov}`;

    hasilList.replaceChildren();
    daftar.forEach(([nama, kode]) => {
        const li = document.createElement("li");
        const spanNama = document.createElement("span");
        spanNama.textContent = nama;

        const spanKode = document.createElement("span");
        spanKode.className = "kode-pill";
        spanKode.textContent = kode;

        li.append(spanNama, spanKode);
        hasilList.appendChild(li);
    });

    hasilBox.hidden = false;
});