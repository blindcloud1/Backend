"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const http_proxy_middleware_1 = require("http-proxy-middleware");
dotenv_1.default.config();
const PORT = parseInt(process.env.PORT || '3001', 10);
const AUTH_SERVICE_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:4001';
const USERS_SERVICE_URL = process.env.USERS_SERVICE_URL || 'http://localhost:4002';
const BUSINESSES_SERVICE_URL = process.env.BUSINESSES_SERVICE_URL || 'http://localhost:4003';
const CUSTOMERS_SERVICE_URL = process.env.CUSTOMERS_SERVICE_URL || 'http://localhost:4004';
const JOBS_SERVICE_URL = process.env.JOBS_SERVICE_URL || 'http://localhost:4005';
const PRODUCTS_SERVICE_URL = process.env.PRODUCTS_SERVICE_URL || 'http://localhost:4006';
const PRICING_SERVICE_URL = process.env.PRICING_SERVICE_URL || 'http://localhost:4007';
const BILLING_SERVICE_URL = process.env.BILLING_SERVICE_URL || 'http://localhost:4008';
const NOTIFICATIONS_SERVICE_URL = process.env.NOTIFICATIONS_SERVICE_URL || 'http://localhost:4009';
const FILES_SERVICE_URL = process.env.FILES_SERVICE_URL || 'http://localhost:4010';
const ORDERS_SERVICE_URL = process.env.ORDERS_SERVICE_URL || 'http://localhost:4011';
const DEMO_REQUESTS_SERVICE_URL = process.env.DEMO_REQUESTS_SERVICE_URL || 'http://localhost:4012';
const MODULE_PERMISSIONS_SERVICE_URL = process.env.MODULE_PERMISSIONS_SERVICE_URL || 'http://localhost:4013';
const MODELS3D_SERVICE_URL = process.env.MODELS3D_SERVICE_URL || 'http://localhost:4014';
const MODEL_PERMISSIONS_SERVICE_URL = process.env.MODEL_PERMISSIONS_SERVICE_URL || 'http://localhost:4015';
const ACTIVITY_LOGS_SERVICE_URL = process.env.ACTIVITY_LOGS_SERVICE_URL || 'http://localhost:4016';
const USER_SESSIONS_SERVICE_URL = process.env.USER_SESSIONS_SERVICE_URL || 'http://localhost:4017';
const CORS_ORIGINS = (process.env.CORS_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean);
const DEFAULT_ALLOWED_ORIGINS = [
    'https://www.blindscloud.co.uk',
    'https://blindscloud.co.uk',
    'https://www.blindscloud.com',
    'https://blindscloud.com',
    'https://blind-cloud-blindcloud1s-projects.vercel.app'
];
const normalizeOrigin = (value) => value.trim().replace(/\/+$/, '').toLowerCase();
const EFFECTIVE_ALLOWED_ORIGINS = (CORS_ORIGINS.length > 0
    ? [...DEFAULT_ALLOWED_ORIGINS, ...CORS_ORIGINS]
    : (process.env.NODE_ENV === 'production' ? DEFAULT_ALLOWED_ORIGINS : [])).map(normalizeOrigin);
