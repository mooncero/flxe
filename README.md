# Arsitektur & Flowchart Interaktif SIMKLINIK (Level Advance)

Peta arsitektur modul, alur data lintas unit, dan flowchart perjalanan pasien **SIMKLINIK** (*Sistem Informasi Manajemen Klinik*) lengkap dengan spesifikasi API, database, RBAC, dan simulasi alur interaktif.

## Fitur Utama
- **31 Modul End-to-End** (Master Data, Pendaftaran & Display TV Antrean, Pelayanan Klinis RME/SOAP/ICD-10/Tindakan/E-Resep/Penunjang, Unit Lab & Radiologi, Farmasi & Gudang FEFO, Kasir Billing, Bridging BPJS PCare & SATUSEHAT FHIR, serta Laporan).
- **2 Mode Kanvas**:
  1. **Peta Modul & Alur Data**: Pohon hierarki menu dengan 17 garis alur data lintas cabang.
  2. **Flowchart Pasien (Swimlane)**: Diagram proses lintas 6 lajur peran beserta **Simulasi Perjalanan Pasien** langkah demi langkah.
- **Slide-Over Inspector 4 Tab**: Visual & Hotspot Interaktif, SOP Langkah, Requirements & RBAC, serta Arsitektur API/DB/State Machine.
- **Utilitas**: Filter Role (RBAC Lens), Pencarian Full-Text (`Ctrl+K`), Pan/Zoom/Minimap, Mode Daftar HP, Deep-Link URL Hash, dan Export Spesifikasi (`.md`).

## Deploy
100% statis (tanpa build step). Siap langsung di-deploy ke **Cloudflare Pages** (`Build output directory: .`) atau ditempel lewat [`embed-google-sites.html`](./embed-google-sites.html).
