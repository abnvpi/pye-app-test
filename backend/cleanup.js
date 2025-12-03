const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
// Note: This requires GOOGLE_APPLICATION_CREDENTIALS environment variable to be set
// pointing to your service account key file.
if (!admin.apps.length) {
    try {
        admin.initializeApp({
            credential: admin.credential.applicationDefault()
        });
    } catch (error) {
        console.error('Failed to initialize Firebase Admin:', error);
        process.exit(1);
    }
}

const db = admin.firestore();

// Configuration
const COLLECTIONS = {
    CHANNELS: 'channels',
    MESSAGES: 'messages'
};

const TIME = {
    MESSAGE_CLEANUP_AGE: 60 * 60 * 1000, // 1 hour
    BATCH_SIZE: 500
};

async function cleanupOldMessages() {
    console.log('Starting cleanup job...');
    const oneHourAgo = new Date(Date.now() - TIME.MESSAGE_CLEANUP_AGE);
    let totalDeleted = 0;

    try {
        // Get all channels
        const channelsSnapshot = await db.collection(COLLECTIONS.CHANNELS).get();
        console.log(`Found ${channelsSnapshot.size} channels.`);

        for (const channelDoc of channelsSnapshot.docs) {
            const messagesRef = channelDoc.ref.collection(COLLECTIONS.MESSAGES);

            // Query for old messages
            const oldMessagesQuery = messagesRef
                .where('timestamp', '<', oneHourAgo)
                .limit(TIME.BATCH_SIZE);

            const oldMessagesSnapshot = await oldMessagesQuery.get();

            if (!oldMessagesSnapshot.empty) {
                const batch = db.batch();
                oldMessagesSnapshot.docs.forEach(doc => {
                    batch.delete(doc.ref);
                });

                await batch.commit();
                totalDeleted += oldMessagesSnapshot.size;
                console.log(`Deleted ${oldMessagesSnapshot.size} messages from channel ${channelDoc.id}`);
            }
        }

        console.log(`Cleanup complete. Total messages deleted: ${totalDeleted}`);
    } catch (error) {
        console.error('Error during cleanup:', error);
    }
}

// Run cleanup
cleanupOldMessages().then(() => {
    console.log('Job finished.');
    process.exit(0);
});
