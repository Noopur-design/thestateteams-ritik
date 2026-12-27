import { createContext, use } from "react";

/** Whether the site runs on a server of its own (deploy/) and not on Vercel. Some advice in the panel depends on it. */
export const OwnServerContext = createContext(false);
export const useIsOwnServer = () => use(OwnServerContext);
