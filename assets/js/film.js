var S=[[0,4],[4,12],[12,20],[20,25],[25,31],[31,37],[37,41],[41,45],[45,49]],sc=[].slice.call(document.querySelectorAll('.sc')),st=document.getElementById('st'),dk=document.getElementById('dk'),pr=document.getElementById('pr'),t0,raf;
var L=['Flights','Hotels','eSIM','Visa','Transfers','Dining','Itinerary','Concierge','Rooms','Cars','Tours','Cover'],g=document.getElementById('gr');
for(var i=0;i<24;i++){var d=document.createElement('div');d.className='sk g';d.innerHTML=L[i%12]+'<i>'+(i%3?'Team':'Personal')+'</i>';g.appendChild(d)}
var pk=document.getElementById('pk');
for(i=7;i>=0;i--){var p=document.createElement('div');p.className='pg g';p.style.setProperty('--i',i);p.innerHTML=i?'<u></u><u></u><u></u>':'<b>Dubai Trip Pack</b><u></u><u></u><u></u><u></u><u></u>';pk.appendChild(p)}
var wp=document.getElementById('wp'),fired={},rl=document.querySelector('.roll'),rb=rl.querySelectorAll('b'),pk2=-1;
function loop(){var t=(performance.now()-t0)/1000;
sc.forEach(function(s,i){var a=S[i][0],b=i==8?999:S[i][1];s.classList.toggle('on',t>=a&&t<b+1.4);s.classList.toggle('vis',t>=a&&t<b+.35);if(i&&t>=a-.2&&!fired[i]){fired[i]=1;wp.classList.remove('go');void wp.offsetWidth;wp.classList.add('go')}});
var k=Math.max(0,Math.min(5,Math.floor((t-4.4)/1.2)));if(k!=pk2){pk2=k;rl.style.width=rb[k].offsetWidth+'px'}
dk.classList.toggle('on',t>=46);pr.style.width=Math.min(100,t/49*100)+'%';
if(t<50)raf=requestAnimationFrame(loop)}
function play(){cancelAnimationFrame(raf);fired={};pk2=-1;rl.style.transition='none';rl.style.width=rb[0].offsetWidth+'px';void rl.offsetWidth;rl.style.transition='';sc.forEach(function(s){s.classList.remove('on','vis')});dk.classList.remove('on');setTimeout(function(){t0=performance.now();loop()},60)}
document.getElementById('rp').onclick=play;
var started=false;
if('IntersectionObserver' in window){new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting&&!started){started=true;play()}})},{threshold:.4}).observe(st)}else{play()}
