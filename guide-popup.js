(() => {
 const dialog=document.createElement('dialog');dialog.id='guide-dialog';dialog.setAttribute('aria-labelledby','guide-title');
 dialog.innerHTML=`<button type="button" id="guide-close" aria-label="Cerrar y seguir navegando">×</button><p class="eyebrow">RECURSO GRATUITO</p><h2 id="guide-title">Descarga tu Guía Rellenable 2027</h2><p>Completa tus datos para descargar la guía y comenzar a planificar tu negocio.</p><form id="guide-form"><label>Nombre y apellido<input name="name" autocomplete="name" required minlength="3" maxlength="120" placeholder="Tu nombre y apellido"></label><label>Correo electrónico<input name="email" type="email" autocomplete="email" required maxlength="254" placeholder="nombre@empresa.cl"></label><label>Número de teléfono<input name="phone" type="tel" autocomplete="tel" required minlength="8" maxlength="30" placeholder="+56 9 1234 5678"></label><label>¿A qué te dedicas?<input name="occupation" required minlength="2" maxlength="250" placeholder="Rubro o actividad de tu negocio"></label><label>Facturación mensual aproximada<select name="revenue" required><option value="">Selecciona un rango</option><option>Aún no facturo</option><option>Menos de $1.000.000 CLP</option><option>$1.000.000 a $3.000.000 CLP</option><option>$3.000.001 a $5.000.000 CLP</option><option>$5.000.001 a $10.000.000 CLP</option><option>Más de $10.000.000 CLP</option><option>Prefiero no indicarlo</option></select></label><label class="guide-trap" aria-hidden="true">Sitio web<input name="website" tabindex="-1" autocomplete="off"></label><label class="guide-consent"><input type="checkbox" name="consent" required><span>Autorizo que mis datos se envíen a Geraldine Angarita para contactarme sobre sus servicios. Puedes solicitar su eliminación a geraldineangarita@agenciascroll.cl.</span></label><button type="submit">Enviar y descargar guía</button><p id="guide-status" role="status" aria-live="polite"></p></form><div id="guide-success" hidden><p>¡Gracias! Tus datos fueron enviados. Ya puedes descargar la guía.</p><a id="guide-download" download="Guia Rellenable 2027.pdf">Descargar PDF</a></div><p>Puedes cerrar esta ventana y seguir navegando.</p>`;
 document.body.append(dialog);
 const reopen=document.createElement('button');reopen.type='button';reopen.id='guide-reopen';reopen.textContent='Descargar guía gratuita';
 document.querySelector('.contact-actions')?.append(reopen);
 let oldOverflow='';
 const open=()=>{if(dialog.open)return;oldOverflow=document.body.style.overflow;dialog.showModal();document.body.style.overflow='hidden';};
 const remember=()=>{try{sessionStorage.setItem('geraldine-guide-seen','1');}catch{}};
 dialog.addEventListener('close',()=>{document.body.style.overflow=oldOverflow;remember();});
 document.getElementById('guide-close').onclick=()=>dialog.close();
 dialog.addEventListener('click',event=>{if(event.target===dialog){const r=dialog.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)dialog.close();}});
 reopen.onclick=open;
 let seen=false;try{seen=sessionStorage.getItem('geraldine-guide-seen')==='1';}catch{}
 if(!seen)open();
 const form=document.getElementById('guide-form'),status=document.getElementById('guide-status'),button=form.querySelector('button');
 form.addEventListener('submit',async event=>{
  event.preventDefault();if(!form.reportValidity())return;
  if(form.elements.name.value.trim().split(/\s+/).length<2){status.textContent='Escribe tu nombre y apellido.';form.elements.name.focus();return;}
  button.disabled=true;button.textContent='Enviando…';status.textContent='';
  const values=Object.fromEntries(new FormData(form));values.consent=form.elements.consent.checked;
  try{
   const response=await fetch('/api/guia',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(values)});
   const data=await response.json();if(!response.ok||!data.ok)throw new Error(data.error||'No pudimos enviar tus datos.');
   form.hidden=true;const link=document.getElementById('guide-download');link.href=data.download;document.getElementById('guide-success').hidden=false;remember();link.focus();link.click();
  }catch(error){status.textContent=error.message==='Failed to fetch'?'Revisa tu conexión e inténtalo nuevamente.':error.message;}
  finally{button.disabled=false;button.textContent='Enviar y descargar guía';}
 });
})();