/**
 * SISTEM INFORMASI BALLROOM - NODE.JS EDITION
 * File ini menangani semua logika frontend (index.html dan admin.html).
 */

// ====================================================================================================
// A. VARIABEL GLOBAL & DOM
// ====================================================================================================

// --- Variabel Data Utama ---
let ballroomsData = []; // Digunakan di index.html
let adminBallroomsData = []; // Digunakan di admin.html (Penting untuk fungsi edit)
let inactivityTimer;

// --- DOM Elemen index.html ---
const ballroomsContainer = document.getElementById('ballroomsContainer');
const ballroomDetail = document.getElementById('ballroomDetail');
const loadingIndicator = document.getElementById('loading');
const adminLoginBtn = document.getElementById('adminLogin');

// --- DOM Elemen admin.html ---
const tableBody = document.getElementById('ballroomTableBody');
const loadingMessage = document.getElementById('loadingMessage'); // Digunakan untuk status load data admin
const editFormContainer = document.getElementById('editFormContainer'); // Kontainer Form Edit
const editBallroomForm = document.getElementById('editBallroomForm');
const editFormMessage = document.getElementById('editFormMessage');
const editImagePreview = document.getElementById('imagePreview'); // Elemen <img> untuk pratinjau
// ====================================================================================================
// B. INISIALISASI APLIKASI
// ====================================================================================================

function initApp() {
    console.log('🚀 Aplikasi Ballroom dimulai...');
    setupEventListeners();

    // Cek apakah ini halaman index.html atau admin.html berdasarkan elemen DOM
    if (ballroomsContainer) {
        // Jika ada ballroomsContainer, ini adalah halaman INDEX
        loadBallroomData(); 
    } else if (tableBody) {
        // Jika ada tableBody, ini adalah halaman ADMIN
        loadAdminData();
    }
}

/**
 * Mengatur semua event listener untuk interaksi pengguna
 */
function setupEventListeners() {
    console.log('🔧 Mengatur event listeners...');
    
    // 1. Tombol login admin (di index.html)
if (adminLoginBtn) { 
        adminLoginBtn.addEventListener('click', () => {
            // --- KODE YANG DIUBAH DI SINI ---
            // window.location.href = 'login.html'; // <--- KODE LAMA
            
            // Menggunakan window.open untuk membuka tab baru
            // '_blank' memastikan tab baru yang dibuka
            window.open('login.html', '_blank'); 
        });
    }

    // 2. Event listener untuk Detail Ballroom (di index.html)
    if (ballroomDetail) {
        const closeBtn = document.querySelector('.close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', hideBallroomDetail);
        }
        // Close detail ketika klik di luar area konten (backdrop modal)
        ballroomDetail.addEventListener('click', (e) => {
            if (e.target === ballroomDetail) {
                hideBallroomDetail();
            }
        });
        // Reset timer inactivity
        ['mousemove', 'keypress', 'click', 'scroll'].forEach(event => {
            document.addEventListener(event, resetInactivityTimer); 
        });
    }

    // 3. Event listener untuk Form Edit (di admin.html)
    if (editBallroomForm) {
        editBallroomForm.addEventListener('submit', handleEditSubmit);
    }
}

// ====================================================================================================
// C. LOGIKA INDEX.HTML (PUBLIK)
// ====================================================================================================

// --- Load & Render Data ---

