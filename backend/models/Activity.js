
// models/Activity.js - VERSION COMPLÈTE AVEC NOUVELLES CATÉGORIES
/*
const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },

    general_activity: {
        type: String,
        required: true,
        enum: [
            'العمل الإداري',
            'العمل الميداني', 
            'الإجتماعات',
            'التفقدات',
            'التكوين',
            'نشاط آخر'
        ]
    },

    activity_type: {
        type: String,
        required: true,
        enum: [
            // العمل الإداري
            'عمل اداري',
            
            // العمل الميداني
            'الإشراف على حملات التصدي للبناء الفوضوي',
            'الإشراف على حملات التصدي لظاهرة الاحتكار والمضاربة',
            'الإشراف على حملات التصدي لظاهرة الهجرة غير النظامية',
            'الإشراف على الحملات الأمنية',
            'الإشراف على حملات التمشيط',
            'الإشراف على مقابلة رياضية',
            'الإشراف على مهمة أمنية',
            
            // الإجتماعات
            'اجتماع قيادي',
            'اجتماع عرضي',
            'اجتماع المجلس الجهوي للأمن',
            'اجتماع دوري',
            'اجتماع عن بعد',
            
            // التفقدات
            'تفقد معمق',
            'تفقد فجئي',
            'تفقد النسيج الأمني',
            
            // التكوين
            'تكوين تنشيطي (مكون)',
            'تكوين تنشيطي (متكون)',
            'تكوين تنشيطي (مبرمج)',
            'المشاركة في أيام تكوينية',
            'برمجة أيام تكوينية',
            'تكوين مشترك مع هياكل أخرى',
            'تكوين خارجي (التعاون الدولي)',
            
            // نشاط آخر
            'نشاط آخر'
        ]
    },

    start_date: {
        type: Date,
        required: true
    },

    start_time: {
        type: String,
        required: true
    },

    end_date: {
        type: Date,
        required: true
    },

    end_time: {
        type: String,
        required: true
    },

    activity_subject: {
        type: String,
        required: true,
        maxlength: 500
    },

    description: {
        type: String,
        maxlength: 2000
    },

    uploads: [{
        filename: {
            type: String,
            required: true
        },
        file_url: {
            type: String,
            required: true
        },
        file_type: {
            type: String,
            enum: ['document', 'image', 'présentation', 'tableur', 'pdf', 'autre'],
            default: 'document'
        },
        file_size: {
            type: Number,
            required: true
        },
        upload_date: {
            type: Date,
            default: Date.now
        },
        file_data: {
            type: String
        }
    }],

    notes: {
        type: String,
        maxlength: 1000
    },

    authorized_viewers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    }],

    visibility: {
        type: String,
        enum: ['خاص', 'عام', 'مستخدمين محددين'],
        default: 'خاص'
    },

    is_published: {
        type: Boolean,
        default: false
    },

    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    }],

    comments: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },
        content: {
            type: String,
            required: true,
            maxlength: 1000
        },
        commented_at: {
            type: Date,
            default: Date.now
        },
        likes: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "user"
        }],
        replies: [{
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "user",
                required: true
            },
            content: {
                type: String,
                required: true,
                maxlength: 1000
            },
            replied_at: {
                type: Date,
                default: Date.now
            },
            likes: [{
                type: mongoose.Schema.Types.ObjectId,
                ref: "user"
            }]
        }]
    }],

    engagement_metrics: {
        likes_count: {
            type: Number,
            default: 0
        },
        comments_count: {
            type: Number,
            default: 0
        },
        views_count: {
            type: Number,
            default: 0
        }
    },

    identified_users: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },
        name: {
            type: String,
            required: true,
            default: 'مستخدم بدون اسم'
        },
        email: {
            type: String,
            default: 'email@example.com'
        },
        current: {
            type: String,
            default: 'المنصب غير محدد'
        },
        profile_picture: {
            type: String,
            default: null
        },
        current_career_plan: {
            type: String,
            default: ''
        },
        grade: {
            type: String,
            default: ''
        }
    }],

    tags: [{
        type: String,
        maxlength: 50
    }],

    status: {
        type: String,
        enum: ['مخطط', 'قيد التنفيذ', 'منتهي', 'ملغي'],
        default: 'مخطط'
    }

}, {
    timestamps: true
});

// فهارس للبحث
activitySchema.index({ activity_subject: 'text', description: 'text' });
activitySchema.index({ start_date: 1 });
activitySchema.index({ user: 1 });
activitySchema.index({ "identified_users.user": 1 });

// ✅ Middleware pour la synchronisation
activitySchema.pre('save', function(next) {
    // إذا كانت الرؤية = مستخدمين محددين، انسخ معرفات المستخدمين المحددين
    if (this.visibility === 'مستخدمين محددين' && this.identified_users.length > 0) {
        this.authorized_viewers = this.identified_users.map(identifiedUser => identifiedUser.user);
    }
    // إذا كانت الرؤية = عام، أفرغ authorized_viewers (يمكن للجميع الرؤية)
    else if (this.visibility === 'عام') {
        this.authorized_viewers = [];
    }
    // إذا كانت الرؤية = خاص، فقط المؤلف يمكنه الرؤية
    else if (this.visibility === 'خاص') {
        this.authorized_viewers = [this.user];
    }
    
    // ✅ التأكد من أن جميع الحقول المطلوبة في identified_users لها قيم
    if (this.identified_users && this.identified_users.length > 0) {
        this.identified_users = this.identified_users.map(identifiedUser => {
            return {
                user: identifiedUser.user,
                name: identifiedUser.name || 'مستخدم بدون اسم',
                email: identifiedUser.email || 'email@example.com',
                current: identifiedUser.current || 'المنصب غير محدد',
                profile_picture: identifiedUser.profile_picture || null,
                current_career_plan: identifiedUser.current_career_plan || '',
                grade: identifiedUser.grade || ''
            };
        });
    }
    
    next();
});

// ✅ Middleware de validation pour identified_users
activitySchema.pre('validate', function(next) {
    if (this.identified_users && this.identified_users.length > 0) {
        this.identified_users.forEach((identifiedUser, index) => {
            if (!identifiedUser.name || identifiedUser.name.trim() === '') {
                this.invalidate(`identified_users.${index}.name`, 'الاسم مطلوب');
            }
            if (!identifiedUser.email || identifiedUser.email.trim() === '') {
                this.invalidate(`identified_users.${index}.email`, 'البريد الإلكتروني مطلوب');
            }
            if (!identifiedUser.current || identifiedUser.current.trim() === '') {
                this.invalidate(`identified_users.${index}.current`, 'المنصب مطلوب');
            }
        });
    }
    next();
});

const Activity = mongoose.model("Activity", activitySchema);
module.exports = Activity; */


