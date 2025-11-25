// JS/actions/NotificationLibraryAction.js
/*
import {
    LOAD_Auth,
    SUCCESS_Auth,
    FAIL_AUTH
} from "../actionTypes/AuthActionType";
import axios from 'axios';

const getConfig = () => ({
    headers: {
        authorization: localStorage.getItem("token")
    }
});

// ✅ Récupérer les notifications
export const getNotifications = (page = 1, limit = 20) => async (dispatch) => {
    dispatch({ type: LOAD_Auth });
    try {
        const result = await axios.get(
            `/api/notification-library?page=${page}&limit=${limit}`,
            getConfig()
        );

        dispatch({
            type: 'GET_LIBRARY_NOTIFICATIONS_SUCCESS',
            payload: result.data
        });

        return result.data;
    } catch (error) {
        console.error('❌ Erreur get library notifications:', error);
        dispatch({
            type: FAIL_AUTH,
            payload: error.response?.data?.errors || [{ msg: 'Erreur de chargement des notifications' }]
        });
        throw error;
    }
};

// ✅ Marquer comme lu
export const markAsRead = (notificationIds) => async (dispatch) => {
    try {
        const result = await axios.post(
            '/api/notification-library/mark-read',
            { notificationIds },
            getConfig()
        );

        dispatch({
            type: 'MARK_LIBRARY_NOTIFICATIONS_READ',
            payload: { notificationIds }
        });

        return result.data;
    } catch (error) {
        console.error('❌ Erreur mark as read:', error);
        throw error;
    }
};

// ✅ Marquer tout comme lu
export const markAllAsRead = () => async (dispatch) => {
    try {
        const result = await axios.post(
            '/api/notification-library/mark-all-read',
            {},
            getConfig()
        );

        dispatch({
            type: 'MARK_ALL_LIBRARY_NOTIFICATIONS_READ'
        });

        return result.data;
    } catch (error) {
        console.error('❌ Erreur mark all as read:', error);
        throw error;
    }
};

// ✅ Supprimer une notification
export const deleteNotification = (notificationId) => async (dispatch) => {
    try {
        const result = await axios.delete(
            `/api/notification-library/${notificationId}`,
            getConfig()
        );

        dispatch({
            type: 'DELETE_LIBRARY_NOTIFICATION',
            payload: { notificationId }
        });

        return result.data;
    } catch (error) {
        console.error('❌ Erreur delete notification:', error);
        throw error;
    }
};

// ✅ Récupérer le compteur de notifications non lues
export const getUnreadCount = () => async (dispatch) => {
    try {
        const result = await axios.get(
            '/api/notification-library/unread-count',
            getConfig()
        );

        dispatch({
            type: 'UPDATE_LIBRARY_UNREAD_COUNT',
            payload: result.data.unreadCount
        });

        return result.data;
    } catch (error) {
        console.error('❌ Erreur get unread count:', error);
        throw error;
    }
};

// ✅ Compteur de documents non vus
export const getUnviewedLibrariesCount = () => async (dispatch) => {
    try {
        const result = await axios.get(
            '/api/notification-library/unviewed-count',
            getConfig()
        );

        dispatch({
            type: 'UPDATE_LIBRARY_UNVIEWED_COUNT',
            payload: result.data.unviewedCount
        });

        return result.data;
    } catch (error) {
        console.error('❌ Erreur get unviewed count:', error);
        // Ne pas throw l'erreur pour ne pas bloquer l'application
        return { unviewedCount: 0 };
    }
};

// ✅ Action pour marquer tous les documents comme vus
export const markAllLibrariesAsViewed = () => async (dispatch) => {
    try {
        const result = await axios.post(
            '/api/library/mark-all-viewed',
            {},
            getConfig()
        );

        // Recharger le compteur après marquage
        dispatch(getUnviewedLibrariesCount());

        return result.data;
    } catch (error) {
        console.error('❌ Erreur mark all as viewed:', error);
        throw error;
    }
};*/