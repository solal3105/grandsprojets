<template>
  <div>
    <!-- Ouverture : meme composition que les autres pages du site. La page
         est dans le menu et ouverte aux moteurs (titre et description dans le
         routeur, prérendu, JSON-LD par l'edge function home-seo). -->
    <section class="relative overflow-hidden pt-28 pb-14 sm:pt-36">
      <FondTrame class="inset-x-0 top-0 h-[620px]" />
      <div class="conteneur relative">
        <BlurReveal ouverture class="mx-auto flex max-w-[860px] flex-col items-center text-center" :delay="0.08">
          <h1 class="titre-page">
            Estimez le prix d'Open Projets
            <span class="titre-suite">pour votre collectivité.</span>
          </h1>
          <p class="texte-intro mt-7 max-w-[640px]">
            Trois réglages suffisent : votre collectivité, les modules que vous activez et la durée
            de votre engagement. Les montants sont hors taxes.
          </p>
          <!-- L'acheteur public doit voir d'entrée qu'il peut commander sans
               consultation : c'est ce qui décide souvent de la suite. -->
          <router-link
            id="tarif-ugap-lien"
            :to="{ query: route.query, hash: '#ugap' }"
            class="group mt-8 inline-flex items-center gap-2 rounded-2xl border border-line bg-white/80 px-4 py-2 text-left text-legende text-ink-soft shadow-xs backdrop-blur-sm transition-colors hover:border-black/15 hover:text-ink sm:rounded-full"
          >
            <span class="font-medium text-ink">Au catalogue de l'UGAP</span>
            <span class="hidden h-3 w-px bg-black/15 sm:block" aria-hidden="true" />
            <span>Votre collectivité commande sans mise en concurrence</span>
            <Icone :icone="ArrowRight02Icon" class="h-3.5 w-3.5 shrink-0 opacity-50 transition-transform group-hover:translate-x-0.5" />
          </router-link>
        </BlurReveal>
      </div>
    </section>

    <section class="pb-20 sm:pb-28 bg-white">
      <div class="conteneur">
        <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_420px] gap-6 lg:gap-10 items-start">

          <!-- Les trois réglages -->
          <div class="flex flex-col gap-6">

            <EtapeTarif :numero="1" titre="Votre collectivité">

              <!-- La collectivité choisie : sa population sert à tous les modules,
                   et ses données publiques chiffrent Chantiers -->
              <div v-if="territoire" id="tarif-territoire" class="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-paper p-4 sm:p-5">
                <span class="flex items-center gap-3.5 min-w-0">
                  <span class="w-10 h-10 rounded-xl bg-white flex items-center justify-center shrink-0 shadow-pill"><Icone :icone="Location01Icon" class="w-[18px] h-[18px] text-ink" /></span>
                  <span class="min-w-0">
                    <span class="block font-heading font-semibold text-xl sm:text-2xl tracking-tight text-ink leading-tight sm:leading-8">{{ territoire.nom }}</span>
                    <span class="block mt-0.5 text-sm text-ink-soft">{{ descriptionTerritoire }}</span>
                  </span>
                </span>
                <Bouton variante="lien" @click="effacerTerritoire">Changer de collectivité</Bouton>
              </div>

              <template v-else>
                <div class="mt-6">
                  <TerritoireRecherche id="tarif-collectivite" :departements="retenus.includes('chantiers')" @choisir="(p) => choisirTerritoire(p, null, true)" />
                  <p v-if="chargementTerritoire && !parcoursOuvert" class="mt-3 inline-flex items-center gap-2 text-sm text-ink-muted" role="status"><Icone :icone="Loading03Icon" class="w-4 h-4 animate-spin" /> Lecture des chiffres publics de ce territoire</p>
                  <p v-if="erreurTerritoire && !parcoursOuvert" class="mt-3 text-sm text-destructive" role="alert">{{ erreurTerritoire }}</p>
                </div>

                <p class="mt-6 text-sm text-ink-muted">Ou indiquez directement un nombre d'habitants :</p>
              <div class="mt-2 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <label for="tarif-population" class="sr-only">Nombre d'habitants</label>
                <!-- Le champ porte sa propre valeur (v-model) : lie directement a
                     la population, chaque rendu declenche par l'animation des
                     montants remettait le nombre en place et effacait la frappe.
                     Sa largeur suit le nombre tape, pour que « habitants » le
                     suive sans vide. -->
                <input
                  id="tarif-population"
                  v-model="populationSaisie"
                  type="text"
                  inputmode="numeric"
                  :style="{ width: `${Math.max(2, String(populationSaisie).length) + 0.5}ch` }"
                  class="bg-transparent font-heading font-semibold text-4xl sm:text-5xl tracking-tight text-ink tabular-nums outline-hidden border-b-2 border-transparent focus:border-ink transition-colors"
                  @blur="saisirPopulation()"
                  @keydown.enter.prevent="saisirPopulation(); $event.target.blur()"
                />
                <span class="text-ink-soft text-lg">habitants</span>
              </div>

              <!-- Le curseur parcourt la population en logarithme : la moitie du
                   trajet est autour de 35 000 habitants, pas a 1,25 million -->
              <CurseurTarif
                id="tarif-curseur"
                libelle="Population, au curseur"
                :part="curseur"
                :min="nombre(POPULATION.min)"
                :max="nombre(POPULATION.max)"
                @deplacer="(p) => population = curseurVersPopulation(p)"
                @change="mesurer('pricing_population_entered', { population, source: 'slider' })"
              />

              <div class="mt-5 flex flex-wrap gap-2">
                <Bouton
                  v-for="r in REPERES" :key="r.nom"
                  :variante="population === r.population ? 'plein' : 'contour'"
                  taille="sm"
                  :aria-pressed="population === r.population"
                  @click="population = r.population; mesurer('pricing_population_entered', { population: r.population, source: 'preset' })"
                >
                  {{ r.nom }}
                  <span class="font-normal tabular-nums" :class="population === r.population ? 'text-white/70' : 'text-ink-muted'">{{ nombre(r.population) }}</span>
                </Bouton>
              </div>
              </template>
            </EtapeTarif>

            <EtapeTarif :numero="2" titre="Les modules que vous activez">
              <template #texte>
                Chaque module a son prix. Dès le deuxième, le plus cher d'entre eux baisse de 10 %
                par module ajouté.
              </template>

              <div class="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                <div v-for="m in offre" :key="m.key" class="relative">
                  <ChoixModule
                    :module="m"
                    :retenu="retenus.includes(m.key)"
                    :prix="m.key !== 'chantiers' || chiffrage ? prixModule(m.key) : null"
                    :remise="remiseSur(m.key)"
                    :tagline="m.key === 'chantiers' ? taglineChantiers : ''"
                    :class="{ 'pb-16': m.key === 'chantiers' && retenus.includes(m.key) }"
                    @basculer="basculer"
                  >
                    <template v-if="m.key === 'chantiers' && !retenus.includes('chantiers')" #sans-prix>
                      <span class="mt-4 block text-xs font-medium text-mod-chantiers">Se chiffre sur votre territoire, en quelques questions</span>
                    </template>
                  </ChoixModule>
                  <!-- Chantiers se chiffre par un parcours : ce bouton le rouvre, avec le même libellé que sous le calcul -->
                  <Bouton
                    v-if="m.key === 'chantiers' && retenus.includes('chantiers')"
                    id="tarif-chantiers-parametrer"
                    variante="contour"
                    taille="xs"
                    class="absolute left-4 bottom-4 sm:left-5"
                    @click="ouvrirParcours('edit')"
                  >
                    <Icone :icone="SlidersHorizontalIcon" class="size-3.5" />
                    Modifier les réponses
                  </Bouton>
                </div>
              </div>
            </EtapeTarif>

            <EtapeTarif :numero="3" titre="La durée de votre engagement">
              <template #texte>
                Un engagement plus long baisse l'abonnement chaque année, pendant toute la durée.
              </template>
              <ChoixDuree v-model="annees" libelle="Durée d'engagement" />
            </EtapeTarif>

            <!-- L'estimation à envoyer : un document A4 à enregistrer en PDF,
                 avec le destinataire et notre numéro de suivi. Rien n'est
                 enregistré : tout passe dans l'adresse du document. -->
            <EtapeTarif v-if="commercial" id="estimation-form" as="form" :icone="File01Icon" titre="Préparer l'estimation à envoyer" @submit.prevent="ouvrirEstimation">
              <template #texte>
                Un document d'une page, aux réglages ci-dessus, à enregistrer en PDF. Il indique qu'il
                s'agit d'une estimation, pas d'un devis.
              </template>
              <div class="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field>
                  <FieldLabel for="estimation-collectivite">Collectivité destinataire</FieldLabel>
                  <Champ id="estimation-collectivite" v-model="destinataire.collectivite" type="text" required maxlength="120" placeholder="Ville de ..." />
                </Field>
                <Field>
                  <FieldLabel for="estimation-contact">À l'attention de <span class="font-normal text-ink-muted">(facultatif)</span></FieldLabel>
                  <Champ id="estimation-contact" v-model="destinataire.contact" type="text" maxlength="120" placeholder="Prénom Nom, fonction" />
                </Field>
                <Field>
                  <FieldLabel for="estimation-suivi">Notre numéro de suivi <span class="font-normal text-ink-muted">(facultatif)</span></FieldLabel>
                  <Champ id="estimation-suivi" v-model="destinataire.suivi" type="text" maxlength="40" placeholder="EST-2026-001" />
                </Field>
                <Field>
                  <FieldLabel for="estimation-valide">Valable jusqu'au</FieldLabel>
                  <Champ id="estimation-valide" v-model="destinataire.valide" type="date" />
                </Field>
              </div>
              <Bouton type="submit" taille="lg" fleche class="mt-6">Voir le document</Bouton>
            </EtapeTarif>
          </div>

          <!-- Le résultat, qui suit le défilement -->
          <aside class="lg:sticky lg:top-24">
            <!-- Une carte sombre : la classe `dark` donne aux composants communs
                 qu'elle porte (champs, bascule) les couleurs sombres de la charte -->
            <div class="dark rounded-[22px] bg-ink text-white p-6 sm:p-8 shadow-card">
              <div class="flex items-center justify-between gap-4">
                <span class="text-xs font-semibold text-white/70">Votre estimation</span>
                <ToggleGroup
                  type="single" size="sm" :spacing="1"
                  :model-value="periode"
                  aria-label="Période d'affichage"
                  class="rounded-full bg-white/10 p-1"
                  @update:model-value="(v) => { if (v) periode = v }"
                >
                  <ToggleGroupItem
                    v-for="p in PERIODES" :key="p.cle" :value="p.cle"
                    class="h-7 rounded-full px-3 text-xs text-white/70 data-[state=on]:bg-white data-[state=on]:text-ink"
                  >{{ p.label }}</ToggleGroupItem>
                </ToggleGroup>
              </div>

              <p class="mt-6 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <span id="tarif-principal" class="font-heading font-semibold leading-none tracking-tight tabular-nums text-5xl sm:text-[56px]">{{ euros(principalAnime) }}</span>
                <span class="text-white/60 text-sm">HT {{ periode === 'mois' ? 'par mois' : 'par an' }}</span>
              </p>
              <p class="mt-2 text-sm text-white/60">
                <template v-if="retenus.length">
                  {{ pluriel(retenus.length, 'module', 'modules') }}, engagement {{ pluriel(annees, 'an', 'ans') }},
                  {{ territoire ? `${territoire.nom}, ` : '' }}{{ nombre(population) }} habitants.
                </template>
                <template v-else>Choisissez au moins un module.</template>
              </p>


              <!-- Le détail : chaque module, puis les remises, puis le prix -->
              <dl class="mt-7 border-t border-white/10 text-sm">
                <div v-for="l in estimation.lignes" :key="l.cle" class="flex items-baseline justify-between gap-4 py-2.5 border-b border-white/10">
                  <dt class="text-white/80">{{ moduleByKey[l.cle]?.name }}</dt>
                  <dd class="tabular-nums whitespace-nowrap">{{ euros(l.prix * facteur) }}</dd>
                </div>
                <div v-if="estimation.remiseModules.montant > 0" class="flex items-baseline justify-between gap-4 py-2.5 border-b border-white/10">
                  <dt class="text-white/80">Plusieurs modules, -{{ pourcent(estimation.remiseModules.taux) }} sur {{ moduleByKey[estimation.remiseModules.module]?.short }}</dt>
                  <dd class="tabular-nums whitespace-nowrap text-success">-{{ euros(estimation.remiseModules.montant * facteur) }}</dd>
                </div>
                <div v-if="estimation.remiseEngagement.montant > 0" class="flex items-baseline justify-between gap-4 py-2.5 border-b border-white/10">
                  <dt class="text-white/80">Engagement {{ annees }} ans, -{{ pourcent(estimation.remiseEngagement.taux) }}</dt>
                  <dd class="tabular-nums whitespace-nowrap text-success">-{{ euros(estimation.remiseEngagement.montant * facteur) }}</dd>
                </div>
                <div class="flex items-baseline justify-between gap-4 py-2.5 border-b border-white/10 font-semibold">
                  <dt>Abonnement {{ periode === 'mois' ? 'mensuel' : 'annuel' }}</dt>
                  <dd id="tarif-abonnement" class="tabular-nums whitespace-nowrap">{{ euros(estimation.mensuel * facteur) }}</dd>
                </div>
                <div class="flex items-baseline justify-between gap-4 py-2.5 border-b border-white/10">
                  <dt class="text-white/80">Mise en service, une fois<span v-if="estimation.setupOfferte" class="block text-xs text-white/50">Offerte aux communes de moins de {{ nombre(MISE_EN_SERVICE.offerteSous) }} habitants</span></dt>
                  <dd id="tarif-setup" class="tabular-nums whitespace-nowrap">{{ estimation.setupOfferte ? 'Offerte' : euros(estimation.setup) }}</dd>
                </div>
              </dl>

              <!-- Le total sur la durée, face aux seuils des marchés publics -->
              <div class="mt-6">
                <div class="flex items-baseline justify-between gap-4">
                  <span class="text-sm text-white/80">Total sur {{ pluriel(annees, 'an', 'ans') }}, mise en service comprise<br /><span class="text-xs text-white/50">C'est ce montant que la commande publique regarde</span></span>
                  <span id="tarif-total" class="font-heading font-semibold tabular-nums whitespace-nowrap text-2xl">{{ euros(totalAnime) }} <span class="text-sm font-normal text-white/60">HT</span></span>
                </div>

                <div class="relative mt-4 h-2 rounded-full bg-white/10" aria-hidden="true">
                  <span
                    class="absolute inset-y-0 left-0 rounded-full transition-colors duration-500"
                    :class="jauge.classe"
                    :style="{ width: `${jauge.part}%` }"
                  />
                  <span
                    v-for="s in jauge.reperes" :key="s.montant"
                    class="absolute -top-1.5 h-5 w-px bg-white/60"
                    :style="{ left: `${s.part}%` }"
                  />
                </div>
                <div class="relative mt-1.5 h-4 text-micro text-white/60 tabular-nums" aria-hidden="true">
                  <span
                    v-for="s in jauge.reperes" :key="s.montant"
                    class="absolute -translate-x-1/2 whitespace-nowrap"
                    :style="{ left: `${s.part}%` }"
                  >{{ s.court }}</span>
                </div>

                <p
                  id="tarif-seuil"
                  class="mt-4 flex items-start gap-2.5 rounded-2xl p-3.5 text-sm leading-relaxed"
                  :class="jauge.encart"
                  role="status"
                >
                  <Icone :icone="estimation.seuilDepasse ? Alert02Icon : SecurityCheckIcon" class="w-4 h-4 mt-0.5 shrink-0" />
                  <span class="flex flex-col items-start">
                    {{ estimation.seuilDepasse ? estimation.seuilDepasse.texte : SOUS_LES_SEUILS }}
                    <router-link
                      v-if="estimation.seuilDepasse"
                      :to="{ query: route.query, hash: '#ugap' }"
                      class="group mt-2 font-semibold"
                    >
                      Passer par l'UGAP vous en <span class="whitespace-nowrap">dispense<Icone :icone="ArrowRight02Icon" class="inline w-3.5 h-3.5 ml-1.5 -mt-0.5 transition-transform duration-200 group-hover:translate-x-0.5" /></span>
                    </router-link>
                  </span>
                </p>
              </div>

              <!-- Recevoir l'estimation par e-mail : la demande part par
                   /api/tarif-lead, qui envoie les montants et le lien du
                   document, l'équipe en copie invisible. Sans ce message,
                   personne n'est prévenu : l'écran mène au formulaire. -->
              <div id="tarif-envoi" class="mt-6 rounded-2xl bg-white/10 p-4">
                <p v-if="demande.envoyee" id="tarif-envoi-merci" class="text-sm leading-relaxed" role="status">
                  <template v-if="demande.mailee">C'est envoyé à {{ demande.email }}.</template>
                  <template v-else>
                    L’estimation n’a pas pu partir par e-mail. Pour en parler avec nous, écrivez-nous par
                    <router-link :to="{ query: route.query, hash: '#contact' }" class="font-semibold underline underline-offset-2">le formulaire en bas de page</router-link>.
                  </template>
                </p>
                <form v-else id="tarif-envoi-form" @submit.prevent="envoyerEstimation">
                  <p class="text-sm leading-relaxed">Recevez cette estimation par e-mail, avec le document à imprimer. Elle ne vous engage à rien.</p>
                  <FieldGroup class="mt-4 gap-4">
                    <Field>
                      <FieldLabel for="tarif-envoi-email" class="text-white/70">Adresse e-mail</FieldLabel>
                      <Champ id="tarif-envoi-email" v-model="demande.email" type="email" required maxlength="160" autocomplete="email" placeholder="vous@votre-collectivite.fr" />
                    </Field>
                    <Field>
                      <FieldLabel for="tarif-envoi-tel" class="text-white/70">Téléphone, facultatif</FieldLabel>
                      <Champ id="tarif-envoi-tel" v-model="demande.telephone" type="tel" maxlength="30" autocomplete="tel" placeholder="06 12 34 56 78" />
                    </Field>
                  </FieldGroup>
                  <Bouton type="submit" variante="clair" taille="lg" class="mt-4 w-full" :fleche="!demande.envoi" :disabled="demande.envoi">
                    <template v-if="demande.envoi">Envoi en cours</template>
                    <span v-else>Recevoir l'estimation par <span class="whitespace-nowrap">e-mail</span></span>
                  </Bouton>
                  <p v-if="demande.erreur" class="mt-2 text-xs text-warning" role="alert">{{ demande.erreur }}</p>
                  <p class="mt-2 text-xs text-white/70 leading-relaxed">Nous nous en servons pour vous répondre sur cette estimation, rien d'autre.</p>
                </form>
              </div>

              <!-- L'adresse garde les réglages : un rechargement ou un lien copié retrouve l'estimation -->
              <Bouton :to="{ query: route.query, hash: '#contact' }" variante="sombre" taille="lg" fleche class="mt-6 w-full">
                Nous écrire à propos de cette estimation
              </Bouton>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <!-- Ce que dit la commande publique. Chaque phrase renvoie a un article
         du code (voir data/tarification.mjs) : une collectivite lira cette
         page avec son service des marches. -->
    <section class="py-20 sm:py-28 bg-white">
      <div class="conteneur">
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          <div>
            <h2 class="titre-bloc">
              Ce que regarde la commande publique.
              <span class="titre-suite">Le total du marché, pas le prix mensuel.</span>
            </h2>
            <p class="texte-intro mt-6 max-w-[520px]">
              Votre collectivité n'apprécie pas un abonnement à son prix mensuel, mais à ce qu'il
              lui coûtera en tout : le montant hors taxes sur toute la durée du marché, mise en
              service et reconductions comprises. C'est ce total que l'estimation compare aux
              seuils. Un marché sans terme, ou de plus de quatre ans, compte pour quarante-huit mois.
            </p>
            <p class="texte-intro mt-5 max-w-[520px]">
              Elle y ajoute les services de même nature qu'elle achète par ailleurs dans l'année :
              le seuil se juge sur son besoin, pas sur notre seule facture. Et dès 25 000 € HT, le
              marché est écrit.
            </p>
            <p class="mt-5 text-xs text-ink-muted leading-relaxed max-w-[520px]">
              Seuils en vigueur pour les collectivités depuis le 1er avril 2026 (décret 2025-1386,
              articles R2121-1 à R2121-7, R2122-8 et R2131-12 du code de la commande publique) et
              seuil européen 2026-2027. Ce n'est pas un conseil juridique : votre service des
              marchés tranche.
            </p>
          </div>

          <ol class="bg-paper rounded-[22px] border border-line p-6 sm:p-8 flex flex-col gap-5">
            <li class="flex gap-4">
              <span class="w-3 h-3 mt-1.5 rounded-full bg-success shrink-0" aria-hidden="true" />
              <span>
                <span class="block font-heading font-semibold text-base text-ink">Sous 60 000 € HT</span>
                <span class="block mt-1 text-sm text-ink-soft leading-relaxed">Commande sans publicité ni mise en concurrence préalables. La collectivité retient une offre pertinente, fait bon usage des deniers publics et ne contracte pas toujours avec le même fournisseur.</span>
              </span>
            </li>
            <li v-for="s in SEUILS" :key="s.montant" class="flex gap-4">
              <span class="w-3 h-3 mt-1.5 rounded-full shrink-0" :class="s.montant === SEUILS[SEUILS.length - 1].montant ? 'bg-destructive' : 'bg-warning'" aria-hidden="true" />
              <span>
                <span class="block font-heading font-semibold text-base text-ink">À partir de {{ s.court }} HT : {{ s.nom.toLowerCase() }}</span>
                <span class="block mt-1 text-sm text-ink-soft leading-relaxed">{{ s.texte }}</span>
              </span>
            </li>
          </ol>
        </div>
      </div>
    </section>

    <!-- Le référencement UGAP répond aux seuils juste au-dessus : une commande
         passée à une centrale d'achat vaut publicité et mise en concurrence,
         quel que soit le montant (article L2113-4 du code de la commande
         publique). Le référencement est au nom de l'éditeur, VAZY, dans le
         marché multi-éditeurs tenu par SCC. Rien ici sur le prix payé par
         l'UGAP : nous ne l'affichons pas tant qu'il n'est pas confirmé. -->
    <section id="ugap" class="pb-20 sm:pb-28 bg-white">
      <div class="conteneur">
        <div class="rounded-[22px] bg-ink text-white p-8 sm:p-12 lg:p-16 grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-start">
          <div>
            <img
              :src="`${base}img/partners/ugap-editeur-reference-blanc.png`"
              alt="Éditeur référencé UGAP-SCC"
              width="720" height="265" loading="lazy"
              class="h-16 sm:h-20 w-auto"
            />
            <h2 class="mt-10 font-heading text-[28px] font-semibold leading-[1.1] tracking-titre sm:text-[36px]">
              La suite Open Projets est disponible au catalogue <span class="whitespace-nowrap">multi-éditeurs</span> de l'UGAP
            </h2>
            <p class="mt-6 text-white/70 text-base sm:text-lg leading-relaxed sm:leading-7 max-w-[520px]">
              L'UGAP est la centrale d'achat public de l'État. Les offres de son catalogue ont déjà
              été attribuées par appel d'offres : en commandant Open Projets par elle, votre
              collectivité achète sans organiser sa propre consultation.
            </p>
            <a
              id="tarif-ugap-devis"
              :href="UGAP_FICHE_URL" target="_blank" rel="noopener"
              aria-label="Demander un devis à l'UGAP (nouvel onglet)"
              class="mt-8 w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-ink text-corps font-medium px-6 py-3 rounded-full hover:bg-white/90 transition-colors"
              @click="mesurer('pricing_ugap_quote_clicked')"
            >
              Demander un devis à l'UGAP
              <Icone :icone="ArrowUpRight01Icon" class="w-4 h-4" aria-hidden="true" />
            </a>
          </div>

          <div>
            <ul class="flex flex-col divide-y divide-white/10">
              <li v-for="a in AVANTAGES_UGAP" :key="a.titre" class="flex gap-5 py-6 first:pt-0">
                <span class="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                  <Icone :icone="a.icon" class="w-5 h-5 text-white" />
                </span>
                <span>
                  <span class="block font-heading font-semibold text-lg leading-snug">{{ a.titre }}</span>
                  <span class="block mt-1.5 text-corps text-white/70 leading-relaxed">{{ a.texte }}</span>
                </span>
              </li>
            </ul>
            <p class="mt-2 pt-6 border-t border-white/10 text-xs text-white/60 leading-relaxed">
              Article L2113-4 du code de la commande publique. Open Projets est référencé au nom de
              son éditeur, VAZY.
            </p>
          </div>
        </div>
      </div>
    </section>

    <ContactBlock referrer="tarification" :contexte="estimationJointe" />

    <ChantiersParcours
      v-model:ouvert="parcoursOuvert"
      :territoire="territoire"
      :reponses="reponsesChantiers"
      :chargement="chargementTerritoire"
      :erreur="erreurTerritoire"
      :deja-retenu="retenus.includes('chantiers')"
      @choisir-territoire="choisirTerritoire"
      @valider="validerChantiers"
      @abandonner="abandonnerParcours"
    />
  </div>
