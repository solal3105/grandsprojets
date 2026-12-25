// @ts-check
import { test, expect } from './fixtures/mapbox-simule.js';
import { simulerAdministration } from './fixtures/administration-simulee.js';
import { simulerEssai } from './fixtures/essai-simule.js';

/**
 * 0.160 - Lire au zoom fort, au contraste élevé et au lecteur d'écran
 *
 * Henri lit la carte, les pages des villes et le site au clavier seul, le zoom
 * du navigateur à 400 % (un portable de 1280 × 720 n'y montre que 320 × 180 px)
 * et parfois en contraste élevé de Windows (`forcedColors`, Chromium) ; Élise
 * les parcourt au lecteur d'écran. Chaque essai vérifie ce que vit la personne :
 * ce qui a le focus se voit, n'est pas couvert, et se nomme comme il se lit.
 * Les pages des villes lisent la vraie base (metropole-lyon, l'espace de
 * démonstration) ; les chantiers de Travaux sont simulés.
 */

const VILLE = '/ville/metropole-lyon';
const CARTE = `${VILLE}/carte`;
const TRAVAUX = `${VILLE}/travaux`;
const panneau = (page) => page.getByLabel('Panneau de la carte');
const liensProjets = (page) => page.locator('main ul a[href^="/fiche/"]');

/** Ce qui a le focus est dans la fenêtre et rien ne le couvre (WCAG 2.4.11), une fois la page posée. */
const focusEnVue = (page) => page.evaluate(() => new Promise((fait) => requestAnimationFrame(() => requestAnimationFrame(() => {
  const el = document.activeElement;
  if (!el || el === document.body) return fait(false);
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + Math.min(r.height / 2, 12);
  if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return fait(false);
  const dessus = document.elementFromPoint(x, y);
  fait(el === dessus || el.contains(dessus));
}))));

/** Tab jusqu'à l'élément que décrit `cherche` (évalué dans la page), au plus `max` fois. */
async function tabJusqua(page, cherche, max = 40) {
  for (let i = 0; i < max; i++) {
    await page.keyboard.press('Tab');
    if (await page.evaluate(cherche)) return;
  }
  throw new Error('élément jamais atteint au clavier');
}

/** Le focus posé au clavier sur `cible` (focus-visible) : on y revient par Maj+Tab puis Tab. */
async function focusClavier(page, cible) {
  await cible.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
}

/** Le contour de focus de l'élément actif. */
const contour = (page) => page.evaluate(() => {
  const s = getComputedStyle(document.activeElement);
  return { style: s.outlineStyle, largeur: parseFloat(s.outlineWidth), couleur: s.outlineColor };
});

/** Où se dessine le contour du champ actif : sur lui, sur le cadre qui le porte, et si un bloc qui rogne en cache un bord. */
const contourDuChamp = (page) => page.evaluate(() => {
  const champ = document.activeElement;
  const trait = (el) => { const s = getComputedStyle(el); return s.outlineStyle === 'solid' ? parseFloat(s.outlineWidth) : 0; };
  let cadre = champ.parentElement;
  while (cadre && !trait(cadre)) cadre = cadre.parentElement;
  if (!cadre) return { surLeChamp: trait(champ), surLeCadre: 0, coupe: false };
  const depasse = trait(cadre) + parseFloat(getComputedStyle(cadre).outlineOffset);
  const c = cadre.getBoundingClientRect();
  let coupe = c.left - depasse < 0 || c.right + depasse > innerWidth;
  for (let bloc = cadre.parentElement; bloc && bloc !== document.body; bloc = bloc.parentElement) {
    if (getComputedStyle(bloc).overflowX === 'visible') continue;
    const b = bloc.getBoundingClientRect();
    coupe ||= c.left - depasse < b.left || c.right + depasse > b.right || c.top - depasse < b.top || c.bottom + depasse > b.bottom;
  }
  return { surLeChamp: trait(champ), surLeCadre: trait(cadre), coupe };
});

/** Contraste de `couleur` (et de son opacité) posée sur `fond`, peint par le navigateur lui-même. */
const contraste = (page, couleur, fond, opacite = 1) => page.evaluate(([couleur, fond, opacite]) => {
  const ctx = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const peindre = (c, a = 1) => { ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1); };
  peindre(fond);
  const f = [...ctx.getImageData(0, 0, 1, 1).data];
  peindre(couleur, opacite);
  const t = [...ctx.getImageData(0, 0, 1, 1).data];
  const lum = ([r, g, b]) => [r, g, b].map((v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; })
    .reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const [a, b] = [lum(t), lum(f)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}, [couleur, fond, opacite]);

