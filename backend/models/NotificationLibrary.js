// models/NotificationLibrary.js
/*const mongoose = require("mongoose");

const notificationLibrarySchema = new mongoose.Schema({
    recipient: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },
    sender: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },
    library: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Library",
        required: true
    },
    type: {
        type: String,
        enum: [
            'library_created_public',
            'library_created_identified', 
            'library_like',
            'library_comment',
            'comment_reply',
            'comment_like',
            'identified_in_library'
        ],
        required: true
    },
    title: {
        type: String,
        required: true
    },
    message: {
        type: String,
        required: true
    },
    is_read: {
        type: Boolean,
        default: false
    },
    library_viewed: {
        type: Boolean,
        default: false
    },
    metadata: {
        type: Map,
        of: mongoose.Schema.Types.Mixed
    }
}, {
    timestamps: true
});

// Index pour les performances
notificationLibrarySchema.index({ recipient: 1, is_read: 1, createdAt: -1 });
notificationLibrarySchema.index({ library: 1 });
notificationLibrarySchema.index({ createdAt: -1 });
notificationLibrarySchema.index({ recipient: 1, library_viewed: 1 });

const NotificationLibrary = mongoose.model("NotificationLibrary", notificationLibrarySchema);
module.exports = NotificationLibrary;*/