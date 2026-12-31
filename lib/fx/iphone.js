// iPhones get a lighter page (switch: MOTION.iphoneLight). Every browser on an iPhone runs on Safari's engine, so all of them count.
import { MOTION } from '../motion-config';

export const iphoneLight = () => MOTION.iphoneLight && /iP(hone|od)/.test(navigator.userAgent);
/** How a scroll effect follows the page: on iPhones exactly with it, elsewhere `seconds` behind it. */
export const follow = (seconds) => (iphoneLight() ? true : seconds);
