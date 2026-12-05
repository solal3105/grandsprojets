-- Les dossiers de zone de l'ancien Diagnostic terrain sont retirés : plus
-- personne ne les relisait, et l'administration ne les montre plus. Cette
-- migration ne s'applique qu'une fois les dossiers et leurs images archivés
-- hors ligne. Leurs images (« <ville>/figures/ » du compartiment `diagnostic`)
-- se retirent par l'API du stockage, la seule qui supprime les fichiers
-- eux-mêmes ; les fichiers déposés pour l'assistant et ses réponses restent.
drop table if exists public.diagnostic_reports;
