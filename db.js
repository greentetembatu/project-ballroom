const mongoose = require('mongoose');

// GANTI 'password123' DENGAN PASSWORD YANG ANDA BUAT DI MONGODB ATLAS
const DB_URI = 'mongodb+srv://taviauser:BallroomProject2024!@taviaballroom.vsgydph.mongodb.net/ballroom?retryWrites=true&w=majority&appName=TaviaBallroom';

mongoose.connect(DB_URI)
    .then(() => console.log('✅ MongoDB Connected Successfully'))
    .catch(err => console.error('❌ MongoDB Connection Error:', err.message));

const ballroomSchema = new mongoose.Schema({
    title: { type: String, required: true },
    theme: String,
    description: String,
    date: String,
    time: String,
    capacity: String,
    image: String, 
    status: { type: String, enum: ['available', 'occupied'], default: 'available' },
    publish: { type: String, default: 'YES' } 
});

const Ballroom = mongoose.model('Ballroom', ballroomSchema);
module.exports = Ballroom;