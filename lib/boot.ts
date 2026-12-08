import { LANG_COOKIE, OTHER_LANGS } from "./routes";

/**
 * Runs in <head> before the first paint: writes the operating system and architecture on <html> for
 * CSS to show the right download. A Mac starts as Apple silicon, Windows and Linux as x64 unless the
 * browser says ARM; components/PlatformRefine.tsx corrects it where client hints know better. The language comes from the URL; a choice saved before that (localStorage only)
 * becomes the cookie next.config.ts redirects by, once.
 */
export const BOOT_SCRIPT = `(function(){var d=document.documentElement;
try{if(!/(^|; )${LANG_COOKIE}=/.test(document.cookie)){var l=localStorage.getItem("${LANG_COOKIE}"),o=${JSON.stringify(OTHER_LANGS)};if(l==="en"||o.indexOf(l)>=0){document.cookie="${LANG_COOKIE}="+l+"; path=/; max-age=31536000; samesite=lax";var p=location.pathname,c=p.split("/")[1];if(l!=="en"&&o.indexOf(c)<0)location.replace((p==="/"?"/"+l:"/"+l+p)+location.hash)}}}catch(e){}
var ua=navigator.userAgent||"",uad=navigator.userAgentData,p=(uad&&uad.platform)||navigator.platform||"",os="other";
if((uad&&uad.mobile)||/Android|iPhone|iPad|iPod/i.test(ua))os="mobile";
else if(/win/i.test(p)||/Windows/.test(ua))os="windows";
else if(/mac/i.test(p)||/Macintosh|Mac OS X/.test(ua))os=navigator.maxTouchPoints>1?"mobile":"mac";
else if(/CrOS/.test(ua)||/chrome os/i.test(p))os="other";
else if(/linux/i.test(p)||/Linux|X11/.test(ua))os="linux";
d.setAttribute("data-os",os);d.setAttribute("data-arch",os==="mac"||/aarch64|arm64/i.test(p+" "+ua)?"arm64":"x64");})();`;
