// ===== Mes habitudes : le cerveau de l'application =====

// ===== 1. La date du jour =====
const aujourdhui = new Date();
const texteDate = aujourdhui.toLocaleDateString("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long"
});
document.getElementById("date-du-jour").textContent = texteDate;

// ===== 1 bis. Le message du jour =====
const MESSAGES = [
  "Chaque petit pas compte. 🌱",
  "10 minutes, c'est peu, mais tous les jours, c'est énorme. 💪",
  "Tu n'as pas besoin d'être parfait, juste régulier. ✨",
  "Aujourd'hui est une nouvelle page. 📖",
  "Les grandes choses sont faites d'une série de petites choses. 🧱",
  "Commence là où tu es, avec ce que tu as. 🚀",
  "Une habitude, c'est un vote pour la personne que tu veux devenir. 🗳️",
  "Fier de toi d'être là aujourd'hui. 🙌",
  "Rater un jour, ça arrive. En rater deux, c'est le début d'une autre habitude. 😉",
  "Le meilleur moment, c'est maintenant. ⏰"
];

const numeroDuJour = Math.round(
  new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), aujourdhui.getDate()).getTime() / 86400000
);
document.getElementById("encouragement").textContent = MESSAGES[numeroDuJour % MESSAGES.length];

// ===== 2. La mémoire des coches (le carnet du navigateur) =====
const NOM_DU_CARNET = "mes-habitudes";

function chargerHistorique() {
  const texte = localStorage.getItem(NOM_DU_CARNET);
  if (texte === null) {
    return {};
  }
  return JSON.parse(texte);
}

function sauvegarderHistorique() {
  localStorage.setItem(NOM_DU_CARNET, JSON.stringify(historique));
}

function cleDuJour(date) {
  const annee = date.getFullYear();
  const mois = String(date.getMonth() + 1).padStart(2, "0");
  const jour = String(date.getDate()).padStart(2, "0");
  return annee + "-" + mois + "-" + jour;
}

const historique = chargerHistorique();
const cleAujourdhui = cleDuJour(aujourdhui);

if (historique[cleAujourdhui] === undefined) {
  historique[cleAujourdhui] = {};
}

// ===== 3. La liste des habitudes (elle aussi dans le carnet) =====
const NOM_DE_LA_LISTE = "mes-habitudes-liste";

// La liste de départ, utilisée seulement la toute première fois
// objectif = nombre de jours par semaine (7 = tous les jours)
const HABITUDES_DE_DEPART = [
  { id: "lecture",   nom: "📖 10 min de lecture",   creeLe: "2000-01-01", objectif: 5 },
  { id: "rangement", nom: "🧹 10 min de rangement", creeLe: "2000-01-01", objectif: 5 },
  { id: "sport",     nom: "🏃 10 min de sport",     creeLe: "2000-01-01", objectif: 3 }
];

// Les objectifs de départ, pour les habitudes enregistrées avant cette version
const OBJECTIFS_DE_DEPART = { lecture: 5, rangement: 5, sport: 3 };

function chargerHabitudes() {
  const texte = localStorage.getItem(NOM_DE_LA_LISTE);
  if (texte === null) {
    return HABITUDES_DE_DEPART;
  }
  const liste = JSON.parse(texte);

  // Mise à jour : une habitude sans objectif en reçoit un
  for (const habitude of liste) {
    if (habitude.objectif === undefined) {
      if (OBJECTIFS_DE_DEPART[habitude.id] !== undefined) {
        habitude.objectif = OBJECTIFS_DE_DEPART[habitude.id];
      } else {
        habitude.objectif = 7;
      }
    }
  }
  return liste;
}

function sauvegarderHabitudes() {
  localStorage.setItem(NOM_DE_LA_LISTE, JSON.stringify(habitudes));
}

const habitudes = chargerHabitudes();

// Les habitudes qui existaient déjà ce jour-là
// (une habitude ajoutée aujourd'hui ne compte pas pour les jours passés)
function habitudesActivesLe(cle) {
  const actives = [];
  for (const habitude of habitudes) {
    if (habitude.creeLe <= cle) {
      actives.push(habitude);
    }
  }
  return actives;
}