</template>

<script setup>
import Icone from '@/components/Icone.vue'
import { ref, computed, watch, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Alert02Icon, ArrowRight02Icon, ArrowUpRight01Icon, Clock01Icon, File01Icon, FileValidationIcon, JusticeScale01Icon, Loading03Icon, Location01Icon, SecurityCheckIcon, SlidersHorizontalIcon } from '@hugeicons/core-free-icons'
import BlurReveal from '@/components/inspira/BlurReveal.vue'
import Bouton from '@/components/Bouton.vue'
import Champ from '@/components/Champ.vue'
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import FondTrame from '@/components/FondTrame.vue'
import ContactBlock from '../components/ContactBlock.vue'
import TerritoireRecherche from '../components/TerritoireRecherche.vue'
import EtapeTarif from '../components/tarif/EtapeTarif.vue'
import CurseurTarif from '../components/tarif/CurseurTarif.vue'
import ChoixModule from '../components/tarif/ChoixModule.vue'
import ChoixDuree from '../components/tarif/ChoixDuree.vue'
import ChantiersParcours from '../components/ChantiersParcours.vue'
import { chargerTerritoire, cleValide } from '../data/territoires.mjs'
import { chiffrerTerritoire, nomPresume } from '../data/voirie.mjs'
import { modules, moduleByKey } from '../data/modules.js'
import { SITE_URL, UGAP_FICHE_URL } from '@/data/siteUrls.js'
import { erreurAdresse, erreurTelephone } from '@admin/coordonnees.js'
import {
  POPULATION, REPERES, ENGAGEMENTS, SEUILS, SOUS_LES_SEUILS, MISE_EN_SERVICE,
  estimer, estTarife, prixUnitaire, poidsDe, curseurVersPopulation, populationVersCurseur, borner,
  euros, pourcent, jourDe, finDeValidite,
} from '../data/tarification.mjs'
import { nombre, pluriel } from '@admin/nombres.js'
import { useChiffreAnime } from '../composables/useChiffreAnime.js'
import { useModeCommercial } from '../composables/useModeCommercial.js'

