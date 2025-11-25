// models/Library.js - VERSION MODIFIÉE


const mongoose = require("mongoose");

const librarySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },

    document_category: {
        type: String,
        enum: [
            'دستور',
            'معاهدات دولية مصادق عليها', 
            'قانون أساسي',
            'قانون عادي',
            'مراسيم',
            'أوامر',
            'قرارات',
            'مناشير',
            'أحكام قضائية',
            'مراسلات إدارية',
            'مذكرات',
            'برقيات',
            'نشريات',
            'أدلة إجرائية',
            'مجلات قانونية',
            'أخرى'
        ],
        required: true
    },

    document_title: {
        type: String,
        required: true
    },

    Number_Document: {
        type: String,
        required: true
    },

    Date_document: {
        type: Date,
        required: true
    },

    organisme: {
        type: String,
        enum: [
            'رئاسة الحكومة',
            'وزارة الداخلية',
            'وزارة الدفاع الوطني',
            'وزارة الخارجية',
            'وزارة المالية',
            'وزارة التربية',
            'وزارة التعليم العالي والبحث العلمي',
            'وزارة الصحة',
            'وزارة الشؤون الاجتماعية',
            'وزارة العدل',
            'وزارة الفلاحة والموارد المائية والصيد البحري',
            'وزارة التجهيز والإسكان والتهيئة الترابية',
            'وزارة الصناعة والطاقة والمناجم',
            'وزارة التجارة وتنمية الصادرات',
            'وزارة السياحة',
            'وزارة النقل',
            'وزارة تكنولوجيات الاتصال',
            'وزارة الشؤون الثقافية',
            'وزارة الشباب والرياضة',
            'وزارة المرأة والأسرة والطفولة وكبار السن',
            'وزارة البيئة',
            'وزارة الشؤون الدينية',
            'أخرى'
        ],
        required: true
    },

    document_description: {
        type: String,
        default: ""
    },

    files: [{
        filename: String,
        originalName: String,
        filePath: String,
        fileSize: Number,
        fileType: String,
        uploadDate: {
            type: Date,
            default: Date.now
        }
    }],

    status: {
        type: String,
        enum: ['ساري المفعول', 'انتهى به العمل', 'ملغى'],
        default: 'ساري المفعول'
    }

}, {
    timestamps: true
});

module.exports = mongoose.model("Library", librarySchema);