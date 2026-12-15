/** Runs before first paint: plays on a fresh visit or a reload, never on deep links or when coming back. */
export const INTRO_GATE = `try{var d=document.documentElement,n=performance.getEntriesByType("navigation")[0],t=n&&n.type,s=sessionStorage;if(location.hash||/[?&]studio=/.test(location.search)||t=="back_forward"||(t!="reload"&&s.seen))d.dataset.intro="off";s.seen=1}catch(e){}`;
