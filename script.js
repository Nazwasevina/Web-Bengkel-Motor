/* ===== BAGIAN 1: DATA DAN FUNGSI UMUM ===== */

// Data layanan servis
const daftarLayanan = [
  { id: "servis-ringan", nama: "Servis Ringan", deskripsi: "Pemeriksaan dan penyetelan dasar untuk perawatan rutin.", harga: 60000 },
  { id: "servis-lengkap", nama: "Servis Lengkap", deskripsi: "Pemeriksaan menyeluruh pada mesin, rem, dan kelistrikan.", harga: 150000 },
  { id: "ganti-oli", nama: "Ganti Oli", deskripsi: "Penggantian oli mesin agar performa motor tetap terjaga.", harga: 55000 },
  { id: "servis-rem", nama: "Servis Rem", deskripsi: "Pembersihan, penyetelan, dan pengecekan kampas rem.", harga: 40000 },
  { id: "servis-cvt", nama: "Servis CVT", deskripsi: "Pembersihan dan pemeriksaan komponen CVT motor matic.", harga: 75000 },
  { id: "tune-up", nama: "Tune Up", deskripsi: "Penyetelan mesin agar tarikan kembali optimal.", harga: 90000 },
  { id: "ganti-ban", nama: "Ganti Ban", deskripsi: "Jasa bongkar pasang ban depan atau belakang (belum termasuk ban).", harga: 25000 },
  { id: "servis-aki", nama: "Servis Aki dan Kelistrikan", deskripsi: "Pengecekan aki, pengisian, lampu, dan klakson.", harga: 45000 },
  { id: "servis-injeksi", nama: "Servis Injeksi", deskripsi: "Pembersihan injektor agar pembakaran kembali lancar.", harga: 80000 }
];

const daftarStatus = ["Menunggu Konfirmasi", "Terjadwal", "Sedang Dikerjakan", "Selesai"];
const KUNCI = "bookingMotoCare"; // nama penyimpanan di LocalStorage

// Mengambil data booking dari LocalStorage
function ambilBooking() {
  return JSON.parse(localStorage.getItem(KUNCI)) || [];
}

// Menyimpan data booking ke LocalStorage
function simpanBooking(data) {
  localStorage.setItem(KUNCI, JSON.stringify(data));
}

