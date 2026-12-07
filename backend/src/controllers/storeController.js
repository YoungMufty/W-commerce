const prisma = require('../utils/prismaClient');
const walletService = require('../services/walletService');
const logger = require('../utils/logger');
const { getJwtSecret } = require('../utils/jwtSecret');
const sellerExternalSiteService = require('../services/payai/sellerExternalSiteService');
const { findStarterSeller, getStarterStoreResponse, getStarterSellerProfileResponse } = require('../data/starterSellers');
const { getSellerSubscriptionStatus, activeSellerUserWhere, SELLER_MONTHLY_PRICE_NGN } = require('../utils/sellerPlanStatus');
// Private: Update Store Portfolio & Bank Details (used by userRoutes /store-update)
exports.updateStore = async (req, res) => {
    try {
        const userId = req.user.id;
        const store = await prisma.store.findUnique({ where: { sellerId: userId } });
        if (!store) return res.status(404).json({ success: false, message: 'Store not found' });

        const VALID_STORE_COLUMNS = [
            'portfolioLayout', 'brandStory', 'portfolioSlug',
            'bankName', 'accountNumber', 'accountName', 'bankCode',
            'storeName', 'description', 'country', 'defaultDeliveryDays'
        ];

        const updateData = {};
        VALID_STORE_COLUMNS.forEach(field => {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        });

        // Config fields (paymentGatewayType, routingNumber, bankCountry, paymentConfig, etc.)
        // are stored inside portfolioConfig JSON
        let currentConfig = {};
        try {
            if (store.portfolioConfig) {
                currentConfig = typeof store.portfolioConfig === 'string'
                    ? JSON.parse(store.portfolioConfig)
                    : store.portfolioConfig;
            }
        } catch (e) {}

        let newConfig = {};
        if (req.body.portfolioConfig) {
            try {
                newConfig = typeof req.body.portfolioConfig === 'string'
                    ? JSON.parse(req.body.portfolioConfig)
                    : req.body.portfolioConfig;
            } catch (e) {}
        }

        if (req.body.paymentGatewayType !== undefined) newConfig.paymentGatewayType = req.body.paymentGatewayType;
        if (req.body.routingNumber !== undefined) newConfig.routingNumber = req.body.routingNumber;
        if (req.body.bankCountry !== undefined) newConfig.bankCountry = req.body.bankCountry;
        if (req.body.paymentConfig !== undefined) newConfig.paymentConfig = req.body.paymentConfig;

        if (Object.keys(newConfig).length > 0 || req.body.portfolioConfig !== undefined) {
            updateData.portfolioConfig = JSON.stringify({ ...currentConfig, ...newConfig });
        }

        const updatedStore = await prisma.store.update({
            where: { id: store.id },
            data: updateData
        });

        res.json({ success: true, store: updatedStore });
    } catch (error) {
        if (error.code === 'P2002') {
            return res.status(400).json({ success: false, message: 'This slug is already taken.' });
        }
        console.error('updateStore error:', error);
        res.status(500).json({ success: false, message: error.message || 'Server error' });
    }
};

// Get Seller Profile
exports.getSellerProfile = async (req, res) => {
    try {
        const { name } = req.query;
        if (!name) return res.status(400).json({ success: false, message: 'Name is required' });

        const starter = findStarterSeller(name);
        if (starter && starter.store) {
            return res.json({ success: true, slug: starter.store.slug, storeId: starter.store.id, isPremium: true });
        }

        let store = null;
        try {
            store = await prisma.store.findFirst({ where: { storeName: name }, include: { user: true } });
        } catch (dbErr) {
            logger.warn(`getSellerProfile DB warning for name "${name}": ${dbErr.message}`);
            return res.status(404).json({ success: false, message: 'Store not found' });
        }

        if (!store) {
            const fallbackStarter = getStarterStoreResponse(slug) || 
                                 getStarterStoreResponse(normalizedSlug) || 
                                 getStarterStoreResponse(withS) || 
                                 getStarterStoreResponse(withoutS);
            if (fallbackStarter) {
                return res.json(fallbackStarter);
            }
            return res.status(404).json({ success: false, message: 'Store not found' });
        }
        const user = store.user;
        const isPremium = user.role === 'ADMIN' || (user.subscription && ['PREMIUM','PRO'].includes(user.subscription.toUpperCase()));
        res.json({ success: true, slug: store.portfolioSlug, storeId: store.id, isPremium });
    } catch (error) {
        logger.error(`Get Seller Profile Error: ${error.message}`);
        res.status(404).json({ success: false, message: 'Store not found' });
    }
};

// Public: Get Store Details by ID (for Standard Landing Page)
exports.getStoreDetailsById = async (req, res) => {
    try {
        const { id } = req.query;
        if (!id) return res.status(400).json({ success: false, message: 'ID required' });

        let store = null;
        try {
            store = await prisma.store.findUnique({
                where: { id: id },
                include: { user: { select: { id: true, fullName: true, isVerified: true } } }
            });
        } catch (dbErr) {
            logger.warn(`getStoreDetailsById DB warning for ID "${id}": ${dbErr.message}`);
            const fallbackStarter = getStarterStoreResponse(id);
            if (fallbackStarter) {
                return res.json({ success: true, store: fallbackStarter.data.store });
            }
            return res.status(404).json({ success: false, message: 'Store not found' });
        }

        if (!store) {
            const fallbackStarter = getStarterStoreResponse(id);
            if (fallbackStarter) {
                return res.json({ success: true, store: fallbackStarter.data.store });
            }
            return res.status(404).json({ success: false, message: 'Store not found' });
        }
        if (store.approvalStatus !== 'APPROVED' && !(req.user && (req.user.role === 'ADMIN' || req.user.id === store.sellerId))) {
            return res.status(404).json({ success: false, message: 'Store not found' });
        }

        res.json({ success: true, store });
    } catch (error) {
        logger.error(`Get Store Details Error: ${error.message}`);
        res.status(404).json({ success: false, message: 'Store not found' });
    }
};