// In development the Vite dev server may pick any free port (5173 is often taken by
// another project), so allow any localhost origin. Production stays strict.
const isLocalhostOrigin = (value) => /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(value);
const isOriginAllowed = (origin) => {
    const normalized = normalizeOrigin(origin);
    if (EFFECTIVE_ALLOWED_ORIGINS.length === 0)
        return true;
    if (EFFECTIVE_ALLOWED_ORIGINS.includes(normalized))
        return true;
    if (process.env.NODE_ENV !== 'production' && isLocalhostOrigin(normalized))
        return true;
    return false;
};
const app = (0, express_1.default)();
app.use((0, helmet_1.default)({ crossOriginResourcePolicy: false }));
app.use((req, res, next) => {
    const origin = req.headers.origin;
    if (!origin)
        return next();
    const normalizedOrigin = normalizeOrigin(String(origin));
    const allowed = isOriginAllowed(normalizedOrigin);
    if (!allowed)
        return next();
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,X-Correlation-Id');
    if (req.method.toUpperCase() === 'OPTIONS') {
        return res.sendStatus(204);
    }
    return next();
});
const corsOptions = {
    origin: (origin, callback) => {
        if (!origin)
            return callback(null, true);
        if (isOriginAllowed(origin))
            return callback(null, true);
        return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Correlation-Id'],
    optionsSuccessStatus: 204
};
app.use((0, cors_1.default)(corsOptions));
app.options('*', (0, cors_1.default)(corsOptions));
app.get('/health', (_req, res) => {
    res.json({ status: 'OK', service: 'api-gateway' });
});
app.post('/api/public-signup', express_1.default.json({ limit: '2mb' }), async (req, res) => {
    try {
        const correlationId = req.headers['x-correlation-id'];
        const upstream = await fetch(`${USERS_SERVICE_URL.replace(/\/+$/, '')}/public-signup`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                ...(correlationId && typeof correlationId === 'string' ? { 'x-correlation-id': correlationId } : {})
            },
            body: JSON.stringify(req.body || {})
        });
        const text = await upstream.text();
        res.status(upstream.status);
        const contentType = upstream.headers.get('content-type');
        if (contentType)
            res.setHeader('content-type', contentType);
        return res.send(text);
    }
    catch (err) {
        return res.status(502).json({ error: err?.message || 'Upstream error' });
    }
});
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: AUTH_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/auth/health',
    pathRewrite: { '^/api/auth/health': '/health' }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: USERS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/users/health',
    pathRewrite: { '^/api/users/health': '/health' }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: USERS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/public-signup',
    pathRewrite: { '^/api/public-signup': '/public-signup' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: BUSINESSES_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/businesses/health',
    pathRewrite: { '^/api/businesses/health': '/health' }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: CUSTOMERS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/customers/health',
    pathRewrite: { '^/api/customers/health': '/health' }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: JOBS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/jobs/health',
    pathRewrite: { '^/api/jobs/health': '/health' }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: PRODUCTS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/products/health',
    pathRewrite: { '^/api/products/health': '/health' }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: PRICING_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/pricing-tables/health',
    pathRewrite: { '^/api/pricing-tables/health': '/health' }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: BILLING_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/billing/health',
    pathRewrite: { '^/api/billing/health': '/health' }
}));
app.get('/api/billing/public/custom-plan-config', async (req, res) => {
    const billingBaseUrl = BILLING_SERVICE_URL.replace(/\/+$/, '');
    const correlationId = req.headers['x-correlation-id'];
    const authHeader = req.header('authorization') || req.header('Authorization');
    try {
        const publicHeaders = {};
        if (correlationId && typeof correlationId === 'string') {
            publicHeaders['x-correlation-id'] = correlationId;
        }
        const publicUpstream = await fetch(`${billingBaseUrl}/public/custom-plan-config`, {
            headers: publicHeaders
        });
        if (publicUpstream.ok) {
            const text = await publicUpstream.text();
            const contentType = publicUpstream.headers.get('content-type');
            if (contentType)
                res.setHeader('content-type', contentType);
            return res.status(publicUpstream.status).send(text);
        }
        if (publicUpstream.status !== 404) {
            const text = await publicUpstream.text();
            const contentType = publicUpstream.headers.get('content-type');
            if (contentType)
                res.setHeader('content-type', contentType);
            return res.status(publicUpstream.status).send(text);
        }
        if (!authHeader) {
            return res.json(null);
        }
        const legacyHeaders = {
            Authorization: authHeader
        };
        if (correlationId && typeof correlationId === 'string') {
            legacyHeaders['x-correlation-id'] = correlationId;
        }
        const legacyUpstream = await fetch(`${billingBaseUrl}/custom-plan-config`, {
            headers: legacyHeaders
        });
        if (legacyUpstream.status === 401 || legacyUpstream.status === 403 || legacyUpstream.status === 404) {
            return res.json(null);
        }
        const legacyText = await legacyUpstream.text();
        const legacyContentType = legacyUpstream.headers.get('content-type');
        if (legacyContentType)
            res.setHeader('content-type', legacyContentType);
        return res.status(legacyUpstream.status).send(legacyText);
    }
    catch (err) {
        return res.status(502).json({ error: err?.message || 'Upstream error' });
    }
});
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: NOTIFICATIONS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/notifications/health',
    pathRewrite: { '^/api/notifications/health': '/health' }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: FILES_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/files/health',
    pathRewrite: { '^/api/files/health': '/health' }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: ORDERS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/orders/health',
    pathRewrite: { '^/api/orders/health': '/health' }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: DEMO_REQUESTS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/demo-requests/health',
    pathRewrite: { '^/api/demo-requests/health': '/health' }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: MODULE_PERMISSIONS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/module-permissions/health',
    pathRewrite: { '^/api/module-permissions/health': '/health' }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: MODELS3D_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/models-3d/health',
    pathRewrite: { '^/api/models-3d/health': '/health' }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: MODEL_PERMISSIONS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/model-permissions/health',
    pathRewrite: { '^/api/model-permissions/health': '/health' }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: ACTIVITY_LOGS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/activity-logs/health',
    pathRewrite: { '^/api/activity-logs/health': '/health' }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: USER_SESSIONS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/sessions/health',
    pathRewrite: { '^/api/sessions/health': '/health' }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: AUTH_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/auth',
    pathRewrite: { '^/api/auth': '/auth' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: USERS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/users',
    pathRewrite: { '^/api/users': '/users' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: USERS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/email',
    pathRewrite: { '^/api/email': '/email' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: USERS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/email',
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: BUSINESSES_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/businesses',
    pathRewrite: { '^/api/businesses': '/businesses' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: CUSTOMERS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/customers',
    pathRewrite: { '^/api/customers': '/customers' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: JOBS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/jobs',
    pathRewrite: { '^/api/jobs': '/jobs' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: PRODUCTS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/products',
    pathRewrite: { '^/api/products': '/products' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: PRICING_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/vision',
    pathRewrite: { '^/api/vision': '/vision' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: PRICING_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/pricing-tables',
    pathRewrite: { '^/api/pricing-tables': '/pricing-tables' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: BILLING_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/billing',
    pathRewrite: { '^/api/billing': '' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: NOTIFICATIONS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/notifications',
    pathRewrite: { '^/api/notifications': '/notifications' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: NOTIFICATIONS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/push-subscriptions',
    pathRewrite: { '^/api/push-subscriptions': '/push-subscriptions' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: FILES_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/files',
    pathRewrite: { '^/api/files': '/files' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: ORDERS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/orders',
    pathRewrite: { '^/api/orders': '/orders' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: DEMO_REQUESTS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/demo-requests',
    pathRewrite: { '^/api/demo-requests': '/demo-requests' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: MODULE_PERMISSIONS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/module-permissions',
    pathRewrite: { '^/api/module-permissions': '/module-permissions' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: MODELS3D_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/models-3d',
    pathRewrite: { '^/api/models-3d': '/models-3d' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: MODEL_PERMISSIONS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/model-permissions',
    pathRewrite: { '^/api/model-permissions': '/model-permissions' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: ACTIVITY_LOGS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/activity-logs',
    pathRewrite: { '^/api/activity-logs': '/activity-logs' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.use((0, http_proxy_middleware_1.createProxyMiddleware)({
    target: USER_SESSIONS_SERVICE_URL,
    changeOrigin: true,
    pathFilter: '/api/sessions',
    pathRewrite: { '^/api/sessions': '/sessions' },
    on: {
        proxyReq: (proxyReq, req, _res) => {
            const correlationId = req.headers['x-correlation-id'];
            if (correlationId && typeof correlationId === 'string') {
                proxyReq.setHeader('x-correlation-id', correlationId);
            }
        }
    }
}));
app.get('/api/push/vapid-public-key', (_req, res) => {
    res.json({ publicKey: null });
});
app.post('/api/push/subscribe', (_req, res) => {
    res.json({ status: 'SKIPPED' });
});
app.post('/api/push/send', (_req, res) => {
    res.json({ status: 'SKIPPED' });
});
app.use('/api', (_req, res) => {
    res.status(501).json({ error: 'Not implemented in gateway yet' });
});
app.listen(PORT, '0.0.0.0', () => {
    void 0;
});