/***************okkk****************************** */



// models/Activity.js - VERSION COMPLÈTE AVEC NOUVELLES CATÉGORIES
/*
const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },

    general_activity: {
        type: String,
        required: true,
        enum: [
            'العمل الإداري',
            'العمل الميداني', 
            'الإجتماعات',
            'التفقدات',
            'التكوين',
            'نشاط آخر'
        ]
    },

    activity_type: {
        type: String,
        required: true,
        enum: [
            // العمل الإداري
            'عمل اداري',
            
            // العمل الميداني
            'الإشراف على حملات التصدي للبناء الفوضوي',
            'الإشراف على حملات التصدي لظاهرة الاحتكار والمضاربة',
            'الإشراف على حملات التصدي لظاهرة الهجرة غير النظامية',
            'الإشراف على الحملات الأمنية',
            'الإشراف على حملات التمشيط',
            'الإشراف على مقابلة رياضية',
            'الإشراف على مهمة أمنية',
            
            // الإجتماعات
            'اجتماع قيادي',
            'اجتماع عرضي',
            'اجتماع المجلس الجهوي للأمن',
            'اجتماع دوري',
            'اجتماع عن بعد',
            
            // التفقدات
            'تفقد معمق',
            'تفقد فجئي',
            'تفقد النسيج الأمني',
            
            // التكوين
            'تكوين تنشيطي (مكون)',
            'تكوين تنشيطي (متكون)',
            'تكوين تنشيطي (مبرمج)',
            'المشاركة في أيام تكوينية',
            'برمجة أيام تكوينية',
            'تكوين مشترك مع هياكل أخرى',
            'تكوين خارجي (التعاون الدولي)',
            
            // نشاط آخر
            'نشاط آخر'
        ]
    },

    start_date: {
        type: Date,
        required: true
    },

    start_time: {
        type: String,
        required: true
    },

    end_date: {
        type: Date,
        required: true
    },

    end_time: {
        type: String,
        required: true
    },

    activity_subject: {
        type: String,
        required: true,
        maxlength: 500
    },

    description: {
        type: String,
        maxlength: 2000
    },


    // Dans models/Activity.js - Mettre à jour le schéma uploads
uploads: [{
    filename: {
        type: String,
        required: true
    },
    originalName: {
        type: String,
        required: true
    },
    file_url: {
        type: String,
        required: true
    },
    // ✅ AJOUTER LES NOUVELLES URLs
    direct_url: {
        type: String,
        default: function() {
            return `/api/activity/files/direct/${this.filename}`;
        }
    },
    view_url: {
        type: String,
        default: function() {
            // Cette URL sera construite dynamiquement avec l'activityId
            return `/api/activity/files/${this.parent()._id}/view/${this._id}`;
        }
    },
    download_url: {
        type: String,
        default: function() {
            // Cette URL sera construite dynamiquement avec l'activityId  
            return `/api/activity/files/${this.parent()._id}/download/${this._id}`;
        }
    },
    file_type: {
        type: String,
        enum: ['document', 'image', 'présentation', 'tableur', 'pdf', 'video', 'audio', 'archive', 'autre'],
        default: 'document'
    },
    file_size: {
        type: Number,
        required: true
    },
    upload_date: {
        type: Date,
        default: Date.now
    }
}],

    notes: {
        type: String,
        maxlength: 1000
    },

    authorized_viewers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    }],

    visibility: {
        type: String,
        enum: ['خاص', 'عام', 'مستخدمين محددين'],
        default: 'خاص'
    },

    is_published: {
        type: Boolean,
        default: false
    },

    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    }],

    comments: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },
        content: {
            type: String,
            required: true,
            maxlength: 1000
        },
        commented_at: {
            type: Date,
            default: Date.now
        },
        likes: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "user"
        }],
        replies: [{
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "user",
                required: true
            },
            content: {
                type: String,
                required: true,
                maxlength: 1000
            },
            replied_at: {
                type: Date,
                default: Date.now
            },
            likes: [{
                type: mongoose.Schema.Types.ObjectId,
                ref: "user"
            }]
        }]
    }],

    engagement_metrics: {
        likes_count: {
            type: Number,
            default: 0
        },
        comments_count: {
            type: Number,
            default: 0
        },
        views_count: {
            type: Number,
            default: 0
        }
    },

    identified_users: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },
        name: {
            type: String,
            required: true,
            default: 'مستخدم بدون اسم'
        },
        email: {
            type: String,
            default: 'email@example.com'
        },
        current: {
            type: String,
            default: 'المنصب غير محدد'
        },
        profile_picture: {
            type: String,
            default: null
        },
        current_career_plan: {
            type: String,
            default: ''
        },
        grade: {
            type: String,
            default: ''
        }
    }],

    tags: [{
        type: String,
        maxlength: 50
    }],

    status: {
        type: String,
        enum: ['مخطط', 'قيد التنفيذ', 'منتهي', 'ملغي'],
        default: 'مخطط'
    }

}, {
    timestamps: true
});

// فهارس للبحث
activitySchema.index({ activity_subject: 'text', description: 'text' });
activitySchema.index({ start_date: 1 });
activitySchema.index({ user: 1 });
activitySchema.index({ "identified_users.user": 1 });

// ✅ Middleware pour la synchronisation
activitySchema.pre('save', function(next) {
    // إذا كانت الرؤية = مستخدمين محددين، انسخ معرفات المستخدمين المحددين
    if (this.visibility === 'مستخدمين محددين' && this.identified_users.length > 0) {
        this.authorized_viewers = this.identified_users.map(identifiedUser => identifiedUser.user);
    }
    // إذا كانت الرؤية = عام، أفرغ authorized_viewers (يمكن للجميع الرؤية)
    else if (this.visibility === 'عام') {
        this.authorized_viewers = [];
    }
    // إذا كانت الرؤية = خاص، فقط المؤلف يمكنه الرؤية
    else if (this.visibility === 'خاص') {
        this.authorized_viewers = [this.user];
    }
    
    // ✅ التأكد من أن جميع الحقول المطلوبة في identified_users لها قيم
    if (this.identified_users && this.identified_users.length > 0) {
        this.identified_users = this.identified_users.map(identifiedUser => {
            return {
                user: identifiedUser.user,
                name: identifiedUser.name || 'مستخدم بدون اسم',
                email: identifiedUser.email || 'email@example.com',
                current: identifiedUser.current || 'المنصب غير محدد',
                profile_picture: identifiedUser.profile_picture || null,
                current_career_plan: identifiedUser.current_career_plan || '',
                grade: identifiedUser.grade || ''
            };
        });
    }
    
    next();
});

// ✅ Middleware de validation pour identified_users
activitySchema.pre('validate', function(next) {
    if (this.identified_users && this.identified_users.length > 0) {
        this.identified_users.forEach((identifiedUser, index) => {
            if (!identifiedUser.name || identifiedUser.name.trim() === '') {
                this.invalidate(`identified_users.${index}.name`, 'الاسم مطلوب');
            }
            if (!identifiedUser.email || identifiedUser.email.trim() === '') {
                this.invalidate(`identified_users.${index}.email`, 'البريد الإلكتروني مطلوب');
            }
            if (!identifiedUser.current || identifiedUser.current.trim() === '') {
                this.invalidate(`identified_users.${index}.current`, 'المنصب مطلوب');
            }
        });
    }
    next();
});

const Activity = mongoose.model("Activity", activitySchema);
module.exports = Activity; */



