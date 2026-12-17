/* SIMKLINIK Advance Architecture & Flowchart Dataset (28 Modules + Cross Flows + Swimlane BPMN) */
window.SIMKLINIK_DATA = (function () {
  const ROLES = [
    { id: "all", label: "Semua Role" },
    { id: "Admin", label: "Admin" },
    { id: "Loket", label: "Petugas Loket" },
    { id: "Perawat", label: "Perawat" },
    { id: "Dokter", label: "Dokter" },
    { id: "LabRad", label: "Analis Lab / Rad" },
    { id: "Apoteker", label: "Apoteker" },
    { id: "Kasir", label: "Kasir" },
    { id: "Manajemen", label: "Manajemen" }
  ];

  const FLOW_ORDER = [
    "login",
    "master_data",
    "poli",
    "dokter",
    "karyawan",
    "master_obat",
    "master_tindakan",
    "master_penjamin",
    "pendaftaran",
    "pasien",
    "antrean_tv",
    "pelayanan",
    "pelayanan_poli",
    "pelayanan_dokter",
    "dokter_soap",
    "dokter_diagnosa",
    "dokter_tindakan",
    "dokter_resep",
    "dokter_penunjang",
    "rme_riwayat",
    "penunjang_farmasi",
    "unit_lab",
    "unit_radiologi",
    "farmasi_resep",
    "farmasi_stok",
    "kasir_bridging",
    "kasir_billing",
    "bridging_bpjs",
    "bridging_satusehat",
    "laporan",
    "laporan_lainnya"
  ];

  /* Cross-Branch Data Flow Connections drawn on Tree View */
  const CROSS_FLOWS = [
    { from: "poli", to: "pasien", label: "Jadwal & Kuota Poli" },
    { from: "dokter", to: "pasien", label: "Jadwal Praktik" },
    { from: "master_obat", to: "dokter_resep", label: "Formularium & Stok" },
    { from: "master_tindakan", to: "dokter_tindakan", label: "Tarif Tindakan" },
    { from: "pasien", to: "antrean_tv", label: "Nomor Antrean" },
    { from: "pasien", to: "pelayanan_poli", label: "Data Kunjungan" },
    { from: "pelayanan_poli", to: "dokter_soap", label: "Tanda Vital (TTV)" },
    { from: "dokter_penunjang", to: "unit_lab", label: "Order Lab" },
    { from: "dokter_penunjang", to: "unit_radiologi", label: "Order Radiologi" },
    { from: "unit_lab", to: "rme_riwayat", label: "Hasil Lab" },
    { from: "dokter_resep", to: "farmasi_resep", label: "E-Resep" },
    { from: "farmasi_resep", to: "farmasi_stok", label: "Potong Stok FEFO" },
    { from: "dokter_tindakan", to: "kasir_billing", label: "Tagihan Tindakan" },
    { from: "farmasi_resep", to: "kasir_billing", label: "Tagihan Obat" },
    { from: "dokter_diagnosa", to: "bridging_bpjs", label: "Klaim PCare ICD-10" },
    { from: "dokter_soap", to: "bridging_satusehat", label: "Bundle FHIR" },
    { from: "kasir_billing", to: "laporan_lainnya", label: "Pendapatan & Shift" }
  ];

  function pin(num, active, posStyle) {
    const isAct = num === active;
    return `<button type="button" data-hotspot="${num}" class="hotspot-pin ${isAct ? "is-active" : ""}" style="${posStyle}" title="Hotspot ${num}">${num}</button>`;
  }

  /* Compact factory for detailed modules */
  function buildModule(cfg) {
    return Object.assign(
      {
        roles: ["Admin"],
        hotspots: [
          { id: 1, title: "Panel Filter & Pencarian", desc: "Menyaring data aktif berdasarkan kata kunci, unit, atau rentang tanggal." },
          { id: 2, title: "Aksi Utama Modul", desc: "Tombol aksi primer yang memicu pembuatan, penyimpanan, atau sinkronisasi transaksi." },
          { id: 3, title: "Tabel / Formulir Inti", desc: "Area kerja utama dengan validasi real-time dan format angka tabular." },
          { id: 4, title: "Status & Audit Footer", desc: "Menampilkan status sinkronisasi, timestamp perubahan, dan petugas penanggung jawab." }
        ],
        steps: [],
        fr: [],
        vr: [],
        rbac: [],
        integration: [],
        api: {
          method: "GET / POST",
          endpoint: "/api/v1" + cfg.route.replace("/simklinik", ""),
          dbTables: ["audit_logs"],
          stateFlow: ["Draft", "Tersimpan", "Terverifikasi"],
          samplePayload: '{\n  "status": "ok"\n}'
        }
      },
      cfg
    );
  }

  const MODULES = {
    login: buildModule({
      id: "login",
      short: "LOGIN",
      domain: "master",
      roles: ["Admin", "Loket", "Perawat", "Dokter", "LabRad", "Apoteker", "Kasir", "Manajemen"],
      badge: "Gerbang Sistem",
      path: "LOGIN",
      title: "LOGIN — Autentikasi, Shift & Cabang Klinik",
      route: "/simklinik/login",
      summary: "Gerbang masuk terpusat SIMKLINIK dengan autentikasi berbasis role (RBAC), pemilihan cabang klinik, serta penguncian sesi shift kasir dan poli.",
      hotspots: [
        { id: 1, title: "Identitas Akun (NIP / Email)", desc: "Validasi akun karyawan aktif di Master Karyawan beserta status lock brute-force." },
        { id: 2, title: "Kata Sandi & Toggle Visibilitas", desc: "Diverifikasi dengan bcrypt/argon2 dan token sesi JWT berdurasi terbatas." },
        { id: 3, title: "Pemilihan Cabang Klinik", desc: "Mengisolasi data antrean, stok farmasi, dan transaksi kasir per cabang." },
        { id: 4, title: "Tombol Masuk & Redirect Role", desc: "Mengarahkan otomatis ke workspace utama sesuai peran (Loket, Poli, Dokter, Farmasi, Kasir)." }
      ],
      steps: [
        { step: "1. Input Kredensial", role: "Semua Staf", action: "Masukkan NIP/Email, kata sandi, dan pilih cabang klinik aktif.", response: "Sistem memvalidasi hash sandi & memeriksa status aktif karyawan." },
        { step: "2. Pembentukan Sesi RBAC", role: "Sistem Auth", action: "Menghasilkan sesi terenkripsi dan memuat matriks izin modul.", response: "Menu navigasi hanya menampilkan modul yang diizinkan untuk role tersebut." }
      ],
      fr: [
        "FR-01: Autentikasi multi-cabang dengan satu akun terpusat.",
        "FR-02: Auto-redirect ke halaman kerja utama sesuai role pengguna.",
        "FR-03: Pencatatan IP address, device, dan timestamp setiap login/logout."
      ],
      vr: [
        "VR-01: NIP/Email & password wajib diisi; maksimal 5x gagal login memicu cooldown 5 menit.",
        "VR-02: Cabang klinik wajib dipilih sebelum sesi dibuat."
      ],
      rbac: [
        { role: "Semua Role Aktif", access: "Login ke cabang yang ditugaskan" },
        { role: "Akun Nonaktif", access: "Ditolak otomatis dengan pesan kontak Admin" }
      ],
      integration: [
        "Master Karyawan (verifikasi status aktif & role)",
        "Audit Trail Keamanan (log login gagal/berhasil)"
      ],
      api: {
        method: "POST",
        endpoint: "/api/v1/auth/login",
        dbTables: ["users", "branches", "auth_sessions", "audit_logs"],
        stateFlow: ["Unauthenticated", "MFA / Branch Check", "Active Session", "Expired / Logout"],
        samplePayload: '{\n  "username": "dr.nadia@klinik.id",\n  "branch_id": "BR-JKT-01",\n  "device": "Poli-Umum-PC2"\n}'
      },
      render: (act) => `
        <div class="mk-box" style="max-width:340px;margin:8px auto;background:#fff;position:relative;padding:16px;">
          <div style="font-weight:700;font-size:0.9rem;margin-bottom:2px;">Masuk ke SIMKLINIK</div>
          <div style="font-size:0.72rem;color:var(--ink-muted);margin-bottom:12px;">Gunakan akun karyawan terdaftar</div>
          <div style="position:relative;margin-bottom:8px;">
            ${pin(1, act, "top:-6px;right:-6px;")}
            <label class="mk-label">NIP / Email Staf</label>
            <input class="mk-input" value="dr.nadia@medisin.id" readonly />
          </div>
          <div style="position:relative;margin-bottom:8px;">
            ${pin(2, act, "top:-6px;right:-6px;")}
            <label class="mk-label">Kata Sandi</label>
            <input class="mk-input" type="password" value="••••••••••••" readonly />
          </div>
          <div style="position:relative;margin-bottom:12px;">
            ${pin(3, act, "top:-6px;right:-6px;")}
            <label class="mk-label">Cabang Klinik</label>
            <select class="mk-input"><option>Klinik Utama Sehat — Cabang Pusat</option><option>Klinik Pratama — Cabang Timur</option></select>
          </div>
          <div style="position:relative;">
            ${pin(4, act, "top:-6px;right:-6px;")}
            <button type="button" class="btn btn-primary" style="width:100%;justify-content:center;" onclick="this.textContent='Autentikasi Berhasil → Membuka Konsol Dokter'">Masuk Sistem</button>
          </div>
        </div>`
    }),

    master_data: buildModule({
      id: "master_data",
      short: "MASTER DATA",
      domain: "master",
      roles: ["Admin", "Manajemen"],
      badge: "Modul Utama",
      path: "LOGIN → MASTER DATA",
      title: "MASTER DATA — Pusat Referensi Induk Klinik",
      route: "/simklinik/master",
      summary: "Pusat pengelolaan 6 tabel referensi utama: Poli, Dokter, Karyawan, Obat/Alkes, Tindakan/Tarif, dan Penjamin agar transaksi lintas unit konsisten.",
      steps: [
        { step: "1. Audit Kelengkapan Referensi", role: "Admin", action: "Memastikan Poli, Dokter, Tarif, dan Obat sudah terisi sebelum klinik buka.", response: "Indikator kesiapan operasional klinik menampilkan status 100% siap." },
        { step: "2. Pembaruan Terpusat", role: "Admin", action: "Mengubah tarif atau status aktif data master.", response: "Perubahan berlaku untuk transaksi baru tanpa merusak histori transaksi lama." }
      ],
      fr: [
        "FR-01: Menyediakan 6 sub-modul referensi terintegrasi.",
        "FR-02: Soft-delete/nonaktif agar rekam medis & invoice historis tetap valid."
      ],
      vr: ["VR-01: Kode master bersifat unik per cabang/klinik."],
      rbac: [
        { role: "Admin", access: "CRUD penuh seluruh data master" },
        { role: "Manajemen", access: "Read-only & audit perubahan tarif" }
      ],
      integration: ["Pendaftaran", "Pelayanan Klinis", "Farmasi", "Kasir & Bridging"],
      api: {
        method: "GET",
        endpoint: "/api/v1/master/summary",
        dbTables: ["polyclinics", "doctors", "employees", "items", "tariffs", "insurers"],
        stateFlow: ["Setup Awal", "Aktif", "Arsip / Nonaktif"],
        samplePayload: '{\n  "poli_active": 5,\n  "doctors_active": 12,\n  "medicines_sku": 480,\n  "tariffs_count": 96\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          <div class="mk-grid-3" style="margin-bottom:10px;">
            <div class="mk-box"><div class="mk-label">Poli Aktif</div><strong class="tabular">5 Unit</strong></div>
            <div class="mk-box"><div class="mk-label">Dokter & Nakes</div><strong class="tabular">12 Aktif</strong></div>
            <div class="mk-box"><div class="mk-label">SKU Obat & BHP</div><strong class="tabular">480 Item</strong></div>
          </div>
          <div style="position:relative;">
            ${pin(3, act, "top:-10px;left:-10px;")}
            ${pin(4, act, "bottom:-10px;right:-10px;")}
            <table class="mk-table">
              <thead><tr><th>Sub-Modul Master</th><th>Jumlah Data</th><th>Status Sinkron</th></tr></thead>
              <tbody>
                <tr><td>Poli & Unit Layanan</td><td class="tabular">5</td><td><span class="mk-badge" style="background:#ecfdf5;color:#047857;">Siap</span></td></tr>
                <tr><td>Obat, Alkes & BHP</td><td class="tabular">480</td><td><span class="mk-badge" style="background:#eff6ff;color:#1d4ed8;">KFA Mapped</span></td></tr>
                <tr><td>Tindakan & Tarif</td><td class="tabular">96</td><td><span class="mk-badge" style="background:#ecfdf5;color:#047857;">Siap</span></td></tr>
                <tr><td>Penjamin (BPJS / Asuransi)</td><td class="tabular">6</td><td><span class="mk-badge" style="background:#f0f9ff;color:#0369a1;">Bridged</span></td></tr>
              </tbody>
            </table>
          </div>
        </div>`
    }),

    poli: buildModule({
      id: "poli",
      short: "POLI",
      domain: "master",
      roles: ["Admin", "Manajemen"],
      badge: "Master Data",
      path: "LOGIN → MASTER DATA → POLI",
      title: "Master POLI — Unit Layanan, Prefix Antrean & Mapping SATUSEHAT",
      route: "/simklinik/master/poli",
      summary: "Mengelola daftar poliklinik (Umum, Gigi, KIA, Mata), prefix nomor antrean (A, B, C), kuota harian, serta kode mapping Poli BPJS PCare dan Location ID SATUSEHAT.",
      steps: [
        { step: "1. Tambah Unit Poli", role: "Admin", action: "Isi kode unit, nama poli, prefix antrean, dan tarif jasa konsultasi dasar.", response: "Poli otomatis muncul di loket pendaftaran dan kiosk antrean." },
        { step: "2. Mapping Kode Eksternal", role: "Admin", action: "Tautkan kode Poli BPJS (mis. 001 Poli Umum) & Location ID SATUSEHAT.", response: "Bridging kunjungan otomatis mengenali lokasi layanan." }
      ],
      fr: ["FR-01: CRUD Poli dengan prefix antrean unik.", "FR-02: Mapping kode Poli PCare & FHIR Location."],
      vr: ["VR-01: Prefix antrean maksimal 2 huruf dan tidak boleh duplikat antar poli aktif."],
      rbac: [{ role: "Admin", access: "CRUD penuh" }, { role: "Loket/Perawat", access: "Read-only" }],
      integration: ["Pendaftaran Pasien", "Display TV Antrean", "Bridging BPJS & SATUSEHAT"],
      api: {
        method: "POST",
        endpoint: "/api/v1/master/polyclinics",
        dbTables: ["polyclinics"],
        stateFlow: ["Aktif", "Tutup Sementara", "Nonaktif"],
        samplePayload: '{\n  "code": "UMM",\n  "name": "Poli Umum",\n  "queue_prefix": "A",\n  "bpjs_poli_code": "001",\n  "base_fee": 50000\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          <div style="display:flex;justify-content:space-between;margin-bottom:8px;gap:8px;">
            <input class="mk-input" style="max-width:210px;" value="Cari kode / nama poli..." readonly />
            <button type="button" class="btn btn-primary">+ Tambah Poli</button>
          </div>
          <div style="position:relative;">
            ${pin(3, act, "top:12px;left:-10px;")}
            ${pin(4, act, "bottom:-10px;right:-10px;")}
            <table class="mk-table">
              <thead><tr><th>Kode</th><th>Nama Poli</th><th>Prefix</th><th>BPJS</th><th>Tarif Dasar</th></tr></thead>
              <tbody>
                <tr><td class="mono">UMM</td><td>Poli Umum</td><td class="mono">A</td><td class="mono">001</td><td class="tabular">Rp 50.000</td></tr>
                <tr><td class="mono">GIG</td><td>Poli Gigi</td><td class="mono">B</td><td class="mono">002</td><td class="tabular">Rp 75.000</td></tr>
                <tr><td class="mono">KIA</td><td>Poli KIA & KB</td><td class="mono">C</td><td class="mono">003</td><td class="tabular">Rp 60.000</td></tr>
              </tbody>
            </table>
          </div>
        </div>`
    }),

    dokter: buildModule({
      id: "dokter",
      short: "DOKTER",
      domain: "master",
      roles: ["Admin", "Manajemen"],
      badge: "Master Data",
      path: "LOGIN → MASTER DATA → DOKTER",
      title: "Master DOKTER — SIP, IHS Practitioner & Jadwal Praktik",
      route: "/simklinik/master/dokter",
      summary: "Mengelola profil dokter, masa berlaku STR/SIP, IHS Practitioner ID (SATUSEHAT), kode dokter BPJS, penugasan poli, serta jadwal praktik mingguan.",
      steps: [
        { step: "1. Input Legalitas & ID Bridging", role: "Admin", action: "Masukkan nomor STR, SIP, tanggal kedaluwarsa, dan ID Practitioner SATUSEHAT.", response: "Sistem memberi peringatan otomatis 30 hari sebelum SIP berakhir." },
        { step: "2. Atur Jadwal & Kuota", role: "Admin", action: "Tetapkan hari, jam praktik, dan kuota maksimal pasien per sesi.", response: "Loket pendaftaran memvalidasi ketersediaan dokter secara real-time." }
      ],
      fr: ["FR-01: Manajemen jadwal multi-sesi per hari.", "FR-02: Peringatan masa berlaku SIP."],
      vr: ["VR-01: Jadwal dokter di hari yang sama tidak boleh bentrok jam."],
      rbac: [{ role: "Admin", access: "CRUD penuh" }, { role: "Loket", access: "Lihat jadwal praktik" }],
      integration: ["Pendaftaran", "RME Dokter", "SATUSEHAT Practitioner"],
      api: {
        method: "POST",
        endpoint: "/api/v1/master/doctors",
        dbTables: ["doctors", "doctor_schedules"],
        stateFlow: ["Draft", "Aktif Praktik", "Cuti / SIP Kadaluarsa"],
        samplePayload: '{\n  "name": "dr. Nadia Putri",\n  "sip_number": "503/SIP/2025",\n  "ihs_practitioner_id": "10009880721",\n  "poli_id": "UMM"\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          <div class="mk-grid-2" style="margin-bottom:10px;">
            <div class="mk-box"><div class="mk-label">Dokter Aktif</div><strong class="tabular">12 Dokter</strong></div>
            <div class="mk-box"><div class="mk-label">Peringatan SIP &lt; 30 Hari</div><strong class="tabular" style="color:var(--accent-billing);">1 Dokter</strong></div>
          </div>
          <div style="position:relative;">
            ${pin(3, act, "top:12px;left:-10px;")}
            ${pin(4, act, "bottom:-10px;right:-10px;")}
            <table class="mk-table">
              <thead><tr><th>Dokter</th><th>Poli</th><th>Jadwal</th><th>IHS / SIP</th></tr></thead>
              <tbody>
                <tr><td>dr. Nadia Putri</td><td>Poli Umum</td><td class="tabular">Sen–Jum 08:00–14:00</td><td><span class="mk-badge" style="background:#ecfdf5;color:#047857;">SIP Aktif</span></td></tr>
                <tr><td>drg. Rama Wijaya</td><td>Poli Gigi</td><td class="tabular">Sen–Sab 09:00–15:00</td><td><span class="mk-badge" style="background:#fffbeb;color:#b45309;">SIP H-18</span></td></tr>
              </tbody>
            </table>
          </div>
        </div>`
    }),

    karyawan: buildModule({
      id: "karyawan",
      short: "KARYAWAN",
      domain: "master",
      roles: ["Admin"],
      badge: "Master Data",
      path: "LOGIN → MASTER DATA → KARYAWAN",
      title: "Master KARYAWAN — Staf Klinik & Matriks Hak Akses (RBAC)",
      route: "/simklinik/master/karyawan",
      summary: "Mengelola akun seluruh staf klinik (Loket, Perawat, Analis Lab, Apoteker, Kasir, Admin) beserta pemetaan izin granular per modul.",
      steps: [
        { step: "1. Buat Akun Staf", role: "Admin", action: "Isi NIP, nama, unit kerja, dan pilih role bawaan.", response: "Akun dibuat dengan kata sandi sementara wajib ganti saat login perdana." },
        { step: "2. Atur Hak Akses", role: "Admin", action: "Aktifkan atau cabut izin Baca/Tulis/Hapus per modul.", response: "Perubahan hak akses berlaku pada refresh token berikutnya." }
      ],
      fr: ["FR-01: Manajemen user & RBAC granular.", "FR-02: Reset password & nonaktifkan akses instan."],
      vr: ["VR-01: Minimal 1 akun Super Admin harus tetap aktif."],
      rbac: [{ role: "Admin", access: "CRUD penuh & ubah role" }],
      integration: ["Login Auth", "Audit Log Aktivitas"],
      api: {
        method: "PUT",
        endpoint: "/api/v1/master/employees/:id/rbac",
        dbTables: ["employees", "roles", "role_permissions"],
        stateFlow: ["Aktif", "Suspend", "Resign / Nonaktif"],
        samplePayload: '{\n  "nip": "EMP-014",\n  "role": "Apoteker",\n  "permissions": ["farmasi.read", "farmasi.dispense", "stok.adjust"]\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          <div style="position:relative;">
            ${pin(3, act, "top:12px;left:-10px;")}
            ${pin(4, act, "bottom:-10px;right:-10px;")}
            <table class="mk-table">
              <thead><tr><th>NIP</th><th>Nama Staf</th><th>Role RBAC</th><th>Status</th></tr></thead>
              <tbody>
                <tr><td class="mono">EMP-002</td><td>Siti Rahma, A.Md.Kep</td><td>Perawat Poli</td><td><span class="mk-badge" style="background:#ecfdf5;color:#047857;">Aktif</span></td></tr>
                <tr><td class="mono">EMP-007</td><td>apt. Bagas Pratama</td><td>Apoteker</td><td><span class="mk-badge" style="background:#ecfdf5;color:#047857;">Aktif</span></td></tr>
                <tr><td class="mono">EMP-011</td><td>Rina Kusuma</td><td>Kasir & Loket</td><td><span class="mk-badge" style="background:#ecfdf5;color:#047857;">Aktif</span></td></tr>
              </tbody>
            </table>
          </div>
        </div>`
    }),

    master_obat: buildModule({
      id: "master_obat",
      short: "OBAT & ALKES",
      domain: "master",
      roles: ["Admin", "Apoteker"],
      badge: "Master Data",
      path: "LOGIN → MASTER DATA → OBAT & ALKES",
      title: "Master OBAT, ALKES & BHP — Katalog KFA, Satuan & Harga",
      route: "/simklinik/master/obat",
      summary: "Katalog induk obat paten/generik, alkes, dan bahan habis pakai (BHP) lengkap dengan kode KFA SATUSEHAT, satuan bertingkat (Box/Strip/Tablet), stok minimum, dan HNA/HET.",
      steps: [
        { step: "1. Daftarkan Item & Kode KFA", role: "Apoteker / Admin", action: "Input nama generik, kekuatan dosis, bentuk sediaan, dan kode KFA.", response: "Item siap dipakai di modul E-Resep Dokter dan Gudang Farmasi." },
        { step: "2. Set Margin & Stok Minimum", role: "Apoteker", action: "Tentukan harga beli, margin jual, dan batas stok minimum alert.", response: "Sistem menandai item kritis saat stok gudang turun di bawah threshold." }
      ],
      fr: ["FR-01: Konversi multi-satuan (1 Box = 10 Strip = 100 Tab).", "FR-02: Mapping kode KFA Kemenkes untuk e-resep SATUSEHAT."],
      vr: ["VR-01: Harga jual tidak boleh lebih rendah dari HPP tanpa persetujuan Manajemen."],
      rbac: [{ role: "Apoteker / Admin", access: "CRUD katalog obat" }, { role: "Dokter", access: "Lihat formularium & stok" }],
      integration: ["E-Resep Dokter", "Gudang Farmasi (FEFO)", "Tindakan Medis (BHP)", "SATUSEHAT Medication"],
      api: {
        method: "POST",
        endpoint: "/api/v1/master/medicines",
        dbTables: ["medicines", "medicine_units", "kfa_mappings"],
        stateFlow: ["Draft", "Formularium Aktif", "Discontinue"],
        samplePayload: '{\n  "sku": "OBT-042",\n  "name": "Paracetamol 500mg Tab",\n  "kfa_code": "93001012",\n  "min_stock": 100,\n  "sell_price": 1500\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          <div style="position:relative;">
            ${pin(3, act, "top:12px;left:-10px;")}
            ${pin(4, act, "bottom:-10px;right:-10px;")}
            <table class="mk-table">
              <thead><tr><th>SKU / KFA</th><th>Nama Obat / BHP</th><th>Kategori</th><th>Harga Satuan</th></tr></thead>
              <tbody>
                <tr><td class="mono">OBT-042</td><td>Paracetamol 500mg Tab</td><td>Obat Bebas</td><td class="tabular">Rp 1.500</td></tr>
                <tr><td class="mono">OBT-118</td><td>Amoxicillin 500mg Kap</td><td>Antibiotik</td><td class="tabular">Rp 2.800</td></tr>
                <tr><td class="mono">BHP-009</td><td>Spuit 3cc Steril</td><td>BHP Tindakan</td><td class="tabular">Rp 4.500</td></tr>
              </tbody>
            </table>
          </div>
        </div>`
    }),

    master_tindakan: buildModule({
      id: "master_tindakan",
      short: "TINDAKAN & TARIF",
      domain: "master",
      roles: ["Admin", "Manajemen"],
      badge: "Master Data",
      path: "LOGIN → MASTER DATA → TINDAKAN & TARIF",
      title: "Master TINDAKAN & TARIF — Jasa Medis, ICD-9-CM & Paket BHP",
      route: "/simklinik/master/tindakan",
      summary: "Mengatur daftar tindakan medis & pemeriksaan lab/radiologi beserta komponen jasa klinik, jasa dokter, jasa perawat, kode ICD-9-CM, dan paket BHP bawaan.",
      steps: [
        { step: "1. Buat Master Tindakan", role: "Admin", action: "Input nama tindakan, unit terkait, kode ICD-9-CM, dan pembagian fee jasa.", response: "Total tarif dihitung otomatis dari penjumlahan komponen jasa." },
        { step: "2. Tautkan Paket BHP", role: "Admin", action: "Pilih BHP standar yang otomatis terpakai saat tindakan dijalankan.", response: "Saat dokter memilih tindakan, stok BHP ikut terhitung otomatis." }
      ],
      fr: ["FR-01: Pemecahan komponen tarif (Sarana, Jasa Dokter, Jasa Perawat).", "FR-02: Tarif berbeda per Penjamin (Umum vs Asuransi)."],
      vr: ["VR-01: Total tarif harus sama dengan jumlah seluruh komponen pembentuknya."],
      rbac: [{ role: "Admin / Manajemen", access: "CRUD tarif" }, { role: "Dokter / Kasir", access: "Read-only" }],
      integration: ["Tindakan Medis Dokter", "Kasir & Billing", "Laporan Jasa Medis Dokter"],
      api: {
        method: "POST",
        endpoint: "/api/v1/master/procedures",
        dbTables: ["procedures", "procedure_tariffs", "procedure_bhp_templates"],
        stateFlow: ["Draft", "Berlaku", "Arsip Tarif Lama"],
        samplePayload: '{\n  "code": "TND-015",\n  "name": "Nebulizer / Inhalasi",\n  "icd9_code": "93.94",\n  "doctor_fee": 35000,\n  "clinic_fee": 50000\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          <div style="position:relative;">
            ${pin(3, act, "top:12px;left:-10px;")}
            ${pin(4, act, "bottom:-10px;right:-10px;")}
            <table class="mk-table">
              <thead><tr><th>Kode</th><th>Nama Tindakan</th><th>ICD-9</th><th>Jasa Dokter</th><th>Total Tarif</th></tr></thead>
              <tbody>
                <tr><td class="mono">TND-015</td><td>Nebulizer / Inhalasi</td><td class="mono">93.94</td><td class="tabular">Rp 35.000</td><td class="tabular"><strong>Rp 85.000</strong></td></tr>
                <tr><td class="mono">TND-022</td><td>Hecting Luka Ringan</td><td class="mono">86.59</td><td class="tabular">Rp 65.000</td><td class="tabular"><strong>Rp 145.000</strong></td></tr>
              </tbody>
            </table>
          </div>
        </div>`
    }),

    master_penjamin: buildModule({
      id: "master_penjamin",
      short: "PENJAMIN",
      domain: "master",
      roles: ["Admin", "Kasir", "Manajemen"],
      badge: "Master Data",
      path: "LOGIN → MASTER DATA → PENJAMIN",
      title: "Master PENJAMIN — Umum, BPJS Kesehatan & Asuransi Swasta",
      route: "/simklinik/master/penjamin",
      summary: "Mengatur skema penjamin pembayaran (Tunai/Umum, BPJS PCare, Asuransi Korporat), plafon cakupan, aturan co-pay, dan termin tagihan piutang.",
      steps: [
        { step: "1. Daftarkan Penjamin", role: "Admin", action: "Pilih tipe penjamin, skema tarif, dan persentase tanggungan.", response: "Opsi penjamin tampil di registrasi kunjungan dan kasir." }
      ],
      fr: ["FR-01: Mendukung skema split-billing (sebagian ditanggung asuransi, selisih dibayar pasien)."],
      vr: ["VR-01: Nomor kartu penjamin wajib diisi jika bukan pasien Umum."],
      rbac: [{ role: "Admin", access: "CRUD" }, { role: "Loket / Kasir", access: "Pilih saat registrasi & billing" }],
      integration: ["Pendaftaran Pasien", "Kasir Billing", "Bridging BPJS"],
      api: {
        method: "GET",
        endpoint: "/api/v1/master/insurers",
        dbTables: ["insurers", "insurer_contracts"],
        stateFlow: ["Aktif", "Kontrak Berakhir"],
        samplePayload: '{\n  "code": "BPJS",\n  "type": "JKN_PCARE",\n  "coverage_percent": 100\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          ${pin(3, act, "bottom:-10px;left:-10px;")}
          ${pin(4, act, "bottom:-10px;right:-10px;")}
          <table class="mk-table">
            <thead><tr><th>Kode</th><th>Nama Penjamin</th><th>Skema</th><th>Status Bridging</th></tr></thead>
            <tbody>
              <tr><td class="mono">UMM</td><td>Pasien Umum (Mandiri)</td><td>Bayar Penuh</td><td><span class="mk-badge" style="background:#f1f5f9;color:#334155;">Tunai/QRIS</span></td></tr>
              <tr><td class="mono">BPJS</td><td>BPJS Kesehatan (FKTP)</td><td>Kapitasi / Non-Kapitasi</td><td><span class="mk-badge" style="background:#ecfdf5;color:#047857;">PCare Aktif</span></td></tr>
              <tr><td class="mono">ASR-01</td><td>AdMedika Korporat</td><td>Piutang Invoice</td><td><span class="mk-badge" style="background:#eff6ff;color:#1d4ed8;">Split Co-Pay</span></td></tr>
            </tbody>
          </table>
        </div>`
    }),

    pendaftaran: buildModule({
      id: "pendaftaran",
      short: "PENDAFTARAN",
      domain: "pendaftaran",
      roles: ["Admin", "Loket"],
      badge: "Modul Utama",
      path: "LOGIN → PENDAFTARAN",
      title: "PENDAFTARAN — Loket Registrasi & Monitoring Antrean Poli",
      route: "/simklinik/pendaftaran",
      summary: "Dasbor loket front-office untuk memantau kepadatan antrean per poli, registrasi kunjungan baru/lama, dan pengecekan kepesertaan penjamin.",
      steps: [
        { step: "1. Pantau Antrean Loket & Poli", role: "Loket", action: "Lihat ringkasan antrean berjalan per dokter & sisa kuota.", response: "Petugas dapat mengarahkan pasien ke dokter dengan antrean tercepat." }
      ],
      fr: ["FR-01: Live counter antrean per poli.", "FR-02: Shortcut ke registrasi pasien & display TV."],
      vr: ["VR-01: Tidak dapat mendaftarkan ke poli yang jadwal dokternya sudah tutup."],
      rbac: [{ role: "Loket", access: "Penuh" }, { role: "Perawat/Admin", access: "Lihat status antrean" }],
      integration: ["Master Poli & Dokter", "Pasien", "Display TV Antrean"],
      api: {
        method: "GET",
        endpoint: "/api/v1/registration/dashboard",
        dbTables: ["visits", "queues"],
        stateFlow: ["Menunggu Loket", "Terdaftar Poli", "Batal"],
        samplePayload: '{\n  "waiting_poli_a": 4,\n  "waiting_poli_b": 2,\n  "total_today": 38\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          <div class="mk-grid-3" style="margin-bottom:10px;">
            <div class="mk-box"><div class="mk-label">Antrean Poli Umum</div><strong class="tabular">A-014 (4 Menunggu)</strong></div>
            <div class="mk-box"><div class="mk-label">Antrean Poli Gigi</div><strong class="tabular">B-006 (2 Menunggu)</strong></div>
            <div class="mk-box"><div class="mk-label">Total Kunjungan Hari Ini</div><strong class="tabular">38 Pasien</strong></div>
          </div>
          <div style="position:relative;">
            ${pin(3, act, "top:12px;left:-10px;")}
            ${pin(4, act, "bottom:-10px;right:-10px;")}
            <table class="mk-table">
              <thead><tr><th>No. Antrean</th><th>Pasien / No. RM</th><th>Poli & Dokter</th><th>Penjamin</th><th>Status</th></tr></thead>
              <tbody>
                <tr><td class="mono"><strong>A-014</strong></td><td>Budi Santoso (RM-00412)</td><td>Umum · dr. Nadia</td><td>BPJS</td><td><span class="mk-badge" style="background:#fffbeb;color:#b45309;">Menunggu TTV</span></td></tr>
                <tr><td class="mono"><strong>B-006</strong></td><td>Sari Dewi (RM-00891)</td><td>Gigi · drg. Rama</td><td>Umum</td><td><span class="mk-badge" style="background:#eff6ff;color:#1d4ed8;">Diperiksa</span></td></tr>
              </tbody>
            </table>
          </div>
        </div>`
    }),

    pasien: buildModule({
      id: "pasien",
      short: "PASIEN & RM",
      domain: "pendaftaran",
      roles: ["Admin", "Loket"],
      badge: "Pendaftaran",
      path: "LOGIN → PENDAFTARAN → PASIEN",
      title: "Sub-Menu PASIEN — Registrasi, No. RM Otomatis & Cek BPJS",
      route: "/simklinik/pendaftaran/pasien",
      summary: "Mencari pasien lama via NIK/No. RM/Nama atau mendaftarkan pasien baru dengan generator No. RM otomatis, cek status BPJS PCare, dan cetak tiket antrean.",
      hotspots: [
        { id: 1, title: "Pencarian Pasien (NIK / RM / Nama)", desc: "Mencegah duplikasi rekam medis dengan pencocokan NIK 16 digit." },
        { id: 2, title: "Cek Status BPJS / IHS SATUSEHAT", desc: "Verifikasi kepesertaan JKN aktif secara instan dan tarik IHS Number pasien." },
        { id: 3, title: "Pilihan Poli, Dokter & Penjamin", desc: "Menentukan tujuan kunjungan dan penjamin biaya hari ini." },
        { id: 4, title: "Simpan & Cetak Tiket Antrean", desc: "Mencatat kunjungan baru dan mengirim nomor ke Display TV Antrean." }
      ],
      steps: [
        { step: "1. Cari atau Buat Pasien", role: "Loket", action: "Ketik NIK/No. RM. Jika baru, lengkapi biodata & riwayat alergi dasar.", response: "No. RM unik dihasilkan otomatis (mis. RM-2026-00912)." },
        { step: "2. Validasi Penjamin & Poli", role: "Loket", action: "Klik Cek BPJS (bila JKN) dan pilih Poli/Dokter.", response: "Kunjungan tersimpan dan masuk daftar antrean unit Poli." }
      ],
      fr: ["FR-01: Deduplikasi pasien berdasarkan NIK 16 digit.", "FR-02: Auto-generate No. RM & cetak gelang/tiket thermal."],
      vr: ["VR-01: NIK wajib 16 digit angka (kecuali pasien bayi tanpa NIK sementara).", "VR-02: Pasien tidak boleh didaftarkan ganda ke poli yang sama di hari yang sama."],
      rbac: [{ role: "Loket", access: "Buat & ubah biodata + daftar kunjungan" }, { role: "Dokter/Perawat", access: "Lihat biodata" }],
      integration: ["Display TV Antrean", "Unit Poli (TTV)", "Bridging BPJS & SATUSEHAT Patient"],
      api: {
        method: "POST",
        endpoint: "/api/v1/patients/visits",
        dbTables: ["patients", "visits", "queues"],
        stateFlow: ["Draft Registrasi", "Terdaftar (Antrean Poli)", "Batal"],
        samplePayload: '{\n  "nik": "3275011205920004",\n  "poli_id": "UMM",\n  "doctor_id": "DR-01",\n  "insurer_code": "BPJS"\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          <div class="mk-grid-2" style="margin-bottom:8px;">
            <div class="mk-box">
              <label class="mk-label">Cari NIK / No. RM / Nama</label>
              <input class="mk-input" value="3275011205920004 — Budi Santoso" readonly />
            </div>
            <div class="mk-box">
              <label class="mk-label">Status Penjamin & SATUSEHAT</label>
              <div style="display:flex;gap:6px;align-items:center;">
                <span class="mk-badge" style="background:#ecfdf5;color:#047857;">BPJS Aktif</span>
                <span class="mk-badge" style="background:#eff6ff;color:#1d4ed8;">IHS Verified</span>
              </div>
            </div>
          </div>
          <div style="position:relative;" class="mk-box">
            ${pin(3, act, "top:-10px;left:-10px;")}
            ${pin(4, act, "bottom:-10px;right:-10px;")}
            <div class="mk-grid-2" style="margin-bottom:8px;">
              <div><label class="mk-label">Tujuan Poli</label><select class="mk-input"><option>Poli Umum — dr. Nadia Putri</option></select></div>
              <div><label class="mk-label">Jenis Kunjungan</label><select class="mk-input"><option>Rawat Jalan / Sakit</option></select></div>
            </div>
            <button type="button" class="btn btn-primary" onclick="this.textContent='Tiket A-015 Dicetak & Masuk Antrean Poli'">Daftarkan Kunjungan & Cetak Antrean</button>
          </div>
        </div>`
    }),

    antrean_tv: buildModule({
      id: "antrean_tv",
      short: "ANTREAN & TV",
      domain: "pendaftaran",
      roles: ["Loket", "Perawat", "Apoteker", "Kasir"],
      badge: "Front-Office",
      path: "LOGIN → PENDAFTARAN → KIOSK & DISPLAY TV",
      title: "KIOSK & DISPLAY TV — Panggilan Suara & Patient Journey Real-Time",
      route: "/simklinik/pendaftaran/antrean-tv",
      summary: "Layar antrean ruang tunggu (TV/Kiosk) yang memanggil pasien via Text-to-Speech (TTS) lintas unit: Loket, Poli, Laboratorium, Farmasi, dan Kasir.",
      steps: [
        { step: "1. Panggil Nomor Berikutnya", role: "Perawat / Farmasi / Kasir", action: "Klik tombol Panggil pada antrean unit.", response: "Display TV menampilkan nomor besar & memutar audio panggilan." }
      ],
      fr: ["FR-01: Update real-time via WebSocket/SSE.", "FR-02: Pelacakan posisi pasien (Poli → Lab → Farmasi → Kasir)."],
      vr: ["VR-01: Tombol panggil ulang dibatasi jeda minimal 5 detik agar audio tidak bertumpuk."],
      rbac: [{ role: "Loket/Perawat/Apoteker/Kasir", access: "Trigger panggilan unit masing-masing" }],
      integration: ["Pendaftaran", "Poli", "Farmasi", "Kasir"],
      api: {
        method: "POST",
        endpoint: "/api/v1/queues/:id/call",
        dbTables: ["queues", "queue_events"],
        stateFlow: ["Menunggu", "Dipanggil", "Dilayani", "Lewat / Recall", "Selesai"],
        samplePayload: '{\n  "queue_number": "A-015",\n  "counter": "Poli Umum 1",\n  "tts_text": "Nomor antrean A lima belas silakan menuju Poli Umum satu"\n}'
      },
      render: (act) => `
        <div style="position:relative;background:#0f172a;color:#fff;border-radius:10px;padding:14px;">
          ${pin(1, act, "top:6px;left:6px;")}
          ${pin(2, act, "top:6px;right:6px;")}
          ${pin(3, act, "bottom:6px;left:6px;")}
          ${pin(4, act, "bottom:-10px;right:-10px;")}
          <div style="font-size:0.7rem;color:#94a3b8;margin-bottom:8px;">DISPLAY RUANG TUNGGU · REAL-TIME</div>
          <div class="mk-grid-2">
            <div style="background:#1e293b;border:1px solid #334155;border-radius:8px;padding:12px;text-align:center;">
              <div style="font-size:0.72rem;color:#93c5fd;">SEDANG DIPANGGIL — POLI UMUM</div>
              <div class="mono tabular" style="font-size:2rem;font-weight:800;margin:4px 0;">A-014</div>
              <div style="font-size:0.75rem;color:#cbd5e1;">Budi Santoso · dr. Nadia Putri</div>
            </div>
            <div style="display:flex;flex-direction:column;gap:6px;font-size:0.74rem;">
              <div style="background:#1e293b;padding:7px 10px;border-radius:6px;display:flex;justify-content:space-between;"><span>Poli Gigi</span><strong class="mono">B-006</strong></div>
              <div style="background:#1e293b;padding:7px 10px;border-radius:6px;display:flex;justify-content:space-between;"><span>Farmasi (Racik)</span><strong class="mono">F-011</strong></div>
              <div style="background:#1e293b;padding:7px 10px;border-radius:6px;display:flex;justify-content:space-between;"><span>Kasir 1</span><strong class="mono">K-009</strong></div>
            </div>
          </div>
        </div>`
    }),

    pelayanan: buildModule({
      id: "pelayanan",
      short: "PELAYANAN",
      domain: "klinis",
      roles: ["Perawat", "Dokter", "Admin"],
      badge: "Modul Utama",
      path: "LOGIN → PELAYANAN",
      title: "PELAYANAN — Ruang Kerja Klinis & Antrean Pasien Poli",
      route: "/simklinik/pelayanan",
      summary: "Hub utama pelayanan klinis rawat jalan yang menghubungkan perawat (triase/TTV), konsol pemeriksaan dokter, serta akses riwayat rekam medis pasien.",
      steps: [
        { step: "1. Pilih Unit Poli Kerja", role: "Perawat / Dokter", action: "Pilih unit poli yang ditugaskan hari ini.", response: "Daftar pasien terdaftar di poli tersebut tampil berurutan." }
      ],
      fr: ["FR-01: Filter pasien berdasarkan status (Menunggu TTV, Siap Periksa, Selesai)."],
      vr: ["VR-01: Hanya dokter/perawat yang ditugaskan yang dapat membuka RME pasien."],
      rbac: [{ role: "Perawat", access: "Panggil & input TTV" }, { role: "Dokter", access: "Pemeriksaan RME penuh" }],
      integration: ["Pendaftaran", "Poli TTV", "Konsol Dokter"],
      api: {
        method: "GET",
        endpoint: "/api/v1/clinical/queue",
        dbTables: ["visits", "vital_signs"],
        stateFlow: ["Terdaftar", "TTV Selesai", "Diperiksa Dokter", "Selesai Poli"],
        samplePayload: '{\n  "poli": "UMM",\n  "waiting_ttv": 2,\n  "ready_for_doctor": 3\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          ${pin(3, act, "bottom:-10px;left:-10px;")}
          ${pin(4, act, "bottom:-10px;right:-10px;")}
          <table class="mk-table">
            <thead><tr><th>Antrean</th><th>Pasien</th><th>Keluhan Singkat</th><th>Status Klinis</th></tr></thead>
            <tbody>
              <tr><td class="mono">A-014</td><td>Budi Santoso (34 th)</td><td>Demam 3 hari, batuk</td><td><span class="mk-badge" style="background:#f0fdfa;color:#0f766e;">Siap Dokter (TTV OK)</span></td></tr>
              <tr><td class="mono">A-015</td><td>Ani Lestari (28 th)</td><td>Kontrol hipertensi</td><td><span class="mk-badge" style="background:#fffbeb;color:#b45309;">Menunggu TTV</span></td></tr>
            </tbody>
          </table>
        </div>`
    }),

    pelayanan_poli: buildModule({
      id: "pelayanan_poli",
      short: "POLI (TTV)",
      domain: "klinis",
      roles: ["Perawat", "Dokter"],
      badge: "Sub-Menu Pelayanan",
      path: "LOGIN → PELAYANAN → POLI",
      title: "Sub-Menu POLI — Skrining Awal & Tanda-Tanda Vital (TTV)",
      route: "/simklinik/pelayanan/poli",
      summary: "Layar perawat poli untuk memanggil pasien, mencatat Tanda-Tanda Vital (TD, Nadi, Suhu, RR, SpO2, BB, TB), skrining alergi, dan diteruskan ke konsol Dokter.",
      hotspots: [
        { id: 1, title: "Tombol Panggil Antrean Poli", desc: "Memicu panggilan audio di Display TV Ruang Tunggu." },
        { id: 2, title: "Input Tanda Vital (TTV)", desc: "Tekanan darah, nadi, suhu, respirasi, SpO2 dengan penanda nilai abnormal." },
        { id: 3, title: "Kalkulasi Antropometri & IMT", desc: "Menghitung Indeks Massa Tubuh otomatis dari Berat & Tinggi Badan." },
        { id: 4, title: "Kirim ke Antrean Dokter", desc: "Mengubah status kunjungan menjadi Siap Diperiksa Dokter." }
      ],
      steps: [
        { step: "1. Panggil & Ukur TTV", role: "Perawat", action: "Panggil pasien, ukur tensi, suhu, nadi, BB, dan TB.", response: "Sistem menandai nilai kritis (mis. Suhu >= 38°C atau TD >= 140/90) dan menghitung IMT." },
        { step: "2. Teruskan ke Dokter", role: "Perawat", action: "Konfirmasi riwayat alergi obat/makanan lalu klik Kirim ke Dokter.", response: "Data TTV langsung tampil di panel Objective SOAP Dokter." }
      ],
      fr: ["FR-01: Perhitungan IMT otomatis.", "FR-02: Alert alergi warna merah menyala pada header RME."],
      vr: ["VR-01: Tekanan darah sistolik harus lebih besar dari diastolik; suhu valid 34.0–43.0 °C."],
      rbac: [{ role: "Perawat", access: "Input & ubah TTV sebelum dikunci dokter" }, { role: "Dokter", access: "Baca & edit selama pemeriksaan" }],
      integration: ["Display TV Antrean", "01. Asesmen & SOAP", "SATUSEHAT Observation"],
      api: {
        method: "POST",
        endpoint: "/api/v1/clinical/visits/:id/vitals",
        dbTables: ["vital_signs", "allergies"],
        stateFlow: ["Menunggu TTV", "TTV Tercatat", "Siap Dokter"],
        samplePayload: '{\n  "systolic": 120,\n  "diastolic": 80,\n  "temp_c": 37.8,\n  "weight_kg": 68,\n  "height_cm": 170,\n  "bmi": 23.5\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          <div class="mk-grid-3" style="margin-bottom:8px;">
            <div class="mk-box"><label class="mk-label">TD (mmHg)</label><input class="mk-input tabular" value="128 / 82" readonly /></div>
            <div class="mk-box"><label class="mk-label">Suhu (°C)</label><input class="mk-input tabular" value="38.2" style="border-color:var(--accent-danger);" readonly /></div>
            <div class="mk-box"><label class="mk-label">Nadi / SpO2</label><input class="mk-input tabular" value="88x / 98%" readonly /></div>
          </div>
          <div class="mk-box" style="position:relative;">
            ${pin(3, act, "top:-10px;left:-10px;")}
            ${pin(4, act, "bottom:-10px;right:-10px;")}
            <div class="mk-grid-3" style="margin-bottom:8px;">
              <div><label class="mk-label">Berat (kg)</label><input id="ttvWeight" type="number" class="mk-input tabular" value="68" oninput="window.calcDemoBmi && window.calcDemoBmi()" /></div>
              <div><label class="mk-label">Tinggi (cm)</label><input id="ttvHeight" type="number" class="mk-input tabular" value="170" oninput="window.calcDemoBmi && window.calcDemoBmi()" /></div>
              <div><label class="mk-label">IMT Otomatis</label><div id="ttvBmiOut" class="mk-input tabular" style="background:#f0fdfa;font-weight:700;">23.5 (Normal)</div></div>
            </div>
            <button type="button" class="btn btn-clinical" onclick="this.textContent='TTV Tersimpan → Masuk Antrean Dokter'">Simpan TTV & Kirim ke Dokter</button>
          </div>
        </div>`
    }),

    pelayanan_dokter: buildModule({
      id: "pelayanan_dokter",
      short: "KONSOL DOKTER",
      domain: "klinis",
      roles: ["Dokter"],
      badge: "Konsol RME",
      path: "LOGIN → PELAYANAN → POLI → DOKTER",
      title: "Konsol Pemeriksaan DOKTER — Workspace Terpadu 5 Tab Klinis",
      route: "/simklinik/pelayanan/poli/dokter",
      summary: "Workspace utama dokter untuk memeriksa pasien dalam satu layar terpadu: Header info pasien & alergi, TTV perawat, serta 5 sub-menu klinis (SOAP, ICD-10, Tindakan, E-Resep, Penunjang).",
      steps: [
        { step: "1. Verifikasi Identitas & Alergi", role: "Dokter", action: "Buka kunjungan pasien dan cek banner alergi serta hasil TTV.", response: "Riwayat kunjungan sebelumnya langsung tersedia di sidebar kanan." },
        { step: "2. Lengkapi 5 Tab & Selesaikan Kunjungan", role: "Dokter", action: "Isi SOAP, ICD-10, Tindakan, E-Resep/Penunjang lalu klik Finalisasi RME.", response: "RME terkunci digital, e-resep masuk Farmasi, dan tagihan masuk Kasir." }
      ],
      fr: ["FR-01: Navigasi antar 5 sub-menu tanpa kehilangan input yang belum disimpan (auto-draft).", "FR-02: Finalisasi RME menerbitkan tanda tangan elektronik dokter."],
      vr: ["VR-01: Kunjungan tidak dapat difinalisasi sebelum minimal 1 Diagnosa ICD-10 dan catatan SOAP terisi."],
      rbac: [{ role: "Dokter Pemeriksa", access: "Tulis & Finalisasi RME" }, { role: "Perawat", access: "Read-only setelah finalisasi" }],
      integration: ["01–05 Sub-Menu Dokter", "Farmasi", "Lab/Radiologi", "Kasir", "SATUSEHAT"],
      api: {
        method: "POST",
        endpoint: "/api/v1/clinical/encounters/:id/finalize",
        dbTables: ["encounters", "soap_notes", "diagnoses", "prescriptions"],
        stateFlow: ["In Progress", "Menunggu Hasil Lab", "Finalized (Terkunci)"],
        samplePayload: '{\n  "encounter_id": "ENC-2026-8812",\n  "send_to_pharmacy": true,\n  "send_to_cashier": true,\n  "sync_satusehat": true\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          <div class="mk-box" style="background:#fff1f2;border-color:#fecdd3;margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;">
            <div><strong>Budi Santoso · L · 34 th</strong> <span class="mono">(RM-00412)</span></div>
            <span class="mk-badge" style="background:#be123c;color:#fff;">Alergi: Penisilin</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;">
            <span class="mk-badge" style="background:#0f766e;color:#fff;">01. SOAP</span>
            <span class="mk-badge" style="background:#edf3fa;color:#334155;">02. ICD-10</span>
            <span class="mk-badge" style="background:#edf3fa;color:#334155;">03. Tindakan</span>
            <span class="mk-badge" style="background:#edf3fa;color:#334155;">04. E-Resep</span>
            <span class="mk-badge" style="background:#edf3fa;color:#334155;">05. Penunjang</span>
          </div>
          <div class="mk-box" style="position:relative;">
            ${pin(3, act, "top:-10px;left:-10px;")}
            ${pin(4, act, "bottom:-10px;right:-10px;")}
            <div class="mk-label">Ringkasan TTV dari Perawat</div>
            <div style="font-size:0.76rem;margin-bottom:8px;">TD: 128/82 mmHg · Suhu: 38.2 °C · Nadi: 88x/mnt · SpO2: 98%</div>
            <button type="button" class="btn btn-clinical" onclick="this.textContent='RME Difinalisasi → Terkirim ke Farmasi & Kasir'">Finalisasi Pemeriksaan & Kirim Unit</button>
          </div>
        </div>`
    }),

    dokter_soap: buildModule({
      id: "dokter_soap",
      short: "01. SOAP",
      domain: "klinis",
      roles: ["Dokter"],
      badge: "Sub-Menu Dokter",
      path: "PELAYANAN → POLI → DOKTER → 01. SOAP",
      title: "01. ASESMEN & SOAP — Catatan Klinis Terstruktur",
      route: "/simklinik/pelayanan/poli/dokter/soap",
      summary: "Formulir Rekam Medis Elektronik standar SOAP (Subjective, Objective, Assessment, Plan) dengan template cepat per keluhan dan auto-fill TTV dari perawat.",
      steps: [
        { step: "1. Isi Keluhan (S) & Fisik (O)", role: "Dokter", action: "Catat anamnesis keluhan utama dan hasil pemeriksaan fisik.", response: "TTV dari perawat otomatis terisi di bagian Objective." },
        { step: "2. Catat Penilaian (A) & Rencana (P)", role: "Dokter", action: "Tulis ringkasan klinis, edukasi pasien, dan rencana kontrol.", response: "Draft SOAP tersimpan otomatis setiap 5 detik." }
      ],
      fr: ["FR-01: Auto-save draft mencegah kehilangan data jika koneksi terputus.", "FR-02: Template makro keluhan umum."],
      vr: ["VR-01: Subjective (keluhan utama) wajib diisi minimal 5 karakter."],
      rbac: [{ role: "Dokter", access: "Tulis & Edit sebelum finalisasi" }],
      integration: ["TTV Poli", "SATUSEHAT Encounter/Condition", "Riwayat RME"],
      api: {
        method: "PUT",
        endpoint: "/api/v1/clinical/encounters/:id/soap",
        dbTables: ["soap_notes"],
        stateFlow: ["Auto-Draft", "Terkunci (Signed)"],
        samplePayload: '{\n  "subjective": "Demam tinggi 3 hari disertai batuk kering",\n  "objective": "Faring hiperemis (+), Ronkhi (-/-)",\n  "assessment": "Suspek ISPA Akut",\n  "plan": "Terapi simptomatis & istirahat cukup"\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          <div class="mk-grid-2" style="gap:8px;">
            <div class="mk-box"><label class="mk-label">S — Subjective (Keluhan)</label><textarea class="mk-input" rows="2">Demam tinggi 3 hari, nyeri telan, batuk kering.</textarea></div>
            <div class="mk-box"><label class="mk-label">O — Objective (Pemeriksaan Fisik)</label><textarea class="mk-input" rows="2">Suhu 38.2°C, Faring hiperemis (+), Cor/Pulmo dbn.</textarea></div>
            <div class="mk-box" style="position:relative;">${pin(3, act, "top:4px;right:4px;")}<label class="mk-label">A — Assessment</label><textarea class="mk-input" rows="2">Faringitis Akut / ISPA</textarea></div>
            <div class="mk-box" style="position:relative;">${pin(4, act, "bottom:-10px;right:-10px;")}<label class="mk-label">P — Plan & Edukasi</label><textarea class="mk-input" rows="2">Paracetamol prn, minum air hangat, kontrol bila demam > 5 hari.</textarea></div>
          </div>
        </div>`
    }),

    dokter_diagnosa: buildModule({
      id: "dokter_diagnosa",
      short: "02. DIAGNOSA",
      domain: "klinis",
      roles: ["Dokter"],
      badge: "Sub-Menu Dokter",
      path: "PELAYANAN → POLI → DOKTER → 02. DIAGNOSA",
      title: "02. DIAGNOSA (ICD-10) — Klasifikasi Penyakit & Peringatan BPJS",
      route: "/simklinik/pelayanan/poli/dokter/diagnosa",
      summary: "Pencarian cepat ribuan kode penyakit ICD-10 dengan penanda Diagnosa Primer/Sekunder, status Kasus Baru/Lama, dan flag 144 Diagnosa Tuntas FKTP BPJS.",
      steps: [
        { step: "1. Cari Kode ICD-10", role: "Dokter", action: "Ketik nama penyakit (Indonesia/Inggris) atau kode (mis. J02.9).", response: "Daftar kode relevan muncul instan lengkap dengan flag spesialistik/FKTP." },
        { step: "2. Tetapkan Primer & Status Kasus", role: "Dokter", action: "Pilih 1 Diagnosa Primer dan tandai Kasus Baru atau Lama.", response: "Data masuk ke statistik 10 Besar Penyakit dan payload klaim BPJS/SATUSEHAT." }
      ],
      fr: ["FR-01: Mendukung 1 Diagnosa Primer + beberapa Diagnosa Sekunder.", "FR-02: Indikator apakah diagnosa termasuk 144 diagnosa wajib tuntas FKTP."],
      vr: ["VR-01: Tepat 1 Diagnosa Primer wajib dipilih sebelum kunjungan selesai."],
      rbac: [{ role: "Dokter", access: "Tambah/Ubah diagnosa" }],
      integration: ["Bridging BPJS PCare", "SATUSEHAT Condition", "Laporan 10 Besar Penyakit"],
      api: {
        method: "POST",
        endpoint: "/api/v1/clinical/encounters/:id/diagnoses",
        dbTables: ["icd10_catalog", "encounter_diagnoses"],
        stateFlow: ["Draft", "Finalized"],
        samplePayload: '{\n  "icd10_code": "J02.9",\n  "type": "PRIMARY",\n  "case_status": "NEW"\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          <input class="mk-input" style="margin-bottom:8px;" value="J02.9 — Acute pharyngitis, unspecified (FKTP Tuntas)" readonly />
          <div style="position:relative;">
            ${pin(3, act, "top:12px;left:-10px;")}
            ${pin(4, act, "bottom:-10px;right:-10px;")}
            <table class="mk-table">
              <thead><tr><th>Kode ICD-10</th><th>Deskripsi</th><th>Jenis</th><th>Kasus</th></tr></thead>
              <tbody>
                <tr><td class="mono"><strong>J02.9</strong></td><td>Acute pharyngitis, unspecified</td><td><span class="mk-badge" style="background:#eff6ff;color:#1d4ed8;">Primer</span></td><td>Baru</td></tr>
                <tr><td class="mono">R50.9</td><td>Fever, unspecified</td><td><span class="mk-badge" style="background:#f1f5f9;color:#475569;">Sekunder</span></td><td>Baru</td></tr>
              </tbody>
            </table>
          </div>
        </div>`
    }),

    dokter_tindakan: buildModule({
      id: "dokter_tindakan",
      short: "03. TINDAKAN",
      domain: "klinis",
      roles: ["Dokter", "Perawat"],
      badge: "Sub-Menu Dokter",
      path: "PELAYANAN → POLI → DOKTER → 03. TINDAKAN",
      title: "03. TINDAKAN MEDIS — Prosedur, BHP Otomatis & Billing",
      route: "/simklinik/pelayanan/poli/dokter/tindakan",
      summary: "Mencatat prosedur klinis (ICD-9-CM), petugas pelaksana (Dokter/Perawat), pemakaian Bahan Habis Pakai (BHP), dan langsung masuk ke tagihan Kasir.",
      steps: [
        { step: "1. Pilih Tindakan Medis", role: "Dokter", action: "Pilih tindakan dari Master Tarif dan tentukan pelaksana.", response: "Tarif dan paket BHP bawaan otomatis muncul." },
        { step: "2. Sesuaikan BHP & Simpan", role: "Dokter / Perawat", action: "Tambah/kurangi jumlah BHP jika ada pemakaian ekstra lalu simpan.", response: "Stok BHP terpotong dan item tagihan terkirim ke Kasir." }
      ],
      fr: ["FR-01: Perhitungan jasa medis otomatis.", "FR-02: Pengurangan stok BHP terhubung ke Gudang Farmasi."],
      vr: ["VR-01: Jumlah tindakan dan BHP minimal bernilai 1."],
      rbac: [{ role: "Dokter", access: "Input tindakan" }, { role: "Kasir", access: "Lihat rincian tarif" }],
      integration: ["Master Tindakan", "Gudang BHP", "Kasir Billing", "Laporan Jasa Medis"],
      api: {
        method: "POST",
        endpoint: "/api/v1/clinical/encounters/:id/procedures",
        dbTables: ["encounter_procedures", "encounter_bhp_usages"],
        stateFlow: ["Direncanakan", "Dilaksanakan", "Masuk Billing"],
        samplePayload: '{\n  "procedure_code": "TND-015",\n  "qty": 1,\n  "executor_id": "DR-01",\n  "total_fee": 85000\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          <div style="position:relative;">
            ${pin(3, act, "top:12px;left:-10px;")}
            ${pin(4, act, "bottom:-10px;right:-10px;")}
            <table class="mk-table">
              <thead><tr><th>Tindakan</th><th>Pelaksana</th><th>BHP Terpakai</th><th>Subtotal</th></tr></thead>
              <tbody>
                <tr><td>Nebulizer / Inhalasi</td><td>Perawat Siti</td><td>Masker Nebu (1 pcs)</td><td class="tabular">Rp 85.000</td></tr>
                <tr><td>Konsultasi Poli Umum</td><td>dr. Nadia Putri</td><td>—</td><td class="tabular">Rp 50.000</td></tr>
              </tbody>
            </table>
          </div>
        </div>`
    }),

    dokter_resep: buildModule({
      id: "dokter_resep",
      short: "04. E-RESEP",
      domain: "klinis",
      roles: ["Dokter"],
      badge: "Sub-Menu Dokter",
      path: "PELAYANAN → POLI → DOKTER → 04. E-RESEP",
      title: "04. E-RESEP & OBAT — Cek Alergi, Stok Live & Kirim Farmasi",
      route: "/simklinik/pelayanan/poli/dokter/resep",
      summary: "Penulisan resep elektronik (non-racikan maupun racikan puyer/kapsul) dengan pemeriksaan silang alergi pasien, stok real-time gudang farmasi, dan signa terstruktur.",
      hotspots: [
        { id: 1, title: "Pencarian Obat + Cek Stok Live", desc: "Menampilkan sisa stok tersedia di apotek agar dokter tidak meresepkan obat kosong." },
        { id: 2, title: "Alert Kontraindikasi Alergi", desc: "Memperingatkan otomatis jika obat mengandung zat yang memicu alergi pasien." },
        { id: 3, title: "Mode Non-Racikan & Racikan", desc: "Mendukung racikan dengan perhitungan dosis per bungkus/kapsul." },
        { id: 4, title: "Kirim ke Antrean Farmasi", desc: "Menerbitkan nomor E-Resep langsung ke layar Apoteker." }
      ],
      steps: [
        { step: "1. Pilih Obat & Aturan Pakai", role: "Dokter", action: "Pilih obat dari formularium, isi jumlah dan signa (mis. 3x1 Sesudah Makan).", response: "Sistem memeriksa stok tersedia dan mengecek silang alergi pasien." },
        { step: "2. Kirim ke Farmasi", role: "Dokter", action: "Klik Kirim E-Resep.", response: "Antrean resep langsung muncul di modul Farmasi & Apotek." }
      ],
      fr: ["FR-01: Cek stok real-time & alert alergi otomatis.", "FR-02: Mendukung resep racikan dan non-racikan."],
      vr: ["VR-01: Jika stok = 0, resep ditandai 'Resep Luar' (dibeli di luar klinik) dan tidak masuk tagihan kasir."],
      rbac: [{ role: "Dokter", access: "Buat & revisi resep sebelum diracik" }, { role: "Apoteker", access: "Telaah & substitusi sesuai persetujuan" }],
      integration: ["Master Obat", "Farmasi E-Resep", "Kasir Billing", "SATUSEHAT MedicationRequest"],
      api: {
        method: "POST",
        endpoint: "/api/v1/clinical/encounters/:id/prescriptions",
        dbTables: ["prescriptions", "prescription_items"],
        stateFlow: ["Draft", "Terkirim ke Farmasi", "Telaah Apoteker", "Diserahkan"],
        samplePayload: '{\n  "items": [{"sku": "OBT-042", "qty": 10, "signa": "3x1 sesudah makan"}]\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          <div style="display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap;">
            <select id="rxDemoSelect" class="mk-input" style="max-width:240px;">
              <option value="Paracetamol 500mg|10|3x1 prn|1500">Paracetamol 500mg (Stok: 420)</option>
              <option value="Cetirizine 10mg|10|1x1 malam|2200">Cetirizine 10mg (Stok: 185)</option>
              <option value="OBH Sirup 100ml|1|3x1 cth|18000">OBH Sirup 100ml (Stok: 34)</option>
            </select>
            <button type="button" class="btn btn-primary" onclick="window.addDemoRx && window.addDemoRx()">+ Tambah ke E-Resep</button>
          </div>
          <div style="position:relative;">
            ${pin(3, act, "top:12px;left:-10px;")}
            ${pin(4, act, "bottom:-10px;right:-10px;")}
            <table class="mk-table" id="rxDemoTable">
              <thead><tr><th>Nama Obat</th><th>Jml</th><th>Signa</th><th>Est. Harga</th></tr></thead>
              <tbody id="rxDemoBody">
                <tr><td>Paracetamol 500mg Tab</td><td class="tabular">10</td><td>3x1 sesudah makan</td><td class="tabular">Rp 15.000</td></tr>
              </tbody>
            </table>
          </div>
        </div>`
    }),

    dokter_penunjang: buildModule({
      id: "dokter_penunjang",
      short: "05. PENUNJANG",
      domain: "klinis",
      roles: ["Dokter"],
      badge: "Sub-Menu Dokter",
      path: "PELAYANAN → POLI → DOKTER → 05. ORDER PENUNJANG",
      title: "05. ORDER PENUNJANG — Permintaan Lab, Radiologi & Surat Rujukan",
      route: "/simklinik/pelayanan/poli/dokter/penunjang",
      summary: "Mengajukan permintaan pemeriksaan Laboratorium (Darah Lengkap, GDS, Urinalisa), Radiologi (Thorax, USG), atau menerbitkan surat rujukan ke Faskes Tingkat Lanjut.",
      steps: [
        { step: "1. Pilih Panel Lab / Radiologi", role: "Dokter", action: "Centang item pemeriksaan dan tulis indikasi klinis.", response: "Order langsung masuk ke antrean Unit Laboratorium / Radiologi." },
        { step: "2. Pantau Hasil Kembali", role: "Dokter", action: "Terima notifikasi saat analis mengunggah hasil.", response: "Hasil angka/gambar langsung muncul di layar RME dokter untuk keputusan lanjut." }
      ],
      fr: ["FR-01: Order Lab & Radiologi elektronik tanpa kertas.", "FR-02: Generate PDF Surat Rujukan BPJS/Umum."],
      vr: ["VR-01: Indikasi klinis wajib diisi untuk setiap permintaan penunjang."],
      rbac: [{ role: "Dokter", access: "Buat order & surat rujukan" }],
      integration: ["Unit Laboratorium", "Unit Radiologi", "Kasir Billing", "Bridging BPJS Rujukan"],
      api: {
        method: "POST",
        endpoint: "/api/v1/clinical/encounters/:id/orders",
        dbTables: ["diagnostic_orders", "diagnostic_order_items", "referrals"],
        stateFlow: ["Requested", "Diproses Unit", "Hasil Tersedia", "Direview Dokter"],
        samplePayload: '{\n  "type": "LAB",\n  "tests": ["CBC", "GDS"],\n  "clinical_note": "Evaluasi demam hari ke-3"\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          ${pin(3, act, "bottom:-10px;left:-10px;")}
          ${pin(4, act, "bottom:-10px;right:-10px;")}
          <div class="mk-grid-2">
            <div class="mk-box">
              <div class="mk-label">Order Lab Terpilih</div>
              <div style="font-size:0.78rem;">[x] Darah Lengkap (CBC) — Rp 95.000</div>
              <div style="font-size:0.78rem;">[x] Gula Darah Sewaktu — Rp 25.000</div>
              <button type="button" class="btn btn-clinical" style="margin-top:8px;" onclick="this.textContent='Order Terkirim ke Unit Lab'">Kirim ke Unit Lab</button>
            </div>
            <div class="mk-box">
              <div class="mk-label">Status Hasil Masuk</div>
              <div style="font-size:0.76rem;color:var(--accent-pharmacy);font-weight:700;">Menunggu Pengambilan Sampel (LAB-008)</div>
            </div>
          </div>
        </div>`
    }),

    rme_riwayat: buildModule({
      id: "rme_riwayat",
      short: "RIWAYAT RME",
      domain: "klinis",
      roles: ["Dokter", "Perawat"],
      badge: "Rekam Medis",
      path: "LOGIN → PELAYANAN → RIWAYAT RME TERPADU",
      title: "RIWAYAT RME TERPADU — Timeline Kunjungan, Alergi & Hasil Lab",
      route: "/simklinik/pelayanan/rme-riwayat",
      summary: "Lini masa rekam medis longitudinal pasien lintas kunjungan: riwayat diagnosa ICD-10, tren tekanan darah/gula darah, obat yang pernah diminum, dan hasil lab terdahulu.",
      steps: [
        { step: "1. Tinjau Kronologi Kunjungan", role: "Dokter", action: "Pilih tanggal kunjungan sebelumnya atau lihat grafik tren TTV.", response: "Dokter melihat riwayat lengkap untuk menghindari duplikasi terapi." }
      ],
      fr: ["FR-01: Timeline kronologis SOAP, Resep, dan Hasil Lab.", "FR-02: Cetak Resume Medis PDF."],
      vr: ["VR-01: Akses dibatasi hanya untuk tenaga medis yang berwenang (UU Kesehatan/PMK 24/2022)."],
      rbac: [{ role: "Dokter / Perawat", access: "Read-only teraudit" }, { role: "Non-Medis", access: "Dilarang membuka isi klinis" }],
      integration: ["Semua Sub-Menu Dokter", "Unit Lab & Radiologi", "SATUSEHAT"],
      api: {
        method: "GET",
        endpoint: "/api/v1/patients/:id/medical-history",
        dbTables: ["encounters", "soap_notes", "lab_results"],
        stateFlow: ["Arsip Terenkripsi", "Read-Only Audit"],
        samplePayload: '{\n  "patient_rm": "RM-00412",\n  "total_visits": 7,\n  "chronic_flags": ["Hipertensi"]\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          ${pin(3, act, "bottom:-10px;left:-10px;")}
          ${pin(4, act, "bottom:-10px;right:-10px;")}
          <table class="mk-table">
            <thead><tr><th>Tanggal</th><th>Poli / Dokter</th><th>Diagnosa Utama</th><th>Terapi / Hasil Lab</th></tr></thead>
            <tbody>
              <tr><td class="tabular">18 Des 2026</td><td>Umum · dr. Nadia</td><td>J02.9 Faringitis Akut</td><td>Paracetamol, Order CBC</td></tr>
              <tr><td class="tabular">02 Nov 2026</td><td>Umum · dr. Nadia</td><td>I10 Hipertensi Esensial</td><td>Amlodipine 5mg (TD 145/90)</td></tr>
            </tbody>
          </table>
        </div>`
    }),

    penunjang_farmasi: buildModule({
      id: "penunjang_farmasi",
      short: "PENUNJANG & FARMASI",
      domain: "penunjang",
      roles: ["LabRad", "Apoteker", "Admin"],
      badge: "Modul Utama",
      path: "LOGIN → PENUNJANG & FARMASI",
      title: "PENUNJANG & FARMASI — Eksekusi Order Klinis & Logistik Obat",
      route: "/simklinik/penunjang-farmasi",
      summary: "Kelompok unit eksekutor yang menerima order elektronik dari Dokter: Unit Laboratorium, Unit Radiologi, Loket Farmasi (E-Resep), dan Gudang Stok FEFO.",
      steps: [
        { step: "1. Pantau Order Masuk Real-Time", role: "Analis / Apoteker", action: "Pilih antrean order Lab, Radiologi, atau E-Resep baru.", response: "Daftar antrean disortir berdasarkan prioritas CITO dan waktu masuk." }
      ],
      fr: ["FR-01: Notifikasi real-time saat dokter mengirim order/resep baru."],
      vr: ["VR-01: Order berstatus CITO selalu muncul di urutan teratas."],
      rbac: [{ role: "LabRad / Apoteker", access: "Eksekusi unit masing-masing" }],
      integration: ["Konsol Dokter", "Kasir Billing", "Laporan Inventori"],
      api: {
        method: "GET",
        endpoint: "/api/v1/fulfillment/queues",
        dbTables: ["diagnostic_orders", "prescriptions"],
        stateFlow: ["Antrean Masuk", "Diproses", "Selesai"],
        samplePayload: '{\n  "lab_pending": 3,\n  "rad_pending": 1,\n  "pharmacy_pending": 5\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          ${pin(3, act, "bottom:-10px;left:-10px;")}
          ${pin(4, act, "bottom:-10px;right:-10px;")}
          <div class="mk-grid-3">
            <div class="mk-box"><div class="mk-label">Antrean Lab</div><strong class="tabular">3 Order (1 CITO)</strong></div>
            <div class="mk-box"><div class="mk-label">Antrean Radiologi</div><strong class="tabular">1 Order</strong></div>
            <div class="mk-box"><div class="mk-label">E-Resep Farmasi</div><strong class="tabular">5 Resep</strong></div>
          </div>
        </div>`
    }),

    unit_lab: buildModule({
      id: "unit_lab",
      short: "LABORATORIUM",
      domain: "penunjang",
      roles: ["LabRad", "Dokter"],
      badge: "Penunjang Medis",
      path: "LOGIN → PENUNJANG & FARMASI → LABORATORIUM",
      title: "Unit LABORATORIUM — Sampling, Input Hasil & Nilai Rujukan",
      route: "/simklinik/penunjang/lab",
      summary: "Menerima order pemeriksaan lab dari dokter, mencetak label barcode sampel, menginput hasil kuantitatif dengan penanda otomatis di luar nilai normal (High/Low), dan mengirim hasil ke RME.",
      steps: [
        { step: "1. Terima Order & Ambil Sampel", role: "Analis Lab", action: "Verifikasi order masuk dan catat jam pengambilan sampel darah/urin.", response: "Status berubah menjadi 'Sampel Diambil'." },
        { step: "2. Input & Validasi Hasil", role: "Analis Lab", action: "Masukkan nilai hasil uji (mis. Leukosit, Trombosit, GDS).", response: "Sistem menandai flag High/Low otomatis dan mengirim hasil ke RME Dokter + Kasir." }
      ],
      fr: ["FR-01: Penandaan otomatis nilai kritis (Critical Value Alert) ke Dokter.", "FR-02: Cetak hasil laboratorium PDF berlogo klinik."],
      vr: ["VR-01: Hasil tidak bisa dipublikasikan sebelum divalidasi oleh Analis/Penanggung Jawab Lab."],
      rbac: [{ role: "Analis Lab", access: "Input & validasi hasil" }, { role: "Dokter", access: "Lihat hasil & cetak" }],
      integration: ["05. Order Penunjang", "Riwayat RME", "Kasir Billing", "SATUSEHAT DiagnosticReport"],
      api: {
        method: "POST",
        endpoint: "/api/v1/lab/orders/:id/results",
        dbTables: ["lab_samples", "lab_results"],
        stateFlow: ["Ordered", "Sampling", "Testing", "Validated (Tampil di RME)"],
        samplePayload: '{\n  "hb": 13.8,\n  "leukosit": 14200,\n  "flag": "HIGH",\n  "gds": 108\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          ${pin(3, act, "bottom:-10px;left:-10px;")}
          ${pin(4, act, "bottom:-10px;right:-10px;")}
          <table class="mk-table">
            <thead><tr><th>Parameter Uji</th><th>Hasil</th><th>Satuan</th><th>Nilai Rujukan</th><th>Flag</th></tr></thead>
            <tbody>
              <tr><td>Hemoglobin (Hb)</td><td class="tabular">13.8</td><td>g/dL</td><td class="tabular">13.0–17.0</td><td><span class="mk-badge" style="background:#ecfdf5;color:#047857;">Normal</span></td></tr>
              <tr><td>Leukosit (WBC)</td><td class="tabular"><strong>14.200</strong></td><td>/µL</td><td class="tabular">4.000–10.000</td><td><span class="mk-badge" style="background:#fff1f2;color:#be123c;">HIGH</span></td></tr>
            </tbody>
          </table>
        </div>`
    }),

    unit_radiologi: buildModule({
      id: "unit_radiologi",
      short: "RADIOLOGI",
      domain: "penunjang",
      roles: ["LabRad", "Dokter"],
      badge: "Penunjang Medis",
      path: "LOGIN → PENUNJANG & FARMASI → RADIOLOGI",
      title: "Unit RADIOLOGI — Ekspertise, Upload Citra & RME",
      route: "/simklinik/penunjang/radiologi",
      summary: "Menangani antrean pemeriksaan Rontgen/USG, mengunggah lampiran citra radiologi, menuliskan bacaan ekspertise dokter radiologi, dan menautkannya ke RME pasien.",
      steps: [
        { step: "1. Proses Citra & Upload", role: "Radiografer", action: "Lakukan pemeriksaan sesuai order dan unggah citra JPEG/DICOM.", response: "Citra tersimpan aman dan siap dibaca ekspertise." },
        { step: "2. Finalisasi Ekspertise", role: "Dokter Radiologi", action: "Isi kesan/kesimpulan klinis lalu klik Publikasikan.", response: "Hasil langsung dapat dibuka oleh dokter pengirim di Poli." }
      ],
      fr: ["FR-01: Viewer lampiran citra radiologi langsung di RME."],
      vr: ["VR-01: Format unggahan dibatasi gambar/DICOM valid dengan ukuran maks 25MB."],
      rbac: [{ role: "Radiografer / Dokter Rad", access: "Upload & ekspertise" }, { role: "Dokter Poli", access: "Lihat hasil" }],
      integration: ["05. Order Penunjang", "Riwayat RME", "Kasir Billing"],
      api: {
        method: "POST",
        endpoint: "/api/v1/radiology/orders/:id/expertise",
        dbTables: ["radiology_studies", "radiology_reports"],
        stateFlow: ["Ordered", "Imaging Done", "Expertise Signed"],
        samplePayload: '{\n  "modality": "X-RAY THORAX PA",\n  "impression": "Cor dalam batas normal, pulmo tak tampak infiltrat"\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          ${pin(3, act, "bottom:-10px;left:-10px;")}
          ${pin(4, act, "bottom:-10px;right:-10px;")}
          <div class="mk-grid-2">
            <div class="mk-box" style="background:#0f172a;color:#e2e8f0;text-align:center;padding:24px 10px;">
              <div class="mono" style="font-size:0.74rem;">CITRA THORAX PA</div>
              <div style="font-size:0.68rem;color:#94a3b8;margin-top:4px;">Lampiran Terverifikasi · 2.4 MB</div>
            </div>
            <div class="mk-box">
              <div class="mk-label">Kesan Ekspertise</div>
              <div style="font-size:0.76rem;">Cor tidak membesar. Sinus kostofrenikus lancip. Pulmo bersih.</div>
            </div>
          </div>
        </div>`
    }),

    farmasi_resep: buildModule({
      id: "farmasi_resep",
      short: "FARMASI (E-RESEP)",
      domain: "penunjang",
      roles: ["Apoteker"],
      badge: "Farmasi",
      path: "LOGIN → PENUNJANG & FARMASI → FARMASI E-RESEP",
      title: "Farmasi E-RESEP — Telaah Resep, Dispensing FEFO & Etiket",
      route: "/simklinik/farmasi/resep",
      summary: "Menangani resep masuk dari Dokter: telaah 7 benar obat, pemilihan batch otomatis berdasarkan First Expired First Out (FEFO), cetak etiket/stiker obat, dan penyerahan (KIE).",
      hotspots: [
        { id: 1, title: "Antrean E-Resep Dokter", desc: "Menampilkan resep baru real-time beserta status pembayaran kasir." },
        { id: 2, title: "Checklist Telaah Resep", desc: "Verifikasi kesesuaian pasien, dosis, interaksi obat, dan duplikasi terapi." },
        { id: 3, title: "Pemilihan Batch FEFO Otomatis", desc: "Sistem memilih nomor batch yang paling cepat kedaluwarsa secara otomatis." },
        { id: 4, title: "Cetak Etiket & Serahkan Obat", desc: "Mencatat waktu serah terima obat dan memotong kartu stok." }
      ],
      steps: [
        { step: "1. Telaah & Siapkan Obat", role: "Apoteker", action: "Cek kesesuaian resep & batch FEFO yang dialokasikan sistem.", response: "Stok di-reserve sementara untuk mencegah rebutan antar resep." },
        { step: "2. Cetak Etiket & Serahkan", role: "Apoteker", action: "Cetak etiket aturan pakai dan serahkan ke pasien setelah lunas/terverifikasi.", response: "Stok resmi terpotong dan tagihan obat terkunci di Kasir." }
      ],
      fr: ["FR-01: Alokasi batch otomatis berdasarkan FEFO.", "FR-02: Cetak etiket thermal otomatis berisi nama, RM, obat, dan signa."],
      vr: ["VR-01: Obat yang sudah melewati tanggal kedaluwarsa diblokir keras oleh sistem."],
      rbac: [{ role: "Apoteker / TTK", access: "Telaah, racik & serah obat" }],
      integration: ["04. E-Resep Dokter", "Gudang Stok FEFO", "Kasir Billing", "SATUSEHAT MedicationDispense"],
      api: {
        method: "POST",
        endpoint: "/api/v1/pharmacy/prescriptions/:id/dispense",
        dbTables: ["prescriptions", "dispense_batches", "stock_ledger"],
        stateFlow: ["Resep Masuk", "Telaah", "Disiapkan", "Diserahkan"],
        samplePayload: '{\n  "rx_id": "RX-9021",\n  "batch_allocated": "BCH-2609",\n  "exp_date": "2027-08-01",\n  "status": "DISPENSED"\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          <div class="mk-box" style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:center;">
            <div><strong>RX-9021 · Budi Santoso</strong> <span class="mk-badge" style="background:#ecfdf5;color:#047857;">Telaah Lolos</span></div>
            <button type="button" class="btn btn-primary" onclick="this.textContent='Etiket Dicetak & Stok FEFO Terpotong'">Serahkan & Cetak Etiket</button>
          </div>
          <div style="position:relative;">
            ${pin(3, act, "top:12px;left:-10px;")}
            ${pin(4, act, "bottom:-10px;right:-10px;")}
            <table class="mk-table">
              <thead><tr><th>Obat</th><th>Qty</th><th>Batch (FEFO)</th><th>Exp Date</th></tr></thead>
              <tbody>
                <tr><td>Paracetamol 500mg</td><td class="tabular">10</td><td class="mono">BCH-2609</td><td class="tabular">Aug 2027</td></tr>
                <tr><td>Ambroxol 30mg</td><td class="tabular">10</td><td class="mono">BCH-2611</td><td class="tabular">Nov 2027</td></tr>
              </tbody>
            </table>
          </div>
        </div>`
    }),

    farmasi_stok: buildModule({
      id: "farmasi_stok",
      short: "STOK & FEFO",
      domain: "penunjang",
      roles: ["Apoteker", "Admin", "Manajemen"],
      badge: "Inventori",
      path: "LOGIN → PENUNJANG & FARMASI → GUDANG STOK & FEFO",
      title: "GUDANG OBAT, BATCH & FEFO — Kartu Stok, Retur & Stok Opname",
      route: "/simklinik/farmasi/stok",
      summary: "Pengawasan inventori apotek secara real-time per nomor batch & tanggal kedaluwarsa, pencatatan barang masuk (PO/Faktur), mutasi antar unit, serta stok opname berkala.",
      steps: [
        { step: "1. Penerimaan Faktur Supplier", role: "Apoteker", action: "Input faktur pembelian, nomor batch, dan tanggal kedaluwarsa.", response: "Saldo kartu stok bertambah dan harga beli rata-rata diperbarui." },
        { step: "2. Monitoring Alert Expired & Minimum", role: "Apoteker", action: "Pantau daftar obat mendekati kadaluarsa (< 90 hari) atau di bawah stok min.", response: "Sistem menyorot item kritis untuk segera diorder atau diretur." }
      ],
      fr: ["FR-01: Ledger kartu stok (Masuk, Keluar Resep, Keluar BHP, Penyesuaian Opname).", "FR-02: Peringatan expired H-90."],
      vr: ["VR-01: Penyesuaian selisih stok opname wajib menyertakan alasan dan otorisasi Apoteker/Admin."],
      rbac: [{ role: "Apoteker", access: "Kelola penerimaan & opname" }, { role: "Manajemen", access: "Audit nilai persediaan" }],
      integration: ["Master Obat", "Farmasi E-Resep", "Tindakan BHP", "Laporan Persediaan"],
      api: {
        method: "GET",
        endpoint: "/api/v1/pharmacy/inventory/batches",
        dbTables: ["inventory_batches", "stock_ledger", "stock_opnames"],
        stateFlow: ["Tersedia", "Near Expired (<90h)", "Stok Kritis", "Expired (Blokir)"],
        samplePayload: '{\n  "sku": "OBT-042",\n  "total_qty": 420,\n  "near_expired_batches": 0\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          ${pin(3, act, "bottom:-10px;left:-10px;")}
          ${pin(4, act, "bottom:-10px;right:-10px;")}
          <table class="mk-table">
            <thead><tr><th>Obat / BHP</th><th>Batch</th><th>Exp Date</th><th>Sisa Stok</th><th>Status</th></tr></thead>
            <tbody>
              <tr><td>Paracetamol 500mg</td><td class="mono">BCH-2609</td><td class="tabular">Aug 2027</td><td class="tabular">420</td><td><span class="mk-badge" style="background:#ecfdf5;color:#047857;">Aman</span></td></tr>
              <tr><td>Vitamin C 500mg</td><td class="mono">BCH-2501</td><td class="tabular">Feb 2027</td><td class="tabular">45</td><td><span class="mk-badge" style="background:#fffbeb;color:#b45309;">Near Exp H-60</span></td></tr>
            </tbody>
          </table>
        </div>`
    }),

    kasir_bridging: buildModule({
      id: "kasir_bridging",
      short: "KASIR & BRIDGING",
      domain: "kasir",
      roles: ["Kasir", "Admin", "Loket"],
      badge: "Modul Utama",
      path: "LOGIN → KASIR & BRIDGING NASIONAL",
      title: "KASIR & BRIDGING NASIONAL — Penyelesaian Tagihan & Ekosistem Kemenkes/BPJS",
      route: "/simklinik/kasir-bridging",
      summary: "Lapisan penyelesaian finansial dan kepatuhan regulasi nasional: Kasir Billing Terpadu, Bridging BPJS Kesehatan (PCare/Antrol), dan Integrasi SATUSEHAT FHIR.",
      steps: [
        { step: "1. Verifikasi Penyelesaian Transaksi", role: "Kasir / Sistem", action: "Menghimpun seluruh tagihan klinis sekaligus memantau antrean sync BPJS & SATUSEHAT.", response: "Kunjungan dinyatakan tuntas secara finansial dan administratif." }
      ],
      fr: ["FR-01: Konsolidasi status bayar & status kirim bridging dalam satu dasbor."],
      vr: ["VR-01: Kunjungan yang belum lunas/klaim tidak masuk tutup buku harian."],
      rbac: [{ role: "Kasir", access: "Billing & pembayaran" }, { role: "Admin", access: "Monitoring log bridging" }],
      integration: ["Pelayanan Klinis", "Farmasi", "Laporan Keuangan"],
      api: {
        method: "GET",
        endpoint: "/api/v1/finance-bridging/status",
        dbTables: ["invoices", "bpjs_sync_logs", "satusehat_logs"],
        stateFlow: ["Unpaid / Pending Sync", "Settled & Synced"],
        samplePayload: '{\n  "unpaid_invoices": 2,\n  "bpjs_synced_pct": 98.4,\n  "satusehat_synced_pct": 96.1\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          ${pin(3, act, "bottom:-10px;left:-10px;")}
          ${pin(4, act, "bottom:-10px;right:-10px;")}
          <div class="mk-grid-3">
            <div class="mk-box"><div class="mk-label">Tagihan Menunggu Kasir</div><strong class="tabular">2 Pasien</strong></div>
            <div class="mk-box"><div class="mk-label">Sync BPJS PCare</div><strong class="tabular" style="color:var(--accent-pharmacy);">98.4% Sukses</strong></div>
            <div class="mk-box"><div class="mk-label">Sync SATUSEHAT FHIR</div><strong class="tabular" style="color:var(--accent-primary);">96.1% Sukses</strong></div>
          </div>
        </div>`
    }),

    kasir_billing: buildModule({
      id: "kasir_billing",
      short: "KASIR BILLING",
      domain: "kasir",
      roles: ["Kasir", "Manajemen"],
      badge: "Keuangan",
      path: "LOGIN → KASIR & BRIDGING → KASIR BILLING",
      title: "KASIR & BILLING TERPADU — Auto-Tagihan, Split Penjamin & Tutup Shift",
      route: "/simklinik/kasir/billing",
      summary: "Menggabungkan otomatis biaya Registrasi, Konsultasi, Tindakan Medis, Lab/Radiologi, dan Obat Farmasi. Mendukung diskon, split billing penjamin, QRIS/Tunai/EDC, dan tutup shift.",
      hotspots: [
        { id: 1, title: "Rincian Tagihan Otomatis", desc: "Menarik komponen biaya langsung dari Dokter, Lab, dan Farmasi tanpa input ulang." },
        { id: 2, title: "Skema Penjamin & Diskon", desc: "Menghitung selisih tanggungan asuransi/BPJS vs biaya mandiri pasien." },
        { id: 3, title: "Kalkulator Pembayaran Multi-Metode", desc: "Mendukung Tunai (kembalian otomatis), QRIS, Debit/Kredit, dan Piutang." },
        { id: 4, title: "Cetak Kwitansi & Tutup Shift", desc: "Mencatat nomor invoice resmi dan mengunci laci kasir di akhir shift." }
      ],
      steps: [
        { step: "1. Verifikasi Rincian Invoice", role: "Kasir", action: "Pilih pasien selesai periksa dan periksa daftar item biaya.", response: "Subtotal biaya konsultasi, tindakan, lab, dan obat terhitung otomatis." },
        { step: "2. Terima Pembayaran & Cetak", role: "Kasir", action: "Pilih metode bayar, masukkan nominal terima, dan klik Lunasi.", response: "Kwitansi dicetak, status pasien menjadi Selesai, dan izin serah obat Farmasi terbuka." }
      ],
      fr: ["FR-01: Konsolidasi otomatis lintas unit.", "FR-02: Laporan serah terima kas (Cash Drawer Reconciliation) per shift."],
      vr: ["VR-01: Nominal bayar tunai tidak boleh kurang dari total tagihan pasien."],
      rbac: [{ role: "Kasir", access: "Buat invoice, terima bayar & tutup shift" }, { role: "Manajemen", access: "Approve void/diskon khusus" }],
      integration: ["Tindakan Dokter", "Lab/Radiologi", "Farmasi", "Laporan Kasir"],
      api: {
        method: "POST",
        endpoint: "/api/v1/cashier/invoices/:id/pay",
        dbTables: ["invoices", "invoice_items", "payments", "cashier_shifts"],
        stateFlow: ["Open Billing", "Menunggu Bayar", "Lunas (Paid)", "Void (Butuh Approval)"],
        samplePayload: '{\n  "invoice_no": "INV-2026-0912",\n  "grand_total": 270000,\n  "method": "CASH",\n  "paid_amount": 300000,\n  "change_amount": 30000\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          <table class="mk-table" style="margin-bottom:8px;">
            <thead><tr><th>Komponen Biaya</th><th>Unit Asal</th><th>Subtotal</th></tr></thead>
            <tbody>
              <tr><td>Konsultasi + Nebulizer</td><td>Poli Umum</td><td class="tabular">Rp 135.000</td></tr>
              <tr><td>Lab CBC + GDS</td><td>Laboratorium</td><td class="tabular">Rp 120.000</td></tr>
              <tr><td>Paracetamol 500mg (10 tab)</td><td>Farmasi</td><td class="tabular">Rp 15.000</td></tr>
            </tbody>
          </table>
          <div class="mk-box" style="position:relative;">
            ${pin(3, act, "top:-10px;left:-10px;")}
            ${pin(4, act, "bottom:-10px;right:-10px;")}
            <div class="mk-grid-3" style="align-items:end;">
              <div><div class="mk-label">Total Tagihan</div><strong class="tabular" style="font-size:0.95rem;">Rp 270.000</strong></div>
              <div><label class="mk-label">Uang Diterima (Rp)</label><input id="cashPaidInput" type="number" class="mk-input tabular" value="300000" oninput="window.calcDemoChange && window.calcDemoChange()" /></div>
              <div><div class="mk-label">Kembalian</div><strong id="cashChangeOut" class="tabular" style="color:var(--accent-pharmacy);">Rp 30.000</strong></div>
            </div>
            <button type="button" class="btn btn-primary" style="margin-top:8px;" onclick="this.textContent='Lunas (INV-2026-0912) · Kwitansi Dicetak'">Proses Pembayaran & Cetak Kwitansi</button>
          </div>
        </div>`
    }),

    bridging_bpjs: buildModule({
      id: "bridging_bpjs",
      short: "BPJS PCARE",
      domain: "kasir",
      roles: ["Admin", "Loket", "Dokter"],
      badge: "Bridging Nasional",
      path: "LOGIN → KASIR & BRIDGING → BPJS PCARE & ANTROL",
      title: "Bridging BPJS KESEHATAN — PCare, Antrean Online & Rujukan",
      route: "/simklinik/bridging/bpjs",
      summary: "Integrasi dua arah dengan API BPJS Kesehatan (PCare & Antrean Online FKTP): validasi kepesertaan, kirim data pendaftaran & kunjungan, pencatatan diagnosa & obat, serta retry antrean gagal.",
      steps: [
        { step: "1. Verifikasi Kepesertaan saat Daftar", role: "Loket", action: "Validasi nomor kartu BPJS atau NIK terhadap endpoint Peserta PCare.", response: "Status aktif/tunggakan dan Faskes terdaftar langsung tampil." },
        { step: "2. Kirim Kunjungan & Task Antrol", role: "Sistem Otomatis", action: "Saat RME selesai, sistem mengirim payload kunjungan + ICD-10 ke BPJS.", response: "Nomor Kunjungan BPJS tersimpan; jika gagal jaringan masuk antrean retry otomatis." }
      ],
      fr: ["FR-01: Queue retry otomatis dengan exponential backoff saat server BPJS timeout.", "FR-02: Pelacakan Task ID Antrean Online."],
      vr: ["VR-01: Kunjungan BPJS wajib menyertakan kode dokter dan ICD-10 yang valid di katalog BPJS."],
      rbac: [{ role: "Admin", access: "Konfigurasi ConsID & Retry log" }, { role: "Loket / Dokter", access: "Trigger cek peserta & rujukan" }],
      integration: ["Pendaftaran Pasien", "02. Diagnosa ICD-10", "05. Order Penunjang (Rujukan)"],
      api: {
        method: "POST",
        endpoint: "/api/v1/bridging/bpjs/kunjungan",
        dbTables: ["bpjs_sync_logs", "bpjs_config"],
        stateFlow: ["Queued", "Sent to PCare", "Ack (No. Kunjungan)", "Retry Needed"],
        samplePayload: '{\n  "noKartu": "0001234567890",\n  "kdPoli": "001",\n  "kdDiag1": "J02.9",\n  "kdStatusPulang": "3"\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          ${pin(3, act, "bottom:-10px;left:-10px;")}
          ${pin(4, act, "bottom:-10px;right:-10px;")}
          <table class="mk-table">
            <thead><tr><th>Kunjungan</th><th>Endpoint PCare</th><th>Kode Diag</th><th>Status Sync</th></tr></thead>
            <tbody>
              <tr><td class="mono">VST-8812</td><td>POST /kunjungan</td><td class="mono">J02.9</td><td><span class="mk-badge" style="background:#ecfdf5;color:#047857;">201 · NoKunj #4491</span></td></tr>
              <tr><td class="mono">VST-8810</td><td>POST /pendaftaran</td><td class="mono">I10</td><td><span class="mk-badge" style="background:#fffbeb;color:#b45309;">Auto-Retry (1/3)</span></td></tr>
            </tbody>
          </table>
        </div>`
    }),

    bridging_satusehat: buildModule({
      id: "bridging_satusehat",
      short: "SATUSEHAT",
      domain: "kasir",
      roles: ["Admin", "Manajemen"],
      badge: "Bridging Nasional",
      path: "LOGIN → KASIR & BRIDGING → SATUSEHAT FHIR",
      title: "Integrasi SATUSEHAT (Kemenkes RI) — Bundle HL7 FHIR Otomatis",
      route: "/simklinik/bridging/satusehat",
      summary: "Mengubah data klinis SIMKLINIK menjadi resource standar HL7 FHIR Kemenkes RI: Patient IHS, Practitioner, Location, Encounter, Observation (TTV), Condition (ICD-10), dan Medication.",
      steps: [
        { step: "1. Pemetaan Master ke IHS & KFA", role: "Admin", action: "Pastikan Organization ID, Location Poli, Practitioner Dokter, dan KFA Obat terisi.", response: "Validasi pre-flight SATUSEHAT menunjukkan kesiapan koneksi OAuth2." },
        { step: "2. Pengiriman Bundle Kunjungan", role: "Worker Otomatis", action: "Setelah RME difinalisasi, worker mengirim resource FHIR secara berurutan.", response: "UUID resource SATUSEHAT tersimpan di setiap catatan RME." }
      ],
      fr: ["FR-01: Token OAuth2 otomatis diperbarui sebelum kedaluwarsa.", "FR-02: Log payload JSON FHIR & tombol kirim ulang manual."],
      vr: ["VR-01: Pengiriman Encounter ditolak bila IHS Patient atau IHS Practitioner kosong."],
      rbac: [{ role: "Admin", access: "Monitoring, token & retry" }, { role: "Manajemen", access: "Lihat persentase kepatuhan RME" }],
      integration: ["Master Poli/Dokter/Obat", "Pasien", "TTV Poli", "SOAP & ICD-10", "E-Resep"],
      api: {
        method: "POST",
        endpoint: "/api/v1/bridging/satusehat/sync-encounter",
        dbTables: ["satusehat_logs", "satusehat_mappings"],
        stateFlow: ["Pending FHIR", "Encounter Sent", "Condition & Observation Sent", "Complete"],
        samplePayload: '{\n  "resourceType": "Encounter",\n  "status": "finished",\n  "subject": "Patient/P02478375538",\n  "diagnosis_icd10": "J02.9"\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          ${pin(3, act, "bottom:-10px;left:-10px;")}
          ${pin(4, act, "bottom:-10px;right:-10px;")}
          <table class="mk-table">
            <thead><tr><th>Resource FHIR</th><th>Sumber Modul</th><th>ID SATUSEHAT</th><th>Status</th></tr></thead>
            <tbody>
              <tr><td class="mono">Encounter</td><td>Konsol Dokter</td><td class="mono">enc-9f2a...41c</td><td><span class="mk-badge" style="background:#ecfdf5;color:#047857;">201 Created</span></td></tr>
              <tr><td class="mono">Observation (TTV)</td><td>Poli Perawat</td><td class="mono">obs-7c1b...88e</td><td><span class="mk-badge" style="background:#ecfdf5;color:#047857;">201 Created</span></td></tr>
              <tr><td class="mono">Condition (ICD-10)</td><td>02. Diagnosa</td><td class="mono">cond-3d8a...10b</td><td><span class="mk-badge" style="background:#ecfdf5;color:#047857;">201 Created</span></td></tr>
            </tbody>
          </table>
        </div>`
    }),

    laporan: buildModule({
      id: "laporan",
      short: "LAPORAN & KPI",
      domain: "laporan",
      roles: ["Manajemen", "Admin", "Kasir"],
      badge: "Modul Utama",
      path: "LOGIN → LAPORAN & ANALITIK",
      title: "LAPORAN & ANALITIK — Dashboard Kinerja Operasional & Keuangan",
      route: "/simklinik/laporan",
      summary: "Dashboard eksekutif klinik menampilkan tren kunjungan pasien (Umum vs BPJS), pendapatan harian/bulanan per unit (Poli, Tindakan, Lab, Farmasi), serta waktu tunggu rata-rata.",
      steps: [
        { step: "1. Filter Rentang Waktu & Cabang", role: "Manajemen", action: "Pilih periode harian, bulanan, atau perbandingan antar cabang.", response: "KPI dan grafik distribusi unit terhitung ulang secara instan." }
      ],
      fr: ["FR-01: Agregasi pendapatan per unit layanan.", "FR-02: Pengukuran SLA waktu tunggu pasien (Loket → Poli → Farmasi)."],
      vr: ["VR-01: Angka pendapatan hanya menghitung invoice berstatus Lunas atau Klaim Terverifikasi."],
      rbac: [{ role: "Manajemen / Owner", access: "Akses seluruh cabang & margin" }, { role: "Admin", access: "Laporan operasional cabang" }],
      integration: ["Pendaftaran", "Pelayanan", "Farmasi", "Kasir Billing"],
      api: {
        method: "GET",
        endpoint: "/api/v1/reports/kpi-overview",
        dbTables: ["visits", "invoices", "invoice_items"],
        stateFlow: ["Real-time Query", "Daily Snapshot"],
        samplePayload: '{\n  "visits_month": 1142,\n  "revenue_month": 184500000,\n  "avg_wait_minutes": 14\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          ${pin(3, act, "bottom:-10px;left:-10px;")}
          ${pin(4, act, "bottom:-10px;right:-10px;")}
          <div class="mk-grid-3" style="margin-bottom:8px;">
            <div class="mk-box"><div class="mk-label">Kunjungan Bulan Ini</div><strong class="tabular">1.142 Pasien</strong></div>
            <div class="mk-box"><div class="mk-label">Omzet Bruto</div><strong class="tabular">Rp 184.500.000</strong></div>
            <div class="mk-box"><div class="mk-label">Rata-Rata Tunggu</div><strong class="tabular">14 Menit</strong></div>
          </div>
          <div class="mk-box">
            <div class="mk-label">Kontribusi Pendapatan per Unit</div>
            <div style="font-size:0.76rem;">Poli & Tindakan: 48% · Farmasi: 37% · Lab & Radiologi: 15%</div>
          </div>
        </div>`
    }),

    laporan_lainnya: buildModule({
      id: "laporan_lainnya",
      short: "REKAP & EKSPOR",
      domain: "laporan",
      roles: ["Manajemen", "Admin", "Kasir", "Apoteker"],
      badge: "Sub-Menu Laporan",
      path: "LOGIN → LAPORAN & ANALITIK → REKAP & EKSPOR",
      title: "REKAP & LAINNYA — 10 Besar Penyakit, Jasa Medis & Ekspor Dinkes",
      route: "/simklinik/laporan/rekap-lainnya",
      summary: "Laporan tabular siap ekspor (Excel/PDF/CSV): 10 Besar Penyakit ICD-10 (RL/Dinkes), Rekap Jasa Medis Dokter & Perawat, Pemakaian Obat Narkotika/Psikotropika, dan Audit Log.",
      steps: [
        { step: "1. Pilih Jenis Rekap & Ekspor", role: "Manajemen / Admin", action: "Pilih jenis laporan (10 Besar Penyakit, Jasa Medis, Kasir, Stok), filter tanggal, lalu ekspor.", response: "File XLSX/PDF terunduh dengan header klinik resmi dan stempel tanggal." }
      ],
      fr: ["FR-01: Ekspor multi-format (PDF cetak, XLSX, CSV terproteksi formula injection).", "FR-02: Rekap pembagian fee jasa medis otomatis."],
      vr: ["VR-01: Ekspor data pasien mentah hanya diizinkan untuk Admin/Manajemen dan tercatat di Audit Log."],
      rbac: [{ role: "Manajemen / Admin", access: "Ekspor semua laporan" }, { role: "Kasir", access: "Rekap shift kasir sendiri" }],
      integration: ["Diagnosa ICD-10", "Tindakan Medis", "Kasir Shift", "Gudang Farmasi"],
      api: {
        method: "GET",
        endpoint: "/api/v1/reports/export?type=top10_icd10&format=xlsx",
        dbTables: ["encounter_diagnoses", "procedure_tariffs", "audit_logs"],
        stateFlow: ["Generate Query", "Sanitized Export", "Logged"],
        samplePayload: '{\n  "top_1": {"icd10": "J02.9", "cases": 184},\n  "top_2": {"icd10": "I10", "cases": 142}\n}'
      },
      render: (act) => `
        <div style="position:relative;">
          ${pin(1, act, "top:-10px;left:-10px;")}
          ${pin(2, act, "top:-10px;right:-10px;")}
          ${pin(3, act, "bottom:-10px;left:-10px;")}
          ${pin(4, act, "bottom:-10px;right:-10px;")}
          <table class="mk-table">
            <thead><tr><th>Peringkat</th><th>Kode ICD-10</th><th>Nama Penyakit</th><th>Jumlah Kasus</th></tr></thead>
            <tbody>
              <tr><td class="tabular">1</td><td class="mono">J02.9</td><td>Faringitis Akut (ISPA)</td><td class="tabular"><strong>184</strong></td></tr>
              <tr><td class="mono tabular">2</td><td class="mono">I10</td><td>Hipertensi Esensial</td><td class="tabular"><strong>142</strong></td></tr>
              <tr><td class="tabular">3</td><td class="mono">E11.9</td><td>Diabetes Melitus Tipe 2</td><td class="tabular"><strong>96</strong></td></tr>
            </tbody>
          </table>
        </div>`
    })
  };

  /* Swimlane End-to-End Flowchart Definition (6 Lanes x 9 Columns) */
  const SWIMLANE_LANES = [
    { id: "lane-patient", title: "Pasien / Kiosk", sub: "Kedatangan & Tunggu" },
    { id: "lane-loket", title: "Loket Pendaftaran", sub: "Identitas & Penjamin" },
    { id: "lane-perawat", title: "Perawat / Poli", sub: "Triase & TTV" },
    { id: "lane-dokter", title: "Dokter (RME)", sub: "SOAP, ICD-10 & Order" },
    { id: "lane-penunjang", title: "Lab / Rad / Farmasi", sub: "Hasil & Dispensing" },
    { id: "lane-kasir", title: "Kasir & Bridging", sub: "Billing, BPJS, SATUSEHAT" }
  ];

  const SWIMLANE_NODES = [
    // Row 0: Pasien / Kiosk
    { id: "fc-start", lane: 0, col: 0, type: "terminal", title: "Pasien Datang", sub: "Ambil Tiket Kiosk", moduleId: "antrean_tv" },
    { id: "fc-tunggu-poli", lane: 0, col: 3, type: "process", step: "04", title: "Tunggu Display TV", sub: "Panggilan Poli", moduleId: "antrean_tv" },
    { id: "fc-end", lane: 0, col: 8, type: "terminal-end", title: "Pasien Pulang", sub: "Obat & Kwitansi", moduleId: "laporan" },

    // Row 1: Loket Pendaftaran
    { id: "fc-dec-baru", lane: 1, col: 0, type: "decision", step: "01", title: "Pasien Baru?", sub: "Cek NIK / No. RM", moduleId: "pasien" },
    { id: "fc-reg-rm", lane: 1, col: 1, type: "process", step: "02", title: "Registrasi & No. RM", sub: "Input Biodata & Alergi", moduleId: "pasien" },
    { id: "fc-dec-bpjs", lane: 1, col: 2, type: "decision", step: "03", title: "Penjamin BPJS?", sub: "Cek PCare / Umum", moduleId: "bridging_bpjs" },

    // Row 2: Perawat / Poli
    { id: "fc-ttv", lane: 2, col: 3, type: "process", step: "05", title: "Skrining & TTV", sub: "TD, Suhu, Nadi, IMT", moduleId: "pelayanan_poli" },

    // Row 3: Dokter
    { id: "fc-soap", lane: 3, col: 4, type: "process", step: "06", title: "Asesmen SOAP & ICD-10", sub: "Pemeriksaan Dokter", moduleId: "dokter_soap" },
    { id: "fc-dec-lab", lane: 3, col: 5, type: "decision", step: "07", title: "Perlu Penunjang?", sub: "Order Lab / Rad?", moduleId: "dokter_penunjang" },
    { id: "fc-tindakan-resep", lane: 3, col: 6, type: "process", step: "09", title: "Tindakan & E-Resep", sub: "ICD-9, BHP & Obat", moduleId: "dokter_resep" },

    // Row 4: Lab / Rad / Farmasi
    { id: "fc-lab-rad", lane: 4, col: 5, type: "process", step: "08", title: "Unit Lab / Radiologi", sub: "Sampling & Hasil RME", moduleId: "unit_lab" },
    { id: "fc-farmasi", lane: 4, col: 7, type: "process", step: "10", title: "Farmasi & FEFO", sub: "Telaah, Racik & Etiket", moduleId: "farmasi_resep" },

    // Row 5: Kasir & Bridging
    { id: "fc-kasir", lane: 5, col: 7, type: "process", step: "11", title: "Kasir & Billing", sub: "Total / Split / QRIS", moduleId: "kasir_billing" },
    { id: "fc-bridging", lane: 5, col: 8, type: "process", step: "12", title: "Sync BPJS & SATUSEHAT", sub: "PCare + FHIR + Laporan", moduleId: "bridging_satusehat" }
  ];

  const SWIMLANE_EDGES = [
    { from: "fc-start", to: "fc-dec-baru", label: "" },
    { from: "fc-dec-baru", to: "fc-reg-rm", label: "Ya (Baru)", kind: "yes" },
    { from: "fc-dec-baru", to: "fc-dec-bpjs", label: "Lama", kind: "no" },
    { from: "fc-reg-rm", to: "fc-dec-bpjs", label: "" },
    { from: "fc-dec-bpjs", to: "fc-tunggu-poli", label: "Antrean" },
    { from: "fc-tunggu-poli", to: "fc-ttv", label: "Panggil" },
    { from: "fc-ttv", to: "fc-soap", label: "TTV OK" },
    { from: "fc-soap", to: "fc-dec-lab", label: "" },
    { from: "fc-dec-lab", to: "fc-lab-rad", label: "Ya", kind: "yes" },
    { from: "fc-dec-lab", to: "fc-tindakan-resep", label: "Tidak", kind: "no" },
    { from: "fc-lab-rad", to: "fc-tindakan-resep", label: "Hasil Masuk" },
    { from: "fc-tindakan-resep", to: "fc-farmasi", label: "E-Resep" },
    { from: "fc-tindakan-resep", to: "fc-kasir", label: "Tagihan" },
    { from: "fc-farmasi", to: "fc-kasir", label: "Biaya Obat" },
    { from: "fc-kasir", to: "fc-bridging", label: "Lunas/Klaim" },
    { from: "fc-bridging", to: "fc-end", label: "Selesai" }
  ];

  const SIM_SCENARIOS = {
    umum_lab: {
      name: "Skenario A: Pasien Umum + Order Lab + E-Resep",
      steps: [
        { node: "fc-start", note: "Pasien umum datang dan mengambil nomor antrean loket di Kiosk." },
        { node: "fc-dec-baru", note: "Petugas loket mengecek NIK—pasien belum pernah berobat di klinik." },
        { node: "fc-reg-rm", note: "Biodata diinput dan sistem membuat No. RM baru (RM-2026-00912)." },
        { node: "fc-dec-bpjs", note: "Penjamin dipilih Umum (Mandiri), lanjut antre ke Poli Umum." },
        { node: "fc-tunggu-poli", note: "Display TV memanggil nomor A-014 menuju ruang perawat Poli Umum." },
        { node: "fc-ttv", note: "Perawat mencatat TTV: TD 128/82, Suhu 38.2°C, IMT 23.5." },
        { node: "fc-soap", note: "Dokter mengisi asesmen SOAP & diagnosa utama J02.9 (Faringitis Akut)." },
        { node: "fc-dec-lab", note: "Dokter memutuskan perlu cek Darah Lengkap (CBC) & GDS." },
        { node: "fc-lab-rad", note: "Analis Lab mengambil sampel & menginput hasil (Leukosit 14.200 HIGH)." },
        { node: "fc-tindakan-resep", note: "Dokter mencatat tindakan Nebulizer & mengirim E-Resep ke Farmasi." },
        { node: "fc-farmasi", note: "Apoteker menelaah resep & mengalokasikan obat berdasarkan batch FEFO." },
        { node: "fc-kasir", note: "Kasir menerima tagihan gabungan Rp 270.000, pasien bayar Tunai/QRIS." },
        { node: "fc-bridging", note: "Worker mengirim Encounter, Observation & Condition ke SATUSEHAT Kemenkes." },
        { node: "fc-end", note: "Pasien menerima obat + kwitansi resmi dan pulang." }
      ]
    },
    bpjs_langsung: {
      name: "Skenario B: Pasien Lama BPJS (Tanpa Penunjang Lab)",
      steps: [
        { node: "fc-start", note: "Pasien BPJS mengambil antrean Poli Umum." },
        { node: "fc-dec-baru", note: "Pasien lama ditemukan lewat NIK / No. RM yang sudah tersimpan." },
        { node: "fc-dec-bpjs", note: "Loket klik Cek Kepesertaan PCare BPJS → Status AKTIF, antrean diterbitkan." },
        { node: "fc-tunggu-poli", note: "Pasien dipanggil via Display TV Antrean." },
        { node: "fc-ttv", note: "Perawat mencatat tanda vital rutin (TD 140/90)." },
        { node: "fc-soap", note: "Dokter memeriksa riwayat RME & menetapkan ICD-10 I10 (Hipertensi)." },
        { node: "fc-dec-lab", note: "Tidak memerlukan pemeriksaan Lab/Radiologi tambahan." },
        { node: "fc-tindakan-resep", note: "Dokter meresepkan Amlodipine 5mg lewat E-Resep." },
        { node: "fc-farmasi", note: "Apoteker menyiapkan obat & cetak etiket aturan pakai." },
        { node: "fc-kasir", note: "Billing ditanggung penuh oleh skema Kapitasi BPJS (Rp 0 pasien)." },
        { node: "fc-bridging", note: "Sistem mengirim klaim kunjungan ke PCare BPJS & bundle FHIR ke SATUSEHAT." },
        { node: "fc-end", note: "Pasien menerima obat dan selesai berobat." }
      ]
    }
  };

  return {
    ROLES,
    FLOW_ORDER,
    CROSS_FLOWS,
    MODULES,
    SWIMLANE_LANES,
    SWIMLANE_NODES,
    SWIMLANE_EDGES,
    SIM_SCENARIOS
  };
})();
