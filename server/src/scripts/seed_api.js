import axios from 'axios';

const BASE_URL = 'http://localhost:3000';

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

const seed = async () => {
    let api = axios.create({ baseURL: BASE_URL });

    // Check Status
    try {
        const h = await api.get('/');
        console.log('Server status:', h.data);
    } catch (e) {
        console.error('Server check failed:', e.code, e.message);
    }

    const categories = [
        { name: 'Villas', slug: 'villas', description: 'Luxury private villas with pools' },
        { name: 'Farmstays', slug: 'farmstays', description: 'Rustic stays close to nature' },
        { name: 'Cottages', slug: 'cottages', description: 'Cozy small cottages for couples' }
    ];

    const categoryMap = {};

    console.log('Seeding Categories...');
    for (const cat of categories) {
        try {
            const res = await api.post('/api/category/create-category', cat);
            console.log(`Created/Found category: ${cat.name}`);
            if (res.data.success) {
                categoryMap[cat.slug] = res.data.category?._id || res.data.newCategory?._id;
            } else {
                // Fetch existing if "Already Exists"
                console.log('Category exists, fetching details...');
                try {
                    const existing = await api.get('/api/category/get-category');
                    const found = existing.data.category?.find(c => c.slug === cat.slug);
                    if (found) categoryMap[cat.slug] = found._id;
                } catch (fetchErr) {
                    console.log('Error fetching existing categories:', fetchErr.message);
                }
            }
        } catch (e) {
            console.log(`Error creating category ${cat.name}:`, e.response?.data?.message || e.message);
            // Try fetch anyway
            try {
                const existing = await api.get('/api/category/get-category');
                const found = existing.data.category?.find(c => c.slug === cat.slug);
                if (found) categoryMap[cat.slug] = found._id;
            } catch { }
        }
    }
    console.log('Category IDs:', categoryMap);

    const accommodations = [
        {
            title: "Royal Palm Villa",
            slug: "royal-palm-villa",
            location: "North Gardens, JP Farm",
            nearArea: [{ name: "City Center", distance: "10km" }],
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
            catSlug: 'villas'
        },
        {
            title: "Sunset Orchard Cottage",
            slug: "sunset-orchard-cottage",
            location: "Orchard Grove, JP Farm",
            nearArea: [{ name: "River Bench", distance: "0.5km" }],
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
            catSlug: 'cottages'
        },
        {
            title: "The Heritage Farmhouse",
            slug: "heritage-farmhouse",
            location: "Central Farm, JP Farm",
            nearArea: [{ name: "Dairy Farm", distance: "0.2km" }],
            description: "A traditional farmhouse restored with modern amenities. The heritage farmhouse offers a unique blend of old-world charm and modern comfort. High ceilings, wooden rafters, and a large veranda for evening teas.",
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
            catSlug: 'farmstays'
        },
        {
            title: "Lakeside Glass Cabin",
            slug: "lakeside-glass-cabin",
            location: "East Lake, JP Farm",
            nearArea: [{ name: "Lake", distance: "0km" }],
            description: "Floor-to-ceiling glass walls offering panoramic views of the lake and surrounding forest. Modern, chic, and incredibly photogenic. A true immersion in nature.",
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
            catSlug: 'cottages'
        },
        {
            title: "Garden View Villa",
            slug: "garden-view-villa",
            location: "South Gardens, JP Farm",
            nearArea: [{ name: "Playground", distance: "0.1km" }],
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
            catSlug: 'villas'
        }
    ];

    console.log('Seeding Accommodations...');
    for (const acc of accommodations) {
        if (!categoryMap[acc.catSlug]) {
            console.log(`Skipping ${acc.title} as Category ID is missing for ${acc.catSlug}`);
            continue;
        }

        const payload = { ...acc, category: categoryMap[acc.catSlug] };
        delete payload.catSlug;

        try {
            const res = await api.post('/api/accommodation/create', payload);
            console.log(`Created: ${acc.title}`, res.data.success);
        } catch (e) {
            console.error(`Failed ${acc.title}:`, e.response?.data?.message || e.message);
        }
    }
};

seed();