const route = useRoute()
const base = import.meta.env.BASE_URL

/* Ce que gagne l'acheteur à commander par l'UGAP. Seulement ce que le droit
 * garantit : pas d'économie promise, le prix par l'UGAP n'étant pas affiché. */
const AVANTAGES_UGAP = [
  {
    icon: FileValidationIcon,
    titre: "Vous n'avez pas d'appel d'offres à lancer",
    texte: "Quel que soit le montant, une commande passée à une centrale d'achat vaut publicité et mise en concurrence. Les seuils présentés plus haut ne s'appliquent pas.",
  },
  {
    icon: JusticeScale01Icon,
    titre: 'Votre achat est juridiquement sécurisé',
    texte: "L'UGAP a mené la procédure et en assume la responsabilité : le respect des règles de la commande publique est garanti pour votre collectivité.",
  },
  {
    icon: Clock01Icon,
    titre: "Vous gagnez le temps d'une consultation",
    texte: "Il n'y a ni cahier des charges à publier ni offres à comparer : votre service des marchés passe directement commande à l'UGAP.",
  },
]
const router = useRouter()

/* Ce que les visiteurs règlent sur la page, mesuré dans PostHog (docs/analytics.md).
 * Un bloqueur de traceurs peut empêcher le module de se charger : rien n'en dépend. */
