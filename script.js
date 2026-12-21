const A = [
  ["Gelas beaker", "Menampung, melarutkan, dan memanaskan cairan. Skalanya hanya perkiraan."],
  ["Erlenmeyer", "Wadah titrasi dan pencampuran; lehernya sempit agar tidak mudah tumpah."],
  ["Labu ukur", "Membuat larutan dengan volume tepat. Jangan dipanaskan."],
  ["Gelas ukur", "Mengukur volume cairan dengan ketelitian sedang."],
  ["Pipet volume", "Memindahkan satu volume tertentu dengan teliti. Gunakan bola hisap, jangan mulut."],
  ["Buret", "Meneteskan titran sambil mengukur volumenya."],
  ["Neraca analitik", "Menimbang zat hingga 0,1 mg."],
  ["Corong", "Membantu menuang cairan atau serbuk ke mulut sempit."],
  ["Batang pengaduk", "Mengaduk dan mengarahkan aliran saat menuang."],
  ["Pembakar Bunsen", "Sumber api untuk pemanasan. Jauhkan bahan mudah terbakar."]
];

// Zat padat memakai mr, larutan pekat memakai s (molaritas stok)
const Z = [
  {n: "NaCl (garam)", mr: 58.44},
  {n: "NaOH", mr: 40, w: "NaOH korosif dan larutannya menjadi panas. Larutkan sedikit demi sedikit, dinginkan sebelum dipindahkan."},
  {n: "CuSO₄·5H₂O", mr: 249.68, w: "Berbahaya bila tertelan dan bagi lingkungan. Buang ke wadah limbah."},
  {n: "Glukosa", mr: 180.16},
  {n: "HCl dari larutan pekat 37% (±12 M)", s: 12},
  {n: "H₂SO₄ dari larutan pekat 98% (±18 M)", s: 18}
];

const $ = id => document.getElementById(id);
const f = x => x.toLocaleString("id-ID", {maximumFractionDigits: 3});

function daftar() {
  const q = $("cari").value.toLowerCase();
  $("alat").innerHTML = A
    .filter(a => a[0].toLowerCase().includes(q))
    .map(a => `<details><summary>${a[0]}</summary>${a[1]}</details>`)
    .join("") || "<p>Alat belum ada di daftar. Coba nama lain.</p>";
}
$("cari").oninput = daftar;
daftar();

$("zat").innerHTML = Z.map((z, i) => `<option value="${i}">${z.n}</option>`).join("");

function gambarLabu(warna) {
  const bentuk = "M48 8H72V70C95 78 108 96 108 112Q108 132 85 132H35Q12 132 12 112C12 96 25 78 48 70Z";
  return `<svg class="labu" viewBox="0 0 120 140" role="img" aria-label="Labu ukur terisi sampai tanda batas">
    <clipPath id="c"><path d="${bentuk}"/></clipPath>
    <g clip-path="url(#c)"><rect class="cair" y="36" width="120" height="104" fill="${warna}"/></g>
    <path d="${bentuk}" fill="none" stroke="currentColor" stroke-width="3"/>
    <path d="M48 36H72" stroke="currentColor" stroke-width="2"/>
  </svg>`;
}

$("hit").onclick = () => {
  const z = Z[$("zat").value], M = +$("m").value, V = +$("v").value, h = $("hasil");

  if (!(M > 0 && V > 0)) { h.textContent = "Isi konsentrasi dan volume dengan angka lebih dari 0."; return; }
  if (z.s && M >= z.s) { h.textContent = "Konsentrasi harus di bawah " + z.s + " M (konsentrasi stok)."; return; }
  if (!z.s && M * z.mr > 300) { h.textContent = "Konsentrasi ini terlalu pekat untuk panduan ini. Turunkan nilainya."; return; }

  let L;
  if (z.s) {
    const x = M * V / z.s;
    L = [
      `Hitungan: V₁ = M₂V₂ / M₁ = ${f(x)} mL larutan pekat.`,
      "Bekerja di lemari asam.",
      `Isi labu ukur ${f(V)} mL dengan akuades kira-kira separuhnya.`,
      `Ukur ${f(x)} mL asam pekat, tuang perlahan ke dalam air. Jangan pernah menuang air ke asam.`,
      "Goyang perlahan dan tunggu sampai dingin."
    ];
  } else {
    const g = M * V / 1000 * z.mr;
    L = [
      `Hitungan: massa = M × V(L) × Mr = ${f(g)} g (untuk zat murni).`,
      `Timbang ${f(g)} g ${z.n}.`,
      "Larutkan dalam beaker dengan sebagian akuades, aduk sampai larut.",
      `Pindahkan ke labu ukur ${f(V)} mL, bilas beaker dan masukkan bilasannya.`
    ];
  }
  L.push(
    "Tambahkan akuades sampai tanda batas (miniskus bawah), tutup, lalu bolak-balik.",
    "Beri label: nama zat, konsentrasi, tanggal, dan nama pembuat."
  );

  const warna = z.n.startsWith("CuSO") ? "#2388d9" : "#8fc9d6";
  h.innerHTML = gambarLabu(warna)
    + (z.w ? `<p><b>${z.w}</b></p>` : "")
    + "<ol>" + L.map(x => `<li>${x}</li>`).join("") + "</ol>";
};

const ctx = $("robot").getContext("2d");
const diam = matchMedia("(prefers-reduced-motion: reduce)").matches;

function kotak(x, y, w, h, warna) {
  ctx.fillStyle = warna;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 10);
  ctx.fill();
}

function gambar(t) {
  const naik = diam ? 0 : Math.sin(t / 400) * 4;
  const kedip = !diam && t % 3000 < 150;
  ctx.clearRect(0, 0, 90, 100);
  kotak(43, 6 + naik, 4, 14, "#0f766e");   // antena
  kotak(15, 18 + naik, 60, 40, "#14b8a6"); // kepala
  kotak(25, 62 + naik, 40, 28, "#f97316"); // badan
  kotak(28, 30 + naik, 10, kedip ? 2 : 12, "#fff"); // mata kiri
  kotak(52, 30 + naik, 10, kedip ? 2 : 12, "#fff"); // mata kanan
  if (!diam) requestAnimationFrame(gambar);
}
requestAnimationFrame(gambar);

// Tips berganti sesuai ruangan
const tips = {
  "r-alat": "Ketik nama alat untuk mencarinya.",
  "r-timbang": "Jangan lupa tekan tare dulu!",
  "r-larutan": "Pilih zat, lalu isi konsentrasi dan volume.",
  "r-asam": "Ingat: asam ke dalam air!"
};
const pengamat = new IntersectionObserver(daftarRuang => {
  daftarRuang.forEach(r => {
    if (r.isIntersecting) $("ucapan").textContent = tips[r.target.id];
  });
}, {threshold: 0.6});
document.querySelectorAll(".ruangan section").forEach(s => pengamat.observe(s));

tips["r-tanya"] = "Mau tanya apa soal praktikum?";
$("kirim").onclick = async () => {
  const tanya = $("tanya").value.trim();
  if (!tanya) return;
  $("jawaban").textContent = "Sedang berpikir...";
  try {
    const r = await fetch("/tanya", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({tanya})
    });
    $("jawaban").textContent = (await r.json()).jawab;
  } catch {
    $("jawaban").textContent = "Server tidak terhubung.";
  }
};