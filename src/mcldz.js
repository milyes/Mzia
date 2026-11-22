import crypto from 'node:crypto';

export const VERSION = '0.3.0-alpha';
export const PRODUCT = 'NSP-SIG-MCLDZ';
export const CERTIFICATION = 'NSP';
export const TERRITORY = 'DZ';
export const MAX_IDEA_LENGTH = 500;
export const LEADS_MAX_BODY = 10000;

export const IDEES_STARTUPS = [
  ['Livraison repas algeriens avec CIB', 'food'],
  ['Epicerie locale livree en 30 min', 'food'],
  ['Service de traiteur pour mariages', 'food'],
  ['Commande de cafes/the sur demande', 'food'],
  ['IA traducteur Darija/Francais/Anglais', 'tech'],
  ['Chatbot juridique pour startups', 'tech'],
  ['Gestion de stock pour petits commerces', 'tech'],
  ['Apprentissage du code en Darija', 'tech'],
  ['Covoiturage inter-wilayas', 'service'],
  ['Menage et reparations a domicile', 'service'],
  ['Comptabilite auto pour micro-entreprises', 'service'],
  ['Agence de marketing digital 100% DZ', 'service'],
  ['Vetements traditionnels algeriens', 'ecom'],
  ["Marketplace d'artisanat local", 'ecom'],
  ['Cosmetiques naturels (ghassoul, argile)', 'ecom'],
  ['Personnalisation de goodies et imprimes', 'ecom'],
  ['Location de voitures entre particuliers', 'immobilier'],
  ['Agence immobilere avec visites 3D', 'immobilier'],
  ['Demenagement collaboratif', 'immobilier'],
  ['Colocation etudiante securisee', 'immobilier'],
];

export const CATEGORIES = {
  food: {
    titre_section: 'Nos Plats & Services',
    cards: [
      ['Livraison Rapide', 'Vos commandes en 30 min maximum.'],
      ['Cuisine Authentique', 'Recettes traditionnelles algeriennes.'],
      ['Paiement CIB', 'Reglez facilement avec votre carte.'],
    ],
  },
  tech: {
    titre_section: 'Nos Solutions Tech',
    cards: [
      ['IA Locale', 'Intelligence artificielle souveraine.'],
      ['Securise', 'Vos donnees restent en Algerie.'],
      ['Performant', 'Optimise pour les connexions locales.'],
    ],
  },
  service: {
    titre_section: 'Nos Services',
    cards: [
      ['Sur Mesure', 'Solutions adaptees a votre besoin.'],
      ['Accompagnement', 'Suivi personnalise en Darija.'],
      ['Reporting', 'Tableaux de bord en temps reel.'],
    ],
  },
  ecom: {
    titre_section: 'Nos Produits',
    cards: [
      ['Stock Local', 'Produits disponibles en Algerie.'],
      ['Personnalisation', 'Gravure et customisation.'],
      ['Livraison Wilayas', 'Expedition vers toutes les wilayas.'],
    ],
  },
  immobilier: {
    titre_section: 'Nos Offres',
    cards: [
      ['Verifie', 'Chaque annonce est controlee.'],
      ['Geolocalisation', 'Recherche par wilaya et commune.'],
      ['Contact Direct', 'Mise en relation immediate.'],
    ],
  },
};

const KEYWORDS = {
  food: ['repas', 'livraison', 'nourriture', 'pizza', 'cafe', 'the', 'traiteur', 'cuisin', 'restaurant', 'burger'],
  tech: ['ia', 'intelligence', 'chatbot', 'code', 'app', 'application', 'traducteur', 'logiciel', 'saas', 'donnees', 'data'],
  service: ['marketing', 'comptabilite', 'menage', 'reparation', 'covoiturage', 'nettoyage', 'service', 'conseil'],
  ecom: ['vetement', 'boutique', 'marketplace', 'artisanat', 'cosmetique', 'goodies', 'mode', 'magasin'],
  immobilier: ['immobilier', 'location', 'voiture', 'demenagement', 'colocation', 'coloc', 'maison', 'appartement', 'logement'],
};