// ===== 4. Dessiner la liste des habitudes =====
function afficherHabitudes() {
  const zone = document.getElementById("liste-habitudes");
  zone.innerHTML = "";

  for (const habitude of habitudes) {
    // La carte
    const carte = document.createElement("div");
    carte.className = "habitude";

    // La zone qu'on touche pour cocher
    const zoneCochable = document.createElement("label");
    zoneCochable.className = "zone-cochable";

    const caseACocher = document.createElement("input");
    caseACocher.type = "checkbox";
    caseACocher.checked = historique[cleAujourdhui][habitude.id] === true;
    caseACocher.addEventListener("change", function () {
      historique[cleAujourdhui][habitude.id] = caseACocher.checked;
      sauvegarderHistorique();
      toutRafraichir();
    });

    const infos = document.createElement("div");
    infos.className = "infos";

    const nom = document.createElement("span");
    nom.className = "nom";
    nom.textContent = habitude.nom;

    const stats = document.createElement("span");
    stats.className = "stats";
    stats.id = "stats-" + habitude.id;

    infos.appendChild(nom);
    infos.appendChild(stats);
    zoneCochable.appendChild(caseACocher);
    zoneCochable.appendChild(infos);

    // Le bouton poubelle (visible seulement en mode modification)
    const boutonSupprimer = document.createElement("button");
    boutonSupprimer.type = "button";
    boutonSupprimer.className = "bouton-supprimer";
    boutonSupprimer.textContent = "🗑️";
    boutonSupprimer.addEventListener("click", function () {
      supprimerHabitude(habitude);
    });

    // Le choix de l'objectif (visible seulement en mode modification)
    const choixObjectif = document.createElement("select");
    choixObjectif.className = "choix-objectif";
    for (let n = 7; n >= 1; n--) {
      const option = document.createElement("option");
      option.value = n;
      option.textContent = n + "/7";
      if (n === habitude.objectif) {
        option.selected = true;
      }
      choixObjectif.appendChild(option);
    }
    choixObjectif.addEventListener("change", function () {
      habitude.objectif = Number(choixObjectif.value);
      sauvegarderHabitudes();
      toutRafraichir();
    });

    carte.appendChild(zoneCochable);
    carte.appendChild(choixObjectif);
    carte.appendChild(boutonSupprimer);
    zone.appendChild(carte);
  }
}

// ===== 5. Le compteur =====
function mettreAJourCompteur() {
  const compteur = document.getElementById("compteur");

  if (habitudes.length === 0) {
    compteur.textContent = "✏️ Ajoute ta première habitude !";
    return;
  }

  let nombreFaites = 0;
  for (const habitude of habitudes) {
    if (historique[cleAujourdhui][habitude.id] === true) {
      nombreFaites++;
    }
  }

  if (nombreFaites === habitudes.length) {
    compteur.textContent = "🎉 Bravo, journée parfaite !";
  } else if (nombreFaites === 0) {
    compteur.textContent = "C'est parti ! 💪";
  } else {
    compteur.textContent = nombreFaites + " / " + habitudes.length + " habitudes faites";
  }
}

// ===== 6. Les statistiques =====
function faitLe(date, idHabitude) {
  const fiche = historique[cleDuJour(date)];
  return fiche !== undefined && fiche[idHabitude] === true;
}

function calculerSerieJours(idHabitude) {
  const jour = new Date();
  if (!faitLe(jour, idHabitude)) {
    jour.setDate(jour.getDate() - 1);
  }
  let serie = 0;
  while (faitLe(jour, idHabitude)) {
    serie++;
    jour.setDate(jour.getDate() - 1);
  }
  return serie;
}

function compterJoursReussis(idHabitude) {
  let total = 0;
  for (const cle in historique) {
    if (historique[cle][idHabitude] === true) {
      total++;
    }
  }
  return total;
}

function calculerRecordJours(idHabitude) {
  let record = 0;
  for (const cle in historique) {
    const jour = new Date(cle + "T12:00:00");
    const veille = new Date(jour);
    veille.setDate(veille.getDate() - 1);

    if (faitLe(jour, idHabitude) && !faitLe(veille, idHabitude)) {
      let longueur = 0;
      while (faitLe(jour, idHabitude)) {
        longueur++;
        jour.setDate(jour.getDate() + 1);
      }
      if (longueur > record) {
        record = longueur;
      }
    }
  }
  return record;
}

// Une journée est parfaite si toutes les habitudes qui existaient ce jour-là ont été faites
function estParfaite(date) {
  const actives = habitudesActivesLe(cleDuJour(date));
  if (actives.length === 0) {
    return false;
  }
  for (const habitude of actives) {
    if (!faitLe(date, habitude.id)) {
      return false;
    }
  }
  return true;
}