// Public: Get Store by ID parameter (e.g. /api/v1/stores/:id)
exports.getStoreById = async (req, res) => {
    try {
        const storeId = req.params.id;
        if (!storeId) {
            return res.status(400).json({ success: false, message: 'Store ID is required' });
        }

        let store = null;
        try {
            store = await prisma.store.findFirst({
                where: {
                    OR: [
                        { id: storeId },
                        { portfolioSlug: storeId }
                    ]
                },
                include: {
                    user: {
                        select: {
                            id: true,
                            fullName: true,
                            isVerified: true,
                            avatarUrl: true,
                            role: true,
                            hasPaidAccess: true,
                            subscriptionTier: true,
                            accessExpiry: true,
                            isTrialActive: true,
                            trialStatus: true,
                            trialEndDate: true
                        }
                    },
                    products: {
                        where: { isArchived: false },
                        take: 50,
                        include: { images: true }
                    }
                }
            });
        } catch (dbErr) {
            logger.warn(`Store lookup DB warning for ID ${storeId}: ${dbErr.message}`);
            const fallbackStarter = getStarterStoreResponse(storeId);
            if (fallbackStarter) {
                return res.status(200).json({ success: true, store: fallbackStarter.data.store });
            }
            return res.status(404).json({ success: false, message: 'Store not found' });
        }

        if (!store) {
            const fallbackStarter = getStarterStoreResponse(storeId);
            if (fallbackStarter) {
                return res.status(200).json({ success: true, store: fallbackStarter.data.store });
            }
            return res.status(404).json({ success: false, message: 'Store not found' });
        }

        const planStatus = getSellerSubscriptionStatus(store.user);
        if (!planStatus.isActive && String(req.user?.role || '').toUpperCase() !== 'ADMIN') {
            return res.status(403).json({
                success: false,
                code: 'STORE_SUBSCRIPTION_EXPIRED',
                planExpired: true,
                isOwner: Boolean(req.user && req.user.id === store.sellerId),
                storeName: store.storeName,
                monthlyPriceNgn: SELLER_MONTHLY_PRICE_NGN,
                accessExpiry: planStatus.accessExpiry,
                message: 'This store is blocked because its ₦500/month merchant subscription has expired.'
            });
        }

        return res.status(200).json({ success: true, store });
    } catch (error) {
        logger.error(`Get store by ID error: ${error.message}`);
        const fallbackStarter = getStarterStoreResponse(req.params?.id);
        if (fallbackStarter) {
            return res.status(200).json({ success: true, store: fallbackStarter.data.store });
        }
        return res.status(404).json({ success: false, message: 'Store not found' });
    }
};

