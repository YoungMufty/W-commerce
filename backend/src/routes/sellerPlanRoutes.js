const express = require('express');
const router = express.Router();
const prisma = require('../utils/prismaClient');
const { protect, authorize } = require('../middleware/authMiddleware');
const logger = require('../utils/logger');
const paystackService = require('../services/paystackService');
const { SELLER_MONTHLY_PRICE_NGN, SELLER_PLAN_DURATION_DAYS } = require('../utils/sellerPlanStatus');

/**
 * GET /api/seller-plans
 * Fetch active seller subscription plans (₦500 / month OpenSlug Merchant Pass)
 */
router.get('/', async (req, res) => {
    try {
        let monthlyPlan = await prisma.sellerPlan.findFirst({
            where: { name: 'Monthly', isActive: true }
        });

        if (!monthlyPlan) {
            monthlyPlan = await prisma.sellerPlan.create({
                data: {
                    name: 'Monthly',
                    displayName: 'OpenSlug Merchant Monthly Plan',
                    monthlyPriceGong: SELLER_MONTHLY_PRICE_NGN,
                    isActive: true
                }
            }).catch(() => null);
        } else if (Number(monthlyPlan.monthlyPriceGong) !== SELLER_MONTHLY_PRICE_NGN) {
            monthlyPlan = await prisma.sellerPlan.update({
                where: { id: monthlyPlan.id },
                data: {
                    displayName: 'OpenSlug Merchant Monthly Plan',
                    monthlyPriceGong: SELLER_MONTHLY_PRICE_NGN
                }
            }).catch(() => monthlyPlan);
        }

        const plans = monthlyPlan
            ? [monthlyPlan]
            : [{ id: 'monthly-500', name: 'Monthly', displayName: 'OpenSlug Merchant Monthly Plan', monthlyPriceGong: SELLER_MONTHLY_PRICE_NGN, isActive: true }];

        res.json({ success: true, plans, monthlyPriceNgn: SELLER_MONTHLY_PRICE_NGN, durationDays: SELLER_PLAN_DURATION_DAYS });
    } catch (error) {
        logger.error(`Get Seller Plans Error: ${error.message}`);
        res.status(500).json({ success: false, message: 'Failed to fetch seller plans' });
    }
});

/**
 * POST /api/seller-plans/initiate-payment
 * Initiate ₦500/month seller subscription payment via Paystack
 */
router.post('/initiate-payment', protect, authorize('SELLER', 'PENDING', 'BUYER', 'COURIER', 'ADMIN'), async (req, res) => {
    try {
        const { planId, planName = 'MONTHLY', callback_url } = req.body;

        let plan = null;
        if (planId && planId !== 'monthly-500') {
            plan = await prisma.sellerPlan.findUnique({ where: { id: planId } }).catch(() => null);
        }
        if (!plan) {
            plan = await prisma.sellerPlan.findFirst({ where: { name: 'Monthly' } }).catch(() => null);
        }
        if (!plan) {
            plan = await prisma.sellerPlan.create({
                data: {
                    name: 'Monthly',
                    displayName: 'OpenSlug Merchant Monthly Plan',
                    monthlyPriceGong: SELLER_MONTHLY_PRICE_NGN,
                    isActive: true,
                }
            });
        }

        let store = await prisma.store.findUnique({
            where: { sellerId: req.user.id }
        });

        if (!store) {
            store = await prisma.store.create({
                data: {
                    sellerId: req.user.id,
                    storeName: `${req.user.fullName || 'User'}'s Store`,
                    description: 'OpenSlug verified storefront.',
                    country: 'Nigeria'
                }
            });
        }

        const price = SELLER_MONTHLY_PRICE_NGN;
        const selectedPlanName = String(planName || 'MONTHLY').toUpperCase();
        const reference = `SELLER_SUB_${selectedPlanName}_${store.id.slice(0, 8)}_${Date.now()}`;
        const finalCallbackUrl = callback_url || `${process.env.FRONTEND_URL || process.env.CLIENT_URL || 'http://localhost:5173'}/seller/subscription`;

        const paystackResult = await paystackService.initializeTransaction({
            email: req.user.email,
            amount: price,
            currency: 'NGN',
            reference,
            metadata: {
                type: 'SELLER_SUBSCRIPTION',
                sellerId: req.user.id,
                storeId: store.id,
                planId: plan.id,
                planName: 'MONTHLY',
                amountNgn: price
            },
            callback_url: finalCallbackUrl
        });

        res.json({
            success: true,
            authorization_url: paystackResult.authorizationUrl,
            reference: paystackResult.reference,
            amount: price,
            currency: 'NGN'
        });
    } catch (error) {
        logger.error(`Initiate Payment Error: ${error.message}`);
        res.status(500).json({ success: false, message: error.message || 'Failed to initiate payment' });
    }
});

/**
 * GET /api/seller-plans/verify-payment/:reference
 * Verify Paystack payment and update seller subscription
 */