function compterJourneesParfaites() {
  let total = 0;
  for (const cle in historique) {
    if (estParfaite(new Date(cle + "T12:00:00"))) {
      total++;
    }
  }
  return total;
}

// ----- Les semaines (du lundi au dimanche) -----

// Le lundi de la semaine d'une date
function lundiDe(date) {
  const lundi = new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12);
  lundi.setDate(lundi.getDate() - (lundi.getDay() + 6) % 7);
  return lundi;
}

// Combien de jours l'habitude a été faite dans la semaine qui commence ce lundi
function joursFaitsDansLaSemaine(lundi, idHabitude) {
  let nombre = 0;
  const jour = new Date(lundi);
  for (let i = 0; i < 7; i++) {
    if (faitLe(jour, idHabitude)) {
      nombre++;
    }
    jour.setDate(jour.getDate() + 1);
  }
  return nombre;
}

function semaineReussie(lundi, habitude) {
  return joursFaitsDansLaSemaine(lundi, habitude.id) >= habitude.objectif;
}

// Les semaines réussies d'affilée
// (si la semaine en cours n'est pas encore réussie, on compte à partir de la précédente)
function calculerSerieSemaines(habitude) {
  const lundi = lundiDe(new Date());
  if (!semaineReussie(lundi, habitude)) {
    lundi.setDate(lundi.getDate() - 7);
  }
  let serie = 0;
  while (semaineReussie(lundi, habitude)) {
    serie++;
    lundi.setDate(lundi.getDate() - 7);
  }
  return serie;
}

// La plus longue suite de semaines réussies
function calculerRecordSemaines(habitude) {
  // On part de la plus ancienne date du carnet
  let premiereCle = cleAujourdhui;
  for (const cle in historique) {
    if (cle < premiereCle) {
      premiereCle = cle;
    }
  }

  const lundi = lundiDe(new Date(premiereCle + "T12:00:00"));
  const dernierLundi = lundiDe(new Date());
  let record = 0;
  let enCours = 0;

  while (lundi <= dernierLundi) {
    if (semaineReussie(lundi, habitude)) {
      enCours++;
      if (enCours > record) {
        record = enCours;
      }
    } else {
      enCours = 0;
    }
    lundi.setDate(lundi.getDate() + 7);
  }
  return record;
}

// ----- Quotidienne ou pas ? -----
function estQuotidienne(habitude) {
  return habitude.objectif === 7;
}

function calculerSerie(habitude) {
  if (estQuotidienne(habitude)) {
    return calculerSerieJours(habitude.id);
  }
  return calculerSerieSemaines(habitude);
}

function calculerRecord(habitude) {
  if (estQuotidienne(habitude)) {
    return calculerRecordJours(habitude.id);
  }
  return calculerRecordSemaines(habitude);
}

function enJours(nombre) {
  if (nombre > 1) {
    return nombre + " jours";
  }
  return nombre + " jour";
}

function enSemaines(nombre) {
  if (nombre > 1) {
    return nombre + " semaines";
  }
  return nombre + " semaine";
}

function afficherStatistiques() {
  for (const habitude of habitudes) {
    let texte = "";
    if (estQuotidienne(habitude)) {
      texte = "🔥 Série : " + enJours(calculerSerie(habitude)) +
        "  ·  🏆 Record : " + enJours(calculerRecord(habitude));
    } else {
      const faitsCetteSemaine = joursFaitsDansLaSemaine(lundiDe(new Date()), habitude.id);
      texte = "📅 Semaine : " + faitsCetteSemaine + "/" + habitude.objectif +
        "  ·  🔥 Série : " + enSemaines(calculerSerie(habitude)) +
        "  ·  🏆 Record : " + enSemaines(calculerRecord(habitude));
    }
    texte = texte + "  ·  ✅ Total : " + enJours(compterJoursReussis(habitude.id));
    document.getElementById("stats-" + habitude.id).textContent = texte;
  }

  document.getElementById("parfaites").textContent =
    "⭐ Journées parfaites : " + compterJourneesParfaites();
}

// ===== 7. Les badges =====
// Les paliers des habitudes quotidiennes (en jours d'affilée)
const PALIERS_JOURS = [
  { seuil: 7,  emoji: "🥉", nom: "7 jours" },
  { seuil: 21, emoji: "🥈", nom: "21 jours" },
  { seuil: 30, emoji: "🥇", nom: "30 jours" }
];

