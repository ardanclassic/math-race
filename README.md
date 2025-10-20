# 🎮 Math Race - Multiplayer Math Challenge Game

![Math Race Logo](https://img.shields.io/badge/Math-Race-5b7cff?style=for-the-badge&logo=gamepad&logoColor=white)
[![Socket.IO](https://img.shields.io/badge/Socket.io-4.7.2-010101?style=flat-square&logo=socket.io)](https://socket.io/)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=flat-square&logo=node.js&logoColor=white)](https://nodejs.org/)
[![License](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](LICENSE)

**Real-time multiplayer math game yang menantang dan menyenangkan!**

[Demo](https://your-demo-url.com) • [Dokumentasi](#dokumentasi) • [Instalasi](#instalasi) • [Kontribusi](#kontribusi)


---

## 📖 Tentang Game

**Math Race** adalah game matematika multiplayer real-time yang dirancang untuk melatih kemampuan berhitung dengan cara yang kompetitif dan menyenangkan. Pemain berlomba menjawab soal matematika secepat dan seakurat mungkin untuk meraih skor tertinggi.

### ✨ Fitur Utama

- 🎯 **Real-time Multiplayer** - Bermain bersama hingga 4 pemain dalam satu ruangan
- ⚡ **Fast-paced Gameplay** - 30 detik per soal, 10 ronde per game
- 🏆 **Sistem Scoring** - Skor berdasarkan kecepatan dan ketepatan jawaban
- 🎨 **5 Tema Berbeda** - Dark, Light, Neon, Pastel, dan Ocean theme
- 📱 **Mobile-First Design** - Optimasi penuh untuk perangkat mobile
- 🔊 **Sound Effects** - Feedback audio untuk setiap aksi
- 🔔 **Toast Notifications** - Notifikasi real-time untuk setiap event
- ♿ **Accessibility** - Desain yang memperhatikan aksesibilitas
- 🌐 **Room System** - Buat ruangan dengan kode custom
- 📊 **Live Leaderboard** - Skor real-time selama permainan

---

## 🎮 Cara Bermain

### 1️⃣ Masuk ke Game

- Masukkan **nama pemain** (minimal 2 karakter)
- Buat atau masukkan **kode ruangan** (minimal 3 karakter)
- Pilih **tema favorit** Anda
- Klik **"Masuk Permainan"**

### 2️⃣ Lobby

- Tunggu pemain lain bergabung (minimal 2 pemain, maksimal 4 pemain)
- Klik tombol **"✓ Siap Bermain"**
- Game akan dimulai otomatis saat semua pemain siap

### 3️⃣ Game Play

- Jawab **10 soal matematika** dalam 30 detik per soal
- Pilih jawaban dengan **klik/tap** pada opsi yang tersedia
- Dapatkan poin berdasarkan **kecepatan** menjawab
- Skor live ditampilkan di bagian atas layar

### 4️⃣ Results

- Lihat **peringkat final** dan skor semua pemain
- Pemain dengan skor tertinggi menjadi pemenang 🏆
- Pilih **"Main Lagi"** untuk bermain ulang

---

## 📊 Sistem Scoring

```
Base Score: 100 poin per jawaban benar
Speed Bonus: Hingga 100 poin tambahan (berdasarkan kecepatan)
Total Max: 200 poin per soal
Salah: 0 poin

Formula: Score = Base (100) + (Time Remaining / 30 × 100)
```

**Contoh:**

- Jawab benar dalam 5 detik → 100 + 83 = **183 poin**
- Jawab benar dalam 15 detik → 100 + 50 = **150 poin**
- Jawab benar dalam 29 detik → 100 + 3 = **103 poin**

---

## 🛠️ Teknologi

### Frontend

- **HTML5** - Struktur modern & semantic
- **CSS3** - Custom design system dengan CSS variables
- **Vanilla JavaScript** - Tanpa framework untuk performa optimal
- **Tone.js** - Audio synthesis untuk sound effects

### Backend

- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **Socket.IO** - Real-time bidirectional communication
- **CORS** - Cross-origin resource sharing

### Architecture

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   Client 1  │◄───────►│   Server    │◄───────►│   Client 2  │
│  (Browser)  │         │  (Node.js)  │         │  (Browser)  │
└─────────────┘         └─────────────┘         └─────────────┘
      │                       │                        │
      └───────────────────────┴────────────────────────┘
              Socket.IO Real-time Connection
```

---

## 📥 Instalasi

### Prerequisites

- Node.js 18.x atau lebih baru
- npm atau yarn
- Browser modern (Chrome, Firefox, Safari, Edge)

### Clone Repository

```bash
git clone https://github.com/yourusername/math-race.git
cd math-race
```

### Install Dependencies

```bash
npm install
```

### Konfigurasi

Buat file `.env` (opsional):

```env
PORT=8000
NODE_ENV=development
```

### Struktur Folder

```
math-race/
├── public/                 # Frontend files
│   ├── css/
│   │   └── style.css      # Styling (Part 1 & 2 combined)
│   ├── js/
│   │   ├── game.js        # Game logic & UI
│   │   └── socket-client.js  # Socket.IO client
│   └── index.html         # Main HTML
├── data/                   # Game data
│   ├── questions.json     # Question bank
│   ├── themes.json        # Theme configurations
│   ├── sounds.json        # Sound settings
│   └── config.json        # Game config
├── server.js              # Express & Socket.IO server
├── gameLogic.js           # Server-side game logic
├── package.json
└── README.md
```

---

## 🚀 Menjalankan Game

### Development Mode

```bash
npm start
```

Server akan berjalan di `http://localhost:8000`

### Production Mode

```bash
NODE_ENV=production node server.js
```

### Dengan PM2 (Recommended untuk production)

```bash
npm install -g pm2
pm2 start server.js --name "math-race"
pm2 save
pm2 startup
```

---

## 🎨 Tema

Math Race menyediakan 5 tema yang bisa dipilih:

| Tema          | Deskripsi                            | Best For                  |
| ------------- | ------------------------------------ | ------------------------- |
| 🌙 **Dark**   | Tema gelap default dengan aksen biru | Malam hari, mata sensitif |
| ☀️ **Light**  | Tema terang dengan warna cerah       | Siang hari, outdoor       |
| ⚡ **Neon**   | Cyberpunk vibes dengan warna neon    | Gaming enthusiasts        |
| 🌸 **Pastel** | Warna lembut dan menenangkan         | Anak-anak, casual players |
| 🌊 **Ocean**  | Tema biru laut yang fresh            | Pecinta laut              |

---

## 📱 Responsive Design

Math Race dioptimasi untuk berbagai ukuran layar:

- 📱 **Mobile Portrait** (320px - 480px)
- 📱 **Mobile Landscape** (481px - 768px)
- 💻 **Tablet** (769px - 1024px)
- 🖥️ **Desktop** (1025px+)

---

## 🔧 Kustomisasi

### Menambah Soal Baru

Edit file `data/questions.json`:

```json
{
  "id": 101,
  "question": "12 × 8 = ?",
  "options": [96, 88, 104, 92],
  "correctAnswer": 96,
  "difficulty": 3
}
```

### Mengubah Konfigurasi Game

Edit file `data/config.json`:

```json
{
  "maxPlayers": 4,
  "totalRounds": 10,
  "timerDuration": 30,
  "minPlayers": 2
}
```

### Menambah Tema Baru

Edit file `data/themes.json` dan tambahkan CSS variables di `style.css`:

```css
body.theme-custom {
  --primary: #your-color;
  --background: #your-bg;
  /* ... */
}
```

---

## 🐛 Troubleshooting

### Port Sudah Digunakan

```bash
# Linux/Mac
lsof -ti:8000 | xargs kill -9

# Windows
netstat -ano | findstr :8000
taskkill /PID <PID> /F
```

### Socket.IO Connection Error

- Pastikan firewall tidak memblokir port
- Cek apakah server sudah berjalan
- Verifikasi URL dan port yang benar

### Game Tidak Dimulai

- Minimal 2 pemain harus siap
- Refresh halaman jika terjadi desync
- Cek console browser untuk error

---

## 🤝 Kontribusi

Kontribusi sangat diterima! Berikut cara berkontribusi:

1. **Fork** repository ini
2. **Clone** fork Anda
3. **Buat branch** baru: `git checkout -b feature/AmazingFeature`
4. **Commit** perubahan: `git commit -m 'Add some AmazingFeature'`
5. **Push** ke branch: `git push origin feature/AmazingFeature`
6. **Buat Pull Request**

### Coding Standards

- Gunakan ES6+ features
- Tambahkan comments untuk logika kompleks
- Follow existing code style
- Test sebelum submit PR

---

## 📝 To-Do List

- [ ] Tambah mode single player vs AI
- [ ] Leaderboard global dengan database
- [ ] Avatar customization
- [ ] Power-ups dan bonus items
- [ ] Difficulty levels (Easy, Medium, Hard)
- [ ] Suara latar (background music)
- [ ] Achievement system
- [ ] Replay system
- [ ] Spectator mode
- [ ] Mobile app (React Native/Flutter)

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 👨‍💻 Developer

**Your Name**

- Website: [yourwebsite.com](https://yourwebsite.com)
- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com

---

## 🙏 Acknowledgments

- [Socket.IO](https://socket.io/) - Real-time communication
- [Tone.js](https://tonejs.github.io/) - Audio synthesis
- [Express.js](https://expressjs.com/) - Web framework
- Community contributors and testers

---

## 📸 Screenshots

### Login Screen

![Login Screen](screenshots/login.png)

### Lobby

![Lobby Screen](screenshots/lobby.png)

### Game Play

![Game Screen](screenshots/game.png)

### Results

![Results Screen](screenshots/results.png)

---

## 💡 Tips & Tricks

1. **Fokus pada Akurasi** - Jawaban benar lebih penting dari kecepatan
2. **Pelajari Pola** - Soal berulang dalam berbagai variasi
3. **Gunakan Tema Nyaman** - Pilih tema yang tidak melelahkan mata
4. **Latihan Rutin** - Main setiap hari untuk meningkatkan skill
5. **Main dengan Teman** - Lebih seru dan memotivasi

---

## 🔗 Links

- **Live Demo**: [https://math-race.example.com](https://math-race.example.com)
- **Documentation**: [https://docs.math-race.example.com](https://docs.math-race.example.com)
- **API Docs**: [https://api.math-race.example.com](https://api.math-race.example.com)
- **Bug Reports**: [GitHub Issues](https://github.com/yourusername/math-race/issues)

---

<div align="center">

Made with ❤️ by **Your Name**

⭐ Star this repo if you like it!

</div>
