// server.js

const express = require('express');
// --- TAMBAHKAN: Path dan Multer ---
const path = require('path');
const multer = require('multer');
// ---------------------------------
// 1. IMPORT MODEL BALLROOM (Ini akan menjalankan kode koneksi di db.js)
const Ballroom = require('./db'); 

const app = express();
const PORT = process.env.PORT || 3000;

// --- KONFIGURASI MULTER UNTUK FILE UPLOAD ---
// 1. Tentukan tempat penyimpanan (Disk Storage)
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Simpan file ke direktori 'public/uploads'
        // path.join memastikan path yang benar di berbagai OS
        cb(null, path.join(__dirname, 'public/uploads')); 
    },
    filename: function (req, file, cb) {
        // Beri nama file: fieldname-Timestamp-Random.ext
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

// 2. Buat instance upload
// 'upload' sekarang adalah middleware yang siap digunakan
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 50 * 1024 * 1024 } // Batasi ukuran file hingga 50MB (untuk video)
});
// ---------------------------------------------


// Middleware statis dan JSON
app.use(express.static('public')); 
// PENTING: Izinkan akses publik ke folder upload
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads'))); 
app.use('/assets', express.static('assets'));

// PENTING: Hapus app.use(express.json()); dari sini!
// Ketika menggunakan Multer untuk 'multipart/form-data', Multer yang akan memproses body.
// express.json() hanya untuk 'application/json' dan dapat mengganggu Multer.


// ==============================
// API ENDPOINT: Mengambil data dari MongoDB (Frontend)
// ==============================

// Endpoint untuk mendapatkan data ballroom (untuk Frontend)
app.get('/api/ballrooms', async (req, res) => {
    try {
        // Ambil data dari MongoDB, hanya yang publish='YES'
        const ballrooms = await Ballroom.find({ 
            publish: { $in: ['YES', 'Y', '1', 'TRUE'] } 
        }).exec();

        // Data yang dikirim ke frontend
        res.json(ballrooms);
    } catch (error) {
        console.error('Server: Gagal mengambil data dari DB:', error);
        res.status(500).json({ message: 'Gagal mengambil data ballroom dari database' });
    }
});

// ==============================
// API ENDPOINT: ADMIN (CRUD Lengkap)
// ==============================

// Endpoint untuk mendapatkan semua data (termasuk yang tidak dipublikasi) - READ
app.get('/api/admin/ballrooms', async (req, res) => {
    // Nanti Anda harus menambahkan Autentikasi di sini!
    try {
        const ballrooms = await Ballroom.find({}).exec();
        res.json(ballrooms);
    } catch (error) {
        res.status(500).json({ message: 'Gagal mengambil data admin.' });
    }
});

// Endpoint untuk menambahkan Ballroom baru - CREATE
// Gunakan upload.single('imageFile') untuk memproses file upload
app.post('/api/admin/ballrooms', upload.single('imageFile'), async (req, res) => {
    try {
        // req.body sekarang berisi data form teks
        // req.file berisi metadata file yang diunggah
        
        // Cek apakah ada file yang diupload, jika ada, gunakan jalur file tersebut
        const imagePath = req.file ? `/uploads/${req.file.filename}` : req.body.image;

        const newBallroom = new Ballroom({
            ...req.body, // Ambil semua field teks
            image: imagePath // Timpa field image dengan path file yang diunggah
        });
        
        const savedBallroom = await newBallroom.save();
        
        console.log('✅ Ballroom baru berhasil ditambahkan:', savedBallroom.title);
        res.status(201).json({ 
            message: 'Ballroom berhasil ditambahkan', 
            ballroom: savedBallroom 
        });
    } catch (error) {
        console.error('❌ Server: Gagal menambahkan data:', error);
        res.status(400).json({ message: 'Data tidak valid atau gagal disimpan' });
    }
});

// Endpoint untuk memperbarui Ballroom berdasarkan ID - UPDATE
// Gunakan upload.single('imageFile') untuk memproses file upload
app.put('/api/admin/ballrooms/:id', upload.single('imageFile'), async (req, res) => {
    try {
        const ballroomId = req.params.id;
        const updateData = req.body; // Data teks dari form

        // Cek apakah ada file baru yang diunggah
        if (req.file) {
            // Jika ada, tambahkan/timpa field 'image' di updateData dengan jalur file baru
            updateData.image = `/uploads/${req.file.filename}`;
        }

        const updatedBallroom = await Ballroom.findByIdAndUpdate(
            ballroomId, 
            updateData, 
            { new: true, runValidators: true } // 'new: true' mengembalikan dokumen yang diperbarui
        );

        if (!updatedBallroom) {
            return res.status(404).json({ message: 'Ballroom tidak ditemukan.' });
        }
        
        console.log('✅ Ballroom berhasil diperbarui:', updatedBallroom.title);
        res.json({ 
            message: 'Ballroom berhasil diperbarui', 
            ballroom: updatedBallroom 
        });
    } catch (error) {
        console.error('❌ Server: Gagal memperbarui data:', error);
        res.status(400).json({ message: 'Data tidak valid atau gagal diperbarui.' });
    }
});

// Endpoint untuk menghapus Ballroom berdasarkan ID - DELETE
app.delete('/api/admin/ballrooms/:id', async (req, res) => {
    try {
        const ballroomId = req.params.id;
        const deletedBallroom = await Ballroom.findByIdAndDelete(ballroomId);

        if (!deletedBallroom) {
            return res.status(404).json({ message: 'Ballroom tidak ditemukan.' });
        }
        
        // NANTI: Tambahkan logika untuk menghapus file lama dari disk di sini.

        console.log('✅ Ballroom berhasil dihapus:', deletedBallroom.title);
        res.json({ message: 'Ballroom berhasil dihapus.' });
    } catch (error) {
        console.error('❌ Server: Gagal menghapus data:', error);
        res.status(500).json({ message: 'Gagal menghapus data.' });
    }
});


// ==============================
// JALANKAN SERVER
// ==============================

app.listen(PORT, () => {
    console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
});