// Les paliers des habitudes hebdomadaires (en semaines réussies d'affilée)
const PALIERS_SEMAINES = [
  { seuil: 2, emoji: "🥉", nom: "2 semaines" },
  { seuil: 4, emoji: "🥈", nom: "4 semaines" },
  { seuil: 8, emoji: "🥇", nom: "8 semaines" }
];

function afficherBadges() {
  const zone = document.getElementById("badges");
  zone.innerHTML = "";

  for (const habitude of habitudes) {
    const record = calculerRecord(habitude);

    let paliers = PALIERS_SEMAINES;
    if (estQuotidienne(habitude)) {
      paliers = PALIERS_JOURS;
    }

    const ligne = document.createElement("div");
    ligne.className = "ligne-badges";

    const titre = document.createElement("div");
    titre.className = "titre";
    titre.textContent = habitude.nom;
    ligne.appendChild(titre);

    for (const palier of paliers) {
      const badge = document.createElement("span");
      badge.className = "badge";
      if (record >= palier.seuil) {
        badge.textContent = palier.emoji + " " + palier.nom;
      } else {
        badge.textContent = "🔒 " + palier.nom;
        badge.classList.add("verrouille");
      }
      ligne.appendChild(badge);
    }

    zone.appendChild(ligne);
  }
}

// ===== 8. Le calendrier =====
const JOURS_SEMAINE = ["L", "M", "M", "J", "V", "S", "D"];

// Le mois affiché (on retient toujours le 1er du mois)
let moisAffiche = new Date(aujourdhui.getFullYear(), aujourdhui.getMonth(), 1);

function afficherCalendrier() {
  const zone = document.getElementById("calendrier");
  zone.innerHTML = "";

  const nomDuMois = moisAffiche.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  document.getElementById("titre-calendrier").textContent = "🗓️ " + nomDuMois;

  for (const lettre of JOURS_SEMAINE) {
    const entete = document.createElement("div");
    entete.className = "jour-semaine";
    entete.textContent = lettre;
    zone.appendChild(entete);
  }

  const annee = moisAffiche.getFullYear();
  const mois = moisAffiche.getMonth();
  const premierDuMois = new Date(annee, mois, 1);
  const nombreDeJours = new Date(annee, mois + 1, 0).getDate();

  const decalage = (premierDuMois.getDay() + 6) % 7;
  for (let i = 0; i < decalage; i++) {
    const vide = document.createElement("div");
    vide.className = "case-jour vide";
    zone.appendChild(vide);
  }

  for (let numero = 1; numero <= nombreDeJours; numero++) {
    const date = new Date(annee, mois, numero);
    const caseJour = document.createElement("div");
    caseJour.className = "case-jour";
    caseJour.textContent = numero;

    let auMoinsUne = false;
    for (const habitude of habitudes) {
      if (faitLe(date, habitude.id)) {
        auMoinsUne = true;
      }
    }

    if (estParfaite(date)) {
      caseJour.classList.add("parfait");
    } else if (auMoinsUne) {
      caseJour.classList.add("partiel");
    }

    // Le contour seulement sur le vrai jour d'aujourd'hui
    const cle = cleDuJour(date);
    if (cle === cleAujourdhui) {
      caseJour.classList.add("aujourdhui");
    }

    // Les jours passés et aujourd'hui peuvent être touchés pour être modifiés
    if (cle <= cleAujourdhui) {
      caseJour.classList.add("cliquable");
      caseJour.addEventListener("click", function () {
        choisirJour(cle);
      });
    }

    if (cle === jourSelectionne) {
      caseJour.classList.add("selectionne");
    }

    zone.appendChild(caseJour);
  }
}

// Les flèches pour changer de mois
document.getElementById("bouton-mois-precedent").addEventListener("click", function () {
  moisAffiche.setMonth(moisAffiche.getMonth() - 1);
  afficherCalendrier();
  afficherBilanMois();
});

document.getElementById("bouton-mois-suivant").addEventListener("click", function () {
  moisAffiche.setMonth(moisAffiche.getMonth() + 1);
  afficherCalendrier();
  afficherBilanMois();
});

// ===== 8 bis. Modifier un jour passé =====
let jourSelectionne = null; // aucun jour choisi au départ

