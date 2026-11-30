import { trovaComune } from '@/features/scopri/comuni';

/**
 * Comune di partenza scelto dopo l'onboarding o in Profilo: solo sul dispositivo (R-33), mai
 * sul server. È il punto da cui Scopri misura le distanze quando non ci sono filtri della
 * scheda in corso. Si salva solo il nome di un comune dell'elenco.
 */
const CHIAVE = 'noxa-comune-partenza';

export function leggiComunePartenza(): string | null {
  try {
    const nome = window.localStorage.getItem(CHIAVE);
    return nome && trovaComune(nome) ? nome : null;
  } catch {
    return null;
  }
}

export function salvaComunePartenza(nome: string | null): void {
  try {
    if (nome && trovaComune(nome)) window.localStorage.setItem(CHIAVE, nome);
    else window.localStorage.removeItem(CHIAVE);
  } catch {
    // Senza archiviazione (navigazione privata) si parte da tutta l'area.
  }
}
