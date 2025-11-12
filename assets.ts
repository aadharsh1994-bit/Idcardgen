// By embedding the logo as a Data URI, we eliminate all external file path issues.
// This is the most reliable method to ensure the logo always displays,
// as it removes dependencies on server configuration, deployment paths, and caching.
// This default SVG provides a clean and professional logo that matches the app's theme.
// Users can upload their own logo, which will be stored in their browser.
export const DEFAULT_LOGO_URL = "data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3e%3ccircle cx='50' cy='50' r='50' fill='%231E5A9B'/%3e%3ctext x='50' y='68' font-family='Arial, sans-serif' font-size='50' font-weight='bold' fill='white' text-anchor='middle'%3eA%3c/text%3e%3c/svg%3e";

export const LOCAL_STORAGE_LOGO_KEY = 'custom-logo-url';
