const { createHash } = require('node:crypto');
const ranges = ['Aún no facturo','Menos de $1.000.000 CLP','$1.000.000 a $3.000.000 CLP','$3.000.001 a $5.000.000 CLP','$5.000.001 a $10.000.000 CLP','Más de $10.000.000 CLP','Prefiero no indicarlo'];
module.exports = async (req, res) => {
 res.setHeader('Cache-Control','no-store');
 const reply = (status,message) => res.status(status).json({error:message});
 if(req.method !== 'POST'){res.setHeader('Allow','POST');return reply(405,'Método no permitido.');}
 const origin=req.headers.origin;
 const allowed=['https://www.geraldineangarita.cl','https://geraldineangarita.cl','https://geraldine-angarita.vercel.app'];
 if(origin && !allowed.includes(origin) && origin !== 'https://'+process.env.VERCEL_URL) return reply(403,'Solicitud no permitida.');
 if(!String(req.headers['content-type']||'').includes('application/json')) return reply(415,'Formato no permitido.');
 let b;try{b=typeof req.body==='string'?JSON.parse(req.body):req.body;}catch{return reply(400,'Revisa los datos.');}
 if(!b || typeof b!=='object' || JSON.stringify(b).length>5000) return reply(400,'Revisa los datos.');
 if(b.website) return reply(400,'No se pudo enviar el formulario.');
 const clean=(v,max)=>typeof v==='string' && v.trim().length<=max?v.trim():'';
 const name=clean(b.name,120),phone=clean(b.phone,30),email=clean(b.email,254),occupation=clean(b.occupation,250),revenue=clean(b.revenue,80);
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || /[\r\n]/.test(email) || name.split(/\s+/).length<2 || name.length<3 || !/^[+()\d\s-]{8,30}$/.test(phone) || phone.replace(/\D/g,'').length<8 || phone.replace(/\D/g,'').length>15 || occupation.length<2 || !ranges.includes(revenue) || b.consent!==true) return reply(400,'Completa nombre y apellido, correo electrónico, teléfono, actividad y facturación; acepta el contacto.');
 const key=process.env.RESEND_API_KEY;
 if(!key) return reply(503,'El formulario no está disponible en este momento. Inténtalo más tarde.');
 const text=['Nueva solicitud de Guía Rellenable 2027','Nombre y apellido: '+name,'Correo electrónico: '+email,'Teléfono: '+phone,'Actividad: '+occupation,'Facturación mensual aproximada: '+revenue,'Consentimiento: aceptó el uso de sus datos para recibir contacto de Geraldine.'].join('\n');
 const fingerprint=createHash('sha256').update(text+'|'+new Date().toISOString().slice(0,10)).digest('hex');
 try{
  const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json','Idempotency-Key':'guia-2027-'+fingerprint},body:JSON.stringify({from:'Geraldine Angarita <formularios@notificaciones.danielaarias.cl>',to:['geraldineangarita@agenciascroll.cl'],reply_to:email,subject:'Nuevo contacto · Descarga de guía 2027',text}),signal:AbortSignal.timeout(12000)});
  const data=await response.json();
  if(!response.ok || !data.id){console.error('Lead email failed',response.status,data.name||'provider_error');return reply(502,'No pudimos enviar tus datos. Inténtalo nuevamente en unos minutos.');}
  return res.status(200).json({ok:true,download:'/guia-rellenable-2027.pdf'});
 }catch{ return reply(502,'No pudimos enviar tus datos. Inténtalo nuevamente en unos minutos.');}
};