// Mengubah karakter khusus agar ketikan pengguna tidak dibaca sebagai HTML
function amankan(teks) {
  return String(teks).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// Membuka dan menutup menu di smartphone
document.getElementById("menuToggle").addEventListener("click", function () {
  document.getElementById("navMenu").classList.toggle("terbuka");
});

// jQuery: menghapus pengaturan menu HP jika layar dilebarkan
$(window).on("resize", function () {
  if (window.innerWidth > 650) {
    $("#navMenu").removeAttr("style");
  }
});

/* ===== BAGIAN 2: HALAMAN LAYANAN ===== */

// Menampilkan card layanan menggunakan looping
function tampilkanLayanan(wadah) {
  daftarLayanan.forEach(function (item) {
    wadah.innerHTML += `
      <article class="card">
        <h3>${item.nama}</h3>
        <p>${item.deskripsi}</p>
        <p class="harga">Rp${item.harga.toLocaleString("id-ID")}</p>
        <a href="booking.html?layanan=${item.id}" class="btn">Booking</a>
      </article>`;
  });
}

const wadahLayanan = document.getElementById("daftarLayanan");
if (wadahLayanan) { // hanya dijalankan di layanan.html
  tampilkanLayanan(wadahLayanan);
}

/* ===== BAGIAN 3: HALAMAN BOOKING ===== */

// Mengambil isi sebuah input tanpa spasi di awal dan akhir
function nilai(id) {
  return document.getElementById(id).value.trim();
}

// Membuat tanggal hari ini
function tanggalHariIni() {
  const d = new Date();
  const bulan = String(d.getMonth() + 1).padStart(2, "0");
  const hari = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + bulan + "-" + hari;
}

// Menampilkan pesan kesalahan, mengembalikan true jika tidak ada kesalahan
function cek(idError, pesan) {
  document.getElementById(idError).textContent = pesan;
  return pesan === "";
}

// Mengecek apakah tanggal dan jam tertentu sudah dipesan
function slotSudahDipesan(tanggal, jam) {
  return ambilBooking().some(function (b) {
    return b.tanggal === tanggal && b.jam === jam;
  });
}

// Menandai jam yang sudah dipesan pada tanggal yang dipilih agar tidak bisa dipilih
function perbaruiPilihanJam() {
  const tanggal = nilai("tanggal");
  const pilihanJam = document.getElementById("jam");

  Array.from(pilihanJam.options).forEach(function (opsi) {
    if (opsi.value === "") return; // lewati "-- Pilih Jam --"
    const penuh = tanggal !== "" && slotSudahDipesan(tanggal, opsi.value);
    opsi.disabled = penuh;
    opsi.textContent = opsi.value.replace(":", ".") + (penuh ? " (sudah dipesan)" : "");
  });

  // Jika jam yang sedang terpilih ternyata sudah dipesan, kosongkan pilihan
  if (pilihanJam.selectedOptions[0].disabled) pilihanJam.value = "";
}

// Fungsi untuk memvalidasi formulir pemesanan
function validasiForm() {
  let valid = true;

    // Kolom yang cukup dicek kosong atau tidak (pesan berbeda untuk tiap kolom)
  const wajib = [
    ["nama", "errorNama", "Siapa namamu, sobat? Isi dulu😊"],
    ["merek", "errorMerek", "Motornya merek apa nih? Isi dulu ya!"],
    ["tipe", "errorTipe", "Tipe motornya apa, sobat? Biar mekanik kami siap."],
    ["layanan", "errorLayanan", "Pilih dulu servis yang kamu butuhkan, ya!"]
  ];
  wajib.forEach(function (kolom) {
    const pesan = nilai(kolom[0]) === "" ? kolom[2] : "";
    if (!cek(kolom[1], pesan)) valid = false;
  });

    // Nomor WhatsApp: tidak boleh kosong, harus diawali 08 atau +62, dan jumlah angkanya wajar
  const nomor = nilai("whatsapp").replace(/[\s-]/g, "");
  let pesanWa = "";
  if (nomor === "") {
    pesanWa = "Nomor WhatsApp-nya belum diisi nih, sobat.";
  } else if (!nomor.startsWith("08") && !nomor.startsWith("+62")) {
    pesanWa = "Awali nomornya dengan 08 atau +62 ya, sobat.";
  } else if (!/^(08|\+628)\d{9,11}$/.test(nomor)) {
    pesanWa = "Nomornya belum pas nih. Cek lagi jumlah angkanya!";
  }
  if (!cek("errorWhatsapp", pesanWa)) valid = false;

    // Tanggal tidak boleh kosong atau sudah lewat
  let pesanTanggal = "";
  if (nilai("tanggal") === "") {
    pesanTanggal = "Mau servis tanggal berapa nih? Pilih dulu, sobat!";
  } else if (nilai("tanggal") < tanggalHariIni()) {
    pesanTanggal = "Wah, tanggalnya sudah lewat. Pilih tanggal lain ya, sobat!";
  }
  if (!cek("errorTanggal", pesanTanggal)) valid = false;

  // Jam tidak boleh kosong, belum dipesan orang lain, dan belum lewat jika servisnya hari ini
  let pesanJam = "";
  if (nilai("jam") === "") {
    pesanJam = "Pilih jam servisnya, sobat!";
  } else if (slotSudahDipesan(nilai("tanggal"), nilai("jam"))) {
    pesanJam = "Yah, jam itu sudah dipesan orang lain. Pilih jam lain ya, sobat!";
  } else if (nilai("tanggal") === tanggalHariIni() && Number(nilai("jam").slice(0, 2)) <= new Date().getHours()) {
    pesanJam = "Waduh, jam sudah lewat nih, pilih jam atau tanggal lain ya.";
  }
  if (!cek("errorJam", pesanJam)) valid = false;

  return valid;
}

let timerNotif; // pengatur waktu hilangnya notifikasi

// jQuery: menampilkan notifikasi yang turun dari atas layar seperti di HP
function tampilNotif(isi, lama) {
  clearTimeout(timerNotif);
  $("#notifikasi").stop(true, true).hide().html(isi).slideDown();
  if (lama) {
    timerNotif = setTimeout(function () { $("#notifikasi").slideUp(); }, lama);
  }
}

// Fungsi untuk memproses pengiriman formulir
function kirimBooking(event) {
  event.preventDefault(); // mencegah halaman dimuat ulang

  if (!validasiForm()) {
    tampilNotif("⚠️ Formulir belum lengkap atau ada yang salah.", 3000);
    return;
  }

  // Konfirmasi ditampilkan di notifikasi, bukan alert browser
  tampilNotif(`<p>📋 Data booking sudah benar?</p>
    <button type="button" class="btn" id="btnYa">Ya, Kirim</button>
    <button type="button" class="btn" id="btnBatal">Batal</button>`);

  $("#btnBatal").on("click", function () { $("#notifikasi").slideUp(); });
  $("#btnYa").on("click", prosesBooking);
}

// Fungsi untuk menyimpan data booking setelah dikonfirmasi
function prosesBooking() {
  if (!validasiForm()) { // cek ulang jika isian diubah setelah konfirmasi muncul
    tampilNotif("⚠️ Periksa kembali isian formulir.", 3000);
    return;
  }

  // Object berisi seluruh data pemesanan
  const booking = {
    kode: "MC-" + Date.now().toString().slice(-6),
    dipesan: new Date().toLocaleDateString("id-ID"),
    nama: nilai("nama"),
    whatsapp: nilai("whatsapp"),
    merek: nilai("merek"),
    tipe: nilai("tipe"),
    layanan: document.getElementById("layanan").selectedOptions[0].text,
    tanggal: nilai("tanggal"),
    jam: nilai("jam"),
    catatan: nilai("catatan"),
    status: daftarStatus[0]
  };

  const data = ambilBooking();
  data.push(booking);
  simpanBooking(data);

  // Mengunci tombol agar tidak tersimpan dua kali
  document.querySelector("#formBooking button").disabled = true;

  // jQuery: menampilkan notifikasi berhasil
  tampilNotif("✅ Booking berhasil, sobat! Kode booking Anda: <strong>" + booking.kode + "</strong><br>Membuka halaman status...");
  setTimeout(function () {
    window.location.href = "status.html";
  }, 1500);
}

const form = document.getElementById("formBooking");
if (form) { // hanya dijalankan di booking.html
  // Mengisi dropdown layanan dari Array
  daftarLayanan.forEach(function (item) {
    document.getElementById("layanan").add(new Option(item.nama, item.id));
  });

  // Memilih layanan otomatis sesuai tombol Booking yang ditekan
  const dipilih = new URLSearchParams(window.location.search).get("layanan");
  if (daftarLayanan.some(function (item) { return item.id === dipilih; })) {
    document.getElementById("layanan").value = dipilih;
  }

  document.getElementById("tanggal").min = tanggalHariIni();
  document.getElementById("tanggal").addEventListener("change", perbaruiPilihanJam);
  form.addEventListener("submit", kirimBooking);
}

/* ===== BAGIAN 4: HALAMAN STATUS ===== */

// Mengambil booking yang namanya cocok dengan pencarian, terbaru di urutan pertama
function cariBooking() {
  const kata = nilai("cariNama").toLowerCase();
  return ambilBooking()
    .filter(function (b) { return b.nama.toLowerCase().includes(kata); })
    .reverse();
}

// Menampilkan card untuk 3 booking terakhir
function tampilkanStatus() {
  const semua = ambilBooking();
  const hasil = cariBooking().slice(0, 3); // hanya 3 terakhir
  const wadah = document.getElementById("daftarBooking");
  wadah.innerHTML = "";

  // Mode admin hanya aktif jika alamatnya status.html?admin=1
  const modeAdmin = new URLSearchParams(window.location.search).get("admin") === "1";

  hasil.forEach(function (b) {
    // Pelanggan hanya melihat teks status
    let bagianStatus = `<p>Status: <strong>${b.status}</strong></p>`;

    // Admin mendapat dropdown untuk simulasi perubahan status
    if (modeAdmin) {
      let pilihan = "";
      daftarStatus.forEach(function (s) {
        pilihan += `<option ${s === b.status ? "selected" : ""}>${s}</option>`;
      });
      bagianStatus = `<label>Ubah Status (admin)
          <select data-kode="${b.kode}">${pilihan}</select>
        </label>`;
    }

    wadah.innerHTML += `
      <article class="card">
        <h3>${b.kode}</h3>
        <p>Nama: ${amankan(b.nama)}</p>
        <p>Kendaraan: ${amankan(b.merek)} ${amankan(b.tipe)}</p>
        <p>Layanan: ${b.layanan}</p>
        <p>Jadwal: ${b.tanggal}, ${b.jam}</p>
        ${bagianStatus}
      </article>`;
  });

  // Pesan jika data kosong atau pencarian tidak ditemukan
  const pesan = document.getElementById("pesanKosong");
  pesan.textContent = semua.length === 0 ? "Belum ada data booking." : "Nama tidak ditemukan.";
  pesan.style.display = hasil.length === 0 ? "block" : "none";
}

// Menampilkan tabel riwayat booking secara lengkap
function tampilkanRiwayat() {
  const tabel = document.getElementById("tabelRiwayat");
  tabel.innerHTML = "";
  cariBooking().forEach(function (b) {
    tabel.innerHTML += `
      <tr>
        <td>${b.kode}</td>
        <td>${b.dipesan}</td>
        <td>${amankan(b.nama)}</td>
        <td>${amankan(b.merek)} ${amankan(b.tipe)}</td>
        <td>${b.layanan}</td>
        <td>${b.tanggal}, ${b.jam}</td>
        <td>${amankan(b.catatan || "-")}</td>
        <td>${b.status}</td>
      </tr>`;
  });
}

// Mengubah status servis lalu menyimpannya kembali
function ubahStatus(event) {
  const data = ambilBooking();
  data.forEach(function (b) {
    if (b.kode === event.target.dataset.kode) {
      b.status = event.target.value;
    }
  });
  simpanBooking(data);
  tampilkanStatus();
  tampilkanRiwayat();
}

const kolomCari = document.getElementById("cariNama");
if (kolomCari) { // hanya dijalankan di status.html
  kolomCari.addEventListener("input", function () {
    tampilkanStatus();
    tampilkanRiwayat();
  });
  document.getElementById("daftarBooking").addEventListener("change", ubahStatus);
  tampilkanStatus();
  tampilkanRiwayat();
}
