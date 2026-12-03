export const DEMO_MODE =
    import.meta.env.VITE_DEMO_MODE === "true";

export const APP_NAME = "AirLearn AI Pro";

export const APP_VERSION = "1.0.0";

export const GITHUB_URL =
    "https://github.com/SOFEEN-ZAID/AirLearn-AI";

export const EDITION = DEMO_MODE ?
    "Online Demo Edition" :
    "Full Local Edition";