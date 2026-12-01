import type { Locale } from './i18n';

type ReleaseCopy = {
  title: string;
  body: string;
};

type Release = {
  id: string;
  date: string;
  version: string;
  copy: Record<Locale, ReleaseCopy>;
};

// Dates describe when the customer-facing changes went live.
export const releases: Release[] = [
  {
    id: 'contextual-guides',
    date: '2026-12-01',
    version: '0.0.1',
    copy: {
      en: { title: 'Contextual help opens the right guides again', body: 'Guides load in the help panel again, including advanced hosting settings and coordinating server moves.' },
      nl: { title: 'Contextuele hulp opent weer de juiste gidsen', body: 'Handleidingen laden weer in het helpvenster, ook voor geavanceerde hostinginstellingen en het afstemmen van serververplaatsingen.' },
      es: { title: 'La ayuda contextual vuelve a abrir las guías correctas', body: 'Las guías vuelven a cargarse en el panel de ayuda, incluidas las de configuración avanzada de alojamiento y traslado de servidores.' },
      fr: { title: 'L’aide contextuelle ouvre à nouveau les bons guides', body: 'Les guides se chargent à nouveau dans le volet d’aide, y compris ceux sur les réglages avancés et les déplacements de serveur.' },
      de: { title: 'Die Kontexthilfe öffnet wieder die richtigen Anleitungen', body: 'Anleitungen laden wieder im Hilfebereich, auch zu erweiterten Hosting-Einstellungen und zur Abstimmung von Serverumzügen.' },
    },
  },
  {
    id: 'english-default',
    date: '2026-12-01',
    version: '0.0.1',
    copy: {
      en: { title: 'English is the default panel language', body: 'The Control Panel, including sign-in and password recovery, starts in English. A language saved in your profile still takes precedence.' },
      nl: { title: 'Engels is de standaardtaal van het paneel', body: 'Het Control Panel opent standaard in het Engels, ook bij inloggen en wachtwoordherstel. De taal die je in je profiel hebt opgeslagen blijft leidend.' },
      es: { title: 'El inglés es el idioma predeterminado del panel', body: 'El panel de control se abre en inglés, también al iniciar sesión y recuperar la contraseña. El idioma guardado en tu perfil tiene prioridad.' },
      fr: { title: 'L’anglais est la langue par défaut du panneau', body: 'Le panneau de contrôle s’affiche en anglais, y compris pour la connexion et la récupération du mot de passe. La langue enregistrée dans votre profil reste prioritaire.' },
      de: { title: 'Englisch ist die Standardsprache des Panels', body: 'Das Control Panel öffnet sich auf Englisch, auch bei der Anmeldung und der Passwortwiederherstellung. Die in deinem Profil gespeicherte Sprache hat Vorrang.' },
    },
  },
  {
    id: 'support-tickets',
    date: '2026-11-29',
    version: '0.0.1',
    copy: {
      en: { title: 'Support tickets in the Control Panel', body: 'Open a ticket, select a priority and follow replies from veCloud Support in the same conversation.' },
      nl: { title: 'Supporttickets in het Control Panel', body: 'Open een ticket, kies een prioriteit en volg de reacties van veCloud Support in hetzelfde gesprek.' },
      es: { title: 'Solicitudes de soporte en el panel de control', body: 'Abre una solicitud, selecciona una prioridad y sigue las respuestas del equipo de soporte de veCloud en la misma conversación.' },
      fr: { title: 'Tickets d’assistance dans le panneau de contrôle', body: 'Ouvrez un ticket, choisissez une priorité et suivez les réponses de l’assistance veCloud dans la même conversation.' },
      de: { title: 'Support-Tickets im Control Panel', body: 'Eröffne ein Ticket, wähle eine Priorität und verfolge die Antworten des veCloud-Supports in derselben Unterhaltung.' },
    },
  },
];
