import React from 'react';
import { useAppContext } from '../context/AppContext';

const ProfileButton = () => {
    const { profile, setOpenModal } = useAppContext();

    if (!profile) return null;

    return (
        <div className="fixed top-6 right-6 z-50 pointer-events-auto">
            <button
                onClick={() => setOpenModal('profile')}
                className="group relative flex items-center gap-3 bg-white/90 backdrop-blur-xl border border-white/20 rounded-full shadow-lg hover:shadow-xl transition-all hover:scale-105 active:scale-95 pr-4 pl-1 py-1"
                aria-label="Open Profile"
            >
                {/* Avatar */}
                <div className="relative">
                    <img
                        src={profile.avatar}
                        alt={profile.name}
                        className="w-10 h-10 rounded-full object-cover ring-2 ring-blue-500"
                    />
                    <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                </div>

                {/* Name & Department */}
                <div className="text-left hidden sm:block">
                    <div className="text-sm font-semibold text-gray-900">{profile.name}</div>
                    <div className="text-xs text-gray-600">{profile.department}</div>
                </div>

                {/* Settings Icon */}
                <svg className="w-4 h-4 text-gray-400 group-hover:text-gray-600 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
            </button>
        </div>
    );
};

export default ProfileButton;
