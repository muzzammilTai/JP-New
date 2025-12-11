import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Accommodation from '../models/accommodation.js';
import Category from '../models/category.js';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

// Configure dotenv
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Explicitly look for .env in server root
const envPath = path.resolve(process.cwd(), '.env');
console.log('Attempting to load .env from:', envPath);

if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
    console.log('.env file found and loaded.');
} else {
    console.error('CRITICAL: .env file NOT found at:', envPath);
}

const uri = process.env.MONGODB_URI;
console.log('MONGODB_URI is:', uri ? (uri.substring(0, 15) + '... [HIDDEN]') : 'UNDEFINED');

const CLOUDINARY_ASSETS = {
    'IMG_20250605_114840190_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830859/farmstay-booking/jp-farm-images/IMG_20250605_114840190_HDR_AE.jpg',
    'IMG_20250605_114842819_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830861/farmstay-booking/jp-farm-images/IMG_20250605_114842819_HDR_AE.jpg',
    'IMG_20250605_114849258_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830864/farmstay-booking/jp-farm-images/IMG_20250605_114849258_HDR_AE.jpg',
    'IMG_20250605_121424708_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830866/farmstay-booking/jp-farm-images/IMG_20250605_121424708_HDR_AE.jpg',
    'IMG_20250605_121443511_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830868/farmstay-booking/jp-farm-images/IMG_20250605_121443511_HDR_AE.jpg',
    'IMG_20250605_121457097_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830870/farmstay-booking/jp-farm-images/IMG_20250605_121457097_HDR_AE.jpg',
    'IMG_20250605_121520984_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830871/farmstay-booking/jp-farm-images/IMG_20250605_121520984_HDR_AE.jpg',
    'IMG_20250605_121535902_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830873/farmstay-booking/jp-farm-images/IMG_20250605_121535902_HDR_AE.jpg',
    'IMG_20250605_121546390_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830875/farmstay-booking/jp-farm-images/IMG_20250605_121546390_HDR_AE.jpg',
    'IMG_20250605_121608333_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830876/farmstay-booking/jp-farm-images/IMG_20250605_121608333_HDR_AE.jpg',
    'IMG_20250605_121618281_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830878/farmstay-booking/jp-farm-images/IMG_20250605_121618281_HDR_AE.jpg',
    'IMG_20250605_121649610_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830880/farmstay-booking/jp-farm-images/IMG_20250605_121649610_HDR_AE.jpg',
    'IMG_20250605_124232297_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830900/farmstay-booking/jp-farm-images/IMG_20250605_124232297_HDR_AE.jpg',
    'IMG_20250605_125305981_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830906/farmstay-booking/jp-farm-images/IMG_20250605_125305981_HDR_AE.jpg',
    'IMG_20250605_125318029_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830909/farmstay-booking/jp-farm-images/IMG_20250605_125318029_HDR_AE.jpg',
    'IMG_20250605_125327674_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830911/farmstay-booking/jp-farm-images/IMG_20250605_125327674_HDR_AE.jpg',
    'IMG_20250605_125342330_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830913/farmstay-booking/jp-farm-images/IMG_20250605_125342330_HDR_AE.jpg',
    'IMG_20250605_125541795_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830917/farmstay-booking/jp-farm-images/IMG_20250605_125541795_HDR_AE.jpg',
    'IMG_20250605_132526535_HDR_AE': 'https://res.cloudinary.com/dxbgqvipy/image/upload/v1754830918/farmstay-booking/jp-farm-images/IMG_20250605_132526535_HDR_AE.jpg'
};

