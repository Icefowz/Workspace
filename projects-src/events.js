/* The Events template (design: the #event page of DigiGlow-Complete-Project-Preview.html, rebuilt with the site rules).
   A project listed here gets, instead of the browser and phone hero:
   - a full width photo cover with the service, the city, the title, a short line and (when there is one) a "Δείτε το reel" button
   - a film strip under it whose thumbnails switch the cover photo ("shots": [picture, label, alt, object-position])
   - a story chapter between the work samples and the gallery ("story": tag, title in two parts, text, two photos with captions)
   Everything else on the page (facts, brief, work samples, gallery, after, form, related) stays the shared project template.
   Copy rules: no dashes and no full stop at the end of short texts */
const D = 'assets/projects/';
module.exports = {
  'maxus-hellas': {
    service: 'Event management', city: 'Θεσσαλονίκη',
    line: 'Τα εγκαίνια του περιπτέρου<br>στην 89η ΔΕΘ',
    reel: { video: D + 'maxus-hellas/maxus-reel.mp4', poster: D + 'maxus-hellas/maxus-reel-poster.jpg', time: '0:08' },
    strip: 'Στιγμές της έκθεσης',
    shots: [
      /* the same three photos and focus points as the cover of the preview */
      [D + 'maxus-hellas/003-471.webp', 'Το όχημα', 'Το MAXUS T60 σε ράμπα έκθεσης ανάμεσα σε σημαίες της μάρκας', '50% 56%'],
      [D + 'maxus-hellas/008-MAXUS-38-scaled.webp', 'Το περίπτερο', 'Επισκέπτες ανάμεσα στα οχήματα μέσα στο περίπτερο της MAXUS', '55% 60%'],
      [D + 'maxus-hellas/005-MAXUS-22-scaled.webp', 'Το bar', 'Bartender ετοιμάζει ποτά στο περίπτερο της MAXUS', '55% 60%'],
    ],
    story: {
      t: ['Η ημέρα των', 'εγκαινίων'],
      p: 'Οργανώσαμε τα εγκαίνια του περιπτέρου της MAXUS Hellas στην 89η ΔΕΘ και καλύψαμε τη βραδιά με φωτογραφία και video',
      pics: [
        [D + 'maxus-hellas/009-MAXUS-62-scaled.webp', 'Η ομιλία των εγκαινίων', 'Ομιλητής με μικρόφωνο μπροστά στο σήμα της MAXUS'],
        [D + 'maxus-hellas/010-MAXUS-65-scaled.webp', 'Η ομάδα της MAXUS στο περίπτερο', 'Ομαδική φωτογραφία μπροστά στο σήμα της MAXUS'],
      ],
    },
  },
  'techstars-startup-weekend': {
    service: 'Event management', city: 'Θεσσαλονίκη',
    line: 'Η πλήρης διοργάνωση<br>του Startup Weekend 2025',
    strip: 'Στιγμές του event',
    shots: [
      [D + 'techstars-startup-weekend/017-4S0A5591-scaled.webp', 'Η αίθουσα', 'Οι συμμετέχοντες γεμίζουν την αίθουσα του Startup Weekend', '50% 50%'],
      [D + 'techstars-startup-weekend/006-4S0A9313-scaled.webp', 'Το σκηνικό', 'Τα γράμματα SW Thessaloniki στη σκηνή του event', '50% 60%'],
      [D + 'techstars-startup-weekend/012-4S0A10522-scaled.webp', 'Η ομάδα', 'Ομαδική φωτογραφία με τα μπλουζάκια του Startup Weekend', '50% 45%'],
    ],
    story: {
      t: ['54 ώρες', 'σε εικόνες'],
      p: 'Από το πρώτο pitch μέχρι την τελική παρουσίαση, οργανώσαμε κάθε στάδιο του Startup Weekend και καλύψαμε τις 54 ώρες με φωτογραφία',
      pics: [
        [D + 'techstars-startup-weekend/005-4S0A9260-scaled.webp', 'Mentoring στις ομάδες', 'Mentor δουλεύει με συμμετέχοντες μπροστά σε laptop'],
        [D + 'techstars-startup-weekend/011-4S0A10472-scaled.webp', 'Οι νικητές της διοργάνωσης', 'Οι νικητές του Startup Weekend με τις επιταγές τους στη σκηνή'],
      ],
    },
  },
  'youth-climate-action-fund': {
    service: 'Event management', city: 'Θεσσαλονίκη',
    line: 'Το Meet and Connect event<br>στο OK!Thess',
    reel: { video: D + 'ycaf/023-meet-and-connect.mp4', poster: D + 'ycaf/023-meet-and-connect-poster.webp', time: '0:32' },
    strip: 'Στιγμές της βραδιάς',
    shots: [
      [D + 'ycaf/013-audience.webp', 'Το κοινό', 'Το κοινό παρακολουθεί παρουσίαση στο Meet and Connect event', '50% 55%'],
      [D + 'ycaf/007-presentation.webp', 'Η παρουσίαση', 'Ομιλητής παρουσιάζει μπροστά στην οθόνη', '50% 45%'],
      [D + 'ycaf/015-room.webp', 'Η αίθουσα', 'Συμμετέχοντες στην αίθουσα του OK!Thess', '50% 50%'],
    ],
    story: {
      t: ['Ιδέες για', 'το κλίμα'],
      p: 'Νέοι άνθρωποι παρουσίασαν τις ιδέες τους για την πόλη και γνώρισαν ανθρώπους που μπορούν να τις στηρίξουν',
      pics: [
        [D + 'ycaf/006-speaker.webp', 'Ομιλία στο Meet and Connect', 'Ομιλία στο Meet and Connect event'],
        [D + 'ycaf/014-pitch-duo.webp', 'Pitch από τους συμμετέχοντες', 'Δύο συμμετέχοντες παρουσιάζουν την ιδέα τους'],
      ],
    },
  },
  'incareheart': {
    service: 'Event management', city: 'Θεσσαλονίκη',
    line: 'Το Open Pilot Day<br>στη Θεσσαλονίκη',
    reel: { video: D + 'incareheart/incareheart-loop.mp4', poster: D + 'incareheart/incareheart-loop-poster.jpg', time: '0:11' },
    strip: 'Στιγμές της ημέρας',
    shots: [
      [D + 'incareheart/007-audience.webp', 'Το κοινό', 'Το κοινό του Open Pilot Day στην αίθουσα', '50% 50%'],
      [D + 'incareheart/013-panel.webp', 'Το panel', 'Panel συζήτησης με ειδικούς στο Open Pilot Day', '50% 50%'],
      [D + 'incareheart/014-speech.webp', 'Η ομιλία', 'Ομιλητής στο βήμα του Open Pilot Day', '50% 35%'],
    ],
    story: {
      t: ['Μία ημέρα για', 'την καρδιά'],
      p: 'Οργανώσαμε το Open Pilot Day και την τελική συνάντηση των εταίρων, με ομιλίες, panel και παρουσιάσεις των ψηφιακών λύσεων του έργου',
      pics: [
        [D + 'incareheart/005-group-photo.webp', 'Οι εταίροι του INCAREHEART', 'Ομαδική φωτογραφία των εταίρων του INCAREHEART'],
        [D + 'incareheart/009-partner-meeting.webp', 'Η τελική συνάντηση των εταίρων', 'Οι εταίροι γύρω από το τραπέζι της συνάντησης'],
      ],
    },
  },
  'refocus': {
    service: 'Event management', city: 'Θεσσαλονίκη',
    line: 'Διεθνής συνάντηση εργασίας<br>στη Θεσσαλονίκη',
    strip: 'Στιγμές της συνάντησης',
    shots: [
      [D + 'refocus/011-audience.webp', 'Οι εταίροι', 'Οι εταίροι του REFOCUS παρακολουθούν παρουσίαση', '50% 50%'],
      [D + 'refocus/005-presentation.webp', 'Η παρουσίαση', 'Παρουσίαση εργαλείων κινητικότητας μπροστά στις οθόνες', '50% 50%'],
      [D + 'refocus/008-screens.webp', 'Τα εργαλεία', 'Οι οθόνες του κέντρου ελέγχου κινητικότητας', '50% 40%'],
    ],
    story: {
      t: ['Δύο ημέρες', 'συνεργασίας'],
      p: 'Εταίροι από όλη την Ευρώπη συναντήθηκαν στη Θεσσαλονίκη για να μοιραστούν εργαλεία και γνώση για τη βιώσιμη κινητικότητα',
      pics: [
        [D + 'refocus/012-group-photo.webp', 'Οι εταίροι του REFOCUS', 'Ομαδική φωτογραφία των εταίρων του REFOCUS'],
        [D + 'refocus/009-visit.webp', 'Η επίσκεψη μελέτης', 'Οι εταίροι στην επίσκεψη του κέντρου ελέγχου'],
      ],
    },
  },
};