function choisirJour(cle) {
  if (jourSelectionne === cle) {
    jourSelectionne = null; // toucher le même jour referme le panneau
  } else {
    jourSelectionne = cle;
  }
  afficherPanneau();
  afficherCalendrier();
}

function afficherPanneau() {
  const panneau = document.getElementById("panneau-jour");
  panneau.innerHTML = "";

  if (jourSelectionne === null) {
    panneau.classList.remove("ouvert");
    return;
  }
  panneau.classList.add("ouvert");

  const date = new Date(jourSelectionne + "T12:00:00");

  // L'en-tête : la date et un bouton pour fermer
  const entete = document.createElement("div");
  entete.className = "entete-panneau";
  const titre = document.createElement("span");
  titre.textContent = "✏️ " + date.toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });
  const boutonFermer = document.createElement("button");
  boutonFermer.type = "button";
  boutonFermer.textContent = "✖";
  boutonFermer.addEventListener("click", function () {
    choisirJour(jourSelectionne);
  });
  entete.appendChild(titre);
  entete.appendChild(boutonFermer);
  panneau.appendChild(entete);

  const actives = habitudesActivesLe(jourSelectionne);
  if (actives.length === 0) {
    const rien = document.createElement("p");
    rien.textContent = "Aucune habitude n'existait ce jour-là.";
    panneau.appendChild(rien);
    return;
  }

  // Une case à cocher par habitude
  for (const habitude of actives) {
    const ligne = document.createElement("label");
    ligne.className = "ligne-panneau";

    const caseACocher = document.createElement("input");
    caseACocher.type = "checkbox";
    caseACocher.checked = faitLe(date, habitude.id);

    const cleDuPanneau = jourSelectionne;
    caseACocher.addEventListener("change", function () {
      if (historique[cleDuPanneau] === undefined) {
        historique[cleDuPanneau] = {};
      }
      historique[cleDuPanneau][habitude.id] = caseACocher.checked;
      sauvegarderHistorique();
      if (cleDuPanneau === cleAujourdhui) {
        afficherHabitudes(); // aujourd'hui : on met aussi à jour la liste du haut
      }
      toutRafraichir();
    });

    const nom = document.createElement("span");
    nom.textContent = habitude.nom;

    ligne.appendChild(caseACocher);
    ligne.appendChild(nom);
    panneau.appendChild(ligne);
  }
}

// ===== 8 ter. Les bilans de la semaine et du mois =====

// Fabrique une ligne : le nom, le score et une barre de progression
function creerLigneBilan(nom, faits, objectif, unite) {
  const ligne = document.createElement("div");
  ligne.className = "ligne-bilan";

  const haut = document.createElement("div");
  haut.className = "haut";
  const texteNom = document.createElement("span");
  texteNom.textContent = nom;
  const texteScore = document.createElement("span");
  texteScore.textContent = faits + " / " + objectif + " " + unite;
  if (faits >= objectif) {
    texteScore.textContent = texteScore.textContent + " ✅";
  }
  haut.appendChild(texteNom);
  haut.appendChild(texteScore);

  const barre = document.createElement("div");
  barre.className = "barre";
  const remplissage = document.createElement("div");
  remplissage.className = "remplissage";
  let pourcentage = Math.round(faits / objectif * 100);
  if (pourcentage > 100) {
    pourcentage = 100;
  }
  remplissage.style.width = pourcentage + "%";
  if (faits >= objectif) {
    remplissage.classList.add("atteint");
  }
  barre.appendChild(remplissage);

  ligne.appendChild(haut);
  ligne.appendChild(barre);
  return ligne;
}

function afficherBilanSemaine() {
  const zone = document.getElementById("bilan-semaine");
  zone.innerHTML = "";

  const lundi = lundiDe(new Date());
  const dimanche = new Date(lundi);
  dimanche.setDate(dimanche.getDate() + 6);
  document.getElementById("titre-bilan-semaine").textContent =
    "📊 Semaine du " + lundi.getDate() + " au " +
    dimanche.toLocaleDateString("fr-FR", { day: "numeric", month: "long" });

  let objectifsAtteints = 0;
  for (const habitude of habitudes) {
    const faits = joursFaitsDansLaSemaine(lundi, habitude.id);
    if (faits >= habitude.objectif) {
      objectifsAtteints++;
    }
    zone.appendChild(creerLigneBilan(habitude.nom, faits, habitude.objectif, "jours"));
  }

  const resume = document.createElement("div");
  resume.className = "resume-bilan";
  if (habitudes.length > 0 && objectifsAtteints === habitudes.length) {
    resume.textContent = "🏁 Tous les objectifs de la semaine sont atteints, bravo !";
  } else {
    resume.textContent = "🏁 Objectifs atteints : " + objectifsAtteints + " / " + habitudes.length;
  }
  zone.appendChild(resume);
}