const seedData = async () => {
    try {
        if (!uri) {
            throw new Error("MONGODB_URI is undefined. Check .env configuration.");
        }

        console.log('Connecting to MongoDB...');
        await mongoose.connect(uri);
        console.log('Connected to MongoDB successfully!');

        // 1. Create Categories
        const categories = [
            { name: 'Villas', slug: 'villas', description: 'Luxury private villas with pools' },
            { name: 'Farmstays', slug: 'farmstays', description: 'Rustic stays close to nature' },
            { name: 'Cottages', slug: 'cottages', description: 'Cozy small cottages for couples' }
        ];

        let categoryIds = {};
        for (const cat of categories) {
            let category = await Category.findOne({ slug: cat.slug });
            if (!category) {
                category = await Category.create(cat);
                console.log(`Created category: ${cat.name}`);
            } else {
                console.log(`Category exists: ${cat.name}`);
            }
            categoryIds[cat.slug] = category._id;
        }

        // 2. Create Accommodations
        const accommodations = [
            {
                title: "Royal Palm Villa",
                slug: "royal-palm-villa",
                location: "North Gardens, JP Farm",
                description: "An expansive luxury villa featuring a private pool, lush garden, and open-air gazebo. Perfect for large families or groups looking for privacy and grandeur. Experience the sunrise from the master suite balcony.",
                price: 25000,
                guest: 12,
                bedrooms: 4,
                bathrooms: 4,
                accommodationType: "villa",
                images: [
                    CLOUDINARY_ASSETS['IMG_20250605_114840190_HDR_AE'],
                    CLOUDINARY_ASSETS['IMG_20250605_114842819_HDR_AE'],
                    CLOUDINARY_ASSETS['IMG_20250605_114849258_HDR_AE']
                ],
                amenities: { wifi: true, swimmingPool: true, airConditioning: true, kitchen: true, privateBathroom: true, parking: true },
                category: categoryIds['villas']
            },
            {
                title: "Sunset Orchard Cottage",
                slug: "sunset-orchard-cottage",
                location: "Orchard Grove, JP Farm",
                description: "Complete with a private bonfire pit and hammock. This cozy cottage is nestled right in the middle of our mango orchard. Ideal for couples seeking a romantic getaway.",
                price: 8000,
                guest: 2,
                bedrooms: 1,
                bathrooms: 1,
                accommodationType: "cottage",
                images: [
                    CLOUDINARY_ASSETS['IMG_20250605_121424708_HDR_AE'],
                    CLOUDINARY_ASSETS['IMG_20250605_121443511_HDR_AE'],
                    CLOUDINARY_ASSETS['IMG_20250605_121457097_HDR_AE']
                ],
                amenities: { wifi: true, parking: true, bonfire: true, privateBathroom: true },
                category: categoryIds['cottages']
            },
            {
                title: "The Heritage Farmhouse",
                slug: "heritage-farmhouse",
                location: "Central Farm, JP Farm",
                description: "A traditional farmhouse restored with modern amenities. High ceilings, wooden rafters, and a large veranda for evening teas. Experience authentic farm living.",
                price: 15000,
                guest: 8,
                bedrooms: 3,
                bathrooms: 3,
                accommodationType: "farmstay",
                images: [
                    CLOUDINARY_ASSETS['IMG_20250605_121520984_HDR_AE'],
                    CLOUDINARY_ASSETS['IMG_20250605_121535902_HDR_AE'],
                    CLOUDINARY_ASSETS['IMG_20250605_121546390_HDR_AE']
                ],
                amenities: { wifi: true, kitchen: true, parking: true, barbecue: true, petsAllowed: true },
                category: categoryIds['farmstays']
            },
            {
                title: "Lakeside Glass Cabin",
                slug: "lakeside-glass-cabin",
                location: "East Lake, JP Farm",
                description: "Floor-to-ceiling glass walls offering panoramic views of the lake and surrounding forest. Modern, chic, and incredibly photogenic.",
                price: 12000,
                guest: 4,
                bedrooms: 2,
                bathrooms: 1,
                accommodationType: "cabin",
                images: [
                    CLOUDINARY_ASSETS['IMG_20250605_121608333_HDR_AE'],
                    CLOUDINARY_ASSETS['IMG_20250605_121618281_HDR_AE'],
                    CLOUDINARY_ASSETS['IMG_20250605_121649610_HDR_AE']
                ],
                amenities: { wifi: true, airConditioning: true, parking: true, outdoorTheater: true },
                category: categoryIds['cottages']
            },
            {
                title: "Garden View Villa",
                slug: "garden-view-villa",
                location: "South Gardens, JP Farm",
                description: "Surrounded by flowering creepers and manicured lawns. A peaceful retreat for families with children, featuring a dedicated play area nearby.",
                price: 18000,
                guest: 6,
                bedrooms: 3,
                bathrooms: 2,
                accommodationType: "villa",
                images: [
                    CLOUDINARY_ASSETS['IMG_20250605_125305981_HDR_AE'],
                    CLOUDINARY_ASSETS['IMG_20250605_125318029_HDR_AE'],
                    CLOUDINARY_ASSETS['IMG_20250605_125327674_HDR_AE']
                ],
                amenities: { wifi: true, swimmingPool: true, parking: true, kidsPlayArea: true },
                category: categoryIds['villas']
            }
        ];

        for (const acc of accommodations) {
            await Accommodation.findOneAndUpdate(
                { slug: acc.slug },
                acc,
                { upsert: true, new: true, setDefaultsOnInsert: true }
            );
            console.log(`Seeded accommodation: ${acc.title}`);
        }

        console.log('Database seeded successfully!');
        process.exit(0);

    } catch (err) {
        console.error('Seeding error:', err);
        process.exit(1);
    }
};

seedData();
