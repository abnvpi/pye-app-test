import admin from 'firebase-admin';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

// Initialize Firebase Admin
admin.initializeApp({
    credential: admin.credential.applicationDefault()
});

const db = admin.firestore();

const ships = [
    {
        id: 'ship_001',
        name: 'Pacific Explorer',
        route: 'Sydney → Auckland → Fiji → Vanuatu → New Caledonia',
        coordinates: [
            { lng: 151.2093, lat: -33.8688 },
            { lng: 174.7633, lat: -36.8485 },
            { lng: 178.4419, lat: -18.1416 },
            { lng: 168.3167, lat: -17.7333 },
            { lng: 166.4580, lat: -22.2758 }
        ]
    }
];

const profiles = [
    {
        id: 'user_1',
        name: 'Sarah Chen',
        avatar: 'https://i.pravatar.cc/150?u=sarah',
        department: 'Deck',
        shipId: 'ship_001',
        lat: -33.8688,
        lng: 151.2093,
        online: true,
        updatedAt: new Date().toISOString()
    },
    {
        id: 'user_2',
        name: 'Mike Ross',
        avatar: 'https://i.pravatar.cc/150?u=mike',
        department: 'Engine',
        shipId: 'ship_001',
        lat: -33.8500,
        lng: 151.2000,
        online: true,
        updatedAt: new Date().toISOString()
    },
    {
        id: 'user_3',
        name: 'Emma Watson',
        avatar: 'https://i.pravatar.cc/150?u=emma',
        department: 'Hotel',
        shipId: 'ship_001',
        lat: -36.8485,
        lng: 174.7633,
        online: true,
        updatedAt: new Date().toISOString()
    }
];

async function seedDatabase() {
    try {
        console.log('Seeding database...');

        // Seed Ships
        for (const ship of ships) {
            await db.collection('ships').doc(ship.id).set(ship);
            console.log(`✓ Seeded ship: ${ship.name}`);
        }

        // Seed Profiles
        for (const profile of profiles) {
            await db.collection('profiles').doc(profile.id).set(profile);
            console.log(`✓ Seeded profile: ${profile.name}`);
        }

        console.log('\n✅ Database seeded successfully!');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error seeding database:', error);
        process.exit(1);
    }
}

seedDatabase();