// Le bilan du mois affiché dans le calendrier
function afficherBilanMois() {
  const zone = document.getElementById("bilan-mois");
  zone.innerHTML = "";

  const titre = document.createElement("div");
  titre.className = "titre-bilan";
  titre.textContent = "📊 Bilan de " +
    moisAffiche.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
  zone.appendChild(titre);

  const annee = moisAffiche.getFullYear();
  const mois = moisAffiche.getMonth();
  const nombreDeJours = new Date(annee, mois + 1, 0).getDate();

  for (const habitude of habitudes) {
    let faits = 0;
    for (let numero = 1; numero <= nombreDeJours; numero++) {
      if (faitLe(new Date(annee, mois, numero), habitude.id)) {
        faits++;
      }
    }
    // L'objectif du mois : l'objectif par semaine, ramené au nombre de jours du mois
    const objectifDuMois = Math.round(habitude.objectif * nombreDeJours / 7);
    zone.appendChild(creerLigneBilan(habitude.nom, faits, objectifDuMois, "jours"));
  }
}

// ===== 9. Ajouter et supprimer des habitudes =====
function ajouterHabitude(nom, objectif) {
  habitudes.push({
    id: "h" + Date.now(),
    nom: nom,
    creeLe: cleAujourdhui,
    objectif: objectif
  });
  sauvegarderHabitudes();
  afficherHabitudes();
  toutRafraichir();
}

function supprimerHabitude(habitude) {
  const confirmation = confirm("Supprimer « " + habitude.nom + " » ?");
  if (!confirmation) {
    return;
  }
  const position = habitudes.indexOf(habitude);
  habitudes.splice(position, 1);
  sauvegarderHabitudes();
  afficherHabitudes();
  toutRafraichir();
}

// Quand on valide le formulaire d'ajout
document.getElementById("formulaire-ajout").addEventListener("submit", function (evenement) {
  evenement.preventDefault(); // empêche la page de se recharger
  const champ = document.getElementById("nouvelle-habitude");
  const nom = champ.value.trim();
  if (nom === "") {
    return;
  }
  const objectif = Number(document.getElementById("objectif-nouvelle").value);
  ajouterHabitude(nom, objectif);
  champ.value = "";
});

// Le bouton qui active ou désactive le mode modification
const boutonModifier = document.getElementById("bouton-modifier");
boutonModifier.addEventListener("click", function () {
  document.body.classList.toggle("mode-edition");
  if (document.body.classList.contains("mode-edition")) {
    boutonModifier.textContent = "✅ Terminé";
  } else {
    boutonModifier.textContent = "✏️ Modifier mes habitudes";
  }
});

// ===== 10. Tout mettre à jour =====
function toutRafraichir() {
  mettreAJourCompteur();
  afficherStatistiques();
  afficherBadges();
  afficherCalendrier();
  afficherPanneau();
  afficherBilanSemaine();
  afficherBilanMois();
  afficherEtatMemoire();
}

// ===== 11. Changement de jour =====
// Sur téléphone, une appli peut rester ouverte en arrière-plan pendant des heures.
// Quand on y revient, si on a changé de jour, on recharge la page pour repartir sur le bon jour.
document.addEventListener("visibilitychange", function () {
  if (!document.hidden && cleDuJour(new Date()) !== cleAujourdhui) {
    location.reload();
  }
});

// ===== 12. Exporter et importer les données =====
const NOM_DERNIERE_SAUVEGARDE = "mes-habitudes-derniere-sauvegarde";

function afficherDerniereSauvegarde() {
  const zone = document.getElementById("derniere-sauvegarde");
  const cle = localStorage.getItem(NOM_DERNIERE_SAUVEGARDE);
  if (cle === null) {
    zone.textContent = "Aucune sauvegarde pour l'instant.";
  } else {
    const date = new Date(cle + "T12:00:00");
    zone.textContent = "Dernière sauvegarde : " +
      date.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
  }
}