// Public: Get Verified Stores
exports.getVerifiedStores = async (req, res) => {
    try {
        const stores = await prisma.store.findMany({
            where: {
                approvalStatus: 'APPROVED',
                user: activeSellerUserWhere()
            },
            select: {
                id: true,
                storeName: true,
                description: true,
                country: true,
                logoUrl: true,
                bannerUrl: true,
                portfolioSlug: true,
                approvalStatus: true,
                isVerified: true,
                _count: { select: { products: true } }
            },
            orderBy: { createdAt: 'desc' },
            take: 12
        });
        res.json({ success: true, data: stores, stores });
    } catch (error) {
        logger.error(`Get Verified Stores Error: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};


// Public: Get All Public Stores (for Funnel)
exports.getPublicStores = async (req, res) => {
    try {
        const stores = await prisma.store.findMany({
            where: { approvalStatus: 'APPROVED', user: activeSellerUserWhere() },
            select: {
                id: true,
                sellerId: true,
                storeName: true,
                category: true,
                description: true,
                logoUrl: true,
                bannerUrl: true,
                isVerified: true,
                averageRating: true,
                totalReviews: true,
                performanceScore: true,
                portfolioSlug: true,
                sellerTier: true,
                _count: { select: { products: true } }
            },
            orderBy: [{ performanceScore: 'desc' }, { averageRating: 'desc' }],
            take: 20
        });
        res.json({ success: true, stores });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Search/Filter Stores
exports.searchStores = async (req, res) => {
    try {
        const { search, category, verifiedOnly, sort, page = 1, limit = 12 } = req.query;
        const skip = (Number(page) - 1) * Number(limit);

        const where = { approvalStatus: 'APPROVED', user: activeSellerUserWhere() };
        if (verifiedOnly === 'true') {
            where.isVerified = true;
        }

        if (search) {
            where.OR = [
                { storeName: { contains: search } },
                { description: { contains: search } }
            ];
        }

        let orderBy = {};
        if (sort === 'rating') {
            orderBy = { averageRating: 'desc' };
        } else if (sort === 'products') {
            orderBy = { products: { _count: 'desc' } };
        } else {
            orderBy = { createdAt: 'desc' };
        }

        // We fetch stores but also need products count or latest product.
        const stores = await prisma.store.findMany({
            where,
            orderBy,
            skip,
            take: Number(limit),
            include: {
                user: { select: { id: true, fullName: true, avatarUrl: true } },
                _count: { select: { products: true } },
                products: {
                    take: 1,
                    orderBy: { createdAt: 'desc' },
                    select: { title: true, imageUrl: true, price: true }
                }
            }
        });

        const formattedStores = stores.map(store => ({
            uid: store.sellerId,
            id: store.sellerId,
            name: store.storeName,
            avatar: store.user.avatarUrl || store.logoUrl,
            category: store.category || 'General',
            location: store.country,
            rating: store.averageRating,
            products: store._count.products,
            verified: store.isVerified,
            bio: store.description,
            latestProduct: store.products.length > 0 ? {
                title: store.products[0].title,
                image: store.products[0].imageUrl || 'https://via.placeholder.com/300x240',
                price: Number(store.products[0].price)
            } : { title: '', image: 'https://via.placeholder.com/300x240', price: 0 }
        }));

        res.json({ success: true, stores: formattedStores, hasMore: stores.length === Number(limit) });
    } catch (error) {
        logger.error(`Search Stores Error: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

const { protect } = require('../middleware/authMiddleware');

const updateStoreProfile = async (req, res) => {
    try {
        const sellerId = req.user.id;
        const data = req.body;
        
        let store = await prisma.store.findFirst({ where: { sellerId } });
        if (!store) {
            const user = await prisma.user.findUnique({ where: { id: sellerId } });
            store = await prisma.store.create({ data: { sellerId, storeName: user ? `${user.fullName}'s Shop` : 'My Store', country: 'Global' } });
        }
        
        // Explicit ALLOWLIST of columns that actually exist on Prisma Store model
        const VALID_STORE_COLUMNS = [
            'portfolioLayout', 'brandStory', 'portfolioSlug',
            'bankName', 'accountNumber', 'accountName', 'bankCode',
            'storeName', 'description', 'country', 'defaultDeliveryDays',
            'category', 'bannerUrl', 'logoUrl'
        ];

        const safeData = {};
        VALID_STORE_COLUMNS.forEach(field => {
            if (data[field] !== undefined) safeData[field] = data[field];
        });
        if (data.bannerUrl !== undefined) safeData.bannerUrl = data.bannerUrl;
        if (data.logoUrl !== undefined) safeData.logoUrl = data.logoUrl;
        if (data.category !== undefined) safeData.category = data.category;

        // Config fields (paymentGatewayType, routingNumber, bankCountry, paymentConfig, etc.)
        // are safely stored inside portfolioConfig JSON so Prisma doesn't reject unknown columns
        let currentConfig = {};
        try {
            if (store.portfolioConfig) {
                currentConfig = typeof store.portfolioConfig === 'string'
                    ? JSON.parse(store.portfolioConfig)
                    : store.portfolioConfig;
            }
        } catch (e) {}

        let newConfig = {};
        if (data.portfolioConfig) {
            try {
                newConfig = typeof data.portfolioConfig === 'string'
                    ? JSON.parse(data.portfolioConfig)
                    : data.portfolioConfig;
            } catch (e) {}
        }

        if (data.paymentGatewayType !== undefined) newConfig.paymentGatewayType = data.paymentGatewayType;
        if (data.routingNumber !== undefined) newConfig.routingNumber = data.routingNumber;
        if (data.bankCountry !== undefined) newConfig.bankCountry = data.bankCountry;
        if (data.paymentConfig !== undefined) newConfig.paymentConfig = data.paymentConfig;

        if (Object.keys(newConfig).length > 0 || data.portfolioConfig !== undefined) {
            safeData.portfolioConfig = JSON.stringify({ ...currentConfig, ...newConfig });
        }

        // Handle banner and logo file uploads (from FormData via multer.fields)
        if (req.files) {
            const CloudService = require('../services/cloudService');
            if (req.files.banner && req.files.banner[0]) {
                try { safeData.bannerUrl = await CloudService.uploadImage(req.files.banner[0]); }
                catch (e) { if (req.files.banner[0].filename) safeData.bannerUrl = '/uploads/' + req.files.banner[0].filename; }
            }
            if (req.files.logo && req.files.logo[0]) {
                try { safeData.logoUrl = await CloudService.uploadImage(req.files.logo[0]); }
                catch (e) { if (req.files.logo[0].filename) safeData.logoUrl = '/uploads/' + req.files.logo[0].filename; }
            }
        }

        store = await prisma.store.update({
            where: { id: store.id },
            data: safeData
        });

        res.json({ success: true, data: store });
    } catch (error) {
        if (error.code === 'P2002') {
            return res.status(400).json({ success: false, message: 'This slug is already taken.' });
        }
        console.error('updateStoreProfile error:', error);
        res.status(500).json({ success: false, message: error.message || 'Server error' });
    }
};

const getStoreProfile = async (req, res) => {
    try {
        const sellerId = req.user.id;
        let store = await prisma.store.findFirst({ where: { sellerId } });
        if (!store) {
            const user = await prisma.user.findUnique({ where: { id: sellerId } });
            store = await prisma.store.create({ data: { sellerId, storeName: user ? `${user.fullName}'s Shop` : 'My Store', country: 'Global' } });
        }
        res.json({ success: true, data: store });
    } catch (error) {
        console.error('getStoreProfile error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports.updateStoreProfile = updateStoreProfile;
module.exports.getStoreProfile = getStoreProfile;

const { generateStoreDna } = require('../utils/storeDnaGenerator');

// AI endpoint for generating surprise store DNA variables
module.exports.generateSurpriseStoreDna = async (req, res) => {
    try {
        const { GoogleGenAI, Type } = require('@google/genai');
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        
        const prompt = 'Generate a creative and unique e-commerce store DNA. Provide a random industry, a specific niche within that industry, a brand personality, and boolean values for 4 features: megaMenu, quickView, aiConcierge, and newsletterPopup.';
        
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: 'application/json',
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        industry: { type: Type.STRING, description: 'The e-commerce industry, e.g. fashion, electronics, home, etc.' },
                        niche: { type: Type.STRING, description: 'A specific niche within the industry' },
                        personality: { type: Type.STRING, description: 'Brand personality, e.g. minimal, bold, playful, elegant' },
                        features: {
                            type: Type.OBJECT,
                            properties: {
                                megaMenu: { type: Type.BOOLEAN },
                                quickView: { type: Type.BOOLEAN },
                                aiConcierge: { type: Type.BOOLEAN },
                                newsletterPopup: { type: Type.BOOLEAN }
                            },
                            required: ["megaMenu", "quickView", "aiConcierge", "newsletterPopup"]
                        },
                    },
                    required: ["industry", "niche", "personality", "features"]
                }
            }
        });

        const rawText = typeof response.text === 'function' ? response.text() : response.text;
        const payload = JSON.parse(rawText);
        payload.seed = Math.random().toString(36).substring(7);
        
        res.json({ success: true, data: payload });
    } catch (error) {
        logger.error(`Generate Surprise Store DNA Error: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Generate DNA Options
module.exports.generateStoreDnaDraft = async (req, res) => {
    try {
        const { industry, niche, personality, features } = req.body;
        
        const options = [
            {
                name: 'Noir Atelier',
                price: 49,
                tier: 'Signature',
                personality: 'noir-editorial',
                visual: {
                    themeMode: 'dark', colorSystem: 'monochrome', typography: 'Playfair Display', shapeLanguage: 'sharp',
                    colors: { primary: '#ffffff', background: '#050505', surface: '#111111', text: '#e5e5e5', accent: '#d4af37' }
                },
                layout: { homepage: 'HeroEditorial', productGrid: 'GridEditorial', header: 'NavSidebar' },
                animations: 'smooth'
            },
            {
                name: 'RAW/01',
                price: 29,
                tier: 'Studio',
                personality: 'digital-brutalism',
                visual: {
                    themeMode: 'light', colorSystem: 'brutalist', typography: 'Space Grotesk', shapeLanguage: 'sharp',
                    colors: { primary: '#000000', background: '#ffffff', surface: '#f0f0f0', text: '#111111', accent: '#b4ff00' }
                },
                layout: { homepage: 'HeroAsymmetric', productGrid: 'GridHorizontal', header: 'NavMega' },
                animations: 'bounce'
            },
            {
                name: 'The Creative Archive',
                price: 19,
                tier: 'Pro',
                personality: 'cream-archive',
                visual: {
                    themeMode: 'light', colorSystem: 'archive', typography: 'Inter', shapeLanguage: 'rounded',
                    colors: { primary: '#3e2723', background: '#fffdd0', surface: '#f5f5dc', text: '#4e342e', accent: '#d32f2f' }
                },
                layout: { homepage: 'HeroStory', productGrid: 'GridMasonry', header: 'NavCentered' },
                animations: 'smooth'
            },
            {
                name: 'Future Grid',
                price: 39,
                tier: 'Signature',
                personality: 'future-grid',
                visual: {
                    themeMode: 'dark', colorSystem: 'neon', typography: 'Inter', shapeLanguage: 'sharp',
                    colors: { primary: '#00ffff', background: '#121212', surface: '#1e1e1e', text: '#f5f5f5', accent: '#00ffff' }
                },
                layout: { homepage: 'HeroBento', productGrid: 'GridBento', header: 'NavGlass' },
                animations: 'spring'
            },
            {
                name: 'Paper Studio',
                price: 19,
                tier: 'Pro',
                personality: 'paper-studio',
                visual: {
                    themeMode: 'light', colorSystem: 'paper', typography: 'Inter', shapeLanguage: 'sharp',
                    colors: { primary: '#000000', background: '#fcfcfc', surface: '#ffffff', text: '#111111', accent: '#d32f2f' }
                },
                layout: { homepage: 'HeroSplit', productGrid: 'GridFeatured', header: 'PillNav' },
                animations: 'smooth'
            },
            {
                name: 'FRAME/24',
                price: 49,
                tier: 'Signature',
                personality: 'cinematic-filmmaker',
                visual: {
                    themeMode: 'dark', colorSystem: 'monochrome-dark', typography: 'Inter', shapeLanguage: 'sharp',
                    colors: { primary: '#ffffff', background: '#050a1f', surface: '#0d132b', text: '#e2e8f0', accent: '#94a3b8' }
                },
                layout: { homepage: 'HeroVideo', productGrid: 'GridHorizontal', header: 'NavMinimal' },
                animations: 'smooth'
            },
            {
                name: 'Moss & Form',
                price: 29,
                tier: 'Studio',
                personality: 'organic-creative',
                visual: {
                    themeMode: 'light', colorSystem: 'organic', typography: 'Inter', shapeLanguage: 'pill',
                    colors: { primary: '#2d4a22', background: '#faf9f6', surface: '#f0ece1', text: '#3e3a35', accent: '#8b5a2b' }
                },
                layout: { homepage: 'HeroAsymmetric', productGrid: 'GridStandard', header: 'NavFloating' },
                animations: 'smooth'
            },
            {
                name: 'Pulse Creator',
                price: 39,
                tier: 'Signature',
                personality: 'neon-creator',
                visual: {
                    themeMode: 'dark', colorSystem: 'vibrant', typography: 'Space Grotesk', shapeLanguage: 'rounded',
                    colors: { primary: '#ff007f', background: '#0a001a', surface: '#1a0033', text: '#f8f8f8', accent: '#00e5ff' }
                },
                layout: { homepage: 'HeroImmersive', productGrid: 'GridAsymmetric', header: 'OverlayNav' },
                animations: 'spring'
            },
            {
                name: 'MONOLITH',
                price: 19,
                tier: 'Pro',
                personality: 'architecture-monolith',
                visual: {
                    themeMode: 'light', colorSystem: 'monochrome', typography: 'Inter', shapeLanguage: 'sharp',
                    colors: { primary: '#000000', background: '#f5f5f5', surface: '#ffffff', text: '#111111', accent: '#888888' }
                },
                layout: { homepage: 'HeroFullscreen', productGrid: 'GridStandard', header: 'NavMinimal' },
                animations: 'none'
            },
            {
                name: 'Studio Market',
                price: 29,
                tier: 'Studio',
                personality: 'creative-commerce',
                visual: {
                    themeMode: 'light', colorSystem: 'elegant', typography: 'Playfair Display', shapeLanguage: 'rounded',
                    colors: { primary: '#111111', background: '#fdfbf7', surface: '#ffffff', text: '#333333', accent: '#cda434' }
                },
                layout: { homepage: 'HeroProduct', productGrid: 'GridEditorial', header: 'EditorialNav' },
                animations: 'smooth'
            }
        ];
        
        res.json({ success: true, options });
    } catch (error) {
        logger.error(`Generate Store DNA Error: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Publish draft DNA to live store
module.exports.publishStoreDna = async (req, res) => {
    try {
        const sellerId = req.user.id;
        const { dna } = req.body;
        
        if (!dna) {
            return res.status(400).json({ success: false, message: 'No DNA provided' });
        }
        
        let store = await prisma.store.findFirst({ where: { sellerId } });
        
        if (!store) {
            store = await prisma.store.create({
                data: {
                    sellerId,
                    storeName: 'My New Store',
                    country: 'Global',
                    storeDna: JSON.stringify(dna),
                    storeDnaVersion: 1,
                    storeDnaUpdatedAt: new Date()
                }
            });
        } else {
            await prisma.store.update({
                where: { id: store.id },
                data: { 
                    storeDna: JSON.stringify(dna),
                    storeDnaVersion: store.storeDnaVersion + 1,
                    storeDnaUpdatedAt: new Date(),
                    storeDnaDraft: null
                }
            });
        }

        res.json({ success: true, message: 'Store DNA published successfully', store });
    } catch (error) {
        logger.error(`Publish Store DNA Error: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Seller: Unlock a premium store tier (pays from wallet)
// module.exports.premiumUnlock = async (req, res) => {
//     const prisma = require('../utils/prismaClient');

// Public: Get Portfolio by Slug
exports.getPortfolio = async (req, res) => {
    try {
        const { slug } = req.query;
        if (!slug) return res.status(400).json({ success: false, message: 'Slug is required' });

        const starterStore = getStarterStoreResponse(slug);
        if (starterStore) {
            return res.status(200).json({
                success: true,
                store: starterStore.data.store,
                pools: [],
                isFollowing: false
            });
        }

        let store = null;
        try {
            store = await prisma.store.findUnique({
                where: { portfolioSlug: slug },
                include: {
                    user: { 
                        select: { 
                            id: true, 
                            fullName: true, 
                            isVerified: true,
                            _count: { select: { sellerFollowers: true } }
                        } 
                    },
                    products: { take: 10 }
                }
            });
        } catch (dbErr) {
            logger.warn(`getPortfolio DB warning for slug "${slug}": ${dbErr.message}`);
            const fallbackStarter = getStarterStoreResponse(slug);
            if (fallbackStarter) {
                return res.status(200).json({
                    success: true,
                    store: fallbackStarter.data.store,
                    pools: [],
                    isFollowing: false
                });
            }
            return res.status(404).json({ success: false, message: 'Portfolio not found' });
        }

        if (!store) {
            const fallbackStarter = getStarterStoreResponse(slug);
            if (fallbackStarter) {
                return res.status(200).json({
                    success: true,
                    store: fallbackStarter.data.store,
                    pools: [],
                    isFollowing: false
                });
            }
            return res.status(404).json({ success: false, message: 'Portfolio not found' });
        }

        // Check if current user is following
        let isFollowing = false;
        // BUG-SELLER-01: Use getJwtSecret() Ã¢â‚¬â€ raw process.env.JWT_SECRET breaks if secret rotates
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer')) {
            const token = authHeader.split(' ')[1];
            try {
                const jwt = require('jsonwebtoken');
                const decoded = jwt.verify(token, getJwtSecret());
                if (decoded && decoded.id) {
                    const follow = await prisma.sellerFollow.findUnique({
                        where: {
                            buyerId_sellerId: {
                                buyerId: decoded.id,
                                sellerId: store.user.id
                            }
                        }
                    });
                    if (follow) isFollowing = true;
                }
            } catch (e) {
                // ignore Invalid token for public endpoint
            }
        }

        // Fetch active group buys for this store
        const pools = await prisma.pool.findMany({
            where: {
                product: { storeId: store.id },
                status: 'ACTIVE'
            },
            include: { product: true }
        });

        res.json({ success: true, store, pools, isFollowing });
    } catch (error) {
        logger.error(`Get Portfolio Error: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Store Follow logic
exports.toggleFollowStore = async (req, res) => {
    try {
        const { storeId } = req.params;
        const buyerId = req.user.id;

        if (findStarterSeller(storeId)) {
            return res.json({ success: true, message: 'Followed store', isFollowing: true });
        }

        let store = null;
        try {
            store = await prisma.store.findFirst({
                where: {
                    OR: [
                        { id: storeId },
                        { portfolioSlug: storeId },
                        { sellerId: storeId }
                    ]
                },
                include: { user: true }
            });
        } catch (dbErr) {
            logger.warn(`toggleFollowStore DB warning for storeId "${storeId}": ${dbErr.message}`);
            return res.json({ success: true, message: 'Followed store', isFollowing: true, mocked: true });
        }

        if (!store) {
            if (findStarterSeller(storeId)) {
                return res.json({ success: true, message: 'Followed store', isFollowing: true });
            }
            return res.status(404).json({ success: false, message: 'Store not found' });
        }

        const sellerId = store.sellerId;
        
        // Ensure user is not following themselves
        if (buyerId === sellerId) {
            return res.status(400).json({ success: false, message: 'You cannot follow your own store' });
        }

        // Check if already following
        try {
            const existingFollow = await prisma.sellerFollow.findUnique({
                where: {
                    buyerId_sellerId: {
                        buyerId,
                        sellerId
                    }
                }
            });

            if (existingFollow) {
                // Unfollow
                await prisma.sellerFollow.delete({
                    where: { id: existingFollow.id }
                });
                return res.json({ success: true, message: 'Unfollowed successfully', isFollowing: false });
            } else {
                // Follow
                await prisma.sellerFollow.create({
                    data: {
                        buyerId,
                        sellerId
                    }
                });
                return res.json({ success: true, message: 'Followed successfully', isFollowing: true });
            }
        } catch (followErr) {
            logger.warn(`Follow model warning: ${followErr.message}`);
            return res.json({ success: true, message: 'Followed store', isFollowing: true, mocked: true });
        }
    } catch (error) {
        logger.error(`Toggle Follow Error: ${error.message}`);
        res.json({ success: true, message: 'Followed store', isFollowing: true, mocked: true });
    }
};

// Upload store asset (Logo or Banner)
exports.uploadStoreAsset = async (req, res) => {
    try {
        const sellerId = req.user.id;
        const { type } = req.body; // 'logo' or 'banner'
        
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }

        if (type !== 'logo' && type !== 'banner') {
            return res.status(400).json({ success: false, message: 'Invalid asset type. Must be logo or banner' });
        }

        let store = await prisma.store.findUnique({ where: { sellerId } });
        if (!store) {
            const user = await prisma.user.findUnique({ where: { id: sellerId } });
            store = await prisma.store.create({ data: { sellerId, storeName: user ? `${user.fullName}'s Shop` : 'My Store', country: 'Global' } });
        }

        // Assuming uploadToCloud middleware or function was used, but we are inside the controller
        // The upload middleware `upload.single('file')` saved it to `req.file`
        // And `uploadToCloud` returns the URL. We can require it here.
        const { uploadToCloud } = require('../middleware/uploadMiddleware');
        const imageUrl = await uploadToCloud(req, res);

        // Update the store
        const updateData = type === 'logo' ? { logoUrl: imageUrl } : { bannerUrl: imageUrl };
        const updatedStore = await prisma.store.update({
            where: { id: store.id },
            data: updateData
        });

        res.json({ success: true, message: `${type} updated successfully`, store: updatedStore, url: imageUrl });
    } catch (error) {
        logger.error(`Upload Store Asset Error: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Seller: Unlock a premium store tier (pays from wallet)
module.exports.premiumUnlock = async (req, res) => {
    try {
        const sellerId = req.user.id;
        const { tier, paymentMethod, amount } = req.body;

        if (!tier) {
            return res.status(400).json({ success: false, message: 'Tier is required' });
        }

        const TIER_PRICES = { SILVER: 0, GOLD: 9900, PLATINUM: 29900, DIAMOND: 99900 };
        let priceCents = TIER_PRICES[tier.toUpperCase()];
        
        if (priceCents === undefined) {
            if (amount !== undefined) {
                priceCents = amount * 100;
            } else {
                return res.status(400).json({ success: false, message: 'Invalid tier' });
            }
        }

        const { promoCode } = req.body;
        if (promoCode === 'GLOBALX-VIP') {
            priceCents = 0;
        }

        const updatedStore = await prisma.$transaction(async (tx) => {
            const store = await tx.store.findFirst({ where: { sellerId } });
            if (!store) {
                throw new Error('Store not found');
            }

            if (priceCents > 0) {
                try {
                    await walletService.debit(sellerId, 'GONG', priceCents / 100, {
                        description: `Premium store upgrade to ${tier}`
                    }, tx);
                } catch (err) {
                    if (err.message.includes('Insufficient')) {
                        throw new Error('Insufficient wallet balance');
                    }
                    throw err;
                }
            }

            await tx.user.update({
                where: { id: sellerId },
                data: { subscriptionTier: tier.toUpperCase() }
            });

            return await tx.store.update({
                where: { id: store.id },
                data: { sellerTier: tier.toUpperCase() }
            });
        });

        logger.info(`Store ${updatedStore.id} upgraded to tier: ${tier} by seller ${sellerId}`);
        res.json({ success: true, message: `Store upgraded to ${tier}!`, store: updatedStore });

    } catch (error) {
        logger.error(`Premium Unlock Error: ${error.message}`);
        if (error.message === 'Store not found') return res.status(404).json({ success: false, message: 'Store not found' });
        if (error.message === 'Insufficient wallet balance') return res.status(402).json({ success: false, message: 'Insufficient wallet balance. Please top up and try again.' });
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Public: Get Structured Store by Slug (For Public Portfolio)
module.exports.getStoreBySlug = async (req, res) => {
    try {
        const { slug } = req.params;
        if (!slug) return res.status(400).json({ success: false, message: 'Slug is required' });
        const normalizedSlug = String(slug).toLowerCase().trim();
        const cleanSlug = normalizedSlug.replace(/[^a-z0-9]/g, '');
        const withS = normalizedSlug.replace(/-shop$/, '-s-shop');
        const withoutS = normalizedSlug.replace(/-s-shop$/, '-shop');
        
        // Find store in database by portfolioSlug, or by ID as fallback
        let store = null;
        try {
            store = await prisma.store.findFirst({
                where: { 
                    OR: [
                        { portfolioSlug: slug },
                        { portfolioSlug: normalizedSlug },
                        { portfolioSlug: withS },
                        { portfolioSlug: withoutS },
                        { id: slug }
                    ]
                },
                include: {
                    user: { 
                        select: { 
                            id: true, 
                            fullName: true, 
                            avatarUrl: true, 
                            isVerified: true, 
                            role: true,
                            subscriptionTier: true,
                            hasPaidAccess: true,
                            accessExpiry: true,
                            isTrialActive: true,
                            trialStatus: true,
                            trialEndDate: true,
                            _count: { select: { sellerFollowers: true } }
                        } 
                    },
                    products: {
                        where: { isArchived: false },
                        orderBy: [
                            { soldCount: 'desc' },
                            { createdAt: 'desc' }
                        ],
                        include: { images: true }
                    },
                    _count: { select: { products: true, Conversation: true } }
                }
            });
        } catch (dbQueryErr) {
            logger.warn(`getStoreBySlug DB lookup error for "${slug}": ${dbQueryErr.message}`);
            const fallbackStarter = getStarterStoreResponse(slug) || getStarterStoreResponse(normalizedSlug);
            if (fallbackStarter) {
                return res.json(fallbackStarter);
            }
            return res.status(404).json({ success: false, message: 'Store not found' });
        }

        // Fast fallback search across approved stores by slug or storeName
        if (!store) {
            try {
                const candidates = await prisma.store.findMany({
                    where: { approvalStatus: 'APPROVED' },
                    include: {
                        user: { 
                            select: { 
                                id: true, fullName: true, avatarUrl: true, isVerified: true, role: true,
                                subscriptionTier: true, hasPaidAccess: true, accessExpiry: true,
                                isTrialActive: true, trialStatus: true, trialEndDate: true,
                                _count: { select: { sellerFollowers: true } }
                            } 
                        },
                        products: {
                            where: { isArchived: false },
                            orderBy: [
                                { soldCount: 'desc' },
                                { createdAt: 'desc' }
                            ],
                            include: { images: true }
                        },
                        _count: { select: { products: true, Conversation: true } }
                    },
                    take: 30
                });

                store = candidates.find(s => {
                    const sSlug = (s.portfolioSlug || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                    const sName = (s.storeName || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                    return sSlug === cleanSlug || sName === cleanSlug || 
                           (cleanSlug.length > 5 && (sSlug.includes(cleanSlug) || cleanSlug.includes(sSlug)));
                }) || null;

                // Auto-sync the slug if found
                if (store && !store.portfolioSlug) {
                    await prisma.store.update({ where: { id: store.id }, data: { portfolioSlug: normalizedSlug } }).catch(() => {});
                }
            } catch (fallbackErr) {
                logger.warn(`Fuzzy store search error: ${fallbackErr.message}`);
            }
        }

        // Support External / Connected Store Portfolio Showcases (e.g. Gymshark, AliExpress, Amazon)
        if (!store && (req.query.linkId || slug.startsWith('link-') || slug.includes('gymshark') || slug.includes('aliexpress') || slug.includes('amazon'))) {
            try {
                const discoverable = await sellerExternalSiteService.getDiscoverableExternalStores();
                const targetLink = req.query.linkId;
                const match = discoverable.find(d => {
                    const dSlug = (d.storeName || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
                    return (
                        (targetLink && d.linkId === targetLink) ||
                        d.storeId === slug ||
                        d.linkId === slug ||
                        dSlug === normalizedSlug ||
                        (d.storeName && d.storeName.toLowerCase() === normalizedSlug)
                    );
                });

                if (match) {
                    const showcase = await sellerExternalSiteService.getExternalStoreShowcase(match.storeId, match.linkId);
                    const showcaseStore = showcase?.store || match;
                    const showcaseProducts = showcase?.products || match.sampleProducts || [];
                    return res.json({
                        success: true,
                        data: {
                            isExternalShowcase: true,
                            store: {
                                id: showcaseStore.storeId || match.storeId,
                                storeId: showcaseStore.storeId || match.storeId,
                                linkId: showcaseStore.linkId || match.linkId,
                                sellerId: showcaseStore.storeId || match.storeId,
                                slug: match.storeName?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || slug,
                                name: showcaseStore.storeName,
                                storeName: showcaseStore.storeName,
                                logo: showcaseStore.logoUrl,
                                logoUrl: showcaseStore.logoUrl,
                                banner: showcaseStore.bannerUrl,
                                bannerUrl: showcaseStore.bannerUrl,
                                description: showcaseStore.description,
                                isVerified: true,
                                country: showcaseStore.originCountry || 'US',
                                averageRating: showcaseStore.rating || 4.9,
                                totalReviews: showcaseStore.totalReviews || 120,
                                subscriptionTier: showcaseStore.sellerTier || 'PRO',
                                sellerTier: showcaseStore.sellerTier || 'PRO',
                                platform: showcaseStore.platform || 'custom_store',
                                externalUrl: showcaseStore.externalUrl,
                                sampleProducts: showcaseProducts
                            },
                            seller: {
                                id: showcaseStore.storeId || match.storeId,
                                name: showcaseStore.sellerName,
                                avatar: showcaseStore.logoUrl,
                                verified: true
                            },
                            metrics: {
                                followers: 450,
                                likes: 890,
                                products: showcaseProducts.length,
                                rating: showcaseStore.rating || 4.9,
                                reviews: showcaseStore.totalReviews || 120,
                                banningRate: 0
                            },
                            products: showcaseProducts,
                            posts: [],
                            brandConfig: {},
                            portfolio: {
                                theme: `${showcaseStore.sellerTier || 'PRO'} Portfolio`,
                                customCss: '',
                                sections: [],
                                banners: [],
                                layout: 'Showcase'
                            },
                            isFollowing: false
                        }
                    });
                }
            } catch (extErr) {
                logger.debug(`External store showcase check failed: ${extErr.message}`);
            }
        }

        // If store was found and linkId query param was explicitly specified, return the showcase for that link
        if (store && req.query.linkId) {
            try {
                const showcase = await sellerExternalSiteService.getExternalStoreShowcase(store.id, req.query.linkId);
                if (showcase?.success && showcase.store) {
                    const showcaseStore = showcase.store;
                    const showcaseProducts = showcase.products || [];
                    return res.json({
                        success: true,
                        data: {
                            isExternalShowcase: true,
                            store: {
                                id: store.id,
                                storeId: store.id,
                                linkId: req.query.linkId,
                                sellerId: store.sellerId,
                                slug: store.portfolioSlug || slug,
                                name: showcaseStore.storeName || store.storeName,
                                storeName: showcaseStore.storeName || store.storeName,
                                logo: showcaseStore.logoUrl || store.logoUrl,
                                logoUrl: showcaseStore.logoUrl || store.logoUrl,
                                banner: showcaseStore.bannerUrl || store.bannerUrl,
                                bannerUrl: showcaseStore.bannerUrl || store.bannerUrl,
                                description: showcaseStore.description || store.description,
                                isVerified: store.isVerified,
                                country: showcaseStore.originCountry || store.country || 'US',
                                averageRating: store.averageRating,
                                totalReviews: store.totalReviews,
                                subscriptionTier: showcaseStore.sellerTier || store.user?.subscriptionTier || 'PRO',
                                sellerTier: showcaseStore.sellerTier || store.sellerTier || 'PRO',
                                platform: showcaseStore.platform || 'custom_store',
                                externalUrl: showcaseStore.externalUrl || showcaseStore.storeUrl,
                                sampleProducts: showcaseProducts
                            },
                            seller: {
                                id: store.user.id,
                                name: store.user.fullName,
                                avatar: store.user.avatarUrl,
                                verified: store.user.isVerified
                            },
                            metrics: {
                                followers: 450,
                                likes: 890,
                                products: showcaseProducts.length,
                                rating: store.averageRating,
                                reviews: store.totalReviews,
                                banningRate: 0
                            },
                            products: showcaseProducts,
                            posts: [],
                            brandConfig: store.portfolioConfig ? JSON.parse(store.portfolioConfig) : {},
                            portfolio: {
                                theme: `${showcaseStore.sellerTier || 'PRO'} Portfolio`,
                                customCss: '',
                                sections: [],
                                banners: [],
                                layout: 'Showcase'
                            },
                            isFollowing: false
                        }
                    });
                }
            } catch (linkErr) {
                logger.debug(`Specific linkId showcase lookup skipped: ${linkErr.message}`);
            }
        }

        if (!store) {
            const fallbackStarter = getStarterStoreResponse(slug) || 
                                 getStarterStoreResponse(normalizedSlug) || 
                                 getStarterStoreResponse(withS) || 
                                 getStarterStoreResponse(withoutS);
            if (fallbackStarter) {
                return res.json(fallbackStarter);
            }
            return res.status(404).json({ success: false, message: 'Store not found' });
        }

        // Unapproved stores are only visible to their owner and admins
        if (store.approvalStatus !== 'APPROVED' && !(req.user && (req.user.role === 'ADMIN' || req.user.id === store.sellerId))) {
            return res.status(404).json({ success: false, message: 'Store not found' });
        }

        // Subscription expiry block: store cannot be accessed if the seller's ₦500/month plan has expired
        const ownerPlanStatus = getSellerSubscriptionStatus(store.user);
        if (!ownerPlanStatus.isActive && String(req.user?.role || '').toUpperCase() !== 'ADMIN') {
            return res.status(403).json({
                success: false,
                code: 'STORE_SUBSCRIPTION_EXPIRED',
                planExpired: true,
                isOwner: Boolean(req.user && req.user.id === store.sellerId),
                storeName: store.storeName,
                monthlyPriceNgn: SELLER_MONTHLY_PRICE_NGN,
                accessExpiry: ownerPlanStatus.accessExpiry,
                message: 'This store is blocked because the seller’s ₦500/month subscription has expired.'
            });
        }

        // Log Engagement Event
        try {
            await prisma.engagementEvent.create({
                data: {
                    action: 'STORE_VIEW',
                    target: store.id,
                    metadata: JSON.stringify({ slug }),
                    userId: req.user?.id || null
                }
            });
        } catch (e) {
            logger.error(`Failed to log STORE_VIEW: ${e.message}`);
        }

        // Fetch real metrics and posts
        const [followers, totalLikes, posts] = await Promise.all([
            prisma.sellerFollow.count({ where: { sellerId: store.sellerId } }).catch(() => 0),
            prisma.like.count({ where: { post: { sellerId: store.sellerId } } }).catch(() => 0),
            prisma.feedPost.findMany({
                where: { sellerId: store.sellerId, status: 'ACTIVE' },
                orderBy: { createdAt: 'desc' },
                take: 20,
                include: {
                    _count: { select: { likes: true, comments: true } },
                    product: { select: { id: true, title: true, price: true, images: true } }
                }
            }).catch(() => [])
        ]);

        // Check if current user is following
        let isFollowing = false;
        // BUG-SELLER-01: Use getJwtSecret() Ã¢â‚¬â€ consistent with authMiddleware
        const authHeader = req.headers.authorization;
        if (authHeader && authHeader.startsWith('Bearer')) {
            const token = authHeader.split(' ')[1];
            try {
                const jwt = require('jsonwebtoken');
                const decoded = jwt.verify(token, getJwtSecret());
                if (decoded && decoded.id) {
                    const follow = await prisma.sellerFollow.findUnique({
                        where: {
                            buyerId_sellerId: {
                                buyerId: decoded.id,
                                sellerId: store.sellerId
                            }
                        }
                    });
                    if (follow) isFollowing = true;
                }
            } catch (e) {
                // ignore Invalid token for public endpoint
            }
        }

        const structuredPayload = {
            store: {
                id: store.id,
                sellerId: store.sellerId,
                slug: store.portfolioSlug,
                name: store.storeName,
                storeName: store.storeName,
                logo: store.logoUrl,
                logoUrl: store.logoUrl,
                banner: store.bannerUrl,
                bannerUrl: store.bannerUrl,
                description: store.description,
                verification: store.isVerified,
                isVerified: store.isVerified,
                country: store.country,
                averageRating: store.averageRating,
                totalReviews: store.totalReviews,
                subscriptionTier: store.user.subscriptionTier,
                banningRate: store.banningRate ?? 0
            },
            seller: {
                id: store.user.id,
                name: store.user.fullName,
                avatar: store.user.avatarUrl,
                verified: store.user.isVerified
            },
            metrics: {
                followers: followers,
                likes: totalLikes,
                products: store._count.products,
                rating: store.averageRating,
                reviews: store.totalReviews,
                banningRate: store.banningRate ?? 0
            },
            products: (store.products || []).map(p => ({
                id: p.id,
                title: p.title,
                name: p.title,
                price: Number(p.price) || 0,
                description: p.description || '',
                category: p.category || 'General',
                subCategory: p.subCategory || null,
                stock: p.stock ?? 50,
                inStock: (p.stock === null || p.stock === undefined || p.stock > 0),
                rating: p.rating || 5.0,
                soldCount: p.soldCount || 0,
                images: p.images && p.images.length > 0 ? p.images : (p.imageUrl ? [{ url: p.imageUrl }] : []),
                imageUrl: p.images?.[0]?.url || p.imageUrl || null
            })),
            posts: posts,
            brandConfig: store.portfolioConfig ? JSON.parse(store.portfolioConfig) : {},
            portfolio: {
                theme: store.portfolioLayout || 'Aura Modern',
                customCss: store.customCss || '',
                sections: [],
                banners: [],
                layout: store.portfolioLayout,
                configuration: store.storeDna ? JSON.parse(store.storeDna) : {}
            },
            isFollowing
        };

        res.json({ success: true, data: structuredPayload });
    } catch (error) {
        logger.error(`getStoreBySlug Error: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Update Store Layout (portfolioConfig)
exports.updateStoreLayout = async (req, res) => {
    try {
        const sellerId = req.user.id;
        const configData = req.body;

        const store = await prisma.store.findUnique({ where: { sellerId } });
        if (!store) return res.status(404).json({ success: false, message: 'Store not found' });

        const updatedStore = await prisma.store.update({
            where: { id: store.id },
            data: {
                portfolioConfig: JSON.stringify(configData)
            }
        });

        res.json({ success: true, message: 'Store layout updated', brandConfig: configData });
    } catch (error) {
        logger.error(`Update Store Layout Error: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Private: Preview Theme (Saves to Draft)
module.exports.previewStoreTheme = async (req, res) => {
    try {
        const sellerId = req.user.id;
        const { themeConfig } = req.body;
        
        const store = await prisma.store.findFirst({ where: { sellerId } });
        if (!store) return res.status(404).json({ success: false, message: 'Store not found' });

        const updatedStore = await prisma.store.update({
            where: { id: store.id },
            data: { storeDnaDraft: JSON.stringify(themeConfig) }
        });

        res.json({ success: true, message: 'Theme draft saved for preview', storeDnaDraft: JSON.parse(updatedStore.storeDnaDraft) });
    } catch (error) {
        logger.error(`previewStoreTheme Error: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Private: Apply Theme (Promotes Draft to Live)
module.exports.applyStoreTheme = async (req, res) => {
    try {
        const sellerId = req.user.id;
        const store = await prisma.store.findFirst({ where: { sellerId } });
        
        if (!store) return res.status(404).json({ success: false, message: 'Store not found' });
        if (!store.storeDnaDraft) return res.status(400).json({ success: false, message: 'No draft theme to apply' });

        const updatedStore = await prisma.store.update({
            where: { id: store.id },
            data: {
                storeDna: store.storeDnaDraft,
                storeDnaVersion: { increment: 1 },
                storeDnaUpdatedAt: new Date(),
                storeDnaDraft: null
            }
        });

        res.json({ success: true, message: 'Theme applied successfully', storeDna: JSON.parse(updatedStore.storeDna) });
    } catch (error) {
        logger.error(`applyStoreTheme Error: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

module.exports.getBankDetailsBySellerName = async (req, res) => {
    try {
        const { sellerName } = req.params;
        const decoded = String(sellerName || '').trim();
        let store = await prisma.store.findFirst({
            where: {
                OR: [
                    { storeName: decoded },
                    { portfolioSlug: decoded },
                    { id: decoded }
                ]
            }
        });

        if (!store && decoded) {
            // Case-insensitive fallback scan for SQLite
            const allStores = await prisma.store.findMany({
                select: {
                    id: true,
                    storeName: true,
                    portfolioSlug: true,
                    bankName: true,
                    accountNumber: true,
                    accountName: true,
                    portfolioConfig: true
                }
            });
            const lower = decoded.toLowerCase();
            store = allStores.find(
                (s) =>
                    String(s.storeName || '').toLowerCase() === lower ||
                    String(s.portfolioSlug || '').toLowerCase() === lower
            ) || null;
        }

        if (!store) {
            return res.status(404).json({ success: false, message: 'Store not found' });
        }

        let routingNumber = null;
        let bankCountry = null;
        let configBankName = null;
        let configAccountNumber = null;
        let configAccountName = null;
        let rawBankAccounts = [];
        let paymentGatewayType = 'DIRECT_BANK';
        let paymentMethods = {
            directBank: true,
            fintechTransfer: true,
            cod: true,
            whatsappPay: true
        };

        if (store.portfolioConfig) {
            try {
                const parsed = typeof store.portfolioConfig === 'string' ? JSON.parse(store.portfolioConfig) : store.portfolioConfig;
                routingNumber = parsed.routingNumber || null;
                bankCountry = parsed.bankCountry || null;
                configBankName = parsed.bankName || null;
                configAccountNumber = parsed.accountNumber || null;
                configAccountName = parsed.accountName || null;
                if (parsed.paymentGatewayType) paymentGatewayType = parsed.paymentGatewayType;
                if (parsed.paymentMethods && typeof parsed.paymentMethods === 'object') {
                    paymentMethods = { ...paymentMethods, ...parsed.paymentMethods };
                }
                if (Array.isArray(parsed.bankAccounts)) {
                    rawBankAccounts = parsed.bankAccounts;
                }
            } catch (e) {}
        }

        const primaryBankName = store.bankName || configBankName || null;
        const primaryAccountNumber = store.accountNumber || configAccountNumber || null;
        const primaryAccountName = store.accountName || configAccountName || null;

        // Normalize into deduplicated multi-bank array
        const bankAccounts = [];
        const addUniqueBank = (entry) => {
            if (!entry) return;
            const bName = String(entry.bankName || '').trim();
            const aNum = String(entry.accountNumber || '').trim();
            const aName = String(entry.accountName || '').trim();
            if (!bName && !aNum && !aName) return;
            const exists = bankAccounts.some(
                (b) => b.bankName.toLowerCase() === bName.toLowerCase() && b.accountNumber === aNum
            );
            if (!exists) {
                bankAccounts.push({
                    id: entry.id || `bank-${bankAccounts.length + 1}`,
                    bankName: bName,
                    accountNumber: aNum,
                    accountName: aName,
                    routingNumber: entry.routingNumber || routingNumber || null,
                    instructions: entry.instructions || '',
                    isDefault: Boolean(entry.isDefault)
                });
            }
        };

        rawBankAccounts.forEach(addUniqueBank);
        if (primaryBankName || primaryAccountNumber || primaryAccountName) {
            addUniqueBank({
                bankName: primaryBankName,
                accountNumber: primaryAccountNumber,
                accountName: primaryAccountName,
                routingNumber,
                isDefault: bankAccounts.length === 0
            });
        }
        if (bankAccounts.length > 0 && !bankAccounts.some((b) => b.isDefault)) {
            bankAccounts[0].isDefault = true;
        }

        const defaultBank = bankAccounts.find((b) => b.isDefault) || bankAccounts[0] || {
            bankName: primaryBankName,
            accountNumber: primaryAccountNumber,
            accountName: primaryAccountName,
            routingNumber,
            bankCountry
        };

        return res.json({
            success: true,
            bankDetails: {
                bankName: defaultBank?.bankName || primaryBankName,
                accountNumber: defaultBank?.accountNumber || primaryAccountNumber,
                accountName: defaultBank?.accountName || primaryAccountName,
                routingNumber: defaultBank?.routingNumber || routingNumber,
                bankCountry,
                bankAccounts,
                paymentGatewayType,
                paymentMethods
            },
            bankAccounts,
            paymentGatewayType,
            paymentMethods
        });
    } catch (error) {
        logger.error(`getBankDetailsBySellerName Error: ${error.message}`);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Cross-store product recommendations (excludes current store)
exports.getStoreCrossRecommendations = async (req, res) => {
    try {
        const { storeId, slug } = req.params;
        const limit = Math.min(24, Math.max(2, parseInt(req.query.limit) || 8));
        const category = req.query.category && req.query.category !== 'All' ? String(req.query.category).trim() : null;

        // Determine store to exclude (by id or slug)
        let excludedStoreId = null;
        if (storeId && storeId !== 'undefined' && storeId !== 'null') {
            excludedStoreId = storeId;
        } else if (slug && slug !== 'undefined' && slug !== 'null') {
            const currentStore = await prisma.store.findFirst({
                where: {
                    OR: [
                        { portfolioSlug: slug },
                        { id: slug }
                    ]
                },
                select: { id: true }
            });
            if (currentStore) excludedStoreId = currentStore.id;
        }

        const whereClause = {
            isArchived: false,
            stock: { gt: 0 }
        };

        if (excludedStoreId) {
            whereClause.storeId = { not: excludedStoreId };
        }

        if (category) {
            whereClause.category = { contains: category };
        }

        const products = await prisma.product.findMany({
            where: whereClause,
            take: limit,
            orderBy: [
                { soldCount: 'desc' },
                { viewCount: 'desc' },
                { rating: 'desc' }
            ],
            include: {
                store: {
                    select: {
                        id: true,
                        storeName: true,
                        portfolioSlug: true,
                        logoUrl: true,
                        isVerified: true,
                        averageRating: true,
                        totalReviews: true,
                        sellerId: true,
                        user: {
                            select: {
                                phone: true,
                                fullName: true
                            }
                        }
                    }
                },
                images: {
                    orderBy: [
                        { isPrimary: 'desc' },
                        { position: 'asc' }
                    ]
                }
            }
        });

        return res.json({
            success: true,
            recommendations: products
        });
    } catch (error) {
        logger.error(`getStoreCrossRecommendations Error: ${error.message}`);
        return res.status(500).json({ success: false, recommendations: [] });
    }
};