/** Contraste entre le pixel le plus clair et le plus sombre d'une zone de l'écran, telle que le navigateur l'a peinte. */
async function ecartPeint(page, zone) {
  const png = (await page.screenshot({ clip: zone })).toString('base64');
  return page.evaluate(async (png) => {
    const img = new Image();
    img.src = `data:image/png;base64,${png}`;
    await img.decode();
    const ctx = Object.assign(document.createElement('canvas'), { width: img.width, height: img.height }).getContext('2d');
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, img.width, img.height).data;
    const lin = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    let [min, max] = [1, 0];
    for (let i = 0; i < d.length; i += 4) {
      const l = 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]);
      [min, max] = [Math.min(min, l), Math.max(max, l)];
    }
    return (max + 0.05) / (min + 0.05);
  }, png);
}

const chantier = (gid, name, adresse, date_debut, date_fin, decalage) => ({
  type: 'Feature',
  geometry: { type: 'Point', coordinates: [4.835 + decalage, 45.764 + decalage / 2] },
  properties: { gid, name, nature_chantier: 'Voirie', date_debut, date_fin, adresse, commune: 'Lyon' },
});
const CHANTIERS = {
  type: 'FeatureCollection',
  features: [
    chantier('provence', 'Réfection des trottoirs, rue de Provence', 'Rue de Provence', '2026-12-01', '2027-01-24', 0),
    ...Array.from({ length: 6 }, (_, i) => chantier(`essai-${i}`, `Chantier d'essai ${i + 1}`, `${i + 1} rue de l'Essai`, '2026-12-10', '2027-02-01', 0.001 * (i + 1))),
  ],
};