const mesurer = (evenement, proprietes) => window.OPAnalytics?.capture?.(evenement, proprietes)

/* Le mode commercial ouvre le document à préparer : voir composables/useModeCommercial.js */
const commercial = useModeCommercial(route, router)

/* Les modules qui ont un prix, dans l'ordre de la vitrine */
const offre = modules.filter((m) => estTarife(m.key))

const PERIODES = [
  { cle: 'mois', label: 'Par mois' },
  { cle: 'an', label: 'Par an' },
]

/* L'état vient de l'adresse quand elle en porte un : une estimation se
 * partage en copiant le lien. */
const depuisAdresse = () => {
  const q = route.query
  const cles = String(q.modules || '').split(',').filter((k) => estTarife(k))
  const a = Number(q.annees)
  const cle = cleValide(q.territoire) ? String(q.territoire) : null
  const km = Number(q.km)
  return {
    population: q.population ? borner(q.population) : POPULATION.defaut,
    retenus: cles.length ? cles : ['carte'],
    annees: ENGAGEMENTS.some((e) => e.annees === a) ? a : 1,
    territoire: cle,
    // Les réponses du parcours Chantiers, quand l'adresse en porte
    reponses: cle && cles.includes('chantiers')
      ? { cle, nom: ['commune', 'interco', 'communes'].includes(q.nom) ? String(q.nom) : null, km: km > 0 ? km : null, sans: q.sans ? String(q.sans).split(',') : [], usage: ['permissions', 'arretes'].includes(q.usage) ? String(q.usage) : null }
      : null,
  }
}
const initial = depuisAdresse()
const population = ref(initial.population)
const retenus = ref(initial.retenus)
const annees = ref(initial.annees)

