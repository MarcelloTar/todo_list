// const {MongoClient, ObjectId} = require('mongodb')
// require('dotenv').config()

// let db

// async function connectDB() {
//     try {
//         const client = new MongoClient(process.env.MONGODB_URL)
//         await client.connect()
//         db = client.db()
//         console.log('Connected to database');
//         return db
//     } catch (error) {
//         console.log('Помилка підключення до бази даних', error);
//         process.exit(1)   
//     }
// }

// function getDB() {
//     if (!db) {
//         throw new Error('база даних не підключене')
//     }

//     return db
// }


// module.exports = { connectDB, getDB, ObjectId }


const mongoose = require('mongoose')
require('dotenv').config()
const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URL)
        console.log('Connect to database');
        
    } catch (err) {
        console.error('помивка підключення до бази даних', err.message);
        process.exit(1)
        
    }
}
module.exports = connectDB