async function loadBallroomData() {
    const API_URL = '/api/ballrooms'; 
    console.log('🔄 Memulai load data dari Server API...');
    try {
        showLoadingState();
        const response = await fetch(API_URL);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status} saat memanggil ${API_URL}`);
        }
        const data = await response.json(); 
        console.log(`📥 Data berhasil diambil: ${data.length} ballroom`);
        
        ballroomsData = data;
        displayedBallrooms = data; 
        
        if (ballroomsContainer) {
            renderBallrooms(displayedBallrooms);
        }
        hideLoadingState();
    } catch (error) {
        console.error('❌ Error koneksi ke Server API:', error);
        showFatalErrorMessage();
    }
}

// --- Render Functions (renderBallrooms, createBallroomCard, dll.) ---
// (Fungsi renderBallrooms, showNoDataMessage, createBallroomCard, getDefaultImage, showLoadingState, hideLoadingState, showFatalErrorMessage tetap sama dan diposisikan di sini)

/**
 * Menampilkan state loading
 */
function showLoadingState() {
    if (!loadingIndicator) return;
    loadingIndicator.style.display = 'flex';
    loadingIndicator.innerHTML = `
        <div class="spinner"></div>
        <p>Memuat data ballroom...</p>
    `;
    if (ballroomsContainer) ballroomsContainer.style.display = 'none';
}

/**
 * Menyembunyikan state loading
 */
function hideLoadingState() {
    if (loadingIndicator) loadingIndicator.style.display = 'none';
    if (ballroomsContainer) ballroomsContainer.style.display = 'grid';
}

/**
 * Menampilkan pesan error fatal jika server Node.js tidak merespons
 */
function showFatalErrorMessage() {
    if (!loadingIndicator) return;
    loadingIndicator.innerHTML = `
        <p style="color: #c0392b; font-weight: bold; font-size: 1.2rem;">
            ❌ ERROR KONEKSI SERVER
        </p>
        <p style="margin-top: 10px;">Pastikan Server Node.js Anda berjalan (Jalankan: node server.js).</p>
        <button onclick="window.location.reload()" 
            style="margin-top: 15px; padding: 10px 20px; background: #3498db; color: white; border: none; border-radius: 5px; cursor: pointer;">
            🔄 Coba Lagi
        </button>
    `;
    loadingIndicator.style.display = 'flex';
    if (ballroomsContainer) ballroomsContainer.style.display = 'none';
}

/**
 * Render semua ballroom cards ke dalam grid
 */
function renderBallrooms(data) {
    if (!ballroomsContainer) return; 
    ballroomsContainer.innerHTML = '';
    
    if (data.length === 0) {
        showNoDataMessage();
        return;
    }
    
    data.forEach(ballroom => {
        const card = createBallroomCard(ballroom);
        ballroomsContainer.appendChild(card);
    });
}

/**
 * Menampilkan pesan ketika tidak ada data
 */
function showNoDataMessage() {
    if (!ballroomsContainer) return;
    
    const message = `<p style="font-size: 1.2rem; margin-bottom: 10px;">📭 Tidak ada data ballroom yang tersedia</p>
                     <p style="margin-bottom: 15px;">Server tidak mengembalikan data.</p>`;
    
    ballroomsContainer.innerHTML = `
        <div class="no-data" style="text-align: center; padding: 40px; color: #666; grid-column: 1 / -1;">
            ${message}
        </div>
    `;
}

/**
 * Membuat elemen card untuk satu ballroom
 */
function createBallroomCard(ballroom) {
    const statusLower = ballroom.status ? ballroom.status.toLowerCase() : 'available'; 
    const statusClass = statusLower === 'available' ? 'status-available' : 'status-occupied';
    const statusText = statusLower === 'available' ? 'Tersedia' : 'Sedang Digunakan';
    
    const card = document.createElement('div');
    card.className = 'ballroom-card';
    card.setAttribute('data-id', ballroom._id);
    
    // Perhatikan: ballroom.image di sini harus memuat jalur yang benar seperti 'assets/grand-imperial.jpg'
    card.innerHTML = `
        <div class="ballroom-image" style="background-image: url('${ballroom.image || getDefaultImage()}')">
        </div>
        <div class="ballroom-info">
            <h3 class="ballroom-title">${ballroom.title}</h3>
            <p class="ballroom-theme">${ballroom.theme}</p>
            <span class="ballroom-status ${statusClass}">${statusText}</span>
        </div>
    `;
    
    card.addEventListener('click', () => {
        showBallroomDetail(ballroom._id);
        resetInactivityTimer();
    });
    
    return card;
}

/**
 * Mendapatkan gambar default.
 */
function getDefaultImage() {
    return 'assets/default.jpg'; 
}


// --- Detail & Timer Functions ---
// (Fungsi showBallroomDetail, updateDetailContent, hideBallroomDetail, resetInactivityTimer tetap sama dan diposisikan di sini)

/**
 * Menampilkan detail ballroom dalam modal
 */
function showBallroomDetail(ballroomId) {
    if (!ballroomDetail) return;
    const ballroom = ballroomsData.find(b => b._id === ballroomId.toString());
    if (!ballroom) {
        console.error('❌ Ballroom tidak ditemukan:', ballroomId);
        return;
    }
    updateDetailContent(ballroom);
    ballroomDetail.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    resetInactivityTimer();
}

/**
 * Update konten detail ballroom
 */
function updateDetailContent(ballroom) {
    const statusLower = ballroom.status ? ballroom.status.toLowerCase() : 'available'; 
    const statusText = statusLower === 'available' ? 'Tersedia' : 'Sedang Digunakan';
    const statusClass = statusLower === 'available' ? 'status-available' : 'status-occupied';

    // Update text content
    const detailTitle = document.getElementById('detailTitle');
    if (detailTitle) detailTitle.textContent = ballroom.title;
    
    const detailTheme = document.getElementById('detailTheme');
    if (detailTheme) detailTheme.textContent = ballroom.theme;
    
    const detailDescription = document.getElementById('detailDescription');
    if (detailDescription) detailDescription.textContent = ballroom.description;
    
    const detailDate = document.getElementById('detailDate');
    if (detailDate) detailDate.textContent = ballroom.date || '-';
    
    const detailTime = document.getElementById('detailTime');
    if (detailTime) detailTime.textContent = ballroom.time || '-';
    
    const detailCapacity = document.getElementById('detailCapacity');
    if (detailCapacity) detailCapacity.textContent = ballroom.capacity || '-';
    
    // Update gambar
    const detailImage = document.getElementById('detailImage');
    if (detailImage) {
        detailImage.style.backgroundImage = `url('${ballroom.image || getDefaultImage()}')`;
    }
    
    // Update status
    const detailStatus = document.getElementById('detailStatus');
    if (detailStatus) {
        detailStatus.textContent = statusText;
        detailStatus.className = `ballroom-status ${statusClass}`;
    }
}

/**
 * Menyembunyikan modal detail ballroom
 */
function hideBallroomDetail() {
    if (!ballroomDetail) return;
    console.log('👋 Menyembunyikan detail ballroom');
    ballroomDetail.style.display = 'none';
    document.body.style.overflow = 'auto';
}

/**
 * Reset timer inactivity untuk auto-close detail (6 detik)
 */
function resetInactivityTimer() {
    if (inactivityTimer) {
        clearTimeout(inactivityTimer);
    }
    
    inactivityTimer = setTimeout(() => {
        if (ballroomDetail && ballroomDetail.style.display === 'flex') {
            console.log('⏰ Auto-close detail setelah inactivity');
            hideBallroomDetail();
        }
    }, 6000); 
}


// ====================================================================================================
// D. LOGIKA ADMIN.HTML (LOAD, EDIT, DELETE)
// ====================================================================================================

/**
 * Mengambil dan menampilkan semua data ballroom di tabel admin.
 * Data disimpan ke adminBallroomsData untuk digunakan di fungsi edit.
 */
async function loadAdminData() {
    if (loadingMessage) loadingMessage.style.display = 'block';
    if (!tableBody) return; // Pastikan kita di halaman admin

    try {
        const response = await fetch('/api/admin/ballrooms');
        const ballrooms = await response.json();
        
        // --- Simpan data admin secara global ---
        adminBallroomsData = ballrooms; 
        
        tableBody.innerHTML = ''; 
        
        if (ballrooms.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="6">Tidak ada data ballroom.</td></tr>';
        } else {
            ballrooms.forEach(ballroom => {
                const row = tableBody.insertRow();
                // Baris ID dan Publish ditambahkan untuk memudahkan admin
                row.innerHTML = `
                    <td>${ballroom._id.substring(0, 8)}...</td>
                    <td>${ballroom.title}</td>
                    <td>${ballroom.theme || '-'}</td>
                    <td>${ballroom.status}</td>
                    <td>${ballroom.publish}</td>
                    <td>
                        <button onclick="openEditForm('${ballroom._id}')">Edit</button>
                        <button onclick="deleteBallroom('${ballroom._id}')">Hapus</button>
                    </td>
                `;
            });
        }
    } catch (error) {
        console.error('Gagal memuat data admin:', error);
        tableBody.innerHTML = '<tr><td colspan="6">Gagal memuat data dari server.</td></tr>';
    } finally {
        if (loadingMessage) loadingMessage.style.display = 'none';
    }
}

/**
 * Membuka form edit dan mengisi field dengan data ballroom yang dipilih.
 * Ini adalah tempat error 'Cannot set properties of null' Anda terjadi.
 */
async function openEditForm(id) {
    // 1. Cari data ballroom dari data yang sudah dimuat (lebih cepat)
    const ballroom = adminBallroomsData.find(b => b._id === id);

    if (!ballroom) {
        alert('Data ballroom tidak ditemukan. Coba muat ulang halaman.');
        return;
    }

    // 2. Isi Form dengan semua nilai (Dibutuhkan pengecekan null pada setiap elemen)
    
    // Field Wajib (diasumsikan ada)
    const formId = document.getElementById('editBallroomId');
    if (formId) formId.value = ballroom._id;
    
    const formTitle = document.getElementById('editTitle');
    if (formTitle) formTitle.value = ballroom.title;

    // Field Opsional (sangat rentan error jika ID tidak ada di admin.html)
    // *** Perbaikan Error TypeError dilakukan di sini: menggunakan if (element) ***
    const formTheme = document.getElementById('editTheme');
    if (formTheme) formTheme.value = ballroom.theme || ''; 
    
    const formDescription = document.getElementById('editDescription');
    if (formDescription) formDescription.value = ballroom.description || '';
    
    const formDate = document.getElementById('editDate');
    if (formDate) formDate.value = ballroom.date || '';
    
    const formTime = document.getElementById('editTime');
    if (formTime) formTime.value = ballroom.time || '';
    
    const formCapacity = document.getElementById('editCapacity');
    if (formCapacity) formCapacity.value = ballroom.capacity || '';
    
    const formImage = document.getElementById('editImage');
    //if (formImage) formImage.value = ballroom.image || '';
    





// ... (di dalam function openEditForm(id))

    // Field Opsional ...
;
    if (formImage) {
        // PENTING: Reset nilai input file (agar file lama tidak terkirim otomatis)
        formImage.value = ''; 
    }
    
    // --- TAMBAHKAN LOGIKA PRATINJAU MEDIA LAMA ---
    if (editImagePreview) {
        // Atur URL media yang ada, dan tampilkan elemen pratinjau
        const mediaUrl = ballroom.image || getDefaultImage();
        editImagePreview.src = mediaUrl;
        editImagePreview.style.display = 'block'; 
        
        // PENTING: Tambahkan event listener untuk pratinjau file baru
        formImage.onchange = (e) => {
            const file = e.target.files[0];
            if (file) {
                editImagePreview.src = URL.createObjectURL(file);
                editImagePreview.style.display = 'block';
            }
        };
    }







    const formStatus = document.getElementById('editStatus');
    if (formStatus) formStatus.value = ballroom.status;
    
    const formPublish = document.getElementById('editPublish');
    if (formPublish) formPublish.value = ballroom.publish;

    // 3. Tampilkan Form
    if (editFormContainer) editFormContainer.style.display = 'block';
}

/**
 * Menangani submit form edit (mengirim request PUT ke server).
 */
/**
 * Menangani submit form edit (mengirim request PUT ke server) menggunakan FormData.
 */
async function handleEditSubmit(e) {
    e.preventDefault();
    
    const form = e.target;
    const ballroomId = document.getElementById('editBallroomId').value;
    
    // --- KODE KUNCI: Membuat FormData dari form ---
    // FormData akan secara otomatis menyertakan semua field form, termasuk file
    const formData = new FormData(form);
    
    // Pastikan field file (imageFile) ada jika ada yang dipilih
    const imageInput = document.getElementById('editImage');
    if (imageInput.files.length > 0) {
        // Nama 'imageFile' harus sesuai dengan nama field di server.js (Multer)
        formData.append('imageFile', imageInput.files[0]);
    }

    try {
        if (editFormMessage) editFormMessage.textContent = 'Menyimpan...';
        
        const response = await fetch(`/api/admin/ballrooms/${ballroomId}`, {
            method: 'PUT',
            // PENTING: JANGAN atur headers: {'Content-Type': 'application/json'}
            // Biarkan browser yang mengatur Content-Type: multipart/form-data
            body: formData,
        });

        // Tangani hasil sebagai JSON, terlepas dari apakah itu respons sukses atau error
        const result = await response.json();

        if (response.ok) {
            if (editFormMessage) {
                editFormMessage.textContent = '✅ Berhasil: Perubahan disimpan!';
                editFormMessage.style.color = 'green';
            }
            
            // Sembunyikan form dan muat ulang data tabel
            setTimeout(() => {
                if (editFormContainer) editFormContainer.style.display = 'none';
                loadAdminData(); 
            }, 1500);

        } else {
            if (editFormMessage) {
                editFormMessage.textContent = '❌ Gagal: ' + (result.message || 'Terjadi kesalahan server.');
                editFormMessage.style.color = 'red';
            }
        }
    } catch (error) {
        if (editFormMessage) {
            editFormMessage.textContent = '❌ Terjadi kesalahan jaringan saat update.';
            editFormMessage.style.color = 'red';
        }
        console.error('Error update:', error);
    }
}
/**
 * Menangani penghapusan data ballroom (mengirim request DELETE ke server).
 */
async function deleteBallroom(id) {
    if (!confirm('Apakah Anda yakin ingin menghapus ballroom ini?')) {
        return; 
    }

    try {
        const response = await fetch(`/api/admin/ballrooms/${id}`, {
            method: 'DELETE'
        });

        if (response.ok) {
            alert('Ballroom berhasil dihapus!');
            loadAdminData(); // Muat ulang tabel setelah penghapusan
        } else {
            const error = await response.json();
            alert('Gagal menghapus: ' + error.message);
        }
    } catch (error) {
        alert('Terjadi kesalahan jaringan saat menghapus.');
    }
}

// ====================================================================================================
// E. PANGGILAN INISIALISASI
// ====================================================================================================

// Pastikan initApp dipanggil setelah seluruh DOM dimuat (ini tetap harus berada di akhir file)
document.addEventListener('DOMContentLoaded', initApp);