/* La collectivité choisie, chargée depuis les données publiques. Sa
 * population remplace le nombre d'habitants pour tous les modules. */
const territoire = ref(null)
const chargementTerritoire = ref(false)
const erreurTerritoire = ref('')
const reponsesChantiers = ref(initial.reponses)
const parcoursOuvert = ref(false)

/* Le numéro du dernier chargement demandé : un chargement arrivé après un
 * autre choix, ou après la fermeture du parcours, ne s'applique plus */
let dernierChargement = 0

/* `reponses` : celles que le parcours transmet en passant d'une commune à son
 * intercommunalité ; `depuisPage` : une collectivité choisie sur la page, qui
 * relance les questions de Chantiers quand le module est coché */
async function choisirTerritoire(p, reponses = null, depuisPage = false) {
  const numero = ++dernierChargement
  erreurTerritoire.value = ''
  if (!p) { territoire.value = null; return }
  chargementTerritoire.value = true
  try {
    const t = await chargerTerritoire(p.cle)
    if (numero !== dernierChargement) return
    territoire.value = t
    population.value = borner(t.population)
    if (!destinataire.value.collectivite) destinataire.value.collectivite = t.nom
    if (reponses) {
      reponsesChantiers.value = { cle: t.cle, ...reponses, km: null, sans: [] }
    } else if (retenus.value.includes('chantiers') && reponsesChantiers.value?.cle !== t.cle) {
      // Une nouvelle collectivité avec Chantiers coché : les données publiques
      // pré-remplissent, et les questions se reposent
      reponsesChantiers.value = { cle: t.cle, nom: nomPresume(t), usage: reponsesChantiers.value?.usage || null, km: null, sans: [] }
      if (depuisPage) ouvrirParcours('territory_changed')
    }
    mesurer('pricing_territory_selected', { territory_key: t.cle, territory_name: t.nom, territory_type: t.type, population: t.population, source: depuisPage ? 'page' : 'wizard' })
  } catch (err) {
    if (numero !== dernierChargement) return
    console.error('[Tarification] territoire illisible :', err)
    erreurTerritoire.value = "Nous n'avons pas pu lire les chiffres publics de ce territoire. Réessayez dans un instant, ou indiquez un nombre d'habitants."
  } finally {
    if (numero === dernierChargement) chargementTerritoire.value = false
  }
}

