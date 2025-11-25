// middleware/validation.js - SIMPLE VERSION SANS EXPRESS-VALIDATOR

const validateLibraryCreation = (req, res, next) => {
    const { document_title, document_type, document_category } = req.body;
    
    const errors = [];
    
    if (!document_title || document_title.trim().length < 3) {
        errors.push({ msg: 'Le titre du document est requis (min 3 caractères)', path: 'document_title' });
    }
    
    if (!document_type) {
        errors.push({ msg: 'Le type de document est requis', path: 'document_type' });
    }
    
    if (!document_category) {
        errors.push({ msg: 'La catégorie de document est requise', path: 'document_category' });
    }
    
    if (errors.length > 0) {
        return res.status(400).json({ errors });
    }
    
    next();
};

const validateComment = (req, res, next) => {
    const { content } = req.body;
    
    if (!content || content.trim().length === 0) {
        return res.status(400).json({
            errors: [{ msg: 'Le contenu du commentaire est requis', path: 'content' }]
        });
    }
    
    if (content.length > 1000) {
        return res.status(400).json({
            errors: [{ msg: 'Le commentaire ne peut pas dépasser 1000 caractères', path: 'content' }]
        });
    }
    
    next();
};

module.exports = {
    validateLibraryCreation,
    validateComment
};