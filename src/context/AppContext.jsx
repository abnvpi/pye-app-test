import React, { createContext, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { useChat } from './ChatContext';
import { useShip } from './ShipContext';
import { useUsers } from './UserContext';
import { useUI } from './UIContext';

const AppContext = createContext();

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) throw new Error('useAppContext must be used within AppProvider');
    return context;
};

// Compatibility wrapper that combines all contexts
export const AppContextWrapper = ({ children }) => {
    const auth = useAuth();
    const chat = useChat();
    const ship = useShip();
    const users = useUsers();
    const ui = useUI();

    // Auto-open profile modal if no profile exists and auth is done loading
    // Only check this once to prevent loops
    const initialCheckDone = React.useRef(false);

    useEffect(() => {
        if (!auth.loading && !initialCheckDone.current) {
            initialCheckDone.current = true;
            if (!auth.profile) {
                ui.setOpenModal('profile');
            }
        }
    }, [auth.loading, auth.profile, ui.setOpenModal]);

    // Combine all context values into one object for backward compatibility
    const value = {
        // Auth
        profile: auth.profile,
        saveProfile: auth.saveProfile,
        updateProfileStatus: auth.updateProfileStatus,

        // Chat
        messages: chat.messages,
        selectedUser: chat.selectedUser,
        setSelectedUser: chat.setSelectedUser,
        sendMessage: chat.sendMessage,
        cleanupNotification: chat.cleanupNotification,
        hasMoreMessages: chat.hasMoreMessages,
        loadMoreMessages: chat.loadMoreMessages,
        loadingMore: chat.loadingMore,

        // Ship
        ships: ship.ships,
        currentShipId: ship.currentShipId,
        setCurrentShipId: ship.setCurrentShipId,
        selectedPort: ship.selectedPort,
        setSelectedPort: ship.setSelectedPort,

        // Users
        users: users.users,
        loading: users.loading,
        userReports: users.userReports,
        reportUser: users.reportUser,
        deleteUser: users.deleteUser,
        hoveredUser: users.hoveredUser,
        setHoveredUser: users.setHoveredUser,
        hoveredCrew: users.hoveredCrew,
        setHoveredCrew: users.setHoveredCrew,
        addMockUser: users.addMockUser,

        // UI
        openModal: ui.openModal,
        setOpenModal: ui.setOpenModal,
        mapViewAction: ui.mapViewAction,
        triggerMapAction: ui.triggerMapAction
    };

    return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};
