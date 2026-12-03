;(function(win){
  // Éviter de créer plusieurs instances (warning Multiple GoTrueClient)
  const SUPABASE_URL = 'https://wqqsuybmyqemhojsamgq.supabase.co';
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndxcXN1eWJteXFlbWhvanNhbWdxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3MzAxNDYzMDQsImV4cCI6MjA0NTcyMjMwNH0.OpsuMB9GfVip2BjlrERFA_CpCOLsjNGn-ifhqwiqLl0';
  
  const supabaseClient = win.__supabaseClient || supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
      storageKey: 'grandsprojets-auth'
    }
  });
  if (!win.__supabaseClient) {
    win.__supabaseClient = supabaseClient;
  }
 
  // Chemins Storage : même slugification que la colonne `slug` (fonction Postgres
  // public.slugify, répliquée par SecurityUtils.slugify). L'ancienne variante locale
  // traduisait `&` en « et » et ne tronquait pas à 60 : un projet contenant `&` avait
  // un chemin de stockage qui ne correspondait plus à son slug public.
  const slugify = (str) => win.SecurityUtils.slugify(str);

  // Formats jamais recompressés : un canvas rasteriserait le vectoriel et ne
  // garderait que la première frame d'un GIF animé.
  const IMAGE_COMPRESS_SKIP = ['image/svg+xml', 'image/gif', 'image/x-icon', 'image/vnd.microsoft.icon'];

  /* Colonnes d'un signalement servies au navigateur. Jamais `*` : email,
     ip_hash et les jetons ne doivent pas quitter le serveur (le jeton de suivi
     est un porteur permanent). Des privilèges par colonne le garantissent
     aussi côté base, pour toute requête forgée hors de ce fichier. */
  const PARTICIPER_COLUMNS = 'id,ville,reference,category_key,statut_key,description,'
    + 'photo_path,photo_url,lat,lng,adresse,email_confirmed,published,doublon_de,'
    + 'created_at,updated_at,confirmed_at,closed_at,anonymized_at';

  const PARTICIPER_EVENT_COLUMNS = 'id,signalement_id,ville,type,old_statut,new_statut,message_public,author,created_at';

  /**
   * Compress an image before uploading it to Storage.
   * Returns null when the file must be uploaded untouched: vector, animated,
   * undecodable, or when the result would be heavier than the source.
   * @param {File|Blob} file
   * @param {{maxWidth?:number, quality?:number, mime?:string}} [opts]
   * @returns {Promise<Blob|null>}
   */
  const compressImage = async (file, opts) => {
    const maxWidth = (opts && opts.maxWidth) || 1920;
    const quality = (opts && typeof opts.quality === 'number') ? opts.quality : 0.82;
    const mime = (opts && opts.mime) || 'image/webp';
    let bitmap = null;
    try {
      const type = String((file && file.type) || '').toLowerCase();
      if (!type.startsWith('image/')) return null;
      if (IMAGE_COMPRESS_SKIP.includes(type)) return null;
      if (typeof createImageBitmap !== 'function' || typeof document === 'undefined') return null;

      // imageOrientation: applique l'EXIF, sinon les photos de téléphone pivotent
      bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
      const scale = Math.min(1, maxWidth / bitmap.width);
      const w = Math.max(1, Math.round(bitmap.width * scale));
      const h = Math.max(1, Math.round(bitmap.height * scale));

      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.drawImage(bitmap, 0, 0, w, h);

      const blob = await new Promise((resolve) => canvas.toBlob(resolve, mime, quality));
      // toBlob retombe silencieusement sur PNG si le format n'est pas supporté
      if (!blob || blob.type !== mime) return null;
      // Un WebP/AVIF déjà optimisé peut ressortir plus lourd : on garde l'original
      if (blob.size >= file.size) return null;
      return blob;
    } catch (e) {
      console.debug('[supabaseService] compressImage: compression ignorée:', e);
      return null;
    } finally {
      if (bitmap && typeof bitmap.close === 'function') bitmap.close();
    }
  };

  // Helper: sanitizeCity → retourne '' si la ville n'est pas valide ou vide
  const sanitizeCity = (raw) => {
    // null = "Global" (valide)
    if (raw === null) return null;
    
    // Vide = invalide
    if (!raw) return '';
    
    // Convertir en string et nettoyer
    const v = String(raw).toLowerCase().trim();
    
    // 'default' = Global (contributions avec ville NULL)
    if (v === 'default') return null;
    
    // Vide après trim = invalide
    if (!v) return '';

    // Validateur partagé - jamais de regex locale ici. Toutes les pages qui chargent
    // ce module chargent aussi security-utils.js (carte, admin, fiche) : pas de repli,
    // une absence doit lever plutôt que valider trop largement.
    return win.SecurityUtils.isValidCityCode(v) ? v : '';
  }

  // Ville par défaut de la carte : seule définition, partagée par CityManager
  // et par les repli de chaque page (carte, admin, fiche).
  const DEFAULT_CITY = 'metropole-lyon';

  // Helper: get active city (toujours une ville, jamais null/vide)
  const getActiveCity = () => {
    try {
      // Source unique : CityManager
      if (win.CityManager?.getActiveCity) {
        const city = win.CityManager.getActiveCity();
        if (city) return sanitizeCity(city);
      }
      
      // Fallback pour les pages sans CityManager (ex: /fiche/)
      if (win.activeCity) {
        return sanitizeCity(win.activeCity);
      }
      
      // Dernier fallback
      console.debug('[supabaseService] getActiveCity: aucune source disponible, ville par défaut');
      return DEFAULT_CITY;
    } catch {
      console.debug('[supabaseService] getActiveCity: Erreur, ville par défaut');
      return DEFAULT_CITY;
    }
  };

  // Cache mémoire du branding par ville (voir getCityBranding)
  const _brandingCache = new Map();

  // Helper: consomme un prefetch early-fetch si la ville correspond (ou si city===null = pas de check ville)
  const consumePrefetch = async (key, activeCity, validate) => {
    if (!win.__earlyFetches?.[key]) return null;
    if (activeCity !== null && win.__earlyCity !== activeCity) return null;
    try {
      const early = await win.__earlyFetches[key];
      delete win.__earlyFetches[key];
      if (validate ? validate(early) : early != null) return early;
    } catch { /* fallback requête normale */ }
    return null;
  };

  // Helper: applique le filtre approved/created_by sur une query contribution_uploads
  const applyVisibilityFilter = async (query) => {
    try {
      const { data: userData } = await supabaseClient.auth.getUser();
      const uid = userData?.user?.id;
      if (uid) return query.or(`approved.eq.true,created_by.eq.${uid}`);
      return query.eq('approved', true);
    } catch {
      return query.eq('approved', true);
    }
  };

  // Helper: parse un champ ville (peut être array JS, string JSON, ou format PostgreSQL {a,b})
  const parseVilleArray = (raw) => {
    if (Array.isArray(raw)) return raw;
    if (!raw || typeof raw !== 'string') return [];
    if (raw.startsWith('{') && raw.endsWith('}')) {
      const inner = raw.slice(1, -1);
      return inner ? inner.split(',') : [];
    }
    try { return JSON.parse(raw); } catch { return []; }
  };

  win.supabaseService = {
    DEFAULT_CITY,
    getActiveCity: getActiveCity,
    compressImage: compressImage,

    /**
     * Récupère toutes les couches dans la table 'layers'
     * @returns {Promise<Array<{name:string, url:string, style:string, is_default:boolean}>>}
     */
    fetchLayersConfig: async function() {
      const activeCity = getActiveCity();
      if (!activeCity) return [];

      const parseRows = (rows) => (rows || []).filter(r => r?.name).map(row => {
        let parsedStyle = row.style;
        if (typeof parsedStyle === 'string') {
          try { parsedStyle = JSON.parse(parsedStyle); } catch { parsedStyle = {}; }
        }
        return { name: row.name, url: row.url || '', style: parsedStyle, is_default: row.is_default || false, ville: row.ville, icon: row.icon || null, icon_color: row.icon_color || null };
      });

      const early = await consumePrefetch('layersConfig', activeCity, Array.isArray);
      if (early) return parseRows(early);

      const { data, error } = await supabaseClient
        .from('layers')
        .select('name, url, style, is_default, ville, icon, icon_color')
        .eq('ville', activeCity);

      if (error) return [];
      return parseRows(data);
    },

    /**
     * Récupère les catégories et leurs icônes depuis la table 'category_icons'
     * Filtrage par ville active (metropole-lyon par défaut)
     * @returns {Promise<Array<{category:string, icon_class:string, display_order:number, layers_to_display:string[]}>>}
     */
    fetchCategoryIcons: async function() {
      try {
        const activeCity = getActiveCity();
        if (!activeCity) return [];

        if (this._categoryIconsCache) return this._categoryIconsCache;

        const early = await consumePrefetch('categoryIcons', activeCity, Array.isArray);
        if (early) {
          this._categoryIconsCache = early.filter(row => row?.category);
          return this._categoryIconsCache;
        }

        const { data, error } = await supabaseClient
          .from('category_icons')
          .select('category, icon_class, display_order, layers_to_display, category_styles, ville, available_tags')
          .eq('ville', activeCity)
          .order('display_order', { ascending: true });

        if (error) {
          console.debug('[supabaseService] fetchCategoryIcons error:', error);
          return [];
        }

        this._categoryIconsCache = (data || []).filter(row => row && row.category);
        return this._categoryIconsCache;
      } catch (e) {
        console.debug('[supabaseService] fetchCategoryIcons exception:', e);
        return [];
      }
    },

    /**
     * Construit le mapping catégorie → layers depuis les données de category_icons
     * Le layer de la catégorie elle-même est toujours inclus automatiquement
     * @param {Array<{category:string, layers_to_display:string[]}>} categoryIcons - Données depuis fetchCategoryIcons
     * @returns {Object<string, string[]>} - Ex: { 'mobilite': ['mobilite', 'metro', 'tram'], 'urbanisme': ['urbanisme'] }
     */
    buildCategoryLayersMap: function(categoryIcons) {
      const map = {};
      
      if (!Array.isArray(categoryIcons)) {
        console.debug('[supabaseService] buildCategoryLayersMap: categoryIcons n\'est pas un tableau');
        return map;
      }

      categoryIcons.forEach(cat => {
        if (!cat || !cat.category) return;
        
        const layers = [];
        
        // Toujours inclure le layer de la catégorie elle-même en premier
        layers.push(cat.category);
        
        // Ajouter les layers additionnels depuis layers_to_display (s'ils existent)
        if (Array.isArray(cat.layers_to_display) && cat.layers_to_display.length > 0) {
          cat.layers_to_display.forEach(layerName => {
            // Éviter les doublons (si layers_to_display contient déjà le nom de la catégorie)
            if (layerName !== cat.category && !layers.includes(layerName)) {
              layers.push(layerName);
            }
          });
        }
        
        map[cat.category] = layers;
      });

      return map;
    },

    /**
     * Construit le mapping catégorie → styles depuis les données de category_icons
     * @param {Array<{category:string, category_styles:Object}>} categoryIcons - Données depuis fetchCategoryIcons
     * @returns {Object<string, Object>} - Ex: { 'urbanisme': {fill: true, color: '#3F52F3', ...}, 'mobilite': {color: '#8C368C', ...} }
     */
    buildCategoryStylesMap: function(categoryIcons) {
      const map = {};
      
      if (!Array.isArray(categoryIcons)) {
        console.debug('[supabaseService] buildCategoryStylesMap: categoryIcons n\'est pas un tableau');
        return map;
      }

      categoryIcons.forEach(cat => {
        if (!cat || !cat.category) return;
        
        // Parser category_styles si c'est une string JSON
        let styles = cat.category_styles;
        if (typeof styles === 'string') {
          try {
            styles = JSON.parse(styles);
          } catch {
            console.debug(`[supabaseService] Impossible de parser category_styles pour ${cat.category}:`, styles);
            return;
          }
        }
        
        // Si category_styles existe et n'est pas vide, l'ajouter au mapping
        if (styles && typeof styles === 'object' && Object.keys(styles).length > 0) {
          // Si la catégorie existe déjà, ne pas écraser si le nouveau style est vide
          if (!map[cat.category] || Object.keys(map[cat.category]).length === 0) {
            map[cat.category] = styles;
          }
        }
      });

      return map;
    },

    /**
     * Téléverse un PDF de dossier de concertation vers Supabase Storage
     * Bucket: uploads
     * Path:   pdfs/projects/<cat>/<name>-<ts>.pdf
     * @param {File|Blob} file
     * @param {string} categoryLayer
     * @param {string} projectName
     * @param {number} rowId
     * @returns {Promise<string>} publicUrl
     */
    uploadConsultationPdfToStorage: async function(file, categoryLayer, projectName, _rowId) {
      if (!file || !categoryLayer || !projectName) throw new Error('Paramètres manquants');
      const safeCat = slugify(categoryLayer);
      const safeName = slugify(projectName);
      const ts = Date.now();
      const path = `pdfs/projects/${safeCat}/${safeName}-${ts}.pdf`;
      const bucket = 'uploads';
      const contentType = 'application/pdf';
      const { error: upErr } = await supabaseClient
        .storage
        .from(bucket)
        .upload(path, file, { upsert: false, contentType });
      if (upErr) {
        throw upErr;
      }
      const { data } = supabaseClient.storage.from(bucket).getPublicUrl(path);
      return data.publicUrl;
    },

    /**
     * Liste les contributions avec filtres, recherche, tri et pagination.
     * @param {Object} params
     * @param {string} [params.search] - texte recherché dans project_name/meta/description
     * @param {string} [params.category] - mobilite | urbanisme | velo
     * @param {number} [params.page=1]
     * @param {number} [params.pageSize=10]
     * @param {boolean} [params.mineOnly=true] - limiter aux contributions de l'utilisateur courant
     * @param {string} [params.sortBy='created_at']
     * @param {'asc'|'desc'} [params.sortDir='desc']
     * @param {boolean} [params.approved] - true : publiées seulement, false : en attente seulement
     * @returns {Promise<{items:Array, count:number}>}
     */
    listContributions: async function(params) {
      try {
        const {
          search = '',
          category,
          page = 1,
          pageSize = 10,
          mineOnly = false,
          sortBy = 'created_at',
          sortDir = 'desc',
          approved,
          createdAfter,
          city
        } = params || {};

        const from = Math.max(0, (page - 1) * pageSize);
        const to = from + Math.max(1, pageSize) - 1;

        let query = supabaseClient
          .from('contribution_uploads')
          .select('id, project_name, category, geojson_url, cover_url, markdown_url, meta, description, approved, created_at, created_by, ville', { count: 'exact' });

        if (category) query = query.eq('category', category);
        // Filtre d'état facultatif (publiées ou en attente), appliqué par la base sur toutes les pages
        if (typeof approved === 'boolean') query = query.eq('approved', approved);
        // Filtre de date facultatif : les projets proposés depuis cette date (ISO)
        if (createdAfter) query = query.gte('created_at', createdAfter);

        // Filtre par ville active (metropole-lyon par défaut)
        const activeCity = city !== undefined ? sanitizeCity(city) : getActiveCity();
        
        if (activeCity) {
          // Ville spécifique : contributions de cette ville uniquement
          query = query.eq('ville', activeCity);
        } else {
          // Pas de ville sélectionnée : erreur (ne devrait pas arriver)
          throw new Error('No city selected');
        }

        const searchFilter = win.SecurityUtils.ilikeAny(['project_name', 'meta', 'description'], search);
        if (searchFilter) query = query.or(searchFilter);

        // Logique de filtrage selon le rôle
        try {
          const { data: userData } = await supabaseClient.auth.getUser();
          const uid = userData && userData.user ? userData.user.id : null;
          
          if (uid) {
            // Utiliser le rôle depuis le contexte global (plus fiable que la requête DB)
            const userRole = (typeof window.__CONTRIB_ROLE === 'string' && window.__CONTRIB_ROLE) 
              ? window.__CONTRIB_ROLE 
              : 'invited';
            
            if (userRole === 'invited') {
              // Pour invited : voir ses contributions + celles approuvées de son équipe
              // IMPORTANT : Le filtre ville est déjà appliqué plus haut avec .eq('ville', activeCity)
              // Le .or() ci-dessous s'applique DANS le contexte de cette ville
              if (mineOnly) {
                // Si mineOnly = true, on montre uniquement ses contributions (de cette ville)
                query = query.eq('created_by', uid);
              } else {
                // Si mineOnly = false, on montre ses contributions + celles approuvées (de cette ville)
                // Le filtre ville reste actif car il a été appliqué AVANT
                query = query.or(`created_by.eq.${uid},approved.eq.true`);
              }
            } else if (userRole === 'admin') {
              // Pour admin
              if (mineOnly) {
                // Si mineOnly = true, on montre uniquement ses contributions
                query = query.eq('created_by', uid);
              } else {
                // Si mineOnly = false, on voit TOUT (de cette ville)
                // Pas de filtre supplémentaire
              }
            }
          }
        } catch (err) {
          console.error('[listContributions] Error applying role filter:', err);
        }

        // Sorting (map 'updated_at' -> 'created_at' and guard allowed columns)
        if (sortBy) {
          const mapped = (sortBy === 'updated_at') ? 'created_at' : sortBy;
          const allowedSorts = ['created_at', 'project_name', 'category', 'id'];
          const orderColumn = allowedSorts.includes(mapped) ? mapped : 'created_at';
          query = query.order(orderColumn, { ascending: (String(sortDir).toLowerCase() === 'asc') });
        }

        // Pagination
        query = query.range(from, to);

        const { data, error, count } = await query;
        if (error) {
          console.error('[listContributions] Erreur Supabase:', error);
          return { items: [], count: 0 };
        }
        
        return { items: data || [], count: typeof count === 'number' ? count : (data ? data.length : 0) };
      } catch (e) {
        console.error('[listContributions] Exception:', e);
        return { items: [], count: 0 };
      }
    },

    getContributionById: async function(id) {
      try {
        if (!id) return null;
        const { data, error } = await supabaseClient
          .from('contribution_uploads')
          .select('*')
          .eq('id', id)
          .single();
        if (error) {
            return null;
        }
        return data || null;
      } catch (e) {
        console.debug('[supabase] getContributionById failed:', e);
        return null;
      }
    },

    /**
     * Met à jour une contribution. RLS côté base doit contrôler les permissions.
     * @param {number} id
     * @param {Object} patch - champs autorisés: project_name, category, meta, description, geojson_url, cover_url, markdown_url
     * @returns {Promise<{data?:object,error?:any}>}
     */
    updateContribution: async function(id, patch) {
      try {
        if (!id || !patch || typeof patch !== 'object') return { error: new Error('invalid args') };
        // Sanitize fields
        const allowed = ['project_name', 'category', 'meta', 'description', 'geojson_url', 'cover_url', 'markdown_url', 'ville', 'official_url', 'tags'];
        const body = {};
        allowed.forEach(k => { if (patch[k] !== undefined) body[k] = patch[k]; });
        if (Object.keys(body).length === 0) return { data: null };
        const { data, error } = await supabaseClient
          .from('contribution_uploads')
          .update(body)
          .eq('id', id)
          .select('*')
          .single();
        if (error) {
          return { error };
        }
        return { data };
      } catch (e) {
        return { error: e };
      }
    },

    /**
     * Met à jour le statut d'approbation d'une contribution (admin uniquement côté UI; RLS doit le faire respecter côté DB).
     * @param {number} id
     * @param {boolean} approved
     * @returns {Promise<{data?:object,error?:any}>}
     */
    setContributionApproved: async function(id, approved) {
      try {
        if (!id || typeof approved !== 'boolean') return { error: new Error('invalid args') };
        const { data, error } = await supabaseClient
          .from('contribution_uploads')
          .update({ approved })
          .eq('id', id)
          .select('id, approved')
          .single();
        if (error) {
          return { error };
        }
        return { data };
      } catch (e) {
        return { error: e };
      }
    },

    /**
     * Supprime une contribution et nettoie les éléments associés:
     * - Fichiers Storage (geojson/cover/markdown) dans le bucket 'uploads'
     * - Dossiers de concertation liés au project_name
     * - Ligne dans contribution_uploads
     * RLS/Storage doivent autoriser la suppression pour les utilisateurs authentifiés.
     * @param {number} id
     * @returns {Promise<{success:boolean, error?:any}>}
     */
    deleteContribution: async function(id) {
      try {
        if (!id) return { success: false, error: new Error('invalid id') };

        // 1) Récupérer la ligne pour connaître project_name et URLs
        const row = await this.getContributionById(id);
        if (!row) return { success: false, error: new Error('not found') };

        const urls = [row.geojson_url, row.cover_url, row.markdown_url].filter(Boolean);
        const bucket = 'uploads';

        // Helper: extraire le chemin Storage à partir d'une URL publique
        const toStoragePath = (url) => {
          try {
            if (!url) return null;
            const marker = '/object/public/';
            const i = url.indexOf(marker);
            if (i === -1) return null;
            const after = url.slice(i + marker.length); // e.g. 'uploads/geojson/projects/...'
            const prefix = 'uploads/';
            return after.startsWith(prefix) ? after.slice(prefix.length) : null; // path relative to bucket
          } catch (e) {
            console.debug('[supabase] toStoragePath URL parsing failed:', e);
            return null;
          }
        };

        // 2) Supprimer les fichiers Storage principaux (geojson, cover, markdown)
        const paths = urls.map(toStoragePath).filter(Boolean);
        if (paths.length) {
          try {
            await supabaseClient.storage.from(bucket).remove(paths);
          } catch (e) {
            console.debug('[supabase] storage file removal during cleanup failed:', e);
          }
        }

        // 3) Supprimer les dossiers de concertation + leurs PDFs Storage
        // Guard anti-contamination croisée : ne supprimer que si aucune autre contribution
        // ne partage le même project_name (tant qu'il n'y a pas de contribution_id FK).
        try {
          const { data: siblings } = await supabaseClient
            .from('contribution_uploads')
            .select('id')
            .eq('project_name', row.project_name)
            .neq('id', id);

          const hasSiblings = Array.isArray(siblings) && siblings.length > 0;

          if (!hasSiblings) {
            // Aucune autre contribution avec ce nom : récupérer les dossiers pour supprimer
            // leurs fichiers PDF du Storage avant de supprimer les enregistrements.
            const { data: dossiers } = await supabaseClient
              .from('consultation_dossiers')
              .select('id, pdf_url')
              .eq('project_name', row.project_name);

            if (Array.isArray(dossiers) && dossiers.length > 0) {
              const pdfPaths = dossiers.map(d => toStoragePath(d.pdf_url)).filter(Boolean);
              if (pdfPaths.length) {
                try {
                  await supabaseClient.storage.from(bucket).remove(pdfPaths);
                } catch (e) {
                  console.debug('[supabase] PDF storage removal failed:', e);
                }
              }
              await supabaseClient
                .from('consultation_dossiers')
                .delete()
                .eq('project_name', row.project_name);
            }
          }
          // Si hasSiblings : ne pas toucher aux dossiers partagés pour éviter la contamination.
        } catch (e) {
          console.debug('[supabase] consultation_dossiers cleanup failed:', e);
        }

        // 4) Supprimer la ligne principale
        const { error: delErr } = await supabaseClient
          .from('contribution_uploads')
          .delete()
          .eq('id', id);
        if (delErr) {
          return { success: false, error: delErr };
        }

        return { success: true };
      } catch (e) {
        return { success: false, error: e };
      }
    },

    /**
     * Récupère tous les projets depuis contribution_uploads.
     *
     * Colonnes limitées à ce que les trois consommateurs lisent réellement :
     * la liste des catégories (main.js, nav-panel.js) n'a besoin que de
     * `category`, et le repli N+1 de datamodule n'utilise que `geojson_url`
     * plus ce qu'exige `enrichContribution`. `id` manquait, ce qui privait les
     * features du repli de leur identifiant ; `description`, `markdown_url`,
     * `meta` et `ville` n'avaient aucun lecteur et pesaient l'essentiel des
     * 52 Ko de la réponse.
     *
     * Doit rester synchrone avec la requête `contributions` de early-fetch,
     * sinon le prefetch renvoie des lignes incomplètes.
     * @returns {Promise<Array<{id:number, project_name:string, category:string, geojson_url:string, cover_url:string}>>}
     */
    fetchAllProjects: async function() {
      const activeCity = getActiveCity();
      if (!activeCity) return [];

      const early = await consumePrefetch('contributions', activeCity, Array.isArray);
      if (early) return early;

      let q = supabaseClient
        .from('contribution_uploads')
        .select('id, project_name, category, geojson_url, cover_url')
        .eq('ville', activeCity)
        .order('created_at', { ascending: false });
      q = await applyVisibilityFilter(q);
      
      const { data, error } = await q;
      if (error) return [];
      return data; 
    },

    /**
     * Récupère les projets par catégorie depuis contribution_uploads
     * @param {string} category - La catégorie de projets à récupérer
     * @returns {Promise<Array>}
     */
    fetchProjectsByCategory: async function(category) {
      const activeCity = getActiveCity();
      if (!activeCity) return [];
      
      let q = supabaseClient
        .from('contribution_uploads')
        .select('id, project_name, category, category_slug, slug, geojson_url, cover_url, markdown_url, meta, description, ville')
        .eq('category', category)
        .eq('ville', activeCity)
        .order('created_at', { ascending: false });
      q = await applyVisibilityFilter(q);
      
      const { data, error } = await q;
      if (error) {
        console.debug('fetchProjectsByCategory error:', error);
        return [];
      }
      return data; 
    },

    /**
     * Récupère un projet de la ville active par catégorie et nom. Le nom est
     * soit le nom exact (clic sur la carte), soit le slug que porte l'adresse
     * partagée (?cat=&project=, écrite par uimodule avec SecurityUtils.slugify).
     * La catégorie est comparée par son slug, comme dans l'adresse.
     * @param {string} category
     * @param {string} projectName - nom exact ou slug
     * @returns {Promise<Object|null>} la ligne, avec son id
     */
    fetchProjectByCategoryAndName: async function(category, projectName) {
      try {
        if (!category || !projectName) return null;
        // On résout l'uid AVANT de construire le query builder.
        // Raison : `applyVisibilityFilter` est `async` et retourne un builder Postgrest,
        // qui est lui-même thenable. Un `await applyVisibilityFilter(q)` déroule
        // récursivement le thenable et renvoie `{data, error}` au lieu du builder,
        // ce qui casse l'appel à `.maybeSingle()`.
        let uid = null;
        try {
          const { data: userData } = await supabaseClient.auth.getUser();
          uid = userData?.user?.id || null;
        } catch { /* non bloquant */ }

        const ville = getActiveCity();
        const findBy = async (column, value) => {
          let q = supabaseClient
            .from('contribution_uploads')
            .select('id, project_name, category, geojson_url, cover_url, markdown_url, meta, description, official_url, ville')
            .eq('ville', ville)
            .eq('category_slug', slugify(category))
            .eq(column, value)
            .order('created_at', { ascending: true })
            .limit(1);
          q = uid
            ? q.or(`approved.eq.true,created_by.eq.${uid}`)
            : q.eq('approved', true);
          const { data, error } = await q.maybeSingle();
          if (error) console.debug('[supabaseService] fetchProjectByCategoryAndName error:', error);
          return data || null;
        };
        // Nom exact d'abord (deux projets peuvent partager un slug), puis slug
        return await findBy('project_name', projectName)
          || await findBy('slug', slugify(projectName));
      } catch (e) {
        console.debug('[supabaseService] fetchProjectByCategoryAndName exception:', e);
        return null;
      }
    },

    /**
     * Récupère un projet par ses slugs (nouveau format d'URL /fiche/{ville}/{cat_slug}/{slug})
     * @param {string} villeSlug
     * @param {string} categorySlug
     * @param {string} projSlug
     * @returns {Promise<Object|null>}
     */
    fetchProjectBySlug: async function(villeSlug, categorySlug, projSlug) {
      try {
        if (!villeSlug || !categorySlug || !projSlug) return null;

        let uid = null;
        try {
          const { data: userData } = await supabaseClient.auth.getUser();
          uid = userData?.user?.id || null;
        } catch { /* non bloquant */ }

        let q = supabaseClient
          .from('contribution_uploads')
          .select('project_name, category, category_slug, slug, geojson_url, cover_url, markdown_url, meta, description, official_url, ville')
          .eq('category_slug', categorySlug)
          .eq('slug', projSlug)
          .eq('ville', villeSlug)
          .limit(1);
        q = uid
          ? q.or(`approved.eq.true,created_by.eq.${uid}`)
          : q.eq('approved', true);

        const { data, error } = await q.maybeSingle();
        if (error) {
          console.debug('[supabaseService] fetchProjectBySlug error:', error);
          return null;
        }
        return data || null;
      } catch (e) {
        console.debug('[supabaseService] fetchProjectBySlug exception:', e);
        return null;
      }
    },

    /**
     * Récupère les items de filtres depuis filter_items pour les labels et icônes
     * @returns {Promise<Array>}
     */
    fetchFilterItems: async function() {
      const activeCity = getActiveCity();
      
      if (!activeCity) {
        console.debug('[supabaseService] fetchFilterItems: Pas de ville, retour vide');
        return [];
      }
      
      // Récupérer les layers de la ville active uniquement
      let layersQuery = supabaseClient
        .from('layers')
        .select('name, ville')
        .eq('ville', activeCity);
      
      const { data: layerRows, error: layerErr } = await layersQuery;
      
      if (layerErr) {
        console.debug('[supabaseService] fetchFilterItems layers error:', layerErr);
        return [];
      }
      
      const allowedLayers = new Set((layerRows || []).map(r => r.name).filter(Boolean));
      
      // Récupérer tous les filter_items et filtrer par layers autorisés
      const { data, error } = await supabaseClient
        .from('filter_items')
        .select('id, layer, icon, label');
        
      if (error) {
        console.debug('[supabaseService] fetchFilterItems error:', error);
        return [];
      }
      
      const filtered = (data || []).filter(item => allowedLayers.has(item.layer));
      
      return filtered;
    },
    
    // (Auth helpers migrated to modules/auth.js)

    /**
     * Récupère la liste des fonds de carte depuis Supabase (table basemaps_v2).
     * Supporte raster (url) et vectoriel (style_url).
     * @returns {Promise<Array<{name:string, label:string, kind:string, url:string, style_url?:string, attribution:string, theme?:string, is_default:boolean}>>}
     */
    fetchBasemaps: async function() {
      const early = await consumePrefetch('basemaps', null, Array.isArray);
      if (early) return early;

      const { data, error } = await supabaseClient
        .from('basemaps_v2')
        .select('*')
        .eq('active', true)
        .order('sort_order', { ascending: true });
      if (error) {
        console.debug('[supabaseService] fetchBasemaps error:', error);
        return [];
      }
      return data;
    },

    /**
     * Récupère le catalogue des contrôles UI (table ui_toggles).
     * @returns {Promise<Array<{key:string, icon:string, label:string, description:string, sort_order:number}>>}
     */
    fetchUIToggles: async function() {
      const { data, error } = await supabaseClient
        .from('ui_toggles')
        .select('*')
        .order('sort_order', { ascending: true });
      if (error) {
        console.debug('[supabaseService] fetchUIToggles error:', error);
        return [];
      }
      return data;
    },

    /**
     * Récupère les infos de branding pour une ville donnée.
     * Table: public.city_branding(ville, brand_name, logo_url, dark_logo_url, favicon_url)
     * @param {string} ville
     * @returns {Promise<{ville:string,brand_name?:string,logo_url:string,dark_logo_url?:string,favicon_url?:string}|null>}
     */
    getCityBranding: async function(ville) {
      try {
        const v = String(ville || '').trim();
        if (!v) return null;

        // Mémoïsation par ville. Le branding de la ville active était demandé
        // trois fois par boot (CityManager.updateLogoForCity, renderCityMenu,
        // CityBrandingModule.init), chacune repartant sur le réseau parce que
        // le prefetch n'est consommable qu'une fois. On mémoïse la PROMESSE :
        // les appels concurrents partagent la même requête au lieu d'en lancer
        // trois. Quand l'administration change une marque (updateCity), la
        // mémoire prend la ligne enregistrée.
        if (_brandingCache.has(v)) return _brandingCache.get(v);

        const p = (async () => {
          const early = await consumePrefetch('branding', v, e => e != null);
          if (early) return Array.isArray(early) ? early[0] || null : early;

          const { data, error } = await supabaseClient
            .from('city_branding')
            .select('*')
            .eq('ville', v)
            .limit(1)
            .maybeSingle();

          if (error) {
            console.debug('[supabaseService] getCityBranding error:', error);
            // Une lecture en échec n'est pas mémorisée : la suivante retente
            _brandingCache.delete(v);
            return null;
          }
          return data || null;
        })();

        // Un échec ne doit pas être mémorisé définitivement : on retire l'entrée
        // pour qu'une navigation ultérieure puisse retenter.
        p.catch(() => _brandingCache.delete(v));
        _brandingCache.set(v, p);
        return p;
      } catch (e) {
        console.debug('[supabaseService] getCityBranding exception:', e);
        return null;
      }
    },

    /**
     * Retourne la liste des villes valides (distinctes) depuis la base.
     * Source principale: city_branding.ville
     * Fallback: union de layers.ville et contribution_uploads.ville
     * @returns {Promise<string[]>}
     */
    getValidCities: async function() {
      try {
        const norm = (v) => String(v || '').toLowerCase().trim();
        const collect = (set, res) => {
          if (res.status === 'fulfilled' && !res.value.error && Array.isArray(res.value.data)) {
            res.value.data.forEach(r => { const v = norm(r && r.ville); if (v) set.add(v); });
          }
          return set;
        };

        // `city_branding` est la source de référence : toute ville exploitée y a
        // une ligne. Les deux autres sources ne sont qu'un filet de sécurité et
        // partaient systématiquement, alors que cet appel est attendu en Phase 1
        // et bloque donc la résolution de la ville. `contribution_uploads` était
        // le pire des trois : une ligne renvoyée par contribution, juste pour en
        // extraire un nom de ville constant.
        const set = new Set();
        const rows = await consumePrefetch('validCities', null, Array.isArray)
          || (await supabaseClient.from('city_branding').select('ville')).data;
        (rows || []).forEach(r => { const v = norm(r && r.ville); if (v) set.add(v); });
        if (set.size) return Array.from(set);

        // Base sans branding renseigné : on retombe sur l'union des deux autres.
        const [layersRes, contribRes] = await Promise.allSettled([
          supabaseClient.from('layers').select('ville'),
          supabaseClient.from('contribution_uploads').select('ville')
        ]);
        collect(set, layersRes);
        collect(set, contribRes);

        return Array.from(set);
      } catch (e) {
        console.debug('[supabaseService] getValidCities exception (global):', e);
        return [];
      }
    },

    /**
     * Retourne les dossiers de concertation pour un projet donné.
     * Ne commence pas par "fetch" pour éviter l'appel automatique dans initAllData.
     * @param {string} projectName
     * @returns {Promise<Array<{title:string, pdf_url:string, project_name:string}>>}
     */
    getConsultationDossiersByProject: async function(projectName) {
      try {
        if (!projectName) return [];
        // Strict only: exact equality on project_name
        const q = await supabaseClient
          .from('consultation_dossiers')
          .select('id, title, pdf_url, project_name')
          .eq('project_name', projectName)
          .order('title', { ascending: true });
        if (q.error) {
          console.error('[supabaseService] getConsultationDossiersByProject exact error:', q.error);
          return [];
        }
        return Array.isArray(q.data) ? q.data : [];
      } catch (e) {
        console.error('[supabaseService] getConsultationDossiersByProject exception:', e);
        return [];
      }
    },

    /**
     * Supprime un dossier de concertation par id.
     * @param {number|string} id
     * @returns {Promise<boolean>}
     */
    deleteConsultationDossier: async function(id) {
      try {
        if (!id) throw new Error('id requis');
        const { error } = await supabaseClient
          .from('consultation_dossiers')
          .delete()
          .eq('id', id);
        if (error) { console.error('[supabaseService] deleteConsultationDossier error:', error); return false; }
        return true;
      } catch (e) {
        console.error('[supabaseService] deleteConsultationDossier exception:', e);
        return false;
      }
    },

    /**
     * Upload d'un fichier GeoJSON dans le bucket Storage 'uploads' et retourne son URL publique.
     * @param {File|Blob} file
     * @param {string} categoryLayer
     * @param {string} projectName
     * @param {number} rowId
     * @returns {Promise<string>} publicUrl
     */
    uploadGeoJSONToStorage: async function(file, categoryLayer, projectName, rowId) {
      try {
        if (!file || !categoryLayer || !projectName) throw new Error('Paramètres manquants');
        const safeCat = slugify(categoryLayer);
        const safeName = slugify(projectName);
        const ts = Date.now();
        const path = `geojson/projects/${safeCat}/${safeName}-${ts}.geojson`;
        const bucket = 'uploads';
        const { error: upErr } = await supabaseClient
          .storage
          .from(bucket)
          .upload(path, file, { upsert: false, contentType: 'application/geo+json' });
        if (upErr) {
          console.error('[supabaseService] uploadGeoJSONToStorage error:', upErr);
          throw upErr;
        }
        const { data } = supabaseClient.storage.from(bucket).getPublicUrl(path);
        try {
          if (win.supabaseService && typeof win.supabaseService.logContributionUpload === 'function') {
            await win.supabaseService.logContributionUpload(projectName, categoryLayer, data.publicUrl, 'geojson', rowId);
          }
        } catch (logErr) {
          console.debug('[supabaseService] logContributionUpload (geojson) warning:', logErr);
        }
        return data.publicUrl;
      } catch (e) {
        console.error('[supabaseService] uploadGeoJSONToStorage exception:', e);
        throw e;
      }
    },

    /**
     * Upload d'une image de cover dans le bucket Storage 'uploads' et retourne son URL publique.
     * @param {File|Blob} file
     * @param {string} categoryLayer
     * @param {string} projectName
     * @param {number} rowId
     * @returns {Promise<string>} publicUrl
     */
    uploadCoverToStorage: async function(file, categoryLayer, projectName, rowId) {
      try {
        if (!file || !categoryLayer || !projectName) throw new Error('Paramètres manquants');
        const safeCat = slugify(categoryLayer);
        const safeName = slugify(projectName);
        const compressed = await compressImage(file, { maxWidth: 1920 });
        const body = compressed || file;
        const lower = (file.name || '').toLowerCase();
        const srcExt = (lower.endsWith('.jpg') || lower.endsWith('.jpeg'))
          ? '.jpg'
          : (lower.endsWith('.webp') ? '.webp' : '.png');
        // ext/contentType suivent le blob réellement envoyé, jamais le nom source
        const ext = compressed ? '.webp' : srcExt;
        const contentType = compressed
          ? 'image/webp'
          : ((file.type && file.type.startsWith('image/'))
            ? file.type
            : ({ '.jpg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png' })[srcExt]);
        const ts = Date.now();
        const path = `img/cover/${safeCat}/${safeName}-${ts}${ext}`;
        const bucket = 'uploads';
        const { error: upErr } = await supabaseClient
          .storage
          .from(bucket)
          .upload(path, body, { upsert: false, contentType });
        if (upErr) {
          console.error('[supabaseService] uploadCoverToStorage error:', upErr);
          throw upErr;
        }
        const { data } = supabaseClient.storage.from(bucket).getPublicUrl(path);
        try {
          if (win.supabaseService && typeof win.supabaseService.logContributionUpload === 'function') {
            await win.supabaseService.logContributionUpload(projectName, categoryLayer, data.publicUrl, 'cover', rowId);
          }
        } catch (logErr) {
          console.debug('[supabaseService] logContributionUpload (cover) warning:', logErr);
        }
        return data.publicUrl;
      } catch (e) {
        console.error('[supabaseService] uploadCoverToStorage exception:', e);
        throw e;
      }
    },

    /**
     * Upload a branding asset (logo, dark logo, favicon) and return its public URL.
     * @param {File|Blob} file
     * @param {string} ville - city code
     * @param {string} type - 'logo' | 'dark_logo' | 'favicon'
     * @returns {Promise<string>} publicUrl
     */
    uploadBrandingAsset: async function(file, ville, type) {
      try {
        if (!file || !ville || !type) throw new Error('Paramètres manquants');
        // Favicon : réduit mais gardé en PNG - un .webp en <link rel="icon">
        // reste mal supporté par certains agents (cf. citybranding.applyFavicon).
        const compressed = type === 'favicon'
          ? await compressImage(file, { maxWidth: 128, mime: 'image/png' })
          : await compressImage(file, { maxWidth: 512 });
        const body = compressed || file;
        const ext = compressed
          ? (compressed.type === 'image/png' ? 'png' : 'webp')
          : ((file.name || '').split('.').pop()?.toLowerCase() || 'png');
        const contentType = compressed ? compressed.type : (file.type || 'image/png');
        const safeName = slugify(ville);
        const ts = Date.now();
        const path = `branding/${safeName}/${type}-${ts}.${ext}`;
        const bucket = 'uploads';
        const { error: upErr } = await supabaseClient
          .storage
          .from(bucket)
          .upload(path, body, { upsert: false, contentType });
        if (upErr) { console.error('[supabaseService] uploadBrandingAsset error:', upErr); throw upErr; }
        const { data } = supabaseClient.storage.from(bucket).getPublicUrl(path);
        return data.publicUrl;
      } catch (e) {
        console.error('[supabaseService] uploadBrandingAsset exception:', e);
        throw e;
      }
    },

    /**
     * Insère plusieurs lignes de consultation_dossiers (dossiers de concertation).
     * @param {string} projectName
     * @param {string} category
     * @param {Array<{title:string,pdf_url:string}>} docs
     * @param {number|null} [rowId] - id de la contribution propriétaire (contribution_uploads.id)
     */
    insertConsultationDossiers: async function(projectName, category, docs, rowId) {
      try {
        if (!projectName || !category || !Array.isArray(docs) || !docs.length) return { error: null };
        const rows = docs
          .filter(d => d && d.title && d.pdf_url)
          .map(d => ({
            project_name: projectName,
            category,
            title: d.title,
            pdf_url: d.pdf_url,
            ...(rowId ? { contribution_id: rowId } : {}),
          }));
        if (!rows.length) return { error: null };
        const { error } = await supabaseClient
          .from('consultation_dossiers')
          .insert(rows);
        if (error) {
          console.debug('[supabaseService] insertConsultationDossiers insert error:', error);
          return { error };
        }
        return { error: null };
      } catch (e) {
        console.debug('[supabaseService] insertConsultationDossiers exception:', e);
        return { error: e };
      }
    },

    /**
     * Reporte le nouveau nom d'un projet sur ses dossiers de concertation : la
     * fiche publique les retrouve par ce nom, un projet renommé les perdait.
     * La base n'accepte un dossier que s'il porte le nom du projet rattaché.
     * @param {number} rowId
     * @param {string} projectName - le nom actuel du projet
     * @returns {Promise<{error: any}>}
     */
    renameConsultationDossiers: async function(rowId, projectName) {
      try {
        if (!rowId || !projectName) return { error: new Error('invalid args') };
        const { error } = await supabaseClient
          .from('consultation_dossiers')
          .update({ project_name: projectName })
          .eq('contribution_id', rowId);
        return { error: error || null };
      } catch (e) {
        return { error: e };
      }
    },

    /**
     * Crée la ligne contribution (une seule par soumission) et retourne son id.
     * Remplit created_by avec l'UUID de l'utilisateur connecté.
     * @param {string} projectName
     * @param {string} category
     * @param {string|null} city - code collectivité (peut être null)
     * @param {string} [meta]
     * @param {string} [description]
     * @param {string} [officialUrl]
     */
    createContributionRow: async function(projectName, category, city, meta, description, officialUrl, tags) {
      try {
        if (!projectName || !category) throw new Error('Paramètres manquants');
        
        let createdBy = null;
        try {
          const { data: userData } = await supabaseClient.auth.getUser();
          if (userData && userData.user) createdBy = userData.user.id;
        } catch (e) {
          console.debug('[supabase] createContributionRow: unable to get current user:', e);
        }
        
        const sanitizedCity = sanitizeCity(city);
        
        const baseRow = {
          project_name: projectName,
          category,
          ville: sanitizedCity ? sanitizedCity : null,
          meta: (meta && meta.trim()) ? meta.trim() : null,
          description: (description && description.trim()) ? description.trim() : null,
          official_url: (officialUrl && officialUrl.trim()) ? officialUrl.trim() : null,
          tags: Array.isArray(tags) ? tags : []
        };
        
        if (createdBy) baseRow.created_by = createdBy;
        
        if (!baseRow.ville) {
          console.error('[supabaseService] createContributionRow: baseRow.ville est null');
        }
        
        const { data, error } = await supabaseClient
          .from('contribution_uploads')
          .insert(baseRow)
          .select('*')
          .single();
          
        if (error) {
          console.error('[supabaseService] createContributionRow insert error:', error);
          throw error;
        }
        
        if (!data?.ville) {
          console.error('[supabaseService] createContributionRow: BDD a retourné ville =', data?.ville, '(envoyé:', baseRow.ville, ')');
        }
        
        return data?.id;
      } catch (e) {
        console.error('[supabaseService] createContributionRow exception:', e);
        throw e;
      }
    },

    /**
     * Journalise une contribution dans 'contribution_uploads' en remplissant directement
     * geojson_url ou cover_url, et en rattachant l'UUID de l'utilisateur connecté dans created_by.
     * Si rowId est fourni, effectue un UPDATE de cette ligne (une seule ligne par contribution).
     * @param {string} projectName
     * @param {string} category
     * @param {string} url
     * @param {'geojson'|'cover'|'markdown'} kind
     * @param {number} [rowId]
     */
    logContributionUpload: async function(projectName, category, url, kind, rowId) {
      try {
        if (!rowId) {
          const err = new Error('rowId required');
          console.debug('[supabaseService] logContributionUpload:', err.message);
          return { error: err };
        }
        if (!url || !kind) return { error: null };

        const patch = (kind === 'geojson')
          ? { geojson_url: url }
          : (kind === 'cover')
            ? { cover_url: url }
            : (kind === 'markdown')
              ? { markdown_url: url }
              : null;
        if (!patch) return { error: null };

        const { data, error } = await supabaseClient
          .from('contribution_uploads')
          .update(patch)
          .eq('id', rowId)
          .select('id');
        if (error) {
          console.debug('[supabaseService] logContributionUpload update error:', error);
          return { error };
        }
        return { data, error: null };
      } catch (e) {
        console.debug('[supabaseService] logContributionUpload exception:', e);
        return { error: e };
      }
    },

    /**
     * Upload d'un contenu Markdown dans le bucket Storage 'uploads' et retourne son URL publique.
     * Le chemin est dérivé de la catégorie et d'un slug du nom de projet.
     * @param {File|Blob} fileOrBlob
     * @param {string} categoryLayer - mobilite | urbanisme | velo
     * @param {string} projectName
     * @param {number} rowId
     * @returns {Promise<string>} publicUrl
     */
    uploadMarkdownToStorage: async function(fileOrBlob, categoryLayer, projectName, rowId) {
      try {
        if (!fileOrBlob || !categoryLayer || !projectName) throw new Error('Paramètres manquants');
        const safeCat = slugify(categoryLayer);
        const safeName = slugify(projectName);
        const ts = Date.now();
        const path = `md/projects/${safeCat}/${safeName}-${ts}.md`;
        const bucket = 'uploads';
        const { error: upErr } = await supabaseClient
          .storage
          .from(bucket)
          .upload(path, fileOrBlob, { upsert: false, contentType: 'text/markdown' });
        if (upErr) {
          console.error('[supabaseService] uploadMarkdownToStorage error:', upErr);
          throw upErr;
        }
        const { data } = supabaseClient.storage.from(bucket).getPublicUrl(path);
        try {
          if (win.supabaseService && typeof win.supabaseService.logContributionUpload === 'function') {
            await win.supabaseService.logContributionUpload(projectName, categoryLayer, data.publicUrl, 'markdown', rowId);
          }
        } catch (logErr) {
          console.debug('[supabaseService] logContributionUpload (markdown) warning:', logErr);
        }
        return data.publicUrl;
      } catch (e) {
        console.error('[supabaseService] uploadMarkdownToStorage exception:', e);
        throw e;
      }
    },

    /**
     * Upload une image intégrée à un article markdown vers le storage.
     * @param {File|Blob} file
     * @param {string} categoryLayer
     * @param {string} projectName
     * @returns {Promise<string>} URL publique
     */
    uploadArticleImageToStorage: async function(file, categoryLayer, projectName) {
      try {
        if (!file || !categoryLayer || !projectName) throw new Error('Paramètres manquants');
        const safeCat = slugify(categoryLayer);
        const safeName = slugify(projectName);
        const compressed = await compressImage(file, { maxWidth: 1600 });
        const body = compressed || file;
        const lower = (file.name || '').toLowerCase();
        const srcExt = lower.endsWith('.jpg') || lower.endsWith('.jpeg') ? '.jpg'
          : lower.endsWith('.webp') ? '.webp'
          : lower.endsWith('.gif') ? '.gif'
          : '.png';
        // ext/contentType suivent le blob réellement envoyé, jamais le nom source
        const ext = compressed ? '.webp' : srcExt;
        const contentType = compressed
          ? 'image/webp'
          : (file.type && file.type.startsWith('image/') ? file.type : 'image/png');
        const ts = Date.now();
        const rand = Math.random().toString(36).slice(2, 8);
        const path = `img/articles/${safeCat}/${safeName}-${ts}-${rand}${ext}`;
        const bucket = 'uploads';
        const { error: upErr } = await supabaseClient
          .storage
          .from(bucket)
          .upload(path, body, { upsert: false, contentType });
        if (upErr) {
          console.error('[supabaseService] uploadArticleImageToStorage error:', upErr);
          throw upErr;
        }
        const { data } = supabaseClient.storage.from(bucket).getPublicUrl(path);
        return data.publicUrl;
      } catch (e) {
        console.error('[supabaseService] uploadArticleImageToStorage exception:', e);
        throw e;
      }
    },


    /**
     * Charge toutes les données fetch* en parallèle,
     * injecte window.<nom> et retourne un objet agrégé (ex: { layersConfig, mobilityData, filtersConfig, basemaps, ... }).
     * Note: projectPages (legacy) n'est plus chargé automatiquement.
     * @returns {Promise<Record<string, any>>}
     */
    initAllData: async function() {
      const svc = this;
      // Repérer toutes les méthodes commençant par 'fetch' (sauf celles à exclure de l'auto-chargement).
      // Deux motifs d'exclusion :
      //  - fetchers à paramètres : appelés sans argument ils retournent immédiatement (garde en
      //    tête de fonction) et n'injectent qu'un tableau vide que personne ne lit ;
      //  - fetchUIToggles : catalogue des contrôles, consommé uniquement par l'admin
      //    (page Structure de l'administration). L'auto-charger ici coûtait une requête à chaque
      //    boot de la carte publique pour un résultat jamais lu.
      const exclude = [
        'fetchAllProjects', 'fetchProjectsByCategory', 'fetchProjectByCategoryAndName',
        'fetchMyTravaux', 'fetchProjectBySlug', 'fetchCityTravaux',
        'fetchDiagnosticLayers', 'fetchDiagnosticReports', 'fetchDiagnosticReport', 'fetchUIToggles',
      ];
      const fetchers = Object
        .entries(svc)
        .filter(([key, fn]) => key.startsWith('fetch') && typeof fn === 'function')
        .filter(([key]) => !exclude.includes(key));

      // Appeler tous les fetchers en parallèle avec Promise.allSettled
      const settledResults = await Promise.allSettled(
        fetchers.map(([key, fn]) => fn.call(svc).catch(err => {
          console.debug(`[supabaseService] initAllData: ${key} failed:`, err);
          return null;
        }))
      );
      
      const results = settledResults.map((result, i) => {
        if (result.status === 'fulfilled') {
          return result.value;
        } else {
          console.debug(`[supabaseService] initAllData: ${fetchers[i][0]} rejected:`, result.reason);
          return null;
        }
      });

      // Construire l'objet de retour et injecter sur window
      const out = {};
      fetchers.forEach(([key], i) => {
        let prop;
        switch(key) {
          case 'fetchLayersConfig': prop = 'layersConfig'; break;
          case 'fetchBasemaps':             prop = 'basemaps';             break;
          default:
            const name = key.replace(/^fetch/, '');
            prop = name[0].toLowerCase() + name.slice(1);
        }
        out[prop] = results[i] ?? [];
        window[prop] = results[i] ?? [];
      });
      return out;
    },

    // CRUD pour category_icons

    /**
     * Crée une nouvelle catégorie dans category_icons
     * @param {Object} categoryData - {category, icon_class, display_order, ville}
     * @returns {Promise<{success:boolean, data?:Object, error?:string}>}
     */
    async createCategoryIcon(categoryData) {
      try {
        const { category, icon_class, display_order, ville, layers_to_display, category_styles } = categoryData;
        // ville peut être une chaîne vide '' pour les catégories globales
        if (!category || !icon_class || (ville === undefined || ville === null)) {
          return { success: false, error: 'Champs requis manquants' };
        }

        const insertData = {
          category: String(category).toLowerCase().trim(),
          icon_class: String(icon_class).trim(),
          display_order: parseInt(display_order) || 100,
          ville: String(ville).toLowerCase().trim()
        };

        // Ajouter layers_to_display si fourni
        if (Array.isArray(layers_to_display)) {
          insertData.layers_to_display = layers_to_display;
        }

        // Ajouter category_styles si fourni
        if (category_styles && typeof category_styles === 'object') {
          insertData.category_styles = category_styles;
        }

        // Ajouter available_tags si fourni
        if (Array.isArray(categoryData.available_tags)) {
          insertData.available_tags = categoryData.available_tags;
        }

        const { data, error } = await supabaseClient
          .from('category_icons')
          .insert([insertData])
          .select()
          .single();

        if (error) {
          console.error('[supabaseService] createCategoryIcon error:', error);
          return { success: false, error: error.message };
        }

        return { success: true, data };
      } catch (e) {
        console.error('[supabaseService] createCategoryIcon exception:', e);
        return { success: false, error: e.message };
      }
    },

    /**
     * Met à jour une catégorie existante dans category_icons
     * @param {string} ville - Ville de la catégorie
     * @param {string} originalCategory - Nom original de la catégorie (clé primaire)
     * @param {Object} updates - {category?, icon_class?, display_order?}
     * @returns {Promise<{success:boolean, data?:Object, error?:string}>}
     */
    async updateCategoryIcon(ville, originalCategory, updates) {
      try {
        // Permettre ville = '' pour les catégories globales, mais ville doit être définie (pas null/undefined)
        if (ville === null || ville === undefined || !originalCategory) {
          return { success: false, error: 'Ville et catégorie requises' };
        }

        const normalizedVille = String(ville).toLowerCase().trim();
        const normalizedOriginal = String(originalCategory).toLowerCase().trim();
        const newCategory = updates.category !== undefined ? String(updates.category).toLowerCase().trim() : normalizedOriginal;
        
        // Si le nom de la catégorie change, on doit supprimer et recréer (clé primaire)
        if (newCategory !== normalizedOriginal) {
          // Récupérer les données actuelles
          const { data: existing, error: fetchError } = await supabaseClient
            .from('category_icons')
            .select('*')
            .eq('ville', normalizedVille)
            .eq('category', normalizedOriginal)
            .single();

          if (fetchError || !existing) {
            console.error('[supabaseService] updateCategoryIcon fetch error:', fetchError);
            return { success: false, error: 'Catégorie introuvable' };
          }

          // ÉTAPE 1 : Mettre à jour les contributions qui utilisent cette catégorie
          const { data: updatedContribs, error: updateContribsError } = await supabaseClient
            .from('contribution_uploads')
            .update({ category: newCategory })
            .eq('ville', normalizedVille)
            .eq('category', normalizedOriginal)
            .select('id');

          if (updateContribsError) {
            console.error('[supabaseService] updateCategoryIcon: error updating contributions:', updateContribsError);
            return { success: false, error: 'Erreur lors de la mise à jour des contributions: ' + updateContribsError.message };
          }

          // ÉTAPE 2 : Supprimer l'ancienne catégorie
          const { error: deleteError } = await supabaseClient
            .from('category_icons')
            .delete()
            .eq('ville', normalizedVille)
            .eq('category', normalizedOriginal);

          if (deleteError) {
            console.error('[supabaseService] updateCategoryIcon delete error:', deleteError);
            // Rollback : remettre l'ancien nom dans les contributions
            await supabaseClient
              .from('contribution_uploads')
              .update({ category: normalizedOriginal })
              .eq('ville', normalizedVille)
              .eq('category', newCategory);
            return { success: false, error: deleteError.message };
          }

          // ÉTAPE 3 : Créer la nouvelle catégorie avec le nouveau nom
          const insertData = {
            ville: normalizedVille,
            category: newCategory,
            icon_class: updates.icon_class !== undefined ? String(updates.icon_class).trim() : existing.icon_class,
            display_order: updates.display_order !== undefined ? parseInt(updates.display_order) || 100 : existing.display_order
          };
          
          // Ajouter layers_to_display si fourni, sinon garder l'existant
          if (updates.layers_to_display !== undefined) {
            insertData.layers_to_display = updates.layers_to_display;
          } else if (existing.layers_to_display) {
            insertData.layers_to_display = existing.layers_to_display;
          }
          
          // Ajouter category_styles si fourni, sinon garder l'existant
          if (updates.category_styles !== undefined) {
            insertData.category_styles = updates.category_styles;
          } else if (existing.category_styles) {
            insertData.category_styles = existing.category_styles;
          }

          // Idem pour les étiquettes : un renommage ne les perd pas
          if (updates.available_tags !== undefined) {
            insertData.available_tags = Array.isArray(updates.available_tags) ? updates.available_tags : [];
          } else if (existing.available_tags) {
            insertData.available_tags = existing.available_tags;
          }

          const { data, error: insertError } = await supabaseClient
            .from('category_icons')
            .insert([insertData])
            .select()
            .single();

          if (insertError) {
            console.error('[supabaseService] updateCategoryIcon insert error:', insertError);
            // Rollback : remettre l'ancien nom dans les contributions et recréer l'ancienne catégorie
            await supabaseClient
              .from('contribution_uploads')
              .update({ category: normalizedOriginal })
              .eq('ville', normalizedVille)
              .eq('category', newCategory);
            await supabaseClient
              .from('category_icons')
              .insert([existing]);
            return { success: false, error: insertError.message };
          }

          return { success: true, data, updatedContributions: updatedContribs?.length || 0 };
        } else {
          // Mise à jour simple (pas de changement de nom)
          // D'abord vérifier que la ligne existe
          const { data: existing, error: checkError } = await supabaseClient
            .from('category_icons')
            .select('*')
            .eq('ville', normalizedVille)
            .eq('category', normalizedOriginal)
            .maybeSingle();

          if (checkError) {
            console.error('[supabaseService] updateCategoryIcon check error:', checkError);
            return { success: false, error: checkError.message };
          }

          if (!existing) {
            console.error('[supabaseService] updateCategoryIcon: category not found', { ville: normalizedVille, category: normalizedOriginal });
            return { success: false, error: `La catégorie "${normalizedOriginal}" n'existe pas pour la ville "${normalizedVille}"` };
          }

          const payload = {};
          if (updates.icon_class !== undefined) payload.icon_class = String(updates.icon_class).trim();
          if (updates.display_order !== undefined) payload.display_order = parseInt(updates.display_order) || 100;
          if (updates.layers_to_display !== undefined) {
            payload.layers_to_display = updates.layers_to_display;
          }
          if (updates.category_styles !== undefined) {
            payload.category_styles = updates.category_styles;
          }
          if (updates.available_tags !== undefined) {
            payload.available_tags = Array.isArray(updates.available_tags) ? updates.available_tags : [];
          }
          payload.updated_at = new Date().toISOString();

          const { data, error } = await supabaseClient
            .from('category_icons')
            .update(payload)
            .eq('ville', normalizedVille)
            .eq('category', normalizedOriginal)
            .select();

          if (error) {
            console.error('[supabaseService] updateCategoryIcon error:', error);
            return { success: false, error: error.message };
          }

          if (!data || data.length === 0) {
            console.error('[supabaseService] updateCategoryIcon: UPDATE affected 0 rows');
            return { success: false, error: 'Aucune ligne mise à jour. Vérifiez les permissions RLS.' };
          }

          return { success: true, data: data[0] };
        }
      } catch (e) {
        console.error('[supabaseService] updateCategoryIcon exception:', e);
        return { success: false, error: e.message };
      }
    },

    /**
     * Supprime une catégorie de category_icons
     * @param {string} ville - Ville de la catégorie
     * @param {string} category - Nom de la catégorie
     * @returns {Promise<{success:boolean, error?:string}>}
     */
    async deleteCategoryIcon(ville, category) {
      try {
        if (!ville || !category) {
          return { success: false, error: 'Ville et catégorie requises' };
        }

        const { data, error } = await supabaseClient
          .from('category_icons')
          .delete()
          .eq('ville', String(ville).toLowerCase().trim())
          .eq('category', String(category).toLowerCase().trim())
          .select('category');

        if (error) {
          console.error('[supabaseService] deleteCategoryIcon error:', error);
          return { success: false, error: error.message };
        }
        // Une suppression refusée par les règles de la base ne lève pas d'erreur : elle ne supprime rien
        if (!data || data.length === 0) {
          return { success: false, error: 'aucune catégorie supprimée, vérifiez vos droits sur cet espace' };
        }

        return { success: true };
      } catch (e) {
        console.error('[supabaseService] deleteCategoryIcon exception:', e);
        return { success: false, error: e.message };
      }
    },

    /**
     * Récupère toutes les catégories pour une ville donnée
     * @param {string} ville - Ville (optionnel, utilise activeCity si non fourni)
     * @returns {Promise<Array>}
     */
    async getCategoryIconsByCity(ville) {
      try {
        // Utiliser ville si elle est définie (même si c'est ''), sinon getActiveCity()
        const targetCity = ville !== undefined ? ville : getActiveCity();
        if (targetCity === undefined || targetCity === null) {
          console.debug('[supabaseService] getCategoryIconsByCity: pas de ville spécifiée');
          return [];
        }

        const { data, error } = await supabaseClient
          .from('category_icons')
          .select('*')
          .eq('ville', String(targetCity).toLowerCase().trim())
          .order('display_order', { ascending: true });

        if (error) {
          console.error('[supabaseService] getCategoryIconsByCity error:', error);
          return [];
        }

        return data || [];
      } catch (e) {
        console.error('[supabaseService] getCategoryIconsByCity exception:', e);
        return [];
      }
    },

    // USER MANAGEMENT (Admin only)

    /**
     * Récupère les comptes que l'admin connecté gère dans la console.
     *
     * C'est la base qui décide de ce que chacun lit (can_read_profile,
     * migration 20261110120000) : son propre compte, les comptes de ses
     * espaces pour un administrateur de ville, tous pour un super
     * administrateur. Le navigateur ne décide plus de qui lit quoi : il ne
     * reste, dans admin/api.js, que l'affichage de l'espace sélectionné.
     * @returns {Promise<Array>} Liste des utilisateurs avec email, role, ville, created_at
     */
    async getVisibleUsers() {
      try {
        const { data: { user } } = await supabaseClient.auth.getUser();
        if (!user) {
          console.error('[supabaseService] getVisibleUsers: not authenticated');
          return [];
        }

        const { data: comptes, error: usersError } = await supabaseClient
          .rpc('get_profiles_with_email');

        if (usersError) {
          console.error('[supabaseService] getVisibleUsers: failed to get users', usersError);
          return [];
        }

        // On ne se gère pas soi-même : son propre compte sort de la liste.
        const visibleUsers = (comptes || [])
          .filter(u => u.id !== user.id)
          .map(u => ({ ...u, ville: parseVilleArray(u.ville) }));

        // État d'accès de chaque compte (jamais connecté ?) : sans lui, la
        // console affiche la liste sans le signaler plutôt que de ne rien montrer.
        const acces = new Map();
        const { data: etats, error: etatsError } = await supabaseClient.rpc('profils_etat_acces');
        if (etatsError) console.warn('[supabaseService] getVisibleUsers: état des accès indisponible', etatsError);
        (etats || []).forEach(e => acces.set(e.id, e));

        const result = visibleUsers.map(u => ({
          id: u.id,
          email: u.email || `User ${u.id.substring(0, 8)}...`,
          role: u.role,
          ville: u.ville,
          created_at: u.created_at,
          // undefined = inconnu (état indisponible), null = jamais connecté
          last_sign_in_at: acces.has(u.id) ? acces.get(u.id).last_sign_in_at : undefined
        }));
        
        return result;
      } catch (e) {
        console.error('[supabaseService] getVisibleUsers exception:', e);
        return [];
      }
    },

    /**
     * Modifie le rôle d'un utilisateur (admin ↔ invited).
     *
     * C'est la base qui décide (garde profiles_rights_guard, migration
     * 20261110100000) : la règle « qui peut changer le rôle de qui » n'est
     * écrite que là, et le message d'un refus vient d'elle, prêt à être montré.
     * Le navigateur n'écrit plus dans profiles.
     * @param {string} targetUserId - ID de l'utilisateur cible
     * @param {string} newRole - Nouveau rôle ('admin' ou 'invited')
     * @returns {Promise<boolean>} True si succès
     */
    async updateUserRole(targetUserId, newRole) {
      const { error } = await supabaseClient
        .rpc('set_profile_role', { p_profile: targetUserId, p_role: newRole });

      if (error) {
        console.error('[supabaseService] updateUserRole error:', error);
        throw new Error(error.message);
      }

      return true;
    },

    // USER INVITATION (Admin only)

    /**
     * Récupère les villes disponibles pour l'admin connecté
     * @returns {Promise<Array<{value: string, label: string}>>} Liste des villes disponibles
     */
    async getAvailableCities() {
      try {
        const { data: { user } } = await supabaseClient.auth.getUser();
        if (!user) {
          console.error('[supabaseService] getAvailableCities: not authenticated');
          return [];
        }

        // Récupérer le profil de l'admin
        const { data: adminProfile, error: profileError } = await supabaseClient
          .from('profiles')
          .select('role, ville')
          .eq('id', user.id)
          .single();

        if (profileError || !adminProfile || adminProfile.role !== 'admin') {
          console.error('[supabaseService] getAvailableCities: user is not admin');
          return [];
        }

        const adminVilles = parseVilleArray(adminProfile.ville);
        const isGlobalAdmin = adminVilles.includes('global');

        // Si admin global, récupérer toutes les villes depuis city_branding
        if (isGlobalAdmin) {
          const { data: cities, error: citiesError } = await supabaseClient
            .from('city_branding')
            .select('ville, brand_name')
            .order('ville', { ascending: true });

          if (citiesError) {
            console.error('[supabaseService] getAvailableCities: failed to fetch city_branding', citiesError);
            return [];
          }

          if (!cities || cities.length === 0) {
            console.debug('[supabaseService] getAvailableCities: no cities found in city_branding');
            return [];
          }

          // Retourner les villes avec leur brand_name
          return cities.map(city => ({
            value: city.ville,
            label: city.brand_name || (city.ville.charAt(0).toUpperCase() + city.ville.slice(1))
          }));
        }

        // Si admin ville, retourner uniquement ses villes
        return adminVilles
          .filter(v => v !== 'global')
          .map(v => ({
            value: v,
            label: v.charAt(0).toUpperCase() + v.slice(1) // Capitaliser
          }));

      } catch (e) {
        console.error('[supabaseService] getAvailableCities exception:', e);
        return [];
      }
    },

    /**
     * Invite quelqu'un dans un espace, ou lui renvoie son invitation.
     * Tout se décide côté serveur (supabase/functions/invite-user) : compte à
     * créer, compte jamais ouvert à relancer, compte existant à qui ajouter
     * l'espace. Une réponse qui n'est pas 2xx est toujours un échec : rien ne
     * doit afficher « invitation envoyée » si l'e-mail n'est pas parti.
     * @param {string} email - Adresse de la personne
     * @param {Array<string>} villes - Espace concerné (le premier est retenu)
     * @param {string} role - Rôle d'un nouveau compte ('admin' ou 'invited')
     * @returns {Promise<{statut: 'invite'|'relance'|'ajoute'|'deja-membre', email: string, role: string, roleDemande?: string}>}
     */
    async inviteUser(email, villes, role = 'invited') {
      const { data: { session } } = await supabaseClient.auth.getSession();
      if (!session) throw new Error('Session expirée : reconnectez-vous.');

      const response = await fetch(`${supabaseClient.supabaseUrl}/functions/v1/invite-user`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
          'apikey': supabaseClient.supabaseKey
        },
        body: JSON.stringify({ email, ville: villes?.[0], role, redirectUrl: window.location.origin })
      });

      let data = null;
      try { data = await response.json(); } catch { /* corps vide ou illisible */ }

      if (!response.ok || !data?.statut) {
        if (data?.detail) console.error('[supabaseService] inviteUser:', data.detail);
        throw new Error(data?.error || `L'invitation a échoué (erreur ${response.status}). Rien n'a été envoyé.`);
      }
      return data;
    },

    // CITIES MANAGEMENT (Admin Global only)

    /**
     * Récupère toutes les villes pour la gestion (admin global)
     * @returns {Promise<Array>}
     */
    async getAllCitiesForManagement() {
      try {
        const { data, error } = await supabaseClient
          .from('city_branding')
          .select('*')
          .order('ville', { ascending: true });

        if (error) {
          console.error('[supabaseService] getAllCitiesForManagement error:', error);
          throw error;
        }

        // Récupérer le nombre d'admins par ville
        const { data: profiles, error: profilesError } = await supabaseClient
          .from('profiles')
          .select('ville, role');

        if (!profilesError && profiles) {
          // Compter les admins par ville
          const adminCounts = {};
          
          profiles.forEach(profile => {
            if (profile.role === 'admin' && profile.ville) {
              const villes = Array.isArray(profile.ville) ? profile.ville : [profile.ville];
              villes.forEach(ville => {
                if (ville && ville !== 'global') {
                  adminCounts[ville] = (adminCounts[ville] || 0) + 1;
                }
              });
            }
          });

          // Ajouter le compteur à chaque ville
          (data || []).forEach(city => {
            city.admin_count = adminCounts[city.ville] || 0;
          });
        }

        return data || [];
      } catch (e) {
        console.error('[supabaseService] getAllCitiesForManagement exception:', e);
        throw e;
      }
    },

    /**
     * Crée une nouvelle ville
     * @param {Object} cityData - Données de la ville
     * @returns {Promise<Object>}
     */
    async createCity(cityData) {
      try {
        const { data, error } = await supabaseClient
          .from('city_branding')
          .insert([cityData])
          .select()
          .single();

        if (error) {
          console.error('[supabaseService] createCity error:', error);
          throw error;
        }

        return data;
      } catch (e) {
        console.error('[supabaseService] createCity exception:', e);
        throw e;
      }
    },

    /**
     * Met à jour une ville existante
     * @param {string} ville - Code ville
     * @param {Object} cityData - Nouvelles données
     * @returns {Promise<Object>}
     */
    async updateCity(ville, cityData) {
      try {
        const { data, error } = await supabaseClient
          .from('city_branding')
          .update(cityData)
          .eq('ville', ville)
          .select()
          .single();

        if (error) {
          console.error('[supabaseService] updateCity error:', error);
          throw error;
        }

        // La marque mémorisée pour la session (getCityBranding) devient celle enregistrée
        _brandingCache.set(String(ville).trim(), Promise.resolve(data));
        return data;
      } catch (e) {
        console.error('[supabaseService] updateCity exception:', e);
        throw e;
      }
    },

    /**
     * Supprime une ville
     * @param {string} ville - Code ville
     * @returns {Promise<void>}
     */
    async deleteCity(ville) {
      try {
        const { error} = await supabaseClient
          .from('city_branding')
          .delete()
          .eq('ville', ville);

        if (error) {
          console.error('[supabaseService] deleteCity error:', error);
          throw error;
        }
      } catch (e) {
        console.error('[supabaseService] deleteCity exception:', e);
        throw e;
      }
    },

    // RÉFÉRENCEMENT (page réservée aux super administrateurs)

    /**
     * Chaque espace face aux moteurs de recherche : réglage, nombre de fiches
     * publiques, dernier changement (vue city_indexing_overview ; le dernier
     * changement n'est renseigné que pour un super administrateur).
     */
    async getCityIndexingOverview() {
      const { data, error } = await supabaseClient
        .from('city_indexing_overview')
        .select('*')
        .order('ville', { ascending: true });

      if (error) {
        console.error('[supabaseService] getCityIndexingOverview error:', error);
        throw error;
      }
      return data || [];
    },

    /**
     * Propose ou retire un espace des moteurs de recherche. La base refuse
     * l'écriture si l'utilisateur n'est pas super administrateur (trigger
     * city_indexing_guard) et consigne le changement (city_indexing_log).
     * Renvoie la ligne rafraîchie de la vue.
     */
    async setCityIndexable(ville, indexable) {
      const { error } = await supabaseClient
        .from('city_branding')
        .update({ indexable: !!indexable })
        .eq('ville', ville)
        .select('ville, indexable')
        .single();

      if (error) {
        console.error('[supabaseService] setCityIndexable error:', error);
        throw error;
      }

      const { data, error: readError } = await supabaseClient
        .from('city_indexing_overview')
        .select('*')
        .eq('ville', ville)
        .single();

      if (readError) {
        console.error('[supabaseService] setCityIndexable read error:', readError);
        throw readError;
      }
      return data;
    },

    /** Les derniers changements d'indexation, du plus récent au plus ancien. */
    async getCityIndexingLog(limit = 30) {
      const { data, error } = await supabaseClient
        .from('city_indexing_log')
        .select('*')
        .order('changed_at', { ascending: false })
        .order('id', { ascending: false })
        .limit(limit);

      if (error) {
        console.error('[supabaseService] getCityIndexingLog error:', error);
        throw error;
      }
      return data || [];
    },

    // CITY TRAVAUX (Module Travaux multi-villes)

    /**
     * Récupère les chantiers travaux pour une ville.
    /**
     * Récupère les travaux proposés par l'utilisateur connecté pour une ville
     * @param {string} city - Code ville
     * @returns {Promise<Array>}
     */
    async fetchMyTravaux(city) {
      try {
        const sanitized = sanitizeCity(city);
        if (!sanitized) return [];
        const { data: { user } } = await supabaseClient.auth.getUser();
        if (!user) return [];
        const { data, error } = await supabaseClient
          .from('city_travaux')
          .select('*')
          .eq('ville', sanitized)
          .eq('created_by', user.id)
          .order('created_at', { ascending: false });
        if (error) {
          console.debug('[supabaseService] fetchMyTravaux error:', error);
          return [];
        }
        return data || [];
      } catch (e) {
        console.debug('[supabaseService] fetchMyTravaux exception:', e);
        return [];
      }
    },

    /**
     * Charge les chantiers travaux d'une ville depuis city_travaux.
     * - Admins : tous les chantiers (approuvés ou non)
     * - Public : approved=true uniquement (RLS l'applique aussi)
     * @param {string|null} city - Code ville
     * @param {Object} opts - { adminMode: bool } force la vue admin
     * @returns {Promise<Array>}
     */
    async fetchCityTravaux(city, { adminMode = false } = {}) {
      try {
        const sanitized = sanitizeCity(city);
        if (!sanitized) return [];

        let query = supabaseClient
          .from('city_travaux')
          .select('*')
          .eq('ville', sanitized)
          .order('created_at', { ascending: false });

        // En mode non-admin, filtrer côté client aussi (la RLS le fait déjà mais évite la pollution)
        if (!adminMode) {
          query = query.eq('approved', true);
        }

        const { data, error } = await query;

        if (error) {
          console.error('[supabaseService] fetchCityTravaux error:', error);
          return [];
        }

        return data || [];
      } catch (e) {
        console.error('[supabaseService] fetchCityTravaux exception:', e);
        return [];
      }
    },

    /**
     * Charge et agrège tous les GeoJSON des chantiers d'une ville
     * @param {string} city - Code ville
     * @returns {Promise<Object>} FeatureCollection agrégé
     */
    async loadCityTravauxGeoJSON(city) {
      try {
        const chantiers = await this.fetchCityTravaux(city);
        
        if (!chantiers.length) {
          return { type: 'FeatureCollection', features: [] };
        }

        // Charger les GeoJSON par lots de 5 pour éviter la saturation réseau
        const BATCH_SIZE = 5;
        const allFeatures = [];

        for (let i = 0; i < chantiers.length; i += BATCH_SIZE) {
          const batch = chantiers.slice(i, i + BATCH_SIZE);
          const results = await Promise.all(batch.map(async (chantier) => {
            try {
              const response = await fetch(chantier.geojson_url);
              if (!response.ok) {
                console.debug(`[supabaseService] Impossible de charger ${chantier.geojson_url}`);
                return null;
              }
              const geojson = await response.json();
            
              // Enrichissement partagé avec netlify/functions/travaux-geojson.mjs :
              // ce repli N+1 doit produire exactement les mêmes propriétés que
              // l'agrégateur serveur. Voir modules/feature-enrich.js.
              // `created_by` a été retiré : UUID d'utilisateur, aucun consommateur,
              // et ces GeoJSON sont servis publiquement.
              if (geojson.features && Array.isArray(geojson.features)) {
                geojson.features.forEach(feature => win.FeatureEnrich.enrichTravaux(feature, chantier));
              }
            
              return geojson;
            } catch (err) {
              console.debug(`[supabaseService] Erreur chargement ${chantier.name}:`, err);
              return null;
            }
          }));

          for (const geojson of results) {
            if (geojson?.features) {
              for (let j = 0; j < geojson.features.length; j++) {
                allFeatures.push(geojson.features[j]);
              }
            }
          }
        }

        return {
          type: 'FeatureCollection',
          features: allFeatures
        };
      } catch (e) {
        console.error('[supabaseService] loadCityTravauxGeoJSON exception:', e);
        return { type: 'FeatureCollection', features: [] };
      }
    },

    /**
     * Upload d'un GeoJSON dans Storage
     * @param {string} ville - Code ville
     * @param {Object} geojson - FeatureCollection
     * @returns {Promise<string>} URL publique du fichier
     */
    async uploadTravauxGeoJSON(ville, geojson) {
      try {
        const filename = `${crypto.randomUUID()}.geojson`;
        const path = `${ville}/${filename}`;
        const blob = new Blob([JSON.stringify(geojson)], { type: 'application/json' });

        const { error } = await supabaseClient.storage
          .from('travaux-geojson')
          .upload(path, blob, {
            contentType: 'application/json',
            upsert: false
          });

        if (error) {
          console.error('[supabaseService] uploadTravauxGeoJSON error:', error);
          throw error;
        }

        // Construire l'URL publique
        const { data: publicUrlData } = supabaseClient.storage
          .from('travaux-geojson')
          .getPublicUrl(path);

        return publicUrlData.publicUrl;
      } catch (e) {
        console.error('[supabaseService] uploadTravauxGeoJSON exception:', e);
        throw e;
      }
    },

    /**
     * Crée un nouveau chantier travaux
     * @param {Object} chanterData - { ville, name, geojson_url, nature, etat, date_debut, date_fin, localisation, description, approved }
     * @returns {Promise<Object>}
     */
    async createCityTravaux(chantierData) {
      try {
        const { data, error } = await supabaseClient
          .from('city_travaux')
          .insert([chantierData])
          .select()
          .single();

        if (error) {
          console.error('[supabaseService] createCityTravaux error:', error);
          throw error;
        }

        return data;
      } catch (e) {
        console.error('[supabaseService] createCityTravaux exception:', e);
        throw e;
      }
    },

    /**
     * Met à jour un chantier travaux
     * @param {string} id - UUID du chantier
     * @param {Object} chantierData - Données à mettre à jour
     * @returns {Promise<Object>}
     */
    async updateCityTravaux(id, chantierData) {
      try {
        const { data, error } = await supabaseClient
          .from('city_travaux')
          .update(chantierData)
          .eq('id', id)
          .select()
          .single();

        if (error) {
          console.error('[supabaseService] updateCityTravaux error:', error);
          throw error;
        }

        return data;
      } catch (e) {
        console.error('[supabaseService] updateCityTravaux exception:', e);
        throw e;
      }
    },

    /**
     * Récupère un chantier travaux par son ID
     * @param {string} id - UUID du chantier
     * @returns {Promise<Object|null>}
     */
    async getCityTravauxById(id) {
      try {
        const { data, error } = await supabaseClient
          .from('city_travaux')
          .select('*')
          .eq('id', id)
          .single();

        if (error) {
          console.error('[supabaseService] getCityTravauxById error:', error);
          return null;
        }

        return data;
      } catch (e) {
        console.error('[supabaseService] getCityTravauxById exception:', e);
        return null;
      }
    },

    /**
     * Supprime un chantier travaux
     * @param {string} id - UUID du chantier
     * @returns {Promise<void>}
     */
    async deleteCityTravaux(id) {
      try {
        const { error } = await supabaseClient
          .from('city_travaux')
          .delete()
          .eq('id', id);

        if (error) {
          console.error('[supabaseService] deleteCityTravaux error:', error);
          throw error;
        }
      } catch (e) {
        console.error('[supabaseService] deleteCityTravaux exception:', e);
        throw e;
      }
    },

    /* ────────────────────────────────────────────────────────────────
     *  city_modules - table unique pour les modules par ville
     * ──────────────────────────────────────────────────────────────── */

    /**
     * Récupère tous les modules activés pour une ville, triés par sort_order
     * @param {string} ville
     * @returns {Promise<Array>}
     */
    fetchCityModules: async function(ville) {
      try {
        ville = ville || getActiveCity();
        if (!ville) return [];

        const early = await consumePrefetch('cityModules', ville, Array.isArray);
        if (early) return early;

        const { data, error } = await supabaseClient
          .from('city_modules')
          .select('*')
          .eq('ville', ville)
          .order('sort_order', { ascending: true });
        if (error) {
          console.debug('[supabaseService] Erreur fetchCityModules:', error);
          return [];
        }
        return data || [];
      } catch (e) {
        console.error('[supabaseService] fetchCityModules exception:', e);
        return [];
      }
    },

    /**
     * Les modules d'une ville pour la page Modules de l'administration : une
     * lecture en échec lève une erreur au lieu de rendre une liste vide, qui
     * proposerait d'ajouter (et d'écraser) des modules déjà en place.
     * @param {string} ville
     * @returns {Promise<Array>}
     */
    listCityModules: async function(ville) {
      const { data, error } = await supabaseClient
        .from('city_modules')
        .select('*')
        .eq('ville', ville)
        .order('sort_order', { ascending: true });
      if (error) throw error;
      return data || [];
    },

    /**
     * Crée ou met à jour un module ville
     * @param {string} ville
     * @param {string} moduleKey
     * @param {Object} fields - { label, icon_class, sort_order, enabled, config }
     * @returns {Promise<{data: Object|null, error: Error|null}>}
     */
    upsertCityModule: async function(ville, moduleKey, fields) {
      try {
        if (!ville || !moduleKey) return { data: null, error: new Error('ville et module_key requis') };
        const row = {
          ville,
          module_key: moduleKey,
          label: fields.label || moduleKey,
          icon_class: fields.icon_class || 'fa-solid fa-layer-group',
          sort_order: fields.sort_order ?? 0,
          enabled: fields.enabled !== undefined ? fields.enabled : true,
          config: fields.config || {},
          updated_at: new Date().toISOString(),
        };
        const { data, error } = await supabaseClient
          .from('city_modules')
          .upsert(row, { onConflict: 'ville,module_key' })
          .select()
          .single();
        return { data, error };
      } catch (e) {
        console.error('[supabaseService] upsertCityModule exception:', e);
        return { data: null, error: e };
      }
    },

    /**
     * Supprime un module ville
     * @param {string} ville
     * @param {string} moduleKey
     * @returns {Promise<{success: boolean, error: Error|null}>}
     */
    deleteCityModule: async function(ville, moduleKey) {
      try {
        if (!ville || !moduleKey) return { success: false, error: new Error('ville et module_key requis') };
        const { error } = await supabaseClient
          .from('city_modules')
          .delete()
          .eq('ville', ville)
          .eq('module_key', moduleKey);
        return { success: !error, error: error || null };
      } catch (e) {
        console.error('[supabaseService] deleteCityModule exception:', e);
        return { success: false, error: e };
      }
    },

    /**
     * Compatibilité - récupère la config travaux depuis city_modules
     * @param {string} ville
     * @returns {Promise<Object|null>} Format compatible avec l'ancien travaux_config
     */
    getTravauxConfig: async function(ville) {
      try {
        if (!ville) return null;
        const { data, error } = await supabaseClient
          .from('city_modules')
          .select('*')
          .eq('ville', ville)
          .eq('module_key', 'travaux')
          .single();
        if (error || !data) return null;
        // Aplatir config jsonb pour compatibilité
        const cfg = data.config || {};
        return {
          ville: data.ville,
          label: data.label,
          enabled: data.enabled,
          icon_class: data.icon_class,
          display_order: data.sort_order,
          source_type: cfg.source_type || 'city_travaux',
          url: cfg.url || null,
          color: cfg.color || '#FF6B35',
          layers_to_display: cfg.layers_to_display || ['travaux'],
        };
      } catch (e) {
        console.error('[supabaseService] Erreur getTravauxConfig:', e);
        return null;
      }
    },

    /**
     * Compatibilité - met à jour la config travaux via city_modules
     * @param {string} ville
     * @param {Object} config
     * @returns {Promise<{data: Object|null, error: Error|null}>}
     */
    updateTravauxConfig: async function(ville, config) {
      // Le libellé et la place du module se règlent dans la page Modules : on les garde
      return this.upsertCityModule(ville, 'travaux', {
        label: config.label || 'Travaux',
        icon_class: config.icon_class || 'fa-solid fa-helmet-safety',
        sort_order: config.display_order ?? 5,
        enabled: config.enabled !== undefined ? config.enabled : true,
        config: {
          source_type: config.source_type || 'city_travaux',
          url: config.url || null,
          color: config.color || '#FF6B35',
          layers_to_display: config.layers_to_display || ['travaux'],
        },
      });
    },

    // ══════════════════════════════════════════════════════════════
    // Diagnostic terrain (tables diagnostic_layers / diagnostic_reports)
    // ══════════════════════════════════════════════════════════════

    /**
     * Récupère les couches de diagnostic d'une ville
     * @param {string} ville
     * @returns {Promise<Array|null>} Lignes triées par sort_order - null en cas
     *   d'erreur (réseau/RLS), pour distinguer l'échec de l'état vide côté UI
     */
    fetchDiagnosticLayers: async function(ville) {
      try {
        if (!ville) return [];
        const { data, error } = await supabaseClient
          .from('diagnostic_layers')
          .select('*')
          .eq('ville', ville)
          .order('sort_order', { ascending: true })
          .order('created_at', { ascending: true });
        if (error) {
          console.debug('[supabaseService] Erreur fetchDiagnosticLayers:', error);
          return null;
        }
        return data || [];
      } catch (e) {
        console.error('[supabaseService] fetchDiagnosticLayers exception:', e);
        return null;
      }
    },

    /**
     * Crée ou met à jour une couche de diagnostic
     * @param {string} ville
     * @param {Object} layer - Champs de la couche ; layer.id présent = mise à jour
     * @returns {Promise<{data: Object|null, error: Error|null}>}
     */
    upsertDiagnosticLayer: async function(ville, layer) {
      try {
        if (!ville || !layer || !layer.label || !layer.source_ref) {
          return { data: null, error: new Error('ville, label et source_ref requis') };
        }
        const row = {
          ville,
          label: layer.label,
          group_label: layer.group_label ?? '',
          source_type: layer.source_type || 'url',
          source_ref: layer.source_ref,
          style: layer.style || {},
          popup: layer.popup || {},
          ai_context: layer.ai_context ?? '',
          default_on: layer.default_on !== undefined ? layer.default_on : true,
          enabled: layer.enabled !== undefined ? layer.enabled : true,
          sort_order: layer.sort_order ?? 0,
          updated_at: new Date().toISOString(),
        };
        let query;
        if (layer.id) {
          query = supabaseClient
            .from('diagnostic_layers')
            .update(row)
            .eq('id', layer.id)
            .eq('ville', ville);
        } else {
          row.created_by = (await supabaseClient.auth.getUser()).data?.user?.id || null;
          query = supabaseClient.from('diagnostic_layers').insert(row);
        }
        const { data, error } = await query.select().single();
        return { data, error };
      } catch (e) {
        console.error('[supabaseService] upsertDiagnosticLayer exception:', e);
        return { data: null, error: e };
      }
    },

    /**
     * Enregistre l'ordre des couches du diagnostic d'une ville.
     * @param {string} ville
     * @param {Array<{id: string, sort_order: number}>} order
     * @returns {Promise<{success: boolean, error: Error|null}>}
     */
    updateDiagnosticLayersOrder: async function(ville, order) {
      try {
        if (!ville || !Array.isArray(order)) return { success: false, error: new Error('ville et order requis') };
        const results = await Promise.all(order.map(({ id, sort_order }) => supabaseClient
          .from('diagnostic_layers')
          .update({ sort_order, updated_at: new Date().toISOString() })
          .eq('id', id)
          .eq('ville', ville)));
        const failed = results.find((r) => r.error);
        if (failed) {
          console.error('[supabaseService] updateDiagnosticLayersOrder error:', failed.error);
          return { success: false, error: failed.error };
        }
        return { success: true, error: null };
      } catch (e) {
        console.error('[supabaseService] updateDiagnosticLayersOrder exception:', e);
        return { success: false, error: e };
      }
    },

    /**
     * Emplacement du fichier déposé par une couche de diagnostic, d'après sa
     * référence : le compartiment privé (« storage:diagnostic/<ville>/<fichier> »)
     * ou, pour une couche plus ancienne, l'adresse publique
     * …/object/public/uploads/diagnostic/<ville>/<fichier>. null si la
     * référence ne désigne pas un fichier déposé pour cette ville.
     * @param {string} ville
     * @param {string} ref - source_ref de la couche
     * @returns {{bucket: string, path: string}|null}
     */
    diagnosticFileLocation: function(ville, ref) {
      const s = String(ref || '');
      let m = s.match(/^storage:diagnostic\/([a-z0-9-]+)\/([A-Za-z0-9._-]+)$/i);
      if (m) return m[1] === ville ? { bucket: 'diagnostic', path: `${m[1]}/${m[2]}` } : null;
      m = s.match(/^(.+)\/storage\/v1\/object\/public\/uploads\/diagnostic\/([a-z0-9-]+)\/([A-Za-z0-9._-]+)$/i);
      if (m && m[1] === SUPABASE_URL) return m[2] === ville ? { bucket: 'uploads', path: `diagnostic/${m[2]}/${m[3]}` } : null;
      return null;
    },

    /**
     * Retire une couche de diagnostic, puis le fichier qu'elle avait déposé
     * (compartiment privé, ou ancien chemin public uploads/diagnostic/<ville>/).
     * Le retrait de la couche ne dépend pas de celui du fichier : un fichier
     * resté en place est signalé dans la console et par `fileRemoved: false`.
     * @param {string} ville
     * @param {string} id - UUID de la couche
     * @returns {Promise<{success: boolean, error: Error|null, fileRemoved: boolean|null}>}
     */
    deleteDiagnosticLayer: async function(ville, id) {
      try {
        if (!ville || !id) return { success: false, error: new Error('ville et id requis'), fileRemoved: null };
        const { data: rows, error } = await supabaseClient
          .from('diagnostic_layers')
          .delete()
          .eq('id', id)
          .eq('ville', ville)
          .select('source_type, source_ref');
        if (error) return { success: false, error, fileRemoved: null };
        const row = Array.isArray(rows) ? rows[0] : null;
        const file = row?.source_type === 'storage' ? this.diagnosticFileLocation(ville, row.source_ref) : null;
        let fileRemoved = null;
        if (file) {
          try {
            const { data: removed, error: removeError } = await supabaseClient.storage.from(file.bucket).remove([file.path]);
            fileRemoved = !removeError && Array.isArray(removed) && removed.length > 0;
            if (!fileRemoved) console.warn('[supabaseService] deleteDiagnosticLayer : fichier resté en place', file.bucket, file.path, removeError || '');
          } catch (e) {
            fileRemoved = false;
            console.warn('[supabaseService] deleteDiagnosticLayer : fichier resté en place', file.bucket, file.path, e);
          }
        }
        return { success: true, error: null, fileRemoved };
      } catch (e) {
        console.error('[supabaseService] deleteDiagnosticLayer exception:', e);
        return { success: false, error: e, fileRemoved: null };
      }
    },

    /**
     * Télécharge, avec la session de l'administrateur, le fichier d'une
     * couche déposée dans le compartiment privé « diagnostic ».
     * @param {string} ref - « storage:diagnostic/<ville>/<fichier> »
     * @returns {Promise<Blob>} octets tels que déposés (compressés en gzip, en général)
     */
    downloadDiagnosticFile: async function(ref) {
      const m = String(ref || '').match(/^storage:diagnostic\/([a-z0-9-]+\/[A-Za-z0-9._-]+)$/i);
      const fail = (status) => Object.assign(new Error('Le fichier de cette couche n\'a pas pu être téléchargé. Vérifiez votre connexion, puis réessayez.'), { status });
      if (!m) throw fail(400);
      const { data, error } = await supabaseClient.storage.from('diagnostic').download(m[1]);
      if (error || !data) {
        console.warn('[supabaseService] downloadDiagnosticFile error:', error);
        const notFound = /not.?found/i.test(String(error?.message || '')) || Number(error?.statusCode) === 404 || Number(error?.status) === 404;
        throw fail(notFound ? 404 : Number(error?.status) || 0);
      }
      return data;
    },

    /**
     * Dépose le GeoJSON normalisé d'une couche de diagnostic dans le
     * compartiment privé « diagnostic », rangé par ville. Seuls les
     * administrateurs de la ville et les administrateurs globaux
     * (is_admin_for_ville) peuvent le lire, le remplacer ou le supprimer
     * (politiques de storage.objects) : un export sous licence ou un tableau
     * de doléances n'est jamais accessible par une simple adresse.
     * @param {string} ville
     * @param {Object} geojson - FeatureCollection
     * @returns {Promise<string>} référence « storage:diagnostic/<ville>/<fichier> », à lire par downloadDiagnosticFile
     */
    uploadDiagnosticGeoJSON: async function(ville, geojson) {
      try {
        if (!ville || !geojson) throw new Error('Paramètres manquants');
        if (!win.SecurityUtils.isValidCityCode(ville)) throw new Error('Code de ville invalide');
        // Compressé avant l'envoi (gzip natif du navigateur) : une couche de
        // 100 Mo pèse 10 à 15 Mo, sous le plafond par objet du stockage, et se
        // recharge d'autant plus vite. Le lecteur (diagnostic/data.js) décompresse.
        const json = JSON.stringify(geojson);
        let blob = new Blob([json], { type: 'application/geo+json' });
        let ext = 'geojson';
        let contentType = 'application/geo+json';
        if (typeof CompressionStream === 'function') {
          const stream = blob.stream().pipeThrough(new CompressionStream('gzip'));
          blob = await new Response(stream).blob();
          ext = 'geojson.gz';
          contentType = 'application/gzip';
        }
        const MAX_BYTES = 45 * 1024 * 1024;
        if (blob.size > MAX_BYTES) {
          throw new Error(`La couche reste trop volumineuse pour être enregistrée (${Math.round(blob.size / 1048576)} Mo compressés). Gardez moins de colonnes, une seule année ou un territoire plus petit.`);
        }
        const path = `${ville}/${crypto.randomUUID()}.${ext}`;
        const { error } = await supabaseClient.storage
          .from('diagnostic')
          .upload(path, blob, { contentType, upsert: false });
        if (error) {
          console.error('[supabaseService] uploadDiagnosticGeoJSON error:', error);
          throw error;
        }
        return `storage:diagnostic/${path}`;
      } catch (e) {
        console.error('[supabaseService] uploadDiagnosticGeoJSON exception:', e);
        throw e;
      }
    },

    /**
     * Dépose une image de carte d'un dossier dans le compartiment privé
     * « diagnostic », sous <ville>/figures/. Le nom est l'empreinte du contenu :
     * un fichier déjà présent est le même, et compte comme déposé.
     * @param {string} ville
     * @param {string} path - « <ville>/figures/<empreinte>.jpg »
     * @param {Blob} blob
     */
    uploadDiagnosticFigure: async function(ville, path, blob) {
      if (!win.SecurityUtils.isValidCityCode(ville) || !String(path || '').startsWith(`${ville}/figures/`)) throw new Error('Emplacement d\'image invalide');
      const { error } = await supabaseClient.storage
        .from('diagnostic')
        .upload(path, blob, { contentType: blob.type || 'image/jpeg', upsert: false, cacheControl: '31536000' });
      const duplicate = error && (Number(error.statusCode ?? error.status) === 409 || /already exists|duplicate/i.test(String(error.message || '')));
      if (error && !duplicate) throw error;
      return path;
    },

    /**
     * Lit, avec la session de l'administrateur, une image de carte d'un dossier.
     * @param {string} ville
     * @param {string} path - « <ville>/figures/<empreinte>.jpg »
     * @returns {Promise<Blob>}
     */
    downloadDiagnosticFigure: async function(ville, path) {
      if (!win.SecurityUtils.isValidCityCode(ville) || !String(path || '').startsWith(`${ville}/figures/`)) throw new Error('Emplacement d\'image invalide');
      const { data, error } = await supabaseClient.storage.from('diagnostic').download(path);
      if (error || !data) throw error || new Error('Image introuvable');
      return data;
    },

    /**
     * Sauvegarde un rapport de diagnostic de zone
     * @param {string} ville
     * @param {Object} report - { title, zone, stats, analysis, point_count }
     * @returns {Promise<{data: Object|null, error: Error|null}>}
     */
    insertDiagnosticReport: async function(ville, report) {
      try {
        if (!ville || !report) return { data: null, error: new Error('ville et report requis') };
        const row = {
          ville,
          title: report.title || '',
          zone: report.zone || {},
          stats: report.stats || {},
          analysis: report.analysis || {},
          point_count: report.point_count ?? 0,
          created_by: (await supabaseClient.auth.getUser()).data?.user?.id || null,
        };
        const { data, error } = await supabaseClient
          .from('diagnostic_reports')
          .insert(row)
          .select()
          .single();
        return { data, error };
      } catch (e) {
        console.error('[supabaseService] insertDiagnosticReport exception:', e);
        return { data: null, error: e };
      }
    },

    /**
     * Complète une version de dossier déjà enregistrée (analyse terminée).
     * Sans droit de mise à jour, aucune ligne ne change et `data` vaut null :
     * l'appelant garde alors le brouillon local, rien n'est perdu.
     * @param {string} ville
     * @param {string} id
     * @param {Object} report - { title, zone, stats, analysis, point_count }
     * @returns {Promise<{data: {id: string}|null, error: Error|null}>}
     */
    updateDiagnosticReport: async function(ville, id, report) {
      try {
        if (!ville || !id || !report) return { data: null, error: new Error('ville, id et report requis') };
        const { data, error } = await supabaseClient
          .from('diagnostic_reports')
          .update({ title: report.title || '', stats: report.stats || {}, analysis: report.analysis || {}, point_count: report.point_count ?? 0 })
          .eq('id', id)
          .eq('ville', ville)
          .select('id');
        return { data: data?.[0] || null, error };
      } catch (e) {
        console.error('[supabaseService] updateDiagnosticReport exception:', e);
        return { data: null, error: e };
      }
    },

    /**
     * Récupère l'historique des rapports de diagnostic d'une ville
     * @param {string} ville
     * @param {number} [limit=30]
     * @returns {Promise<Array>}
     */
    fetchDiagnosticReports: async function(ville, limit = 30) {
      try {
        if (!ville) return [];
        const { data, error } = await supabaseClient
          .from('diagnostic_reports')
          .select('id,ville,title,zone,stats,point_count,created_at')
          .eq('ville', ville)
          .order('created_at', { ascending: false })
          .limit(limit);
        if (error) {
          console.debug('[supabaseService] Erreur fetchDiagnosticReports:', error);
          return [];
        }
        return data || [];
      } catch (e) {
        console.error('[supabaseService] fetchDiagnosticReports exception:', e);
        return [];
      }
    },

    /** Lecture d'une version complète, figures comprises, sous le RLS de la ville. */
    fetchDiagnosticReport: async function(ville, id) {
      if (!ville || !/^[0-9a-f-]{36}$/i.test(id)) throw new Error('Adresse de dossier invalide.');
      const { data, error } = await supabaseClient.from('diagnostic_reports')
        .select('*').eq('ville', ville).eq('id', id).maybeSingle();
      if (error) throw error;
      return data;
    },

    /**
     * Supprime un rapport de diagnostic
     * @param {string} ville
     * @param {string} id - UUID du rapport
     * @returns {Promise<{success: boolean, error: Error|null}>}
     */
    deleteDiagnosticReport: async function(ville, id) {
      try {
        if (!ville || !id) return { success: false, error: new Error('ville et id requis') };
        const { error } = await supabaseClient
          .from('diagnostic_reports')
          .delete()
          .eq('id', id)
          .eq('ville', ville);
        return { success: !error, error: error || null };
      } catch (e) {
        console.error('[supabaseService] deleteDiagnosticReport exception:', e);
        return { success: false, error: e };
      }
    },

    /* ═══════════════════════════════════════════════════════════════
       PARTICIPER (signalements citoyens)
       Lecture directe sous RLS (réservée à l'équipe de la ville par les
       policies). Toute MUTATION d'un signalement passe par la fonction
       serveur /api/participer/update (participerAction) : rôle revérifié
       côté serveur, événement et email expédiés dans le même appel.

       Colonnes explicites, jamais `*` : email, ip_hash et les jetons ne
       doivent jamais atteindre un navigateur (le jeton de suivi est un
       porteur permanent). Des privilèges par colonne le garantissent aussi
       côté base, pour une requête forgée hors de ce fichier.
       ═══════════════════════════════════════════════════════════════ */

    /**
     * Signalements confirmés d'une ville, paginés, pour la file de traitement.
     * Les dépôts non confirmés par email n'existent pour personne.
     * @returns {Promise<{rows: Array, total: number}>}
     */
    fetchParticiperSignalements: async function(ville, opts = {}) {
      const { statutKeys = null, categoryKeys = null, page = 1, pageSize = 20, search = '' } = opts;
      try {
        if (!ville) return { rows: [], total: 0 };
        let query = supabaseClient
          .from('participer_signalements')
          .select(PARTICIPER_COLUMNS, { count: 'exact' })
          .eq('ville', ville)
          .eq('email_confirmed', true)
          .order('created_at', { ascending: false })
          .range((page - 1) * pageSize, page * pageSize - 1);
        if (Array.isArray(statutKeys) && statutKeys.length) query = query.in('statut_key', statutKeys);
        if (Array.isArray(categoryKeys) && categoryKeys.length) query = query.in('category_key', categoryKeys);
        // Le texte saisi devient un motif, jamais de la grammaire de filtre
        const searchFilter = win.SecurityUtils.ilikeAny(['reference', 'description', 'adresse'], search);
        if (searchFilter) query = query.or(searchFilter);
        const { data, error, count } = await query;
        /* On lève au lieu de rendre une liste vide : sous le régime de
           privilèges par colonne, une erreur de droits ressemblerait sinon à
           une file réellement vide, et l'agent conclurait que le signalement
           qu'il cherche a disparu. */
        if (error) throw new Error(error.message);
        return { rows: data || [], total: count || 0 };
      } catch (e) {
        console.error('[supabaseService] fetchParticiperSignalements exception:', e);
        throw e;
      }
    },

    /** Un signalement confirmé de l'espace, par son identifiant (la carte de l'administration l'ouvre). */
    fetchParticiperSignalement: async function(ville, id) {
      const { data, error } = await supabaseClient
        .from('participer_signalements')
        .select(PARTICIPER_COLUMNS)
        .eq('ville', ville)
        .eq('id', id)
        .eq('email_confirmed', true)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data;
    },

    /**
     * Tous les signalements confirmés de l'espace, sans leur texte : de quoi
     * les placer sur la carte de l'administration et en tirer les chiffres de
     * la file. Lu par pages de 1 000 (PostgREST plafonne chaque réponse, en
     * silence) jusqu'à `max`. Lève en cas d'erreur, comme la file.
     */
    fetchParticiperApercu: async function(ville, { max = 5000 } = {}) {
      if (!ville) return [];
      const colonnes = 'id,reference,category_key,statut_key,lat,lng,adresse,published,created_at,closed_at';
      const lignes = [];
      for (let debut = 0; debut < max; debut += 1000) {
        const { data, error } = await supabaseClient
          .from('participer_signalements')
          .select(colonnes)
          .eq('ville', ville)
          .eq('email_confirmed', true)
          .order('created_at', { ascending: false })
          .range(debut, Math.min(debut + 1000, max) - 1);
        if (error) throw new Error(error.message);
        lignes.push(...(data || []));
        if (!data || data.length < 1000) break;
      }
      return lignes;
    },

    /** Nombre de signalements confirmés encore au statut « nouveau ». */
    fetchParticiperPendingCount: async function(ville) {
      try {
        if (!ville) return 0;
        const { count, error } = await supabaseClient
          .from('participer_signalements')
          .select('id', { count: 'exact', head: true })
          .eq('ville', ville)
          .eq('statut_key', 'nouveau')
          .eq('email_confirmed', true);
        return error ? 0 : (count || 0);
      } catch {
        return 0;
      }
    },

    /** Historique complet d'un signalement (tous types, vue équipe). */
    fetchParticiperEvents: async function(signalementId) {
      try {
        if (!signalementId) return [];
        const { data, error } = await supabaseClient
          .from('participer_events')
          .select(PARTICIPER_EVENT_COLUMNS)
          .eq('signalement_id', signalementId)
          .order('created_at', { ascending: true });
        if (error) {
          console.debug('[supabaseService] Erreur fetchParticiperEvents:', error);
          return [];
        }
        return data || [];
      } catch (e) {
        console.error('[supabaseService] fetchParticiperEvents exception:', e);
        return [];
      }
    },

    fetchParticiperCategories: async function(ville) {
      try {
        if (!ville) return [];
        const { data, error } = await supabaseClient
          .from('participer_categories')
          .select('*')
          .eq('ville', ville)
          .order('sort_order', { ascending: true });
        if (error) {
          console.debug('[supabaseService] Erreur fetchParticiperCategories:', error);
          return [];
        }
        return data || [];
      } catch (e) {
        console.error('[supabaseService] fetchParticiperCategories exception:', e);
        return [];
      }
    },

    /**
     * Crée ou met à jour une catégorie de signalement.
     * @param {Object} cat - cat.id présent = mise à jour
     * @returns {Promise<{data: Object|null, error: Error|null}>}
     */
    upsertParticiperCategory: async function(ville, cat) {
      try {
        if (!ville || !cat?.label) return { data: null, error: new Error('ville et label requis') };
        // Icône et couleur omises quand elles ne sont pas fournies : les
        // valeurs par défaut sont celles de la table, pas une copie ici
        const row = {
          label: cat.label,
          help_text: cat.help_text ?? null,
          sort_order: cat.sort_order ?? 0,
          enabled: cat.enabled !== undefined ? cat.enabled : true,
        };
        if (cat.icon_class) row.icon_class = cat.icon_class;
        if (cat.color) row.color = cat.color;
        let query;
        if (cat.id) {
          query = supabaseClient.from('participer_categories').update(row).eq('id', cat.id).eq('ville', ville);
        } else {
          if (!cat.category_key) return { data: null, error: new Error('category_key requis') };
          query = supabaseClient.from('participer_categories').insert({ ...row, ville, category_key: cat.category_key });
        }
        const { data, error } = await query.select().single();
        return { data, error };
      } catch (e) {
        console.error('[supabaseService] upsertParticiperCategory exception:', e);
        return { data: null, error: e };
      }
    },

    deleteParticiperCategory: async function(ville, id) {
      try {
        if (!ville || !id) return { success: false, error: new Error('ville et id requis') };
        const { error } = await supabaseClient
          .from('participer_categories')
          .delete()
          .eq('id', id)
          .eq('ville', ville);
        return { success: !error, error: error || null };
      } catch (e) {
        console.error('[supabaseService] deleteParticiperCategory exception:', e);
        return { success: false, error: e };
      }
    },

    fetchParticiperStatuts: async function(ville) {
      try {
        if (!ville) return [];
        const { data, error } = await supabaseClient
          .from('participer_statuts')
          .select('*')
          .eq('ville', ville)
          .order('sort_order', { ascending: true });
        if (error) {
          console.debug('[supabaseService] Erreur fetchParticiperStatuts:', error);
          return [];
        }
        return data || [];
      } catch (e) {
        console.error('[supabaseService] fetchParticiperStatuts exception:', e);
        return [];
      }
    },

    /** Met à jour l'AFFICHAGE d'un statut (libellé, couleur, ordre, notification) - la clé machine est immuable. */
    updateParticiperStatut: async function(ville, id, patch) {
      try {
        if (!ville || !id) return { data: null, error: new Error('ville et id requis') };
        const row = {};
        for (const key of ['label', 'color', 'sort_order', 'notify']) {
          if (patch[key] !== undefined) row[key] = patch[key];
        }
        const { data, error } = await supabaseClient
          .from('participer_statuts')
          .update(row)
          .eq('id', id)
          .eq('ville', ville)
          .select()
          .single();
        return { data, error };
      } catch (e) {
        console.error('[supabaseService] updateParticiperStatut exception:', e);
        return { data: null, error: e };
      }
    },

    /* Lève en cas d'échec de lecture : une ville sans réglages (data null) et
       une lecture impossible sont deux situations opposées, et les confondre
       ferait écraser la configuration réelle par les valeurs par défaut. */
    fetchParticiperSettings: async function(ville) {
      if (!ville) return null;
      const { data, error } = await supabaseClient
        .from('participer_settings')
        .select('*')
        .eq('ville', ville)
        .maybeSingle();
      if (error) throw new Error(error.message);
      return data;
    },

    upsertParticiperSettings: async function(ville, patch) {
      try {
        if (!ville) return { data: null, error: new Error('ville requise') };
        const { data, error } = await supabaseClient
          .from('participer_settings')
          .upsert({ ...patch, ville }, { onConflict: 'ville' })
          .select()
          .single();
        return { data, error };
      } catch (e) {
        console.error('[supabaseService] upsertParticiperSettings exception:', e);
        return { data: null, error: e };
      }
    },

    /** Seed idempotent des statuts/catégories/réglages par défaut d'une ville. */
    participerSeedVille: async function(ville) {
      try {
        if (!ville) return { success: false, error: new Error('ville requise') };
        const { error } = await supabaseClient.rpc('participer_seed_ville', { p_ville: ville });
        return { success: !error, error: error || null };
      } catch (e) {
        console.error('[supabaseService] participerSeedVille exception:', e);
        return { success: false, error: e };
      }
    },

    /**
     * Mutation d'un signalement via la fonction serveur (JWT de la session).
     * @param {Object} payload - { action, ville, id, ...paramètres de l'action }
     * @throws {Error} message d'erreur lisible renvoyé par le serveur
     */
    participerAction: async function(payload) {
      const { data: { session } } = await supabaseClient.auth.getSession();
      if (!session) throw new Error('Non authentifié');
      const r = await fetch('/api/participer/update', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });
      const body = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(body.error || `HTTP ${r.status}`);
      return body;
    }
  };
})(window);
