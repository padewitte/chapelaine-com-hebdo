/**
 * Génération du document PDF (.pdf) de déclaration de frais kilométriques
 * et d'abandon de frais au profit de La Chapelaine Handball (art. 200 du CGI).
 */

const CHEMIN_ENTETE_CLUB = 'ressources/frais-km/entete-chapelaine.jpg';
const CHEMIN_PIED_PAGE_CLUB = 'ressources/frais-km/pied-de-page-chapelaine.jpg';

const CLUB_DEFAUT = {
  id: 'chapelaine',
  nom: 'La Chapelaine Handball',
  adresseDefaut: 'La Coutancière, Allée des Favrières, 44240 La Chapelle-sur-Erdre',
  villeSignature: 'La Chapelle-sur-Erdre',
  utiliseBanniereChapelaine: true,
  logoPdf: null,
};

let libsPdfChargees = false;

/**
 * Charge un script JS depuis un CDN s'il n'est pas déjà présent.
 * @param {string} url
 * @returns {Promise<void>}
 */
function chargerScript(url) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${url}"]`)) {
      resolve();
      return;
    }
    const script = document.createElement('script');
    script.src = url;
    script.onload = resolve;
    script.onerror = () => reject(new Error(`Échec du chargement : ${url}`));
    document.head.appendChild(script);
  });
}

/**
 * Charge dynamiquement jsPDF et jsPDF-AutoTable depuis le CDN.
 * @returns {Promise<void>}
 */
async function chargerBibliothequesPdf() {
  if (libsPdfChargees && window.jspdf?.jsPDF) return;

  await chargerScript('https://cdn.jsdelivr.net/npm/jspdf@2/dist/jspdf.umd.min.js');
  await chargerScript('https://cdn.jsdelivr.net/npm/jspdf-autotable@3/dist/jspdf.plugin.autotable.min.js');

  libsPdfChargees = true;
}

/**
 * Charge une image locale en Data URL base64, ou null en cas d'indisponibilité.
 * @param {string} chemin
 * @returns {Promise<string|null>}
 */