router.get('/verify-payment/:reference', protect, authorize('SELLER', 'PENDING', 'BUYER', 'COURIER', 'ADMIN'), async (req, res) => {
    try {
        const { reference } = req.params;

        let store = await prisma.store.findUnique({
            where: { sellerId: req.user.id }
        });

        if (!store) {
            store = await prisma.store.create({
                data: {
                    sellerId: req.user.id,
                    storeName: `${req.user.fullName || 'User'}'s Store`,
                    description: 'Global marketplace merchant.',
                    country: 'USA'
                }
            });
        }

        let isSuccess = false;
        const planTier = 'MONTHLY';

        if (!reference) {
            return res.status(400).json({ success: false, message: 'Payment reference is required.' });
        }

        try {
            const verification = await paystackService.verifyTransaction(reference);
            isSuccess = verification.status === 'success' || verification.status === true;
        } catch (err) {
            logger.warn(`Paystack verify error for ${reference}: ${err.message}`);
            isSuccess = false;
        }

        if (isSuccess) {
            const plans = await prisma.sellerPlan.findMany();
            const plan = plans.find(p => p.name.toLowerCase() === 'monthly') || plans[0];

            await prisma.store.update({
                where: { id: store.id },
                data: {
                    sellerPlanId: plan?.id,
                    sellerTier: 'MONTHLY',
                    ...(store.approvalStatus === 'PENDING' ? { approvalStatus: 'APPROVED' } : {})
                }
            });

            // Extend from remaining expiry if still active, otherwise +30 days from now
            const currentExpiry = req.user.accessExpiry && new Date(req.user.accessExpiry) > new Date()
                ? new Date(req.user.accessExpiry).getTime()
                : Date.now();
            const accessExpiry = new Date(currentExpiry + SELLER_PLAN_DURATION_DAYS * 24 * 60 * 60 * 1000);

            await prisma.user.update({
                where: { id: req.user.id },
                data: {
                    subscriptionTier: planTier,
                    hasPaidAccess: true,
                    accessExpiry,
                    isTrialActive: false
                }
            });

            // Clear cache so profile refreshes
            const redisManager = require('../utils/redisManager');
            await redisManager.delete(`user:${req.user.id}:profile`).catch(() => {});

            return res.json({
                success: true,
                message: '₦500 monthly subscription verified and store unlocked.',
                planTier,
                accessExpiry
            });
        }

        res.status(400).json({ success: false, message: 'Paystack payment could not be verified.' });
    } catch (error) {
        logger.error(`Verify Payment Error: ${error.message}`);
        res.status(500).json({ success: false, message: 'Error verifying Paystack payment' });
    }
});

/**
 * POST /api/seller-plans/direct-upgrade
 * Admin-only override to grant a seller plan
 */
router.post('/direct-upgrade', protect, authorize('ADMIN'), async (req, res) => {
    try {
        const { planName } = req.body;
        if (!planName) {
            return res.status(400).json({ success: false, message: 'planName is required' });
        }

        const planTier = planName.toUpperCase();
        const validTiers = ['BASIC', 'PRO', 'ULTRA', 'PREMIUM'];
        if (!validTiers.includes(planTier)) {
            return res.status(400).json({ success: false, message: `Invalid plan. Must be one of: ${validTiers.join(', ')}` });
        }

        // Find or create store
        let store = await prisma.store.findUnique({ where: { sellerId: req.user.id } });
        if (!store) {
            store = await prisma.store.create({
                data: {
                    sellerId: req.user.id,
                    storeName: `${req.user.fullName || 'User'}'s Store`,
                    description: 'Global marketplace merchant.',
                    country: 'USA'
                }
            });
        }

        // Find the plan
        const plans = await prisma.sellerPlan.findMany();
        const plan = plans.find(p => p.name.toLowerCase() === planTier.toLowerCase()) || plans[0];

        // Update store tier
        await prisma.store.update({
            where: { id: store.id },
            data: { sellerPlanId: plan?.id, sellerTier: planTier }
        });

        // Update user subscription
        const accessExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
        await prisma.user.update({
            where: { id: req.user.id },
            data: {
                subscriptionTier: planTier,
                hasPaidAccess: planTier !== 'BASIC',
                accessExpiry,
                isTrialActive: false
            }
        });

        // Clear any Redis cache
        const redisManager = require('../utils/redisManager');
        await redisManager.delete(`user:${req.user.id}:profile`).catch(() => {});

        logger.info(`[DirectUpgrade] User ${req.user.id} upgraded to ${planTier}`);
        return res.json({ success: true, message: `Successfully upgraded to ${planTier}`, planTier });
    } catch (error) {
        logger.error(`Direct Upgrade Error: ${error.message}`);
        res.status(500).json({ success: false, message: error.message || 'Failed to upgrade plan' });
    }
});

module.exports = router;