/* Chantiers reste coché : il se rechiffre sur la prochaine collectivité */
function effacerTerritoire() {
  territoire.value = null
}

const descriptionTerritoire = computed(() => {
  const t = territoire.value
  if (!t) return ''
  const habitants = `${nombre(t.population)} habitants`
  if (t.type === 'departement') return `Département · ${habitants}`
  if (t.type === 'epci') return `Intercommunalité de ${t.communes.length} communes · ${habitants}`
  return t.epci ? `Commune · ${t.epci.nom} · ${habitants}` : `Commune · ${habitants}`
})

/* Le prix de Chantiers : le modèle par espace, sur les réponses du parcours */
const chiffrage = computed(() => {
  const t = territoire.value
  const r = reponsesChantiers.value
  return t && r && r.cle === t.cle ? chiffrerTerritoire(t, r) : null
})
const taglineChantiers = computed(() => {
  if (!retenus.value.includes('chantiers')) return moduleByKey.chantiers?.tagline
  if (!chiffrage.value) return territoire.value || chargementTerritoire.value ? 'Lecture des chiffres publics du territoire.' : 'Choisissez votre collectivité pour le chiffrer.'
  const t = territoire.value
  if (t.type === 'commune' && chiffrage.value.org === 'toute') return `Les arrêtés de ${t.nom}, dans l'espace de son intercommunalité.`
  const n = chiffrage.value.espaces.length
  const seul = { permissions: ' Permissions de voirie seules.', arretes: ' Arrêtés de circulation seuls.' }[chiffrage.value.usage] || ''
  return (n > 1 ? `${n} espaces, un par commune.` : `Un espace pour ${chiffrage.value.espaces[0].nom}.`) + seul
})