async function chargerImageDataUrl(chemin) {
  try {
    const reponse = await fetch(chemin);
    if (!reponse.ok) return null;
    const blob = await reponse.blob();
    return await new Promise(resolve => {
      const lecteur = new FileReader();
      lecteur.onloadend = () => resolve(typeof lecteur.result === 'string' ? lecteur.result : null);
      lecteur.onerror = () => resolve(null);
      lecteur.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

/**
 * Normalise une chaîne pour les polices standard WinAnsi de jsPDF (Helvetica).
 * @param {string} texte
 * @returns {string}
 */
function nettoyerTextePdf(texte) {
  return String(texte || '')
    .replace(/[\u00A0\u202F]/g, ' ')
    .replace(/[’‘]/g, '\'')
    .replace(/[“”]/g, '"')
    .replace(/œ/g, 'oe')
    .replace(/Œ/g, 'OE')
    .replace(/≤/g, '<=')
    .replace(/≥/g, '>=')
    .replace(/→/g, '->')
    .replace(/…/g, '...')
    .replace(/[–—]/g, '-');
}

/**
 * Formate la date du jour en JJ/MM/AAAA.
 * @returns {string}
 */
function obtenirDateDuJour() {
  const aujourdhui = new Date();
  const jour = String(aujourdhui.getDate()).padStart(2, '0');
  const mois = String(aujourdhui.getMonth() + 1).padStart(2, '0');
  const annee = aujourdhui.getFullYear();
  return `${jour}/${mois}/${annee}`;
}

/**
 * Formate un montant numérique en format monétaire français (ex: "127,20").
 * @param {number} montant
 * @returns {string}
 */
function formaterMontant(montant) {
  return (Number(montant) || 0).toFixed(2).replace('.', ',');
}

/**
 * Nettoie une chaîne pour un nom de fichier.
 * @param {string} texte
 * @returns {string}
 */
function nettoyerNomFichier(texte) {
  return (texte || '')
    .trim()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_');
}

/**
 * Détermine la ou les saisons (septembre à juin) et l'année civile couvertes par les déplacements cochés.
 * @param {Object[]} deplacements
 * @param {string} [saisonExplicite]
 * @param {number|null} [anneeCivile]
 * @returns {string}
 */
function determinerLibelleSaisons(deplacements, saisonExplicite = '', anneeCivile = null) {
  const saisons = saisonExplicite
    ? [saisonExplicite]
    : [...new Set((deplacements || []).map(d => d.saison).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));

  const annee = anneeCivile || (deplacements || []).find(d => d.anneeCivile)?.anneeCivile || null;

  if (saisons.length > 0) {
    const libelleSaisons = saisons.join(' & ');
    return annee ? `${libelleSaisons} - Année civile ${annee}` : libelleSaisons;
  }

  const aujourdhui = new Date();
  const anneeCourante = aujourdhui.getFullYear();
  const mois = aujourdhui.getMonth() + 1;
  const saisonCourante = mois >= 9 ? `${anneeCourante}/${anneeCourante + 1}` : `${anneeCourante - 1}/${anneeCourante}`;
  return annee ? `${saisonCourante} - Année civile ${annee}` : saisonCourante;
}

/**
 * Ajoute une nouvelle page si la hauteur demandée dépasse la zone disponible avant le pied de page.
 * @param {Object} doc
 * @param {number} yActuel
 * @param {number} hauteurRequise
 * @returns {number}
 */
function verifierSautDePage(doc, yActuel, hauteurRequise) {
  const limiteBas = 262;
  if (yActuel + hauteurRequise > limiteBas) {
    doc.addPage();
    return 18;
  }
  return yActuel;
}

/**
 * Génère et télécharge le document PDF (.pdf) d'abandon de frais kilométriques.
 * @param {Object} parametres
 * @returns {Promise<void>}
 */
export async function genererDocumentAbandonPdf(parametres) {
  await chargerBibliothequesPdf();

  const JsPdfCtor = window.jspdf?.jsPDF;
  if (!JsPdfCtor) {
    throw new Error('La bibliothèque jsPDF n\'est pas disponible.');
  }

  const club = { ...CLUB_DEFAUT, ...(parametres.club || {}) };
  const nomClub = nettoyerTextePdf(club.nom);
  const villeSignature = nettoyerTextePdf(club.villeSignature);

  const [enteteDataUrl, piedPageDataUrl, logoClubDataUrl] = await Promise.all([
    club.utiliseBanniereChapelaine ? chargerImageDataUrl(CHEMIN_ENTETE_CLUB) : Promise.resolve(null),
    club.utiliseBanniereChapelaine ? chargerImageDataUrl(CHEMIN_PIED_PAGE_CLUB) : Promise.resolve(null),
    club.logoPdf ? chargerImageDataUrl(club.logoPdf) : Promise.resolve(null),
  ]);

  const doc = new JsPdfCtor({ unit: 'mm', format: 'a4' });
  const margeG = 14;
  const largeurUtile = 210 - margeG * 2;

  const prenom = nettoyerTextePdf((parametres.prenom || '').trim());
  const nom = nettoyerTextePdf((parametres.nom || '').trim().toUpperCase());
  const adresse = nettoyerTextePdf((parametres.adresse || '').trim());
  const vehicule = nettoyerTextePdf(parametres.libelleVehicule || '');
  const immat = nettoyerTextePdf((parametres.immatriculation || '').trim().toUpperCase() || 'Non renseignée');
  const baremeFormule = nettoyerTextePdf(parametres.formuleBareme || '');
  const periode = nettoyerTextePdf(
    determinerLibelleSaisons(parametres.deplacements, parametres.saison, parametres.anneeCivile)
  );
  const montantTotal = formaterMontant(parametres.montantTotal);
  const reductionImpot = formaterMontant(parametres.reductionImpot);
  const dateDuJour = obtenirDateDuJour();

  // 1. En-tête officielle du club sur la première page
  let y = 16;
  if (club.utiliseBanniereChapelaine && enteteDataUrl) {
    doc.addImage(enteteDataUrl, 'JPEG', 0, 0, 210, 45.4);
    y = 50;
  } else if (!club.utiliseBanniereChapelaine && logoClubDataUrl) {
    doc.addImage(logoClubDataUrl, 'PNG', margeG, 10, 20, 23);
    doc.setTextColor(45, 50, 60);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.text(nomClub.toUpperCase(), margeG + 25, 19);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(100, 106, 118);
    doc.text(nettoyerTextePdf(club.adresseDefaut || ''), margeG + 25, 25.5);

    doc.setDrawColor(190, 196, 206);
    doc.line(margeG, 36, 210 - margeG, 36);
    y = 43;
  } else {
    doc.setFillColor(68, 74, 84);
    doc.rect(0, 0, 210, 20, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text(nomClub.toUpperCase(), margeG, 13);
    y = 28;
  }

  // 2. Titre & cadre légal
  doc.setTextColor(24, 28, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  const titre = nettoyerTextePdf(`Déclaration de frais kilométriques et abandon de frais (${periode})`);
  const lignesTitre = doc.splitTextToSize(titre, largeurUtile);
  doc.text(lignesTitre, margeG, y);
  y += lignesTitre.length * 5.5 + 1;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(90, 96, 110);
  const sousTitre = nettoyerTextePdf(
    'Document établi en application de l\'article 200 du Code général des impôts (CGI) et de l\'instruction fiscale BOI-IR-RICI-250-20.'
  );
  const lignesSousTitre = doc.splitTextToSize(sousTitre, largeurUtile);
  doc.text(lignesSousTitre, margeG, y);
  y += lignesSousTitre.length * 4 + 4;

  // 3. Encadré identité bénévole & véhicule
  doc.setFillColor(247, 248, 250);
  doc.setDrawColor(215, 220, 228);
  doc.roundedRect(margeG, y, largeurUtile, 27, 2, 2, 'FD');

  doc.setTextColor(24, 28, 36);
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.text('Bénévole déclarant :', margeG + 4, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.text(`${prenom} ${nom}`, margeG + 42, y + 6);

  doc.setFont('helvetica', 'bold');
  doc.text('Adresse de départ :', margeG + 4, y + 12);
  doc.setFont('helvetica', 'normal');
  const lignesAdresse = doc.splitTextToSize(adresse, largeurUtile - 46);
  doc.text(lignesAdresse[0] || '', margeG + 42, y + 12);

  doc.setFont('helvetica', 'bold');
  doc.text('Véhicule utilisé :', margeG + 4, y + 18);
  doc.setFont('helvetica', 'normal');
  doc.text(`${vehicule} - Immatriculation : ${immat}`, margeG + 42, y + 18);

  doc.setFont('helvetica', 'bold');
  doc.text('Barème appliqué :', margeG + 4, y + 24);
  doc.setFont('helvetica', 'normal');
  doc.text(`Barème fiscal officiel de l'État (${baremeFormule})`, margeG + 42, y + 24);

  y += 33;

  // 4. Tableau détaillé des déplacements
  const lignesTableau = (parametres.deplacements || []).map(d => [
    nettoyerTextePdf(d.dateStr),
    nettoyerTextePdf(d.collectifDocx || d.collectif),
    nettoyerTextePdf(d.adversaire),
    nettoyerTextePdf(d.lieu),
    `${d.kmAr} km`,
  ]);

  doc.autoTable({
    startY: y,
    margin: { top: 18, right: margeG, bottom: 32, left: margeG },
    head: [['Date', 'Collectif / Poule', 'Adversaire', 'Lieu du déplacement', 'Distance A/R']],
    body: lignesTableau,
    styles: {
      font: 'helvetica',
      fontSize: 8.2,
      cellPadding: 2.3,
      textColor: [30, 34, 42],
      lineColor: [222, 226, 232],
      lineWidth: 0.2,
    },
    headStyles: {
      fillColor: [68, 74, 84],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [250, 251, 253],
    },
    columnStyles: {
      0: { cellWidth: 21 },
      1: { cellWidth: 46 },
      2: { cellWidth: 36 },
      3: { cellWidth: 'auto' },
      4: { cellWidth: 22, halign: 'right', fontStyle: 'bold' },
    },
  });

  y = (doc.lastAutoTable?.finalY || y) + 6;

  // 5. Encadré récapitulatif
  y = verifierSautDePage(doc, y, 22);
  doc.setFillColor(245, 246, 248);
  doc.setDrawColor(180, 186, 196);
  doc.roundedRect(margeG, y, largeurUtile, 16, 2, 2, 'FD');

  doc.setTextColor(30, 34, 42);
  doc.setFontSize(9.5);
  doc.setFont('helvetica', 'bold');
  doc.text(
    nettoyerTextePdf(`Total : ${parametres.deplacements.length} déplacement(s)  |  Distance totale : ${parametres.totalKm} km`),
    margeG + 4,
    y + 6.5
  );
  doc.setTextColor(45, 50, 60);
  doc.text(
    nettoyerTextePdf(`Montant évalué : ${montantTotal} EUR  (Réduction d'impôt estimée à 66 % : ${reductionImpot} EUR)`),
    margeG + 4,
    y + 12.5
  );

  y += 22;

  // 6. Déclaration expresse d'abandon de frais (BOI-IR-RICI-250-20)
  const declaration = nettoyerTextePdf(
    `« Je soussigné(e) ${prenom} ${nom}, demeurant ${adresse}, certifie sur l'honneur l'exactitude des déplacements déclarés ci-dessus, engagés à titre strictement bénévole, sans contrepartie et dans le seul intérêt de l'objet social de l'association ${nomClub} avec le véhicule immatriculé ${immat} (${vehicule}). `
    + `Je déclare renoncer expressément au remboursement des frais ci-dessus d'un montant de ${montantTotal} euros, et les laisser à l'association ${nomClub} en tant que don conformément à l'article 200 du Code général des impôts. »`
  );
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.8);
  const lignesDecl = doc.splitTextToSize(declaration, largeurUtile);
  const hauteurDecl = 7 + lignesDecl.length * 4 + 4;
  y = verifierSautDePage(doc, y, hauteurDecl);

  doc.setTextColor(24, 28, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.text('Déclaration expresse de renonciation au remboursement (BOI-IR-RICI-250-20) :', margeG, y);
  y += 5;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8.8);
  doc.text(lignesDecl, margeG, y);
  y += lignesDecl.length * 4 + 6;

  // 7. Cadres de signature
  y = verifierSautDePage(doc, y, 32);
  const largeurCol = (largeurUtile - 8) / 2;

  doc.setDrawColor(190, 196, 206);
  doc.setFillColor(255, 255, 255);
  doc.roundedRect(margeG, y, largeurCol, 30, 2, 2, 'FD');
  doc.roundedRect(margeG + largeurCol + 8, y, largeurCol, 30, 2, 2, 'FD');

  doc.setTextColor(24, 28, 36);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('Signature du bénévole déclarant', margeG + 4, y + 6);
  doc.text(`Cadre réservé à ${nomClub}`, margeG + largeurCol + 12, y + 6);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.2);
  doc.setTextColor(75, 82, 94);
  doc.text(`Fait à ${villeSignature}, le ${dateDuJour}`, margeG + 4, y + 11.5);
  doc.text('Signature précédée de « Bon pour abandon de frais » :', margeG + 4, y + 16.5);

  doc.text('Vérifié par le Trésorier / Président le : ____/____/202__', margeG + largeurCol + 12, y + 11.5);
  const lignesCerfa = doc.splitTextToSize(
    'Pièce à conserver en comptabilité avec copie de la carte grise pour délivrance du reçu fiscal Cerfa n° 11580.',
    largeurCol - 8
  );
  doc.text(lignesCerfa, margeG + largeurCol + 12, y + 16.5);

  // 8. Pied de page officiel sur toutes les pages
  const nbPages = doc.getNumberOfPages();
  for (let i = 1; i <= nbPages; i += 1) {
    doc.setPage(i);
    if (club.utiliseBanniereChapelaine && piedPageDataUrl) {
      doc.addImage(piedPageDataUrl, 'JPEG', 0, 272, 210, 25);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(120, 126, 138);
      doc.text(`Page ${i} / ${nbPages}`, 196, 269, { align: 'right' });
    } else {
      doc.setDrawColor(200, 205, 214);
      doc.line(margeG, 278, 210 - margeG, 278);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(7.5);
      doc.setTextColor(110, 116, 128);
      doc.text(`${nomClub} - ${villeSignature}`, margeG, 284);
      doc.text(`Page ${i} / ${nbPages}`, 196, 284, { align: 'right' });
    }
  }

  const clubClean = nettoyerNomFichier(club.id || 'club');
  const nomClean = nettoyerNomFichier(parametres.nom || 'benevole');
  const prenomClean = nettoyerNomFichier(parametres.prenom || '');
  const suffixe = prenomClean ? `${nomClean}_${prenomClean}` : nomClean;
  const suffixeAnnee = parametres.anneeCivile ? `_${parametres.anneeCivile}` : '';
  doc.save(`abandon_frais_km_${clubClean}_${suffixe}${suffixeAnnee}.pdf`);
}