// Exporter : on fabrique un fichier et on le télécharge
function exporterDonnees() {
  const sauvegarde = {
    application: "mes-habitudes",
    version: 1,
    exporteLe: cleAujourdhui,
    habitudes: habitudes,
    historique: historique
  };

  const texte = JSON.stringify(sauvegarde, null, 2);
  const fichier = new Blob([texte], { type: "application/json" });

  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(fichier);
  lien.download = "mes-habitudes-sauvegarde-" + cleAujourdhui + ".json";
  lien.click();

  // On libère la mémoire un peu plus tard, une fois le téléchargement lancé
  setTimeout(function () {
    URL.revokeObjectURL(lien.href);
  }, 1000);

  localStorage.setItem(NOM_DERNIERE_SAUVEGARDE, cleAujourdhui);
  afficherDerniereSauvegarde();
}

// Importer : on lit le fichier choisi, on vérifie, puis on remplace les données
function importerDonnees(fichier) {
  const lecteur = new FileReader();

  lecteur.onload = function () {
    let donnees;
    try {
      donnees = JSON.parse(lecteur.result);
    } catch (erreur) {
      alert("❌ Ce fichier n'est pas une sauvegarde valide.");
      return;
    }

    if (donnees.application !== "mes-habitudes" ||
        !Array.isArray(donnees.habitudes) ||
        typeof donnees.historique !== "object") {
      alert("❌ Ce fichier n'est pas une sauvegarde de Mes habitudes.");
      return;
    }

    const dateSauvegarde = new Date(donnees.exporteLe + "T12:00:00")
      .toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

    const confirmation = confirm(
      "Remplacer toutes tes données actuelles par la sauvegarde du " + dateSauvegarde + " ?\n\n" +
      "Conseil : exporte d'abord tes données actuelles si tu veux les garder."
    );
    if (!confirmation) {
      return;
    }

    localStorage.setItem(NOM_DU_CARNET, JSON.stringify(donnees.historique));
    localStorage.setItem(NOM_DE_LA_LISTE, JSON.stringify(donnees.habitudes));
    alert("✅ Sauvegarde importée !");
    location.reload(); // on recharge la page pour tout réafficher
  };

  lecteur.readAsText(fichier);
}

document.getElementById("bouton-exporter").addEventListener("click", exporterDonnees);

// Le bouton « Importer » ouvre le sélecteur de fichier, qui est caché
const champFichier = document.getElementById("fichier-import");
document.getElementById("bouton-importer").addEventListener("click", function () {
  champFichier.click();
});

champFichier.addEventListener("change", function () {
  const fichier = champFichier.files[0];
  if (fichier !== undefined) {
    importerDonnees(fichier);
  }
  champFichier.value = ""; // pour pouvoir choisir à nouveau le même fichier
});

// ===== 13. Protéger la mémoire et vérifier son état =====

// Demande au navigateur de ne pas effacer nos données de lui-même
// (sinon, il peut les supprimer s'il manque de place sur le téléphone)
function protegerLaMemoire() {
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().then(function () {
      afficherEtatMemoire();
    });
  }
}

// Affiche combien de jours sont enregistrés, depuis quand, et si la mémoire est protégée
function afficherEtatMemoire() {
  let nombreDeJours = 0;
  let premiereCle = null;
  for (const cle in historique) {
    let auMoinsUne = false;
    for (const id in historique[cle]) {
      if (historique[cle][id] === true) {
        auMoinsUne = true;
      }
    }
    if (auMoinsUne) {
      nombreDeJours++;
      if (premiereCle === null || cle < premiereCle) {
        premiereCle = cle;
      }
    }
  }

  let texte = "📦 Jours enregistrés : " + nombreDeJours;
  if (premiereCle !== null) {
    texte = texte + " (depuis le " + new Date(premiereCle + "T12:00:00")
      .toLocaleDateString("fr-FR", { day: "numeric", month: "long" }) + ")";
  }

  const zone = document.getElementById("etat-memoire");
  zone.textContent = texte;

  if (navigator.storage && navigator.storage.persisted) {
    navigator.storage.persisted().then(function (protege) {
      if (protege) {
        zone.textContent = texte + "  ·  🔒 Mémoire protégée";
      } else {
        zone.textContent = texte + "  ·  ⚠️ Mémoire non protégée";
      }
    });
  }
}

// Au démarrage
afficherHabitudes();
toutRafraichir();
afficherDerniereSauvegarde();
protegerLaMemoire();
afficherEtatMemoire();