function validerChantiers(reponses) {
  reponsesChantiers.value = reponses
  if (!retenus.value.includes('chantiers')) {
    retenus.value = offre.filter((m) => m.key === 'chantiers' || retenus.value.includes(m.key)).map((m) => m.key)
  }
  const c = chiffrage.value
  mesurer('pricing_chantiers_configured', {
    territory_key: territoire.value?.cle, territory_name: territoire.value?.nom,
    usage: c?.usage || 'both', subscriber: reponses.nom || null, organisation: c?.org,
    km: reponses.km ?? null, communes_excluded: reponses.sans?.length || 0,
    spaces: c?.espaces.length, annual_price: c ? Math.round(c.annuel) : null,
  })
}
const periode = ref('mois')

const curseur = computed(() => populationVersCurseur(population.value))

/* Ce que montre le champ : le nombre formaté, ou ce que le visiteur tape */
const populationSaisie = ref(nombre(population.value))
watch(population, (p) => { populationSaisie.value = nombre(p) })

function saisirPopulation() {
  const n = Number(String(populationSaisie.value).replace(/[^\d]/g, ''))
  if (n) {
    population.value = borner(n)
    mesurer('pricing_population_entered', { population: population.value, typed: n, source: 'typed' })
  }
  populationSaisie.value = nombre(population.value)
}

function basculer(cle) {
  const i = retenus.value.indexOf(cle)
  if (i >= 0) retenus.value = retenus.value.filter((k) => k !== cle)
  // Chantiers ne s'ajoute qu'au bout de son parcours, qui pose ses questions
  else if (cle === 'chantiers' && !chiffrage.value) ouvrirParcours('module_checked')
  else retenus.value = offre.filter((m) => m.key === cle || retenus.value.includes(m.key)).map((m) => m.key)
}

const estimation = computed(() => estimer({
  population: population.value,
  modules: retenus.value,
  annees: annees.value,
  prix: chiffrage.value ? { chantiers: chiffrage.value.mensuel } : {},
}))
// Le taux de la remise multi-modules sur ce module, nul s'il ne la porte pas
const remiseSur = (cle) => (estimation.value.remiseModules.module === cle ? estimation.value.remiseModules.taux : 0)
const prixModule = (cle) => (cle === 'chantiers' ? chiffrage.value?.mensuel || 0 : prixUnitaire(population.value) * poidsDe(cle))

/* L'estimation par e-mail : une adresse, un téléphone si l'on veut, et les
 * réglages du moment. La fonction /api/tarif-lead envoie l'estimation, l'équipe
 * en copie invisible, et range la demande avec les demandes de contact.
 * `mailee` dit si le message est bien parti : sans lui, l'équipe n'est pas
 * prévenue, et l'écran ne promet ni message ni réponse. Les coordonnées se
 * vérifient avant l'envoi avec la règle du serveur (admin-src/src/lib/coordonnees.js). */
const demande = ref({ email: '', telephone: '', envoi: false, envoyee: false, mailee: false, erreur: '' })

async function envoyerEstimation() {
  demande.value.erreur = erreurAdresse(demande.value.email) || erreurTelephone(demande.value.telephone)
  if (demande.value.erreur) return
  demande.value.envoi = true
  try {
    const r = await fetch('/api/tarif-lead', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: demande.value.email.trim(),
        telephone: demande.value.telephone.trim(),
        population: population.value,
        modules: retenus.value,
        annees: annees.value,
        ...(territoire.value ? { territoire: { cle: territoire.value.cle, nom: territoire.value.nom } } : {}),
        ...(retenus.value.includes('chantiers') && chiffrage.value
          ? { chantiers: { mensuel: Math.round(chiffrage.value.mensuel * 100) / 100, espaces: chiffrage.value.espaces.length, organisation: chiffrage.value.org, reponses: reponsesChantiers.value } }
          : {}),
      }),
    })
    const corps = await r.json().catch(() => ({}))
    // Un refus du serveur dit ce qu'il faut corriger : ses mots s'affichent tels quels
    if (r.status === 400 && corps.error) { demande.value.erreur = corps.error; return }
    if (!r.ok || !corps.ok) throw new Error(corps.error || `HTTP ${r.status}`)
    demande.value.envoyee = true
    demande.value.mailee = corps.mailed === true
    window.OPAnalytics?.capture('tarif_demande_envoyee', { has_phone: !!demande.value.telephone.trim(), modules: retenus.value.length, annees: annees.value })
  } catch (err) {
    console.error('[Tarification] demande de tarif refusée :', err)
    demande.value.erreur = "Nous n'avons pas pu envoyer votre demande. Réessayez dans un instant, ou écrivez-nous par le formulaire en bas de page."
  } finally {
    demande.value.envoi = false
  }
}
const facteur = computed(() => (periode.value === 'mois' ? 1 : 12))
const principal = computed(() => estimation.value.mensuel * facteur.value)
const principalAnime = useChiffreAnime(principal)
const total = computed(() => estimation.value.total)
const totalAnime = useChiffreAnime(total)

