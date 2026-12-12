import { startApp } from "./app.js";
import { quotes } from "./quotes.js";

startApp({ document, quotes, getStorage: () => window.localStorage });
