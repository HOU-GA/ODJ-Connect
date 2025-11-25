const mongoose = require("mongoose");

const gallerySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },

    event_title: {
        type: String,
        required: true,
        trim: true
    },

    event_date: {
        type: Date,
        required: true
    },

    event_location: {
        type: String,
        required: true
    },

    event_description: {
        type: String,
        default: ""
    },

    event_type: {
        type: String,
        enum: [
            'أيام تكوينية',
            'أيام دراسية',
            'ندوات',
            'زيارات ميدانية',
            
            'أخرى'
        ],
        required: true
    },

    media_files: [{
        filename: String,
        originalName: String,
        filePath: String,
        fileSize: Number,
        fileType: String,
        media_type: {
            type: String,
            enum: ['image', 'video'],
            required: true
        },
        thumbnailPath: String,
        duration: Number,
        resolution: String,
        uploadDate: {
            type: Date,
            default: Date.now
        }
    }],

    tags: [String],

    featured: {
        type: Boolean,
        default: false
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("Gallery", gallerySchema);