/* La jauge du total : son échelle s'étend juste assez pour que le dernier
 * seuil et le total tiennent dedans, et la couleur dit où l'on en est. */
const jauge = computed(() => {
  const plafond = Math.max(SEUILS[1].montant * 1.35, total.value * 1.15)
  const depasses = SEUILS.filter((s) => total.value >= s.montant).length
  return {
    part: Math.min(100, (total.value / plafond) * 100),
    classe: depasses === 0 ? 'bg-success' : depasses < SEUILS.length ? 'bg-warning' : 'bg-destructive',
    encart: depasses === 0 ? 'bg-white/5 text-white/70' : depasses < SEUILS.length ? 'bg-warning/15 text-warning' : 'bg-destructive/20 text-white',
    // Un seuil hors de l'échelle n'est pas dessiné : il apparaît quand le total s'en approche
    reperes: SEUILS.filter((s) => s.montant <= plafond).map((s) => ({ ...s, part: (s.montant / plafond) * 100 })),
  }
})

/* Le parcours Chantiers : chaque ouverture est mesurée avec ce qui l'a
 * déclenchée. Il peut changer la collectivité de toute la page en chemin
 * (d'une commune à son intercommunalité) : la page retient où elle en était,
 * pour que « Fermer sans enregistrer » la rende telle quelle. */
let avantParcours = null
function ouvrirParcours(declencheur) {
  avantParcours = {
    territoire: territoire.value,
    population: population.value,
    reponses: reponsesChantiers.value,
    collectivite: destinataire.value.collectivite,
  }
  parcoursOuvert.value = true
  mesurer('pricing_chantiers_wizard_opened', { trigger: declencheur, territory_key: territoire.value?.cle || null })
}
function abandonnerParcours(etape) {
  mesurer('pricing_chantiers_wizard_abandoned', { step: etape, territory_key: territoire.value?.cle || null })
  // Un chargement encore en route ne s'appliquera plus
  dernierChargement++
  chargementTerritoire.value = false
  erreurTerritoire.value = ''
  territoire.value = avantParcours.territoire
  population.value = avantParcours.population
  reponsesChantiers.value = avantParcours.reponses
  destinataire.value.collectivite = avantParcours.collectivite
}

/* L'état réglé, une fois le visiteur arrêté une seconde et demie : ce qu'il a
 * vraiment regardé, sans un événement par cran de curseur */
let mesureReglages = null
watch([population, retenus, annees, periode, territoire, reponsesChantiers], () => {
  clearTimeout(mesureReglages)
  mesureReglages = setTimeout(() => mesurer('pricing_settings_changed', {
    population: population.value,
    territory_key: territoire.value?.cle || null,
    territory_name: territoire.value?.nom || null,
    modules: retenus.value,
    years: annees.value,
    period: periode.value,
    chantiers_usage: retenus.value.includes('chantiers') ? chiffrage.value?.usage || 'both' : null,
    chantiers_annual_price: retenus.value.includes('chantiers') && chiffrage.value ? Math.round(chiffrage.value.annuel) : null,
    monthly_price: Math.round(estimation.value.mensuel),
    commercial_view: commercial.value,
  }), 1500)
}, { deep: true })

/* L'adresse suit les réglages, sans empiler d'historique : une estimation
 * se partage en copiant le lien, territoire et réponses Chantiers compris */
function requete() {
  const q = { population: String(population.value), modules: retenus.value.join(','), annees: String(annees.value) }
  if (territoire.value) q.territoire = territoire.value.cle
  const r = reponsesChantiers.value
  if (territoire.value && r?.cle === territoire.value.cle && retenus.value.includes('chantiers')) {
    if (r.nom) q.nom = r.nom
    if (r.km) q.km = String(r.km)
    if (r.sans?.length) q.sans = r.sans.join(',')
    if (r.usage) q.usage = r.usage
  }
  return q
}
watch([population, retenus, annees, territoire, reponsesChantiers], () => {
  router.replace({ query: requete() })
})

/* Ce que le formulaire de contact de la page joint à la demande : le lien de
 * l'estimation, pour que l'équipe rouvre ce que le visiteur a regardé */
const estimationJointe = computed(() => `Estimation : ${SITE_URL}${router.resolve({ path: route.path, query: requete() }).fullPath}`)

onMounted(() => {
  if (initial.territoire) choisirTerritoire({ cle: initial.territoire })
  // L'ancre reste : on arrive ici par /tarification#ugap depuis la page À propos
  else if (!route.query.population) router.replace({ query: requete(), hash: route.hash })
})

/* Le destinataire de l'estimation, et sa validité : soixante jours par défaut */
const destinataire = ref({
  collectivite: String(route.query.collectivite || ''),
  contact: String(route.query.contact || ''),
  suivi: String(route.query.suivi || ''),
  valide: String(route.query.valide || finDeValidite(jourDe())),
})

function ouvrirEstimation() {
  mesurer('pricing_estimate_document_opened', { modules: retenus.value, years: annees.value, territory_key: territoire.value?.cle || null })
  // Le document garde le jour où il est établi : son lien, copié, dit la même chose à chaque ouverture
  const q = { ...requete(), collectivite: destinataire.value.collectivite.trim(), etablie: jourDe() }
  if (destinataire.value.contact.trim()) q.contact = destinataire.value.contact.trim()
  if (destinataire.value.suivi.trim()) q.suivi = destinataire.value.suivi.trim()
  if (destinataire.value.valide) q.valide = destinataire.value.valide
  router.push({ name: 'estimation', query: q })
}

</script>
