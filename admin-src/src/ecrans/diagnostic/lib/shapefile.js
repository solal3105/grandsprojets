/* Le lecteur de shapefiles (shpjs, global `shp`), chargé au premier besoin :
 * pour un fichier joint à une question et pour les données de l'espace. */
import { chargerScript } from '@/lib/scripts.js'

export const chargerShapefile = () => chargerScript('https://cdnjs.cloudflare.com/ajax/libs/shpjs/6.2.0/shp.min.js')