function escapeRegExp(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function sanitizeIdea(idea) {
  if (typeof idea !== 'string') {
    throw new Error("L'idee ne peut pas etre vide.");
  }
  const trimmed = idea.trim();
  if (!trimmed) {
    throw new Error("L'idee ne peut pas etre vide.");
  }
  if (trimmed.length > MAX_IDEA_LENGTH) {
    throw new Error(`L'idee ne peut pas depasser ${MAX_IDEA_LENGTH} caracteres.`);
  }
  return trimmed
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function safeFilename(idea) {
  const cleaned = String(idea).replace(/[^a-zA-Z0-9_\-\s]/g, '');
  return cleaned.slice(0, 60).trim().replace(/\s+/g, '_') || 'projet';
}

export function validatePhone(phone) {
  const p = String(phone).trim().replace(/[\s-]/g, '');
  return /^0[5-7][0-9]{8}$/.test(p);
}

export function detectCategory(idea) {
  const il = String(idea).toLowerCase();
  for (const [cat, mots] of Object.entries(KEYWORDS)) {
    for (const m of mots) {
      if (new RegExp(`\\b${escapeRegExp(m)}\\b`).test(il)) {
        return cat;
      }
    }
  }
  return 'service';
}

export function getCategoryData(category) {
  return CATEGORIES[category] || CATEGORIES.service;
}

export function extractKeywords(idea) {
  const il = String(idea).toLowerCase();
  const found = new Set();
  for (const mots of Object.values(KEYWORDS)) {
    for (const m of mots) {
      if (new RegExp(`\\b${escapeRegExp(m)}\\b`).test(il)) {
        found.add(m);
      }
    }
  }
  return Array.from(found);
}

export function generateLogoSvg(idea) {
  const mots = String(idea).split(/\s+/).filter((m) => m.length > 2).slice(0, 2);
  const txt = mots.map((m) => m[0].toUpperCase()).join('') || 'MCL';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512"><defs><linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:#0a1f33"/><stop offset="100%" style="stop-color:#050d14"/></linearGradient><linearGradient id="ac" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" style="stop-color:#00ff9f"/><stop offset="100%" style="stop-color:#00cc7a"/></linearGradient></defs><rect width="512" height="512" rx="80" fill="url(#bg)"/><rect x="16" y="16" width="480" height="480" rx="72" fill="none" stroke="url(#ac)" stroke-width="3" opacity="0.4"/><text x="256" y="290" font-family="Arial,sans-serif" font-size="180" font-weight="bold" fill="url(#ac)" text-anchor="middle">${txt}</text></svg>`;
}

export function generatePaymentForm(projectName, orderId, amount) {
  const safeName = String(projectName).replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const safeOrder = String(orderId).replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const safeAmount = String(amount).replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  return (
    '<section class="payment" id="paiement">' +
    '<h2>Paiement securise</h2>' +
    '<div class="pay-container">' +
    '<div class="pay-methods">' +
    '<label class="pay-option selected">' +
    '<input type="radio" name="method" value="cib" checked>' +
    '<span class="pay-card cib">CIB</span>' +
    '</label>' +
    '<label class="pay-option">' +
    '<input type="radio" name="method" value="edahabia">' +
    '<span class="pay-card edahabia">Edahabia</span>' +
    '</label>' +
    '</div>' +
    '<form id="paymentForm">' +
    `<input type="hidden" name="merchant" value="${safeName}">` +
    `<input type="hidden" name="order_id" value="${safeOrder}">` +
    `<input type="hidden" name="amount" value="${safeAmount}">` +
    '<input type="hidden" name="currency" value="DZD">' +
    `<input type="hidden" name="date" value="${new Date().toISOString()}">` +
    '<div class="card-fields">' +
    '<input type="text" id="card_number" placeholder="Numero de carte" maxlength="19" required>' +
    '<div class="card-row">' +
    '<input type="text" id="card_expiry" placeholder="MM/AA" maxlength="5" required>' +
    '<input type="text" id="card_cvv" placeholder="CVV" maxlength="3" required>' +
    '</div>' +
    '<input type="text" id="card_name" placeholder="Nom sur la carte" required>' +
    '</div>' +
    '<div class="pay-summary">' +
    `<div class="pay-line"><span>Total</span><span>${safeAmount} DZD</span></div>` +
    '</div>' +
    `<button type="submit" class="btn pay-btn" data-order="${safeOrder}" data-amount="${safeAmount}" style="width:100%">Payer ${safeAmount} DZD</button>` +
    '<p class="pay-notice">Paiement securise via CIB/Edahabia.</p>' +
    '</form>' +
    '</div>' +
    '<style>' +
    '.payment{padding:80px 10%;background:#0a1f33;text-align:center}' +
    '.payment h2{margin-bottom:40px;color:#00ff9f}' +
    '.pay-container{max-width:480px;margin:0 auto;background:#112b44;padding:40px;border-radius:15px;border:1px solid #1a3a55;text-align:left}' +
    '.pay-methods{display:flex;gap:12px;margin-bottom:24px}' +
    '.pay-option{flex:1;cursor:pointer}' +
    '.pay-option input{display:none}' +
    '.pay-card{display:block;text-align:center;padding:14px;border-radius:10px;border:2px solid #1a3a55;font-weight:700;font-size:1rem;transition:0.3s}' +
    '.pay-card.cib{color:#0066cc}' +
    '.pay-card.edahabia{color:#ff6600}' +
    '.pay-option.selected .pay-card{border-color:#00ff9f;background:rgba(0,255,159,0.08)}' +
    '.card-fields{display:flex;flex-direction:column;gap:14px;margin-bottom:20px}' +
    '.card-fields input{width:100%;padding:14px;border-radius:8px;border:1px solid #1a3a55;background:#0a1f33;color:white;font-size:1rem;box-sizing:border-box}' +
    '.card-fields input:focus{outline:none;border-color:#00ff9f}' +
    '.card-row{display:flex;gap:14px}' +
    '.card-row input{flex:1}' +
    '.pay-summary{border-top:1px solid #1a3a55;padding-top:16px;margin-bottom:20px}' +
    '.pay-line{display:flex;justify-content:space-between;font-size:1.1rem;font-weight:700}' +
    '.pay-notice{text-align:center;font-size:0.75rem;color:#5a7a9a;margin-top:16px}' +
    '</style>' +
    '<script>' +
    'document.querySelectorAll(".pay-option").forEach(function(o){o.addEventListener("click",function(){document.querySelectorAll(".pay-option").forEach(function(x){x.classList.remove("selected")});o.classList.add("selected")})});' +
    'document.getElementById("paymentForm").addEventListener("submit",function(e){' +
    'e.preventDefault();' +
    'var b=this.querySelector("button");' +
    'b.innerText="Traitement en cours...";' +
    'b.style.background="#1a3a55";b.style.color="#00ff9f";b.disabled=true;' +
    'setTimeout(function(){' +
    'var n=document.querySelector(".pay-notice");' +
    'n.innerText="Simulation OK - "+b.getAttribute("data-order")+" - "+b.getAttribute("data-amount")+" DZD";' +
    'n.style.color="#00ff9f";' +
    'b.innerText="Paiement simule avec succes";' +
    'b.style.background="rgba(0,204,85,0.15)";' +
    '},2500)' +
    '})' +
    '</script>' +
    '</section>'
  );
}

export function generateHtml(idea, category, projectId = '') {
  const safeIdea = String(idea).replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const cd = getCategoryData(category);
  const cards = cd.cards
    .map(([t, d]) => `            <div class="card"><h3>${t}</h3><p>${d}</p></div>`)
    .join('\n');
  const logoSrc = projectId ? `/projects/${projectId}/logo.svg` : 'logo.svg';
  const logo = `<img src="${logoSrc}" alt="Logo" class="logo" onerror="this.style.display='none'">`;
  const word = safeIdea.split(/\s+/)[0] || 'Startup';
  const yr = new Date().getFullYear();

  return `<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="generator" content="${PRODUCT}/${VERSION}">
<title>${safeIdea}</title>
<style>
*{margin:0;padding:0;box-sizing:border-box;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif}
body{background:#050d14;color:#fff;line-height:1.6}
nav{display:flex;justify-content:space-between;align-items:center;padding:20px 10%;background:rgba(10,31,51,0.9);backdrop-filter:blur(10px);position:fixed;width:100%;top:0;z-index:1000;border-bottom:1px solid #112b44}
nav .logo-text{font-size:1.5rem;color:#00ff9f;font-weight:bold}
nav ul{list-style:none;display:flex;gap:20px}
nav ul li a{color:#fff;text-decoration:none;transition:0.3s}
nav ul li a:hover{color:#00ff9f}
.hero{height:100vh;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:radial-gradient(circle at top right,#112b44,#050d14);padding:0 20px}
.hero .logo{width:150px;height:150px;border-radius:50%;border:4px solid #00ff9f;margin-bottom:30px;box-shadow:0 0 30px rgba(0,255,159,0.3);object-fit:cover}
.hero h1{font-size:3.5rem;color:#00ff9f;margin-bottom:20px;text-transform:uppercase;letter-spacing:2px}
.hero p{font-size:1.2rem;color:#a0c4e8;max-width:600px;margin-bottom:40px}
.btn{background:linear-gradient(45deg,#00ff9f,#00cc7a);color:#050d14;padding:18px 45px;border-radius:50px;font-size:1.2rem;font-weight:bold;text-decoration:none;display:inline-block;transition:transform 0.3s,box-shadow 0.3s;border:none;cursor:pointer}
.btn:hover{transform:translateY(-5px);box-shadow:0 10px 20px rgba(0,255,159,0.4)}
.features{padding:100px 10%;background:#0a1f33}
.features h2{text-align:center;font-size:2.5rem;margin-bottom:50px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:30px}
.card{background:#112b44;padding:30px;border-radius:15px;text-align:center;border:1px solid #1a3a55;transition:0.3s}
.card:hover{transform:translateY(-10px);border-color:#00ff9f;box-shadow:0 10px 20px rgba(0,0,0,0.3)}
.card h3{color:#00ff9f;margin-bottom:15px}
.contact{padding:80px 10%;background:#050d14;text-align:center}
.contact h2{margin-bottom:40px;color:#00ff9f}
.form-container{max-width:500px;margin:0 auto;background:#112b44;padding:40px;border-radius:15px;border:1px solid #1a3a55}
input,textarea{width:100%;padding:15px;margin-bottom:20px;border-radius:8px;border:1px solid #1a3a55;background:#0a1f33;color:white;font-size:1rem}
input:focus,textarea:focus{outline:none;border-color:#00ff9f}
textarea{height:100px;resize:none}
footer{text-align:center;padding:30px;background:#050d14;color:#5a7a9a;border-top:1px solid #112b44}
@media(max-width:768px){nav ul{display:none}.hero h1{font-size:2.2rem}}
</style>
</head>
<body>
<nav><div class="logo-text">${word}</div><ul><li><a href="#accueil">Accueil</a></li><li><a href="#services">Services</a></li><li><a href="#contact">Contact</a></li></ul></nav>
<section class="hero" id="accueil">${logo}<h1>${safeIdea}</h1><p>Solution 100% algerienne, concue par NSP-SIG-MCLDZ.</p><a href="#contact" class="btn">Demarrer votre projet</a></section>
<section class="features" id="services"><h2>${cd.titre_section}</h2><div class="grid">${cards}</div></section>
<section class="contact" id="contact"><h2>Demarrer votre projet</h2><div class="form-container"><form id="contactForm"><input type="text" id="name" placeholder="Votre nom complet" required><input type="tel" id="phone" placeholder="Telephone (0555XXXXXX)" required><textarea id="message" placeholder="Decrivez votre besoin..."></textarea><button type="submit" class="btn" style="width:100%">Envoyer ma demande</button></form></div></section>
<footer><p>&copy; ${yr} ${safeIdea} | Propulse par <strong style="color:#00ff9f">NSP-SIG-MCLDZ</strong></p></footer>
<script>
document.getElementById("contactForm").addEventListener("submit",function(e){e.preventDefault();var l={name:document.getElementById("name").value,phone:document.getElementById("phone").value,message:document.getElementById("message").value,projectId:"${projectId}",date:new Date().toISOString()};var ls=JSON.parse(localStorage.getItem("mcldz_leads")||"[]");ls.push(l);localStorage.setItem("mcldz_leads",JSON.stringify(ls));fetch("/save-lead",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(l)}).catch(function(){});var b=this.querySelector("button");b.innerText="Merci ! Nous vous recontacterons.";b.style.background="#1a3a55";b.style.color="#00ff9f";b.disabled=true});
</script>
</body></html>`;
}

export class ErrorHandler {
  constructor(maxHistory = 100) {
    this.errors = [];
    this.maxHistory = maxHistory;
  }

  handle(level, module, message, details = {}) {
    const err = {
      level: String(level).toUpperCase(),
      module,
      message,
      details,
      timestamp: new Date().toISOString(),
    };
    this.errors.push(err);
    if (this.errors.length > this.maxHistory) {
      this.errors = this.errors.slice(-this.maxHistory);
    }
    return err;
  }

  safeExecute(module, fn, ...args) {
    try {
      return fn(...args);
    } catch (e) {
      this.handle('ERROR', module, e.message);
      return null;
    }
  }

  getStats() {
    const stats = { DEBUG: 0, INFO: 0, WARNING: 0, ERROR: 0, CRITICAL: 0 };
    for (const err of this.errors) {
      stats[err.level] = (stats[err.level] || 0) + 1;
    }
    return stats;
  }

  getRecent(count = 10) {
    return this.errors.slice(-count);
  }
}

export class ZCoreStore {
  constructor() {
    this.startTime = Date.now();
    this.sessionId = crypto.createHash('sha256').update(String(this.startTime)).digest('hex').slice(0, 16);
    this.projects = new Map();
    this.leads = [];
    this.logs = [];
    this.errorHandler = new ErrorHandler();
    this._seedInitialProjects();
  }

  _seedInitialProjects() {
    const seeds = [
      { id: 'PROJ_20260917_1007', idea: 'Vetements traditionnels algeriens', date: '2026-09-17T10:07:00.000Z' },
      { id: 'PROJ_20260917_1038', idea: "Marketplace d'artisanat local", date: '2026-09-17T10:38:00.000Z' },
      { id: 'PROJ_20260917_1042', idea: 'IA traducteur Darija/Francais/Anglais', date: '2026-09-17T10:42:00.000Z' },
    ];
    for (const s of seeds) {
      this.createStartup(s.idea, { id: s.id, date: s.date });
    }
  }

  createStartup(rawIdea, opts = {}) {
    const idea = sanitizeIdea(rawIdea);
    const now = opts.date || new Date().toISOString();
    const pid = opts.id || `PROJ_${now.slice(0, 10).replace(/-/g, '')}_${now.slice(11, 16).replace(/:/g, '')}_${Math.floor(Math.random() * 90 + 10)}`;
    const category = detectCategory(idea);
    const html = this.errorHandler.safeExecute('generator', generateHtml, idea, category, pid)
      ?? generateHtml(idea, category, pid);
    const svg = this.errorHandler.safeExecute('logo', generateLogoSvg, idea) ?? '';

    const rapport = {
      project_id: pid,
      idea,
      category,
      keywords: extractKeywords(idea),
      source_html: 'template_souverain',
      logo: svg ? 'svg_local' : 'echec',
      paiement: 'Non implemente - formulaire de contact uniquement',
      crm: 'localStorage + serveur local optionnel',
      conformite_nsp: 'Zero appel reseau etranger (in-memory store)',
      version: VERSION,
      date: now,
    };

    const projectRecord = {
      id: pid,
      rapport,
      html,
      svg,
      leads: [],
    };
    this.projects.set(pid, projectRecord);
    this.logs.push({
      project_id: pid,
      idea,
      category,
      date: now,
      status: 'success',
      version: VERSION,
    });
    return projectRecord;
  }

  saveLead(leadInput) {
    const lead = {
      name: String(leadInput?.name ?? '').slice(0, 120),
      phone: String(leadInput?.phone ?? '').slice(0, 32),
      message: String(leadInput?.message ?? '').slice(0, 1000),
      projectId: leadInput?.projectId ? String(leadInput.projectId) : null,
      phoneValid: leadInput?.phone ? validatePhone(String(leadInput.phone)) : false,
      date: leadInput?.date || new Date().toISOString(),
    };
    this.leads.push(lead);
    if (lead.projectId && this.projects.has(lead.projectId)) {
      this.projects.get(lead.projectId).leads.push(lead);
    }
    return lead;
  }
}