/****************Dernierer version ok******************************** */


// models/Activity.js - VERSION CORRIGÉE
/*
const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },

    general_activity: {
        type: String,
        required: true,
        enum: [
            'العمل الإداري',
            'العمل الميداني', 
            'الإجتماعات',
            'التفقدات',
            'التكوين',
            'نشاط آخر'
        ]
    },

    activity_type: {
        type: String,
        required: true,
        enum: [
            // العمل الإداري
            'عمل اداري',
            
            // العمل الميداني
            'الإشراف على حملات التصدي للبناء الفوضوي',
            'الإشراف على حملات التصدي لظاهرة الاحتكار والمضاربة',
            'الإشراف على حملات التصدي لظاهرة الهجرة غير النظامية',
            'الإشراف على الحملات الأمنية',
            'الإشراف على حملات التمشيط',
            'الإشراف على مقابلة رياضية',
            'الإشراف على مهمة أمنية',
            
            // الإجتماعات
            'اجتماع قيادي',
            'اجتماع عرضي',
            'اجتماع المجلس الجهوي للأمن',
            'اجتماع دوري',
            'اجتماع عن بعد',
            
            // التفقدات
            'تفقد معمق',
            'تفقد فجئي',
            'تفقد النسيج الأمني',
            
            // التكوين
            'تكوين تنشيطي (مكون)',
            'تكوين تنشيطي (متكون)',
            'تكوين تنشيطي (مبرمج)',
            'المشاركة في أيام تكوينية',
            'برمجة أيام تكوينية',
            'تكوين مشترك مع هياكل أخرى',
            'تكوين خارجي (التعاون الدولي)',
            
            // نشاط آخر
            'نشاط آخر'
        ]
    },

    start_date: {
        type: Date,
        required: true
    },

    start_time: {
        type: String,
        required: true
    },

    end_date: {
        type: Date,
        required: true
    },

    end_time: {
        type: String,
        required: true
    },

    activity_subject: {
        type: String,
        required: true,
        maxlength: 500
    },

    description: {
        type: String,
        maxlength: 2000
    },

    // ✅ SCHÉMA UPLOADS CORRIGÉ - file_url n'est plus requis
    uploads: [{
        filename: {
            type: String,
            required: true
        },
        originalName: {
            type: String,
            required: true
        },
        file_url: {
            type: String,
            default: function() {
                // ✅ GÉNÉRÉ AUTOMATIQUEMENT - plus required
                return `/api/activity/files/direct/${this.filename}`;
            }
        },
        direct_url: {
            type: String,
            default: function() {
                return `/api/activity/files/direct/${this.filename}`;
            }
        },
        view_url: {
            type: String,
            default: function() {
                if (this.parent()._id) {
                    return `/api/activity/files/${this.parent()._id}/view/${this._id}`;
                }
                return `/api/activity/files/direct/${this.filename}`;
            }
        },
        download_url: {
            type: String,
            default: function() {
                if (this.parent()._id) {
                    return `/api/activity/files/${this.parent()._id}/download/${this._id}`;
                }
                return `/api/activity/files/direct/${this.filename}?download=true`;
            }
        },
        file_type: {
            type: String,
            enum: ['document', 'image', 'présentation', 'tableur', 'pdf', 'video', 'audio', 'archive', 'autre'],
            default: 'document'
        },
        file_size: {
            type: Number,
            required: true
        },
        upload_date: {
            type: Date,
            default: Date.now
        },
        // ✅ NOUVEAUX CHAMPS POUR LA GESTION DES FICHIERS
        file_path: {
            type: String,
            default: function() {
                return `uploads/activities/${this.file_type === 'image' ? 'images' : 'documents'}/${this.filename}`;
            }
        },
        absolute_path: {
            type: String,
            default: function() {
                const baseDir = process.cwd();
                return `${baseDir}/uploads/activities/${this.file_type === 'image' ? 'images' : 'documents'}/${this.filename}`;
            }
        },
        mime_type: {
            type: String,
            default: 'application/octet-stream'
        },
        is_accessible: {
            type: Boolean,
            default: true
        }
    }],

    notes: {
        type: String,
        maxlength: 1000
    },

    authorized_viewers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    }],

    visibility: {
        type: String,
        enum: ['خاص', 'عام', 'مستخدمين محددين'],
        default: 'خاص'
    },

    is_published: {
        type: Boolean,
        default: false
    },

    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    }],

    comments: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },
        content: {
            type: String,
            required: true,
            maxlength: 1000
        },
        commented_at: {
            type: Date,
            default: Date.now
        },
        likes: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "user"
        }],
        replies: [{
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "user",
                required: true
            },
            content: {
                type: String,
                required: true,
                maxlength: 1000
            },
            replied_at: {
                type: Date,
                default: Date.now
            },
            likes: [{
                type: mongoose.Schema.Types.ObjectId,
                ref: "user"
            }]
        }]
    }],

    engagement_metrics: {
        likes_count: {
            type: Number,
            default: 0
        },
        comments_count: {
            type: Number,
            default: 0
        },
        views_count: {
            type: Number,
            default: 0
        }
    },

    identified_users: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },
        name: {
            type: String,
            required: true,
            default: 'مستخدم بدون اسم'
        },
        email: {
            type: String,
            default: 'email@example.com'
        },
        current: {
            type: String,
            default: 'المنصب غير محدد'
        },
        profile_picture: {
            type: String,
            default: null
        },
        current_career_plan: {
            type: String,
            default: ''
        },
        grade: {
            type: String,
            default: ''
        }
    }],

    tags: [{
        type: String,
        maxlength: 50
    }],

    status: {
        type: String,
        enum: ['مخطط', 'قيد التنفيذ', 'منتهي', 'ملغي'],
        default: 'مخطط'
    }

}, {
    timestamps: true
});

// فهارس pour la recherche
activitySchema.index({ activity_subject: 'text', description: 'text' });
activitySchema.index({ start_date: 1 });
activitySchema.index({ user: 1 });
activitySchema.index({ "identified_users.user": 1 });
activitySchema.index({ "uploads.filename": 1 });

// ✅ Middleware pour la synchronisation
activitySchema.pre('save', function(next) {
    // Si la visibilité = مستخدمين محددين, copier les IDs des utilisateurs identifiés
    if (this.visibility === 'مستخدمين محددين' && this.identified_users.length > 0) {
        this.authorized_viewers = this.identified_users.map(identifiedUser => identifiedUser.user);
    }
    // Si la visibilité = عام, vider authorized_viewers (tout le monde peut voir)
    else if (this.visibility === 'عام') {
        this.authorized_viewers = [];
    }
    // Si la visibilité = خاص, seul l'auteur peut voir
    else if (this.visibility === 'خاص') {
        this.authorized_viewers = [this.user];
    }
    
    // ✅ S'assurer que tous les champs requis dans identified_users ont des valeurs
    if (this.identified_users && this.identified_users.length > 0) {
        this.identified_users = this.identified_users.map(identifiedUser => {
            return {
                user: identifiedUser.user,
                name: identifiedUser.name || 'مستخدم بدون اسم',
                email: identifiedUser.email || 'email@example.com',
                current: identifiedUser.current || 'المنصب غير محدد',
                profile_picture: identifiedUser.profile_picture || null,
                current_career_plan: identifiedUser.current_career_plan || '',
                grade: identifiedUser.grade || ''
            };
        });
    }
    
    // ✅ GÉNÉRER AUTOMATIQUEMENT LES URLs POUR LES FICHIERS
    if (this.uploads && this.uploads.length > 0) {
        this.uploads = this.uploads.map(upload => {
            const activityId = this._id ? this._id.toString() : 'temp';
            const fileId = upload._id ? upload._id.toString() : 'temp';
            
            return {
                ...upload.toObject ? upload.toObject() : upload,
                file_url: upload.file_url || `/api/activity/files/direct/${upload.filename}`,
                direct_url: upload.direct_url || `/api/activity/files/direct/${upload.filename}`,
                view_url: upload.view_url || `/api/activity/files/${activityId}/view/${fileId}`,
                download_url: upload.download_url || `/api/activity/files/${activityId}/download/${fileId}`,
                file_path: upload.file_path || `uploads/activities/${upload.file_type === 'image' ? 'images' : 'documents'}/${upload.filename}`,
                absolute_path: upload.absolute_path || `${process.cwd()}/uploads/activities/${upload.file_type === 'image' ? 'images' : 'documents'}/${upload.filename}`
            };
        });
    }
    
    next();
});

// ✅ Middleware de validation pour identified_users
activitySchema.pre('validate', function(next) {
    if (this.identified_users && this.identified_users.length > 0) {
        this.identified_users.forEach((identifiedUser, index) => {
            if (!identifiedUser.name || identifiedUser.name.trim() === '') {
                this.invalidate(`identified_users.${index}.name`, 'الاسم مطلوب');
            }
            if (!identifiedUser.email || identifiedUser.email.trim() === '') {
                this.invalidate(`identified_users.${index}.email`, 'البريد الإلكتروني مطلوب');
            }
            if (!identifiedUser.current || identifiedUser.current.trim() === '') {
                this.invalidate(`identified_users.${index}.current`, 'المنصب مطلوب');
            }
        });
    }
    
    // ✅ VALIDATION DES UPLOADS - file_url n'est plus requis
    if (this.uploads && this.uploads.length > 0) {
        this.uploads.forEach((upload, index) => {
            if (!upload.filename || upload.filename.trim() === '') {
                this.invalidate(`uploads.${index}.filename`, 'اسم الملف مطلوب');
            }
            if (!upload.originalName || upload.originalName.trim() === '') {
                this.invalidate(`uploads.${index}.originalName`, 'الاسم الأصلي للملف مطلوب');
            }
            if (!upload.file_size || upload.file_size <= 0) {
                this.invalidate(`uploads.${index}.file_size`, 'حجم الملف مطلوب');
            }
            // file_url n'est plus requis - il sera généré automatiquement
        });
    }
    
    next();
});

// ✅ Méthode utilitaire pour ajouter un fichier
activitySchema.methods.addFile = function(fileData) {
    const upload = {
        filename: fileData.filename,
        originalName: fileData.originalName,
        file_size: fileData.file_size,
        file_type: fileData.file_type || 'document',
        mime_type: fileData.mime_type || 'application/octet-stream',
        upload_date: new Date()
    };
    
    // Les URLs seront générées automatiquement par le middleware pre-save
    this.uploads.push(upload);
    return this.save();
};

// ✅ Méthode pour obtenir les informations d'un fichier
activitySchema.methods.getFileInfo = function(fileId) {
    const file = this.uploads.id(fileId);
    if (!file) return null;
    
    return {
        _id: file._id,
        filename: file.filename,
        originalName: file.originalName,
        file_url: file.file_url,
        direct_url: file.direct_url,
        view_url: file.view_url,
        download_url: file.download_url,
        file_type: file.file_type,
        file_size: file.file_size,
        upload_date: file.upload_date,
        file_path: file.file_path,
        absolute_path: file.absolute_path,
        mime_type: file.mime_type,
        is_accessible: file.is_accessible
    };
};

// ✅ Méthode pour supprimer un fichier
activitySchema.methods.removeFile = function(fileId) {
    const file = this.uploads.id(fileId);
    if (!file) return false;
    
    file.remove();
    return this.save();
};

// ✅ Méthode statique pour trouver les activités par utilisateur
activitySchema.statics.findByUser = function(userId, options = {}) {
    const query = { user: userId };
    
    if (options.visibility) {
        query.visibility = options.visibility;
    }
    
    if (options.is_published !== undefined) {
        query.is_published = options.is_published;
    }
    
    return this.find(query)
        .populate('user', 'name profile_picture current_career_plan grade')
        .populate('identified_users.user', 'name profile_picture current_career_plan grade')
        .sort({ createdAt: -1 });
};

// ✅ Méthode statique pour les activités publiques
activitySchema.statics.findPublicActivities = function(options = {}) {
    const query = { 
        visibility: 'عام',
        is_published: true 
    };
    
    if (options.general_activity) {
        query.general_activity = options.general_activity;
    }
    
    return this.find(query)
        .populate('user', 'name profile_picture current_career_plan grade')
        .populate('identified_users.user', 'name profile_picture current_career_plan grade')
        .sort({ createdAt: -1 });
};

// ✅ Méthode pour vérifier si un utilisateur peut voir l'activité
activitySchema.methods.canUserView = function(userId, userRole = 'user') {
    if (userRole === 'admin') return true;
    
    if (this.visibility === 'عام') return true;
    
    if (this.user.toString() === userId) return true;
    
    if (this.visibility === 'مستخدمين محددين') {
        return this.identified_users.some(identifiedUser => 
            identifiedUser.user && identifiedUser.user.toString() === userId
        );
    }
    
    return false;
};

// ✅ Méthode pour vérifier si un utilisateur peut modifier l'activité
activitySchema.methods.canUserEdit = function(userId, userRole = 'user') {
    if (userRole === 'admin') return true;
    return this.user.toString() === userId;
};

const Activity = mongoose.model("Activity", activitySchema);
module.exports = Activity; */