/** Travaux le 23 décembre 2026, chantiers simulés. */
async function ouvrirTravaux(page) {
  await page.clock.setFixedTime(new Date('2026-12-23T10:00:00+01:00'));
  const repondre = (route) => route.fulfill({ contentType: 'application/geo+json', body: JSON.stringify(CHANTIERS) });
  await page.route('https://data.grandlyon.com/**', repondre);
  await page.route('**/.netlify/functions/travaux-geojson**', repondre);
  await page.goto(TRAVAUX, { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('region', { name: 'Carte', exact: true })).toBeAttached({ timeout: 20000 });
  await expect(panneau(page).getByRole('heading', { name: 'Chantiers' })).toBeAttached({ timeout: 20000 });
}

test.describe('0.160 - Lire au zoom fort, au contraste élevé et au lecteur d\'écran', () => {

  test.describe('contraste élevé de Windows', () => {
    // forcedColors n'est pas une option des essais : elle passe par celles du contexte
    test.use({ contextOptions: { forcedColors: 'active' } });

    test('0.160.1 - Puces d\'une ville : le focus a un contour et la puce choisie se distingue des autres', async ({ page }) => {
      await page.goto(VILLE, { waitUntil: 'domcontentloaded' });
      expect(await page.evaluate(() => matchMedia('(forced-colors: active)').matches)).toBe(true);
      const puces = page.getByRole('group', { name: 'Catégories de projets' });
      await expect(puces.getByRole('button').nth(1)).toBeVisible({ timeout: 20000 });
      const fond = (bouton) => bouton.evaluate((el) => getComputedStyle(el).backgroundColor);
      const tout = puces.getByRole('button', { name: 'Tout' });
      expect(await fond(tout)).not.toBe(await fond(puces.getByRole('button').nth(1)));
      // Et son nom se lit sur la couleur de sélection (le navigateur ne peint pas de fond de page sous lui)
      const texte = await tout.evaluate((el) => {
        const r = document.createRange();
        r.selectNodeContents(el);
        const b = r.getBoundingClientRect();
        return { x: b.x + 1, y: b.y + 1, width: b.width - 2, height: b.height - 2 };
      });
      expect(await ecartPeint(page, texte)).toBeGreaterThanOrEqual(4.5);

      await tabJusqua(page, () => Boolean(document.activeElement?.closest('[role="group"][aria-label="Catégories de projets"]')));
      const c = await contour(page);
      expect(c.style).not.toBe('none');
      expect(c.largeur).toBeGreaterThanOrEqual(2);
    });

    test('0.160.2 - Commandes de la carte : Zoomer garde un contour de focus', async ({ page }) => {
      await page.goto(CARTE, { waitUntil: 'domcontentloaded' });
      const zoomer = page.getByRole('button', { name: 'Zoomer', exact: true });
      await expect(zoomer).toBeVisible({ timeout: 20000 });
      await focusClavier(page, zoomer);
      await expect(zoomer).toBeFocused();
      expect((await contour(page)).style).not.toBe('none');
    });
  });

  test('0.160.3 - Commandes de la carte : le focus de Zoomer est un contour plein qui tient 3:1', async ({ page }) => {
    await page.goto(CARTE, { waitUntil: 'domcontentloaded' });
    const zoomer = page.getByRole('button', { name: 'Zoomer', exact: true });
    await expect(zoomer).toBeVisible({ timeout: 20000 });
    await focusClavier(page, zoomer);
    await expect(zoomer).toBeFocused();
    const c = await contour(page);
    expect(c.style).toBe('solid');
    expect(c.largeur).toBeGreaterThanOrEqual(2);
    // La couleur du contour arrive par une transition (transition-colors) : on lit celle où elle se pose
    await expect.poll(async () => contraste(page, (await contour(page)).couleur, '#ffffff')).toBeGreaterThanOrEqual(3);
  });

  test('0.160.4 - Puces d\'une ville : le nombre de projets d\'une catégorie se lit à 4,5:1', async ({ page }) => {
    await page.goto(VILLE, { waitUntil: 'domcontentloaded' });
    const chiffre = page.getByRole('group', { name: 'Catégories de projets' }).locator('.tabular-nums').first();
    await expect(chiffre).toBeVisible({ timeout: 20000 });
    const { couleur, opacite } = await chiffre.evaluate((el) => ({ couleur: getComputedStyle(el).color, opacite: Number(getComputedStyle(el).opacity) }));
    expect(await contraste(page, couleur, '#ffffff', opacite)).toBeGreaterThanOrEqual(4.5);
  });

  test.describe('le zoom du navigateur à 400 % sur un portable (320 × 180)', () => {
    test.use({ viewport: { width: 320, height: 180 } });

    test('0.160.5 - Travaux : chaque arrêt du clavier, du panneau aux commandes, se voit en entier', async ({ page }) => {
      await ouvrirTravaux(page);
      const vus = [];
      for (let i = 0; i < 16; i++) {
        await page.keyboard.press('Tab');
        vus.push({ nom: await page.evaluate(() => (document.activeElement?.getAttribute('aria-label') || document.activeElement?.textContent || '').trim().slice(0, 40)), vu: await focusEnVue(page) });
      }
      expect(vus.filter((v) => !v.vu), JSON.stringify(vus)).toEqual([]);
      // Le parcours a traversé la liste des chantiers et atteint les commandes de la carte
      expect(vus.some((v) => v.nom.startsWith('Réfection des trottoirs'))).toBe(true);
      await tabJusqua(page, () => document.activeElement?.getAttribute('aria-label') === 'Fond et couches' || document.activeElement?.getAttribute('aria-label') === 'Fond de carte');
      // L'infobulle de la commande quittée s'efface d'abord
      await expect(page.locator('[data-slot="tooltip-content"][data-state="closed"]')).toHaveCount(0);
      expect(await focusEnVue(page)).toBe(true);
    });

    test('0.160.6 - Page d\'une ville : l\'en-tête de la liste défile avec elle et ne couvre pas le projet atteint', async ({ page }) => {
      await page.goto(VILLE, { waitUntil: 'domcontentloaded' });
      await expect(liensProjets(page).first()).toBeAttached({ timeout: 20000 });
      await tabJusqua(page, () => Boolean(document.activeElement?.closest('main ul a[href^="/fiche/"]')), 80);
      expect(await focusEnVue(page)).toBe(true);
      await page.keyboard.press('Tab');
      expect(await focusEnVue(page)).toBe(true);
    });
  });

  test.describe('un téléphone ordinaire', () => {
    test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

    test('0.160.7 - Le tiroir de la carte et l\'en-tête collant d\'une ville restent ce qu\'ils étaient', async ({ page }) => {
      await page.goto(CARTE, { waitUntil: 'domcontentloaded' });
      await expect(panneau(page)).toHaveCSS('position', 'fixed', { timeout: 20000 });
      await expect(page.getByRole('button', { name: 'Agrandir le panneau' })).toBeVisible();

      await page.goto(VILLE, { waitUntil: 'domcontentloaded' });
      const enTete = page.locator('main > div').filter({ has: page.getByRole('searchbox', { name: 'Chercher un projet' }) });
      await expect(enTete).toHaveCSS('position', 'sticky', { timeout: 20000 });
    });
  });

  test('0.160.8 - Liste d\'une ville : un projet se nomme par son nom, sa catégorie et son résumé le décrivent', async ({ page }) => {
    await page.goto(VILLE, { waitUntil: 'domcontentloaded' });
    const lien = liensProjets(page).first();
    await expect(lien).toBeVisible({ timeout: 20000 });
    const nom = (await lien.locator('[id$="-nom"]').textContent()).trim();
    await expect(lien).toHaveAccessibleName(nom);
    const categorie = (await lien.locator('.truncate').first().textContent()).trim();
    await expect(lien).toHaveAccessibleDescription(new RegExp(`^${categorie.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));
  });

  test('0.160.9 - Toutes les villes : la recherche dit au lecteur d\'écran ce qu\'elle trouve, ou qu\'elle ne trouve rien', async ({ page }) => {
    await page.goto('/ville/', { waitUntil: 'domcontentloaded' });
    const champ = page.getByRole('searchbox', { name: 'Chercher une ville' });
    await expect(page.locator('main section a[href^="/ville/"]').first()).toBeVisible({ timeout: 20000 });
    const statut = page.getByRole('status');
    await champ.fill('Lyon');
    await expect(statut).toHaveText(/^\d+ villes? dans la liste\.$/);
    await champ.fill('Zzzzville');
    await expect(statut).toHaveText('Aucune ville ne correspond à votre recherche.');
  });

  test('0.160.10 - Carte : le titre de niveau 1 dit la page sans la marque, et suit le module ouvert', async ({ page, request }) => {
    const html = await (await request.get(CARTE)).text();
    expect(html).toContain('<h1 class="visually-hidden">Carte des projets, Métropole de Lyon</h1>');
    await page.goto(CARTE, { waitUntil: 'domcontentloaded' });
    await page.getByRole('navigation', { name: 'Modules de la carte' }).getByRole('link', { name: 'Travaux' }).click({ timeout: 20000 });
    await expect(page.locator('h1')).toHaveText('Travaux en cours, Métropole de Lyon');
  });

  test('0.160.11 - Carte : le menu de l\'espace se nomme par ce qu\'il montre', async ({ page }) => {
    await page.goto(CARTE, { waitUntil: 'domcontentloaded' });
    const menu = page.getByRole('button', { name: 'Métropole de Lyon Les projets de votre territoire', exact: true });
    await expect(menu).toBeVisible({ timeout: 20000 });
    await expect(menu).toHaveAttribute('aria-haspopup', 'menu');
  });

  test('0.160.12 - Travaux : une ligne ne redit pas la rue de son nom, et sa période se lit en mots', async ({ page }) => {
    await ouvrirTravaux(page);
    const ligne = panneau(page).locator('ul > li > button').filter({ hasText: 'rue de Provence' });
    await expect(ligne).toBeVisible();
    expect((await ligne.textContent()).match(/provence/gi)).toHaveLength(1);
    await expect(ligne).toHaveAccessibleName(/Du 1 décembre 2026 au 24 janvier 2027/);
    await expect(ligne).not.toHaveAccessibleName(/→/);
  });

  test.describe('le site vitrine', () => {
    test('0.160.13 - Le premier Tab offre d\'aller au contenu, qui prend le focus', async ({ page }) => {
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      await page.keyboard.press('Tab');
      const evitement = page.getByRole('link', { name: 'Aller au contenu' });
      await expect(evitement).toBeFocused();
      expect(await focusEnVue(page)).toBe(true);
      await page.keyboard.press('Enter');
      await expect(page.locator('main#contenu')).toBeFocused();
    });

    test('0.160.14 - Le pied de page range ses colonnes sous des titres de niveau 2', async ({ page }) => {
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      await expect(page.locator('footer h2')).toHaveCount(3);
      await expect(page.locator('footer h3')).toHaveCount(0);
    });

    test.describe('à 320 px de large', () => {
      test.use({ viewport: { width: 320, height: 640 } });

      test('0.160.15 - L\'accueil ne défile pas de côté', async ({ page }) => {
        await page.goto('/', { waitUntil: 'load' });
        await page.locator('#presse').scrollIntoViewIfNeeded();
        expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      });
    });
  });

  // La charte de la gamme : le focus d'un composant de shadcn-vue (ici une région de l'index des villes)
  test.describe('le focus de la charte', () => {
    const regions = (page) => page.getByRole('group', { name: 'Régions' });
    /** Au clavier sur « Toutes les régions », puis la flèche vers la suivante (le groupe n'a qu'un arrêt de Tab). */
    async function versUneRegion(page) {
      await page.goto('/ville/', { waitUntil: 'domcontentloaded' });
      const toutes = regions(page).getByRole('button', { name: 'Toutes les régions' });
      await expect(toutes).toBeVisible({ timeout: 20000 });
      await focusClavier(page, toutes);
      await page.keyboard.press('ArrowRight');
      await expect(regions(page).getByRole('button', { name: 'Auvergne-Rhône-Alpes' })).toBeFocused();
    }

    test('0.160.16 - Un composant de la gamme a un contour de focus plein qui tient 3:1', async ({ page }) => {
      await versUneRegion(page);
      const c = await contour(page);
      expect(c.style).toBe('solid');
      expect(c.largeur).toBeGreaterThanOrEqual(2);
      await expect.poll(async () => contraste(page, (await contour(page)).couleur, '#ffffff')).toBeGreaterThanOrEqual(3);
    });

    // Non-régression : posé sur le champ, le contour traçait un rectangle dans le cadre arrondi, coupé là où le cadre rogne
    const CHAMPS = [
      {
        nom: 'la recherche de la carte',
        ouvrir: async (page) => {
          await page.goto(CARTE, { waitUntil: 'domcontentloaded' });
          await page.getByRole('button', { name: /^Chercher un projet/ }).click({ timeout: 20000 });
          return page.getByRole('dialog').getByLabel('Chercher', { exact: true });
        },
      },
      {
        nom: 'la commune à essayer du Diagnostic',
        ouvrir: async (page) => {
          await simulerEssai(page);
          await page.goto('/diagnostic/essai/', { waitUntil: 'domcontentloaded' });
          return page.getByLabel('Votre commune', { exact: true });
        },
      },
      {
        nom: 'la commune de la démonstration',
        ouvrir: async (page) => {
          await page.goto('/demo/', { waitUntil: 'domcontentloaded' });
          return page.getByLabel('Nom de votre commune');
        },
      },
      {
        nom: 'la commune à construire, sur l\'accueil du site',
        ouvrir: async (page) => {
          await page.goto('/', { waitUntil: 'domcontentloaded' });
          return page.getByLabel('Nom de votre commune');
        },
      },
      {
        nom: 'le choix de l\'espace de l\'administration',
        ouvrir: async (page) => {
          await simulerAdministration(page, { role: 'global' });
          await page.goto('/admin/travaux/', { waitUntil: 'domcontentloaded' });
          await page.getByRole('button', { name: /Changer d'espace/ }).click({ timeout: 20000 });
          return page.getByLabel('Chercher un espace');
        },
      },
    ];
    for (const { nom, ouvrir } of CHAMPS) {
      test(`0.160.18 - Un champ composé montre le focus sur son cadre, sans que rien le coupe : ${nom}`, async ({ page }) => {
        const champ = await ouvrir(page);
        await expect(champ).toBeVisible({ timeout: 20000 });
        await champ.click();
        await page.keyboard.type('an');
        await expect(champ).toBeFocused();
        await expect.poll(() => contourDuChamp(page)).toEqual({ surLeChamp: 0, surLeCadre: 2, coupe: false });
      });
    }

    test.describe('au contraste élevé', () => {
      test.use({ contextOptions: { forcedColors: 'active' } });

      test('0.160.17 - Un composant de la gamme garde son contour de focus', async ({ page }) => {
        await versUneRegion(page);
        expect((await contour(page)).style).not.toBe('none');
      });
    });
  });
});
