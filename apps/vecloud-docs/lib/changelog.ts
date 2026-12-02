import type { Locale } from './i18n';

type ReleaseChange = {
  id: string;
  copy: Record<Locale, { title: string; body: string }>;
};

type Release = {
  date: string;
  version: string;
  title: Record<Locale, string>;
  changes: ReleaseChange[];
};

// Group customer-facing changes by public panel release. Use a new version for each release.
export const releases: Release[] = [
  {
    date: '2026-12-01',
    version: '1.1.0',
    title: {
      en: 'Hosting checkout and billing',
      nl: 'Hosting bestellen en facturatie',
      es: 'Contratación de alojamiento y facturación',
      fr: 'Commande d’hébergement et facturation',
      de: 'Hostingbestellung und Abrechnung',
    },
    changes: [
      {
        id: 'hosting-checkout',
        copy: {
          en: { title: 'Hosting checkout added', body: 'New customers can select a plan and pay online. Confirmed payments start activation, with status shown in checkout.' },
          nl: { title: 'Hostingcheckout toegevoegd', body: 'Nieuwe klanten kunnen een pakket kiezen en online betalen. Na bevestiging van de betaling start de activatie en toont de checkout de voortgang.' },
          es: { title: 'Contratación de alojamiento en línea añadida', body: 'Los nuevos clientes pueden elegir un plan y pagar en línea. El pago confirmado inicia la activación, cuyo estado se muestra durante la compra.' },
          fr: { title: 'Commande d’hébergement en ligne ajoutée', body: 'Les nouveaux clients peuvent choisir une offre et payer en ligne. Le paiement confirmé lance l’activation, dont le statut est affiché lors de la commande.' },
          de: { title: 'Onlinebestellung für Hosting hinzugefügt', body: 'Neukunden können ein Paket auswählen und online bezahlen. Nach Zahlungsbestätigung startet die Aktivierung, deren Status im Bestellvorgang angezeigt wird.' },
        },
      },
      {
        id: 'billing-in-account',
        copy: {
          en: { title: 'Billing consolidated under Account', body: 'The Billing page combines invoices, billing details, saved payment methods and automatic collection status for users with billing access.' },
          nl: { title: 'Facturatie gebundeld onder Account', body: 'Gebruikers met facturatierechten vinden facturen, factuurgegevens, opgeslagen betaalmethoden en de status van automatische incasso op één pagina.' },
          es: { title: 'Facturación centralizada en Cuenta', body: 'La página reúne las facturas, los datos de facturación, los métodos de pago guardados y el estado del cobro automático para los usuarios autorizados.' },
          fr: { title: 'Facturation regroupée dans Compte', body: 'Les utilisateurs autorisés retrouvent sur une même page leurs factures, leurs coordonnées de facturation, leurs moyens de paiement enregistrés et le statut du prélèvement automatique.' },
          de: { title: 'Abrechnung unter Konto gebündelt', body: 'Nutzer mit Abrechnungszugriff finden Rechnungen, Rechnungsdaten, gespeicherte Zahlungsmethoden und den Status des automatischen Einzugs auf einer Seite.' },
        },
      },
    ],
  },
  {
    date: '2026-12-01',
    version: '1.0.1',
    title: {
      en: 'Improvements to panel help and language',
      nl: 'Verbeteringen aan hulp en taalinstellingen',
      es: 'Mejoras en la ayuda y el idioma del panel',
      fr: 'Améliorations de l’aide et de la langue du panneau',
      de: 'Verbesserungen bei Hilfe und Sprache',
    },
    changes: [
      {
        id: 'contextual-guides',
        copy: {
          en: { title: 'Contextual help restored', body: 'The help panel loads the documentation for the current page directly inside the Control Panel again.' },
          nl: { title: 'Contextuele hulp hersteld', body: 'Het helpvenster laadt de handleiding voor de huidige pagina weer rechtstreeks in het Control Panel.' },
          es: { title: 'Ayuda contextual restaurada', body: 'El panel de ayuda vuelve a cargar la documentación de la página actual dentro del panel de control.' },
          fr: { title: 'Aide contextuelle rétablie', body: 'Le volet d’aide charge de nouveau la documentation de la page en cours directement dans le panneau de contrôle.' },
          de: { title: 'Kontexthilfe wiederhergestellt', body: 'Der Hilfebereich lädt die Anleitung zur aktuellen Seite wieder direkt im Control Panel.' },
        },
      },
      {
        id: 'english-default',
        copy: {
          en: { title: 'English set as the default language', body: 'This applies to the Control Panel, sign-in and password recovery when there is no saved language preference.' },
          nl: { title: 'Engels ingesteld als standaardtaal', body: 'Dit geldt voor het Control Panel, inloggen en wachtwoordherstel als er geen taalvoorkeur is opgeslagen.' },
          es: { title: 'Inglés establecido como idioma predeterminado', body: 'Se aplica al panel de control, al inicio de sesión y a la recuperación de contraseña cuando no hay una preferencia de idioma guardada.' },
          fr: { title: 'Anglais défini comme langue par défaut', body: 'Ce changement s’applique au panneau de contrôle, à la connexion et à la récupération du mot de passe si aucune préférence de langue n’est enregistrée.' },
          de: { title: 'Englisch als Standardsprache festgelegt', body: 'Das gilt für das Control Panel, die Anmeldung und die Passwortwiederherstellung, sofern keine Spracheinstellung gespeichert ist.' },
        },
      },
    ],
  },
  {
    date: '2026-11-29',
    version: '1.0.0',
    title: {
      en: 'The veCloud Control Panel',
      nl: 'Het veCloud Control Panel',
      es: 'El panel de control de veCloud',
      fr: 'Le panneau de contrôle veCloud',
      de: 'Das veCloud Control Panel',
    },
    changes: [
      {
        id: 'support-tickets',
        copy: {
          en: { title: 'Support tickets added', body: 'Tickets support priorities, attachments and replies in the same conversation. Closed tickets can be reopened.' },
          nl: { title: 'Supporttickets toegevoegd', body: 'Tickets ondersteunen prioriteiten, bijlagen en reacties in hetzelfde gesprek. Afgesloten tickets kunnen opnieuw worden geopend.' },
          es: { title: 'Solicitudes de soporte añadidas', body: 'Admiten prioridades, archivos adjuntos y respuestas en un mismo hilo. Las solicitudes cerradas se pueden volver a abrir.' },
          fr: { title: 'Tickets d’assistance ajoutés', body: 'Les tickets prennent en charge les priorités, les pièces jointes et les réponses dans le même fil. Un ticket fermé peut être rouvert.' },
          de: { title: 'Support-Tickets hinzugefügt', body: 'Tickets unterstützen Prioritäten, Anhänge und Antworten im selben Gespräch. Geschlossene Tickets lassen sich wieder öffnen.' },
        },
      },
      {
        id: 'wordpress-bulk-updates',
        copy: {
          en: { title: 'Bulk WordPress updates added', body: 'A single run can apply selected WordPress core, plugin and theme updates across multiple websites. Results are reported for each update.' },
          nl: { title: 'WordPress-bulkupdates toegevoegd', body: 'Eén updateronde voert geselecteerde updates voor WordPress-core, plugins en thema’s uit op meerdere websites. Het resultaat is per update zichtbaar.' },
          es: { title: 'Actualizaciones masivas de WordPress añadidas', body: 'Una sola operación aplica las actualizaciones seleccionadas del núcleo, los plugins y los temas en varios sitios. Se muestra el resultado de cada actualización.' },
          fr: { title: 'Mises à jour groupées de WordPress ajoutées', body: 'Une seule opération applique les mises à jour sélectionnées du cœur de WordPress, des extensions et des thèmes sur plusieurs sites. Le résultat de chaque mise à jour est affiché.' },
          de: { title: 'WordPress-Massenupdates hinzugefügt', body: 'Ein Durchlauf führt ausgewählte Updates für WordPress-Core, Plugins und Themes auf mehreren Websites aus. Für jedes Update wird das Ergebnis angezeigt.' },
        },
      },
      {
        id: 'bandwidth-and-certificates',
        copy: {
          en: { title: 'Bandwidth and SSL monitoring added to Overview', body: 'The chart shows 30 days of bandwidth for all websites or one site. The SSL summary flags expiring and invalid certificates and lists sites awaiting a check.' },
          nl: { title: 'Bandbreedte en SSL-monitoring toegevoegd aan Overzicht', body: 'De grafiek toont 30 dagen bandbreedte voor alle websites samen of voor één site. Het SSL-overzicht markeert bijna verlopen en ongeldige certificaten en toont sites die nog niet zijn gecontroleerd.' },
          es: { title: 'Monitorización de ancho de banda y SSL añadida a Resumen', body: 'El gráfico muestra 30 días de ancho de banda para todos los sitios o para uno solo. El resumen SSL indica los certificados próximos a vencer o no válidos y los sitios pendientes de revisión.' },
          fr: { title: 'Suivi de la bande passante et du SSL ajouté à la vue d’ensemble', body: 'Le graphique couvre 30 jours pour tous les sites ou pour un seul site. Le récapitulatif SSL indique les certificats bientôt expirés ou non valides et les sites encore à vérifier.' },
          de: { title: 'Bandbreiten- und SSL-Überwachung zur Übersicht hinzugefügt', body: 'Das Diagramm zeigt die Bandbreite der letzten 30 Tage für alle Websites oder eine einzelne Website. Die SSL-Übersicht kennzeichnet bald ablaufende und ungültige Zertifikate sowie noch ungeprüfte Websites.' },
        },
      },
      {
        id: 'website-resource-history',
        copy: {
          en: { title: 'Historical resource charts added for websites', body: 'Website analytics shows CPU, memory, disk activity and process counts over 24 hours, a week or a month, with limits where available.' },
          nl: { title: 'Historische resourcegrafieken per website toegevoegd', body: 'Website-analytics toont CPU, geheugen, schijfactiviteit en het aantal processen over 24 uur, een week of een maand. Ingestelde limieten zijn zichtbaar zodra ze beschikbaar zijn.' },
          es: { title: 'Gráficos históricos de recursos por sitio web añadidos', body: 'Las estadísticas muestran el uso de CPU, memoria y disco y el número de procesos durante 24 horas, una semana o un mes, con los límites disponibles.' },
          fr: { title: 'Graphiques historiques des ressources ajoutés par site', body: 'Les statistiques affichent le processeur, la mémoire, l’activité du disque et le nombre de processus sur 24 heures, une semaine ou un mois, avec les limites disponibles.' },
          de: { title: 'Historische Ressourcendiagramme pro Website hinzugefügt', body: 'Die Website-Statistiken zeigen CPU, Arbeitsspeicher, Datenträgeraktivität und Prozessanzahl für 24 Stunden, eine Woche oder einen Monat. Verfügbare Limits werden angezeigt.' },
        },
      },
      {
        id: 'mailbox-domain-list',
        copy: {
          en: { title: 'Mailbox domain list fixed', body: 'The domain selector in mailbox management lists the account’s email domains again.' },
          nl: { title: 'Domeinlijst bij mailboxbeheer hersteld', body: 'De domeinkeuze in het mailboxbeheer toont de e-maildomeinen van het account weer.' },
          es: { title: 'Lista de dominios de los buzones corregida', body: 'El selector del gestor de buzones vuelve a mostrar los dominios de correo de la cuenta.' },
          fr: { title: 'Liste des domaines de messagerie corrigée', body: 'Le sélecteur affiche de nouveau les domaines de messagerie du compte lors de la gestion des boîtes mail.' },
          de: { title: 'Domainliste für Postfächer korrigiert', body: 'Die Domainauswahl in der Postfachverwaltung zeigt wieder die E-Mail-Domains des Kontos an.' },
        },
      },
    ],
  },
];