/******************************************** */

// models/Activity.js - VERSION CORRIGÉE

const mongoose = require("mongoose");

const activitySchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "user",
        required: true
    },

    general_activity: {
        type: String,
        required: true,
        enum: [
            'العمل الإداري',
            'العمل الميداني', 
            'الإجتماعات',
            'التفقدات',
            'التكوين',
            'الإجازات',

            'نشاط آخر'
        ]
    },

    activity_type: {
        type: String,
        required: true,
        enum: [
            // العمل الإداري
            'عمل اداري',
            
            // العمل الميداني
            'الإشراف على حملات التصدي للبناء الفوضوي',
            'الإشراف على حملات التصدي لظاهرة الاحتكار والمضاربة',
            'الإشراف على حملات التصدي لظاهرة الهجرة غير النظامية',
            'الإشراف على الحملات الأمنية',
            'الإشراف على حملات التمشيط',
            'الإشراف على مقابلة رياضية',
            'الإشراف على مهمة أمنية',
            
            // الإجتماعات
            'اجتماع قيادي',
            'اجتماع عرضي',
            'اجتماع المجلس الجهوي للأمن',
            'اجتماع دوري',
            'اجتماع عن بعد',
            
            // التفقدات
            'تفقد معمق',
            'تفقد فجئي',
            'تفقد النسيج الأمني',
            
            // التكوين
            'تكوين تنشيطي (مكون)',
            'تكوين تنشيطي (متكون)',
            'تكوين تنشيطي (مبرمج)',
            'المشاركة في أيام تكوينية',
            'برمجة أيام تكوينية',
            'تكوين مشترك مع هياكل أخرى',
            'تكوين خارجي (التعاون الدولي)',
           
            // الإجازات
            'إجازة سنوية',
            'إجازة طارئة',
            'راحة مرض',
            
            // نشاط آخر
            'نشاط آخر'
        ]
    },

    start_date: {
        type: Date,
        required: true
    },

    start_time: {
        type: String,
        required: true
    },

    end_date: {
        type: Date,
        required: true
    },

    end_time: {
        type: String,
        required: true
    },

    activity_subject: {
        type: String,
        required: true,
        maxlength: 500
    },

    description: {
        type: String,
        maxlength: 2000
    },

    // ✅ SCHÉMA UPLOADS CORRIGÉ - URLs supprimées
    uploads: [{
        filename: {
            type: String,
            required: true
        },
        originalName: {
            type: String,
            required: true
        },
        file_type: {
            type: String,
            enum: ['document', 'image', 'présentation', 'tableur', 'pdf', 'video', 'audio', 'archive', 'autre'],
            default: 'document'
        },
        file_size: {
            type: Number,
            required: true
        },
        mime_type: {
            type: String,
            default: 'application/octet-stream'
        },
        upload_date: {
            type: Date,
            default: Date.now
        },
        folder: {
            type: String,
            default: 'documents'
        }
    }],

    notes: {
        type: String,
        maxlength: 1000
    },

    authorized_viewers: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    }],

    visibility: {
        type: String,
        enum: ['خاص', 'عام', 'مستخدمين محددين'],
        default: 'خاص'
    },

    is_published: {
        type: Boolean,
        default: false
    },

    likes: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: "user"
    }],

    comments: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },
        content: {
            type: String,
            required: true,
            maxlength: 1000
        },
        commented_at: {
            type: Date,
            default: Date.now
        },
        likes: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: "user"
        }],
        replies: [{
            user: {
                type: mongoose.Schema.Types.ObjectId,
                ref: "user",
                required: true
            },
            content: {
                type: String,
                required: true,
                maxlength: 1000
            },
            replied_at: {
                type: Date,
                default: Date.now
            },
            likes: [{
                type: mongoose.Schema.Types.ObjectId,
                ref: "user"
            }]
        }]
    }],

    engagement_metrics: {
        likes_count: {
            type: Number,
            default: 0
        },
        comments_count: {
            type: Number,
            default: 0
        },
        views_count: {
            type: Number,
            default: 0
        }
    },

    identified_users: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "user",
            required: true
        },
        name: {
            type: String,
            required: true,
            default: 'مستخدم بدون اسم'
        },
        email: {
            type: String,
            default: 'email@example.com'
        },
        current: {
            type: String,
            default: 'المنصب غير محدد'
        },
        profile_picture: {
            type: String,
            default: null
        },
        current_career_plan: {
            type: String,
            default: ''
        },
        grade: {
            type: String,
            default: ''
        }
    }],

    tags: [{
        type: String,
        maxlength: 50
    }],

    status: {
        type: String,
        enum: ['مخطط', 'قيد التنفيذ', 'منتهي', 'ملغي'],
        default: 'مخطط'
    }

}, {
    timestamps: true,
    // ✅ ACTIVATION DES VIRTUELS
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// ✅ CHAMPS VIRTUELS POUR LES URLs (SÉCURISÉS)
activitySchema.virtual('uploads_with_urls').get(function() {
    if (!this.uploads || !this.uploads.length) return [];
    
    const activityId = this._id ? this._id.toString() : 'unknown';
    
    return this.uploads.map(upload => {
        const fileId = upload._id ? upload._id.toString() : 'unknown';
        
        return {
            _id: upload._id,
            filename: upload.filename,
            originalName: upload.originalName,
            file_type: upload.file_type,
            file_size: upload.file_size,
            mime_type: upload.mime_type,
            upload_date: upload.upload_date,
            folder: upload.folder,
            // ✅ URLs calculées dynamiquement
            file_url: `/api/activity/files/direct/${upload.filename}`,
            direct_url: `/api/activity/files/direct/${upload.filename}`,
            view_url: `/api/activity/files/${activityId}/view/${fileId}`,
            download_url: `/api/activity/files/${activityId}/download/${fileId}`,
            file_path: `uploads/activities/${upload.file_type === 'image' ? 'images' : 'documents'}/${upload.filename}`,
            absolute_path: `${process.cwd()}/uploads/activities/${upload.file_type === 'image' ? 'images' : 'documents'}/${upload.filename}`
        };
    });
});

// Indexes pour la recherche
activitySchema.index({ activity_subject: 'text', description: 'text' });
activitySchema.index({ start_date: 1 });
activitySchema.index({ user: 1 });
activitySchema.index({ "identified_users.user": 1 });
activitySchema.index({ "uploads.filename": 1 });

// ✅ Middleware pour la synchronisation (SIMPLIFIÉ)
activitySchema.pre('save', function(next) {
    // Synchronisation de la visibilité
    if (this.visibility === 'مستخدمين محددين' && this.identified_users.length > 0) {
        this.authorized_viewers = this.identified_users.map(identifiedUser => identifiedUser.user);
    } else if (this.visibility === 'عام') {
        this.authorized_viewers = [];
    } else if (this.visibility === 'خاص') {
        this.authorized_viewers = [this.user];
    }
    
    // Validation des utilisateurs identifiés
    if (this.identified_users && this.identified_users.length > 0) {
        this.identified_users = this.identified_users.map(identifiedUser => {
            return {
                user: identifiedUser.user,
                name: identifiedUser.name || 'مستخدم بدون اسم',
                email: identifiedUser.email || 'email@example.com',
                current: identifiedUser.current || 'المنصب غير محدد',
                profile_picture: identifiedUser.profile_picture || null,
                current_career_plan: identifiedUser.current_career_plan || '',
                grade: identifiedUser.grade || ''
            };
        });
    }
    
    next();
});

// ✅ Middleware de validation
activitySchema.pre('validate', function(next) {
    // Validation des utilisateurs identifiés
    if (this.identified_users && this.identified_users.length > 0) {
        this.identified_users.forEach((identifiedUser, index) => {
            if (!identifiedUser.name || identifiedUser.name.trim() === '') {
                this.invalidate(`identified_users.${index}.name`, 'الاسم مطلوب');
            }
            if (!identifiedUser.email || identifiedUser.email.trim() === '') {
                this.invalidate(`identified_users.${index}.email`, 'البريد الإلكتروني مطلوب');
            }
            if (!identifiedUser.current || identifiedUser.current.trim() === '') {
                this.invalidate(`identified_users.${index}.current`, 'المنصب مطلوب');
            }
        });
    }
    
    // Validation des uploads (SIMPLIFIÉE)
    if (this.uploads && this.uploads.length > 0) {
        this.uploads.forEach((upload, index) => {
            if (!upload.filename || upload.filename.trim() === '') {
                this.invalidate(`uploads.${index}.filename`, 'اسم الملف مطلوب');
            }
            if (!upload.originalName || upload.originalName.trim() === '') {
                this.invalidate(`uploads.${index}.originalName`, 'الاسم الأصلي للملف مطلوب');
            }
            if (!upload.file_size || upload.file_size <= 0) {
                this.invalidate(`uploads.${index}.file_size`, 'حجم الملف مطلوب');
            }
        });
    }
    
    next();
});

// ✅ Méthode utilitaire pour ajouter un fichier
activitySchema.methods.addFile = function(fileData) {
    const upload = {
        filename: fileData.filename,
        originalName: fileData.originalName,
        file_size: fileData.file_size,
        file_type: fileData.file_type || 'document',
        mime_type: fileData.mime_type || 'application/octet-stream',
        upload_date: new Date(),
        folder: fileData.file_type === 'image' ? 'images' : 'documents'
    };
    
    this.uploads.push(upload);
    return this.save();
};

// ✅ Méthode pour obtenir les informations d'un fichier avec URLs
activitySchema.methods.getFileInfo = function(fileId) {
    const file = this.uploads.id(fileId);
    if (!file) return null;
    
    const activityId = this._id.toString();
    const fileObject = file.toObject();
    
    return {
        ...fileObject,
        file_url: `/api/activity/files/direct/${file.filename}`,
        direct_url: `/api/activity/files/direct/${file.filename}`,
        view_url: `/api/activity/files/${activityId}/view/${fileId}`,
        download_url: `/api/activity/files/${activityId}/download/${fileId}`,
        file_path: `uploads/activities/${file.file_type === 'image' ? 'images' : 'documents'}/${file.filename}`,
        absolute_path: `${process.cwd()}/uploads/activities/${file.file_type === 'image' ? 'images' : 'documents'}/${file.filename}`
    };
};

// ✅ Méthode pour supprimer un fichier
activitySchema.methods.removeFile = function(fileId) {
    const file = this.uploads.id(fileId);
    if (!file) return false;
    
    file.remove();
    return this.save();
};

// ✅ Méthode statique pour trouver les activités par utilisateur
activitySchema.statics.findByUser = function(userId, options = {}) {
    const query = { user: userId };
    
    if (options.visibility) {
        query.visibility = options.visibility;
    }
    
    if (options.is_published !== undefined) {
        query.is_published = options.is_published;
    }
    
    return this.find(query)
        .populate('user', 'name profile_picture current_career_plan grade')
        .populate('identified_users.user', 'name profile_picture current_career_plan grade')
        .sort({ createdAt: -1 });
};

// ✅ Méthode pour vérifier si un utilisateur peut voir l'activité
activitySchema.methods.canUserView = function(userId, userRole = 'user') {
    if (userRole === 'admin') return true;
    if (this.visibility === 'عام') return true;
    if (this.user.toString() === userId) return true;
    
    if (this.visibility === 'مستخدمين محددين') {
        return this.identified_users.some(identifiedUser => 
            identifiedUser.user && identifiedUser.user.toString() === userId
        );
    }
    
    return false;
};

// ✅ Méthode pour vérifier si un utilisateur peut modifier l'activité
activitySchema.methods.canUserEdit = function(userId, userRole = 'user') {
    if (userRole === 'admin') return true;
    return this.user.toString() === userId;
};

const Activity = mongoose.model("Activity", activitySchema);
module.exports = Activity;