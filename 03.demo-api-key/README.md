# Demo API Key dan Basic Auth

Contoh sederhana dua cara melindungi endpoint API menggunakan middleware Express 5:

- **API key**: klien mengirim kunci melalui header `X-API-Key`.
- **Basic Auth**: klien mengirim username dan password melalui header `Authorization`.

Pelajari project ini sebelum melanjutkan ke [04.demo-otentikasi-otorisasi](../04.demo-otentikasi-otorisasi/README.md), yang membahas JWT dan pembagian hak akses berdasarkan role.

## Struktur folder

```text
03.demo-api-key/
├── src/
│   ├── apiKey.js      # middleware pemeriksa API key
│   ├── basicAuth.js   # middleware pemeriksa Basic Auth
│   └── server.js      # route dan server Express
├── .env               # konfigurasi demo
├── .gitignore
└── package.json
```

## Menjalankan project

Dibutuhkan Node.js versi 20.6 atau lebih baru, karena project memakai opsi `--env-file` bawaan Node.js.

```bash
cd 03.demo-api-key
npm install
npm start
```

Server berjalan di `http://localhost:3000`. Jika nilai `.env` diubah, hentikan server dengan `Ctrl+C`, lalu jalankan kembali.

## Konfigurasi `.env`

| Variabel | Nilai demo | Kegunaan |
| --- | --- | --- |
| `PORT` | `3000` | Port server. |
| `API_KEY` | `kunci-rahasia` | Kunci untuk `/api/laporan`. |
| `BASIC_USER` | `budi` | Username untuk `/api/internal`. |
| `BASIC_PASS` | `rahasia` | Password untuk `/api/internal`. |

> File `.env` sengaja disertakan karena isinya hanya nilai contoh untuk belajar. Pada project sungguhan, masukkan `.env` ke `.gitignore` dan jangan mengunggahnya ke GitHub.

## Endpoint

| Method | Path | Perlindungan |
| --- | --- | --- |
| `GET` | `/` | Tidak ada (publik) |
| `GET` | `/api/laporan` | API key |
| `GET` | `/api/internal` | Basic Auth |

## Pengujian menggunakan Postman

1. **Endpoint publik**
   - URL: `http://localhost:3000/`
   - Hasil: `200 OK`.

2. **API key**
   - URL: `http://localhost:3000/api/laporan`
   - Buka tab **Headers**, lalu isi key `X-API-Key` dengan value `kunci-rahasia`.
   - Hasil: `200 OK` beserta daftar laporan.
   - Hapus atau ubah nilai header untuk melihat `401 Unauthorized`.

3. **Basic Auth**
   - URL: `http://localhost:3000/api/internal`
   - Buka tab **Authorization**, pilih **Basic Auth**, lalu isi username `budi` dan password `rahasia`.
   - Hasil: `200 OK` beserta data internal.
   - Ubah password atau pilih **No Auth** untuk melihat `401 Unauthorized`.

## Pengujian menggunakan curl

Perintah berikut untuk Windows. Gunakan `curl.exe` agar tidak tertukar dengan alias `curl` di Windows PowerShell.

```powershell
curl.exe -i http://localhost:3000/api/laporan
curl.exe -i -H "X-API-Key: kunci-rahasia" http://localhost:3000/api/laporan
curl.exe -i -u budi:rahasia http://localhost:3000/api/internal
```

Request pertama menghasilkan `401`, sedangkan dua berikutnya menghasilkan `200`.

## Cara kerja

- `apiKeyAuth` membandingkan header `X-API-Key` dengan `API_KEY`. Jika cocok, `next()` meneruskan request ke route.
- `basicAuth` membaca header `Authorization: Basic <kode>`, mendekode `<kode>` dari Base64 menjadi `username:password`, lalu mencocokkannya dengan `.env`.

Base64 hanya mengubah bentuk data dan **bukan enkripsi**, sehingga siapa pun dapat mendekodenya. Karena itu, API key dan Basic Auth harus dikirim melalui HTTPS pada penggunaan sungguhan.
