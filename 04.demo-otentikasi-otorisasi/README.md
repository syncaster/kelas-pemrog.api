# Demo Otentikasi dan Otorisasi

API Mahasiswa untuk Materi 07, dibuat dengan Express 5, JWT, bcrypt, dan RBAC (*role-based access control*).

- **Otentikasi** menjawab "siapa Anda?". Pengguna login, lalu menerima token JWT.
- **Otorisasi** menjawab "apa yang boleh Anda lakukan?". Hak akses diperiksa berdasarkan role atau kepemilikan data.

Data disimpan di memori, sehingga perubahan hilang saat server dimatikan. Untuk contoh perlindungan yang lebih sederhana, lihat [03.demo-api-key](../03.demo-api-key/README.md).

## Struktur folder

```text
04.demo-otentikasi-otorisasi/
├── src/
│   ├── auth/           # daftar role dan pengelolaan token JWT
│   ├── controllers/    # penerima request dan pengirim response
│   ├── errors/         # class error beserta status HTTP
│   ├── middlewares/    # pemeriksa token, role, pemilik, rate limit, dan error
│   ├── models/         # User dan Mahasiswa
│   ├── repositories/   # penyimpanan data di memori
│   ├── routes/         # daftar endpoint
│   ├── services/       # logika register dan login
│   ├── validators/     # validasi input
│   ├── app.js          # penyusun aplikasi Express
│   ├── demo-hash.js    # demo hash password
│   ├── seed.js         # pembuat akun admin dan dosen
│   └── server.js       # titik awal server
├── tests/              # tes otomatis
├── .env                # konfigurasi demo
├── .gitignore
└── package.json
```

## Menjalankan project

Gunakan Node.js versi 22 atau lebih baru.

```bash
cd 04.demo-otentikasi-otorisasi
npm install
npm start
```

Server berjalan di `http://localhost:3000`. Project 03 memakai port yang sama, jadi hentikan server tersebut lebih dahulu.

| Perintah | Kegunaan |
| --- | --- |
| `npm start` | Menjalankan server. |
| `npm run dev` | Menjalankan server dan memulai ulang saat kode berubah. |
| `npm test` | Menjalankan 11 tes otomatis. |
| `npm run demo:hash` | Menampilkan contoh hash dan pencocokan password. |

## Konfigurasi `.env`

| Variabel | Kegunaan |
| --- | --- |
| `PORT` | Port server. |
| `JWT_SECRET` | Kunci penanda tangan token, minimal 32 karakter. |
| `JWT_EXPIRES_IN` | Masa berlaku token, misalnya `1h`. |
| `ADMIN_PASSWORD` | Password akun admin bawaan. |
| `DOSEN_PASSWORD` | Password akun dosen bawaan. |
| `CORS_ORIGIN` | Alamat frontend yang diizinkan; pisahkan dengan koma tanpa spasi jika lebih dari satu. |
| `LOGIN_LIMIT` | Opsional. Batas percobaan login per 15 menit, bawaannya 5. |

> File `.env` sengaja disertakan karena isinya hanya nilai contoh untuk belajar. Pada project sungguhan, masukkan `.env` ke `.gitignore`, jangan mengunggahnya ke GitHub, dan buat secret baru dengan perintah berikut.

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Akun bawaan

| Email | Password | Role |
| --- | --- | --- |
| `admin@kampus.ac.id` | `admin12345` | admin |
| `dosen@kampus.ac.id` | `dosen12345` | dosen |

Akun mahasiswa dibuat sendiri melalui `/api/auth/register`. Role yang dikirim saat register diabaikan, sehingga pengguna tidak dapat mendaftar sebagai admin.

## Endpoint dan hak akses

| Method | Path | Akses |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Publik |
| `POST` | `/api/auth/login` | Publik, maksimal 5 percobaan per 15 menit |
| `GET` | `/api/auth/me` | Semua pengguna yang login |
| `GET` | `/api/users/:id` | Admin atau pemilik akun |
| `GET` | `/api/mahasiswa` | Admin, dosen |
| `GET` | `/api/mahasiswa/:nim` | Admin, dosen, mahasiswa |
| `POST` | `/api/mahasiswa` | Admin |
| `PUT` | `/api/mahasiswa/:nim` | Admin |
| `DELETE` | `/api/mahasiswa/:nim` | Admin |

## Pengujian menggunakan Postman

Untuk request dengan body, pilih **Body → raw → JSON**.

1. **Register mahasiswa**: `POST http://localhost:3000/api/auth/register`

   ```json
   {
     "nama": "Budi",
     "email": "budi@kampus.ac.id",
     "password": "rahasia123"
   }
   ```

   Hasil: `201 Created` dengan role `mahasiswa`. Password harus 8 sampai 72 karakter.

2. **Login**: `POST http://localhost:3000/api/auth/login`

   ```json
   {
     "email": "budi@kampus.ac.id",
     "password": "rahasia123"
   }
   ```

   Hasil: `200 OK`. Salin nilai `token` dari response.

3. **Lihat profil**: `GET http://localhost:3000/api/auth/me`
   - Buka tab **Authorization**, pilih **Bearer Token**, lalu tempel token.
   - Hasil: `200 OK`. Tanpa token, hasilnya `401 Unauthorized`.

4. **Uji role**: `GET http://localhost:3000/api/mahasiswa`
   - Dengan token mahasiswa: `403 Forbidden`.
   - Login sebagai dosen atau admin, lalu gunakan tokennya: `200 OK`.

5. **Tambah data sebagai admin**: `POST http://localhost:3000/api/mahasiswa`

   ```json
   {
     "nim": "2203",
     "nama": "Andi Wijaya",
     "jurusan": "Informatika"
   }
   ```

   Hasil: `201 Created`. Dengan token dosen atau mahasiswa, hasilnya `403 Forbidden`.

## Kode status error

| Kode | Arti pada project ini |
| --- | --- |
| `400` | Input atau format JSON tidak valid. |
| `401` | Belum login, token tidak valid atau kedaluwarsa, atau login salah. |
| `403` | Sudah login, tetapi tidak memiliki hak akses. |
| `404` | Data mahasiswa tidak ditemukan. |
| `409` | Email atau NIM sudah terdaftar. |
| `429` | Terlalu banyak percobaan login. |

Jika mendapat `429` saat latihan, mulai ulang server karena hitungannya disimpan di memori. Akun mahasiswa yang sudah didaftarkan juga akan hilang dan perlu dibuat lagi.
