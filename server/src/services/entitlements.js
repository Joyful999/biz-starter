// Central feature-access check. BizStarter launches completely free, so every known feature is allowed.
// When paid plans arrive, resolve the business's active Subscription -> Plan.features here (the only place that needs to change).
export const FREE_LAUNCH = true
export const FEATURES = ['advanced_reports', 'premium_templates', 'advanced_inventory', 'extra_exports', 'enhanced_analytics']
export async function hasFeature(_business, feature) { return FEATURES.includes(feature) && FREE_LAUNCH }
