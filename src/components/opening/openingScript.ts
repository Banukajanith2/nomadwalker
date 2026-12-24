/**
 * Runs before the first paint (root layout): decides whether this visit starts with the map opening
 * (MapOpening.tsx), so the page never flashes up first. Only when someone lands on the home page,
 * once per visit, and never with reduced motion. `/?opening` always plays it, for testing.
 * If the page's own code takes too long to load, the opening is dropped and the page just shows.
 */
export const openingScript = `(function(){try{
var l=location,h=document.documentElement,again=/[?&]opening/.test(l.search);
if(l.pathname!=="/"||l.hash||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
if(!again&&sessionStorage.getItem("opened"))return;
sessionStorage.setItem("opened","1");
h.dataset.opening="map";
window.__opening=setTimeout(function(){delete h.dataset.opening},3000);
}catch(e){}})()`;
