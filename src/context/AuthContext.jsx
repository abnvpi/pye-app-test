import React, { createContext, useContext, useState, useEffect } from 'react';
import Cookies from 'js-cookie';
import { db, auth } from '../lib/firebase';
import { doc, setDoc, updateDoc } from 'firebase/firestore';
import { signInAnonymously } from 'firebase/auth';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within AuthProvider');
    return context;
};

export const AuthProvider = ({ children }) => {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);

    // Load profile from localStorage on mount and sign in anonymously
    useEffect(() => {
        const initAuth = async () => {
            try {
                const userCredential = await signInAnonymously(auth);
                const user = userCredential.user;

                // Check if we have a saved profile
                const savedProfile = localStorage.getItem('shipChatProfile');
                if (savedProfile) {
                    const parsedProfile = JSON.parse(savedProfile);
                    // If the saved profile ID doesn't match the auth UID, update it
                    if (parsedProfile.id !== user.uid) {
                        const updatedProfile = { ...parsedProfile, id: user.uid };
                        setProfile(updatedProfile);
                        localStorage.setItem('shipChatProfile', JSON.stringify(updatedProfile));
                        Cookies.set('shipChatUserId', user.uid, { expires: 7 });
                        // Update Firestore with new ID
                        await setDoc(doc(db, 'profiles', user.uid), updatedProfile, { merge: true });
                    } else {
                        setProfile(parsedProfile);
                    }
                }
            } catch (error) {
                console.error("Error signing in anonymously:", error);
            } finally {
                setLoading(false);
            }
        };
        initAuth();
    }, []);

    const updateProfileStatus = async (userId, isOnline) => {
        if (!userId) return;
        try {
            const userRef = doc(db, 'profiles', userId);
            await updateDoc(userRef, {
                online: isOnline,
                updatedAt: new Date().toISOString()
            });
        } catch (error) {
            console.error("Error updating status:", error);
        }
    };

    const saveProfile = async (profileData) => {
        try {
            // Ensure we are authenticated
            let userId = auth.currentUser?.uid;
            if (!userId) {
                const userCredential = await signInAnonymously(auth);
                userId = userCredential.user.uid;
            }

            const newProfile = {
                ...profileData,
                id: userId, // Use Firebase Auth UID
                updatedAt: new Date().toISOString(),
                online: true
            };

            setProfile(newProfile);
            localStorage.setItem('shipChatProfile', JSON.stringify(newProfile));
            Cookies.set('shipChatUserId', userId, { expires: 7 });
            if (newProfile.shipId) Cookies.set('shipChatShipId', newProfile.shipId, { expires: 7 });

            await setDoc(doc(db, 'profiles', userId), newProfile, { merge: true });
            return true;
        } catch (error) {
            console.error('Error saving profile:', error);
            return false;
        }
    };

    // Heartbeat Effect: Update timestamp every 60s
    useEffect(() => {
        if (!profile?.id) return;

        const updateHeartbeat = () => {
            updateProfileStatus(profile.id, true);
        };

        updateHeartbeat();
        const interval = setInterval(updateHeartbeat, 60000);

        return () => clearInterval(interval);
    }, [profile?.id]);

    const value = {
        profile,
        loading,
        saveProfile,
        updateProfileStatus
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
