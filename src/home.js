const button=document.querySelector('#theme');
const saved=localStorage.getItem('politix-theme');
if(saved==='light'||saved==='dark')document.body.dataset.theme=saved;
button?.addEventListener('click',()=>{
 const current=document.body.dataset.theme||'dark';
 const next=current==='dark'?'light':'dark';
 document.body.dataset.theme=next;
 localStorage.setItem('politix-theme',next);
});
