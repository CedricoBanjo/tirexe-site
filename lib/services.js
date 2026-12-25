// Les services de Cédric : les cartes « Expertise » de l'accueil, chacune avec sa page
// /services/<slug>. Les textes reprennent ce que le site dit déjà (expertises, secteurs,
// outils, fonctionnement) : rien d'inventé, ni chiffre, ni client, ni référence.
// Dans les textes, [mots](/adresse) devient un lien et **mots** passe en gras.
//
// exemple : un morceau de code VBA type (jamais une mission réelle), relu ligne à ligne ;
// questions : ce que se demande un décideur sur ce sujet, avec des faits vérifiables
// (limites d'Excel et d'Access, annonces de Microsoft) à tenir à jour ;
// secteurs : facultatif ; articlesLies : adresses d'articles voisins qui complètent la liste
// « Articles sur ce sujet » quand le service en a moins de 6.
//
// motsCles : bouts d'adresse d'article (sans accents) qui rattachent un article du blog
// à ce service, pour le lien « service lié » en bas de l'article.

export const SERVICES = [
  {
    slug: 'controle-donnees-excel-vba',
    etiquette: 'Contrôle & vérification',
    titreCarte: 'Algorithmes de contrôle & vérification',
    titreCourt: 'Contrôle de données',
    resumeCarte: "Conception d'algorithmes de cohérence et de conformité pour des projets à enjeux critiques. Vérification automatique de données complexes, détection d'anomalies, validation croisée multi-sources sur de grands volumes.",
    tags: ['Contrôle cohérence', 'Validation données', 'Détection anomalies', 'Conformité règles métier'],
    titre: 'Contrôle et vérification de données en VBA Excel',
    titreSeo: 'Contrôle et vérification de données en VBA Excel · Tirexe',
    description: "Algorithmes de contrôle en VBA Excel : cohérence, conformité aux règles métier, détection d'anomalies, validation croisée de sources sur de grands volumes.",
    accroche: "Je conçois des algorithmes de cohérence et de conformité pour des projets à enjeux critiques. Vos données sont vérifiées automatiquement, et les anomalies remontent d'elles-mêmes au lieu d'être cherchées à la main.",
    besoin: {
      titre: 'Quand un contrôle automatique devient nécessaire',
      intro: "Un contrôle fait à la main dépend de la vigilance de chacun. Il devient fragile dès que l'un de ces signes apparaît :",
      points: [
        "les volumes rendent la vérification à l'œil impossible ;",
        'les données arrivent de plusieurs sources (exports de logiciels métier, fichiers de partenaires, saisies) qui ne concordent pas toujours ;',
        'les mêmes vérifications se refont à chaque nouvelle livraison de données ;',
        'une erreur qui passe coûte cher : un rapport faux, une non-conformité, une décision prise sur de mauvais chiffres.',
      ],
    },
    prestations: {
      titre: 'Ce que je mets en place',
      points: [
        ['Contrôles de cohérence', 'les règles qui relient vos données entre elles (totaux, dates, références, statuts) sont vérifiées à chaque exécution.'],
        ['Validation des données', "chaque valeur est confrontée à ce qu'elle doit être (format, plage autorisée, liste de référence) avant d'être utilisée."],
        ["Détection d'anomalies", 'écarts, doublons et valeurs manquantes sont repérés et listés, avec la ligne et la source concernées.'],
        ['Conformité aux règles métier', 'vos règles, même complexes, deviennent des contrôles automatiques, appliqués de la même façon à chaque fois.'],
        ['Validation croisée multi-sources', 'deux systèmes censés dire la même chose sont rapprochés, et chaque écart est signalé.'],
      ],
    },
    apport: {
      titre: 'Ce que vous y gagnez',
      texte: "Le contrôle ne repose plus sur la mémoire d'une personne : il est écrit, reproductible et rapide à relancer. Vos équipes ne cherchent plus les erreurs, elles traitent une liste d'écarts claire. Sur de grands volumes, le contrôle porte sur toutes les lignes, et plus seulement sur un échantillon. Il peut aussi s'intégrer à un [reporting automatisé](/services/automatisation-reporting-excel), pour que les chiffres soient vérifiés avant d'être diffusés.",
    },
    secteurs: [
      ['Nucléaire et énergie', 'contrôle de conformité et vérification de données techniques critiques, sur des projets de grande envergure.'],
      ['Génie électrique et infrastructure', 'gestion de données techniques complexes et vérification de cohérence, sur des projets de longue durée.'],
      ['Finance et contrôle de gestion', 'modèles financiers complexes et reportings de gestion.'],
    ],
    outils: [
      ['VBA Excel', "macros avancées, automatisation complète, API Windows, gestion d'événements."],
      ['Power Query', 'connexions multi-sources et transformations complexes, directement dans Excel.'],
      ['Access et SQL', 'requêtes SQL depuis VBA et liaisons multi-tables, sur des bases .mdb, .accdb et .mde.'],
    ],
    exemple: {
      fichier: 'Rapprochement.bas',
      legende: "Exemple type : les références d'une source absentes de l'autre, avec leur ligne. Chaque plage est lue une seule fois, puis comparée en mémoire.",
      code: `Option Explicit

' Rapprochement : les références de la source absentes du référentiel
Public Function Absentes(ByVal source As Range, _
                         ByVal referentiel As Range) As Collection
    Dim connues As Object, valeurs As Variant
    Dim i As Long, cle As String

    Set Absentes = New Collection
    If source.Rows.Count < 2 Then Exit Function
    If referentiel.Rows.Count < 2 Then Exit Function

    Set connues = CreateObject("Scripting.Dictionary")
    connues.CompareMode = vbTextCompare   ' « ab12 » = « AB12 »

    valeurs = referentiel.Columns(1).Value2
    For i = 1 To UBound(valeurs, 1)
        If Not IsError(valeurs(i, 1)) Then
            connues(Trim$(CStr(valeurs(i, 1)))) = True
        End If
    Next i

    valeurs = source.Columns(1).Value2
    For i = 1 To UBound(valeurs, 1)
        If Not IsError(valeurs(i, 1)) Then
            cle = Trim$(CStr(valeurs(i, 1)))
            If Len(cle) > 0 And Not connues.Exists(cle) Then
                Absentes.Add "Ligne " & source.Row + i - 1 & " : " & cle
            End If
        End If
    Next i
End Function`,
    },
    questions: [
      ['Excel suffit-il pour contrôler de grands volumes ?', "Une feuille Excel contient au plus 1 048 576 lignes. Jusque-là, un contrôle écrit en VBA lit les données en mémoire et vérifie chaque ligne. Au-delà, ou quand beaucoup de fichiers se cumulent, Power Query ou une [base Access ou SQL](/services/access-sql-excel-vba) prépare les données, et Excel affiche les écarts."],
      ['VBA ou Power Query pour vérifier des données ?', "Power Query est très bon pour importer, nettoyer et rapprocher des sources. VBA prend le relais quand les règles s'enchaînent, dépendent du contexte ou doivent produire un rapport d'écarts. Les deux se combinent bien dans un même outil."],
      ['Peut-on contrôler un fichier sans le modifier ?', "Oui. Le contrôle ouvre le fichier source en lecture seule et écrit la liste des écarts dans un classeur à part. La donnée d'origine reste intacte, et le contrôle peut être relancé autant de fois que nécessaire."],
    ],
    articlesLies: ['power-query-nettoyer-et-transformer-des-donnees-en-10-minutes', 'faire-reprendre-des-macros-vba-existantes-par-ou-commencer'],
    motsCles: ['controle', 'coherence', 'fiabiliser', 'verification', 'validation', 'anomalie', 'doublon', 'conformite', 'saisie', 'erreur', 'proteger', 'securiser'],
  },
  {
    slug: 'application-excel-sur-mesure',
    etiquette: 'Outils métier',
    titreCarte: 'Applications Excel sur mesure',
    titreCourt: 'Applications Excel sur mesure',
    resumeCarte: 'Outils de suivi et de pilotage, calculs avec règles métier avancées, tarifications fournisseurs pour grands groupes, interfaces ergonomiques avec UserForms.',
    tags: ['Suivi & pilotage', 'Tarifications complexes', 'Calculs métier', 'UserForms avancés'],
    titre: 'Applications Excel sur mesure, développées en VBA',
    titreSeo: "Développement d'applications Excel VBA sur mesure · Tirexe",
    description: "Développement d'applications Excel VBA sur mesure : outils de suivi et de pilotage, tarifications complexes, calculs métier, saisie par UserForms.",
    accroche: "Quand aucun logiciel standard ne colle à vos règles, je construis l'outil dans Excel : vos calculs, vos cas particuliers, et des écrans de saisie clairs pour ceux qui l'utilisent chaque jour.",
    besoin: {
      titre: "Quand un outil sur mesure s'impose",
      intro: "Excel est souvent l'outil le plus proche du métier. Un développement sur mesure se justifie quand :",
      points: [
        "vos calculs suivent des règles qu'aucun logiciel standard ne gère : tarifs négociés, remises, exceptions ;",
        "le suivi d'une activité (projets, chantiers, commandes, ressources) est éparpillé dans des tableaux disparates ;",
        'plusieurs personnes saisissent dans le même fichier, sans garde-fou ;',
        'un calcul ou une mise en forme se refait à la main, encore et encore.',
      ],
    },
    prestations: {
      titre: 'Ce que je développe',
      points: [
        ['Suivi et pilotage', "l'avancement de vos projets, chantiers ou ressources, à jour et lisible d'un coup d'œil."],
        ['Tarifications complexes', 'grilles fournisseurs, conditions négociées, calculs à plusieurs niveaux, comme les tarifications fournisseurs de grands groupes.'],
        ['Calculs métier avancés', 'vos règles de gestion, même avancées, traduites en calculs automatiques.'],
        ['Interfaces avec UserForms', "des écrans de saisie ergonomiques qui guident l'utilisateur et limitent les erreurs."],
      ],
    },
    apport: {
      titre: 'Pourquoi rester dans Excel',
      texte: "Vos équipes connaissent déjà Excel : l'outil s'adopte vite, sans nouveau logiciel à déployer. Les données restent sous la main, dans un format que tout le monde sait ouvrir. Quand les saisies doivent être fiables, l'outil intègre ses propres [contrôles de données](/services/controle-donnees-excel-vba). Et quand le volume grandit, il peut s'appuyer sur une [base Access ou SQL](/services/access-sql-excel-vba).",
    },
    secteurs: [
      ['BTP et génie civil', "suivi de chantier, gestion des ressources et reporting d'avancement pour de grands projets de construction."],
      ['Finance et contrôle de gestion', 'tarification fournisseurs pour de grands groupes et modèles financiers complexes.'],
      ['Industrie lourde', 'outils de production et gestion de stocks.'],
      ['Tertiaire et services', 'outils de gestion et optimisation de processus bureautiques sur mesure.'],
    ],
    outils: [
      ['VBA Excel', "macros avancées, automatisation complète, API Windows, gestion d'événements."],
      ['Excel avancé', 'formules matricielles, tableaux croisés, fonctions avancées.'],
      ['UserForms', 'des interfaces de saisie et de consultation intégrées au classeur.'],
    ],
    exemple: {
      fichier: 'frmSaisie.frm',
      legende: "Exemple type : un formulaire de saisie qui n'écrit rien tant qu'une valeur est fausse, et qui montre laquelle.",
      code: `Option Explicit

' Rien n'est enregistré tant qu'une saisie est fausse
Private Sub btnValider_Click()
    If Len(Trim$(txtReference.Value)) = 0 Then
        Signaler txtReference, "La référence est obligatoire."
    ElseIf Not IsDate(txtDate.Value) Then
        Signaler txtDate, "Cette date n'est pas valide."
    ElseIf Not IsNumeric(txtQuantite.Value) Then
        Signaler txtQuantite, "La quantité doit être un nombre."
    Else
        Enregistrer
        Unload Me
    End If
End Sub

Private Sub Signaler(ByVal champ As MSForms.TextBox, _
                     ByVal texte As String)
    lblMessage.Caption = texte
    champ.SetFocus                        ' le curseur va au champ
    champ.SelStart = 0                    ' et la valeur fausse
    champ.SelLength = Len(champ.Value)    ' est sélectionnée
End Sub

Private Sub Enregistrer()
    ' une ligne de plus dans le tableau structuré « tblSuivi »
    Dim ligne As ListRow
    Set ligne = ThisWorkbook.Worksheets("Suivi") _
                .ListObjects("tblSuivi").ListRows.Add
    ligne.Range(1).Value = Trim$(txtReference.Value)
    ligne.Range(2).Value = CDate(txtDate.Value)
    ligne.Range(3).Value = CDbl(txtQuantite.Value)
End Sub`,
    },
    questions: [
      ['Faut-il installer un logiciel sur les postes ?', "Non : l'outil est un classeur Excel avec macros (.xlsm) ou un complément (.xlam). Il faut la version de bureau d'Excel, car les macros VBA ne s'exécutent pas dans Excel pour le web."],
      ['Nos postes bloquent les macros : est-ce un obstacle ?', "Pas forcément. Office bloque par défaut les macros des fichiers venus d'internet ou reçus par e-mail. En entreprise, cela se règle avec le service informatique : macros signées par un certificat reconnu, ou dossier déclaré comme emplacement approuvé."],
      ["Plusieurs personnes peuvent-elles utiliser l'outil en même temps ?", "Chacun peut avoir l'outil ouvert sur son poste. C'est la donnée partagée qui demande de la réflexion : un classeur se prête mal à plusieurs saisies simultanées. On la range alors dans une [base Access ou SQL](/services/access-sql-excel-vba), que l'outil Excel vient lire et mettre à jour."],
    ],
    motsCles: ['userform', 'tarification', 'outil', 'menu-deroulant', 'suivi', 'planning', 'gantt', 'stock', 'formulaire', 'tableaux-structures', 'plages'],
  },
  {
    slug: 'automatisation-reporting-excel',
    etiquette: 'Automatisation',
    titreCarte: 'Reporting & processus automatisés',
    titreCourt: 'Automatisation du reporting',
    resumeCarte: 'Automatisation complète des processus récurrents — reporting, consolidation multi-sources, génération de documents Word et PowerPoint, envois Outlook programmés. Zéro intervention manuelle sur les tâches répétitives.',
    tags: ['Reporting auto', 'Consolidation données', 'Génération docs', 'Outlook VBA'],
    titre: 'Automatisation de reporting et de processus Excel en VBA',
    titreSeo: 'Automatisation de reporting Excel en VBA · Tirexe',
    description: 'Reporting Excel automatisé en VBA : consolidation multi-sources, documents Word et PowerPoint générés, envois Outlook programmés, sans copier-coller.',
    accroche: "Votre reporting se prépare à la main chaque semaine ou chaque mois ? J'automatise tout le processus : collecte, consolidation, mise en forme et diffusion. Les tâches répétitives se font sans intervention manuelle.",
    besoin: {
      titre: "Les signes qu'il est temps d'automatiser",
      intro: "Un processus récurrent mérite d'être automatisé quand :",
      points: [
        'le même reporting se refait à chaque période, avec les mêmes copier-coller ;',
        "les chiffres viennent de plusieurs fichiers, sites ou logiciels qu'il faut rapprocher à la main ;",
        "la production du rapport repose sur une seule personne, et tout s'arrête quand elle est absente ;",
        'une erreur de copier-coller suffit à fausser un tableau de bord.',
      ],
    },
    prestations: {
      titre: "Ce que j'automatise",
      points: [
        ['Le reporting', "tableaux de bord et indicateurs mis à jour en une action, au lieu d'être reconstruits à la main."],
        ['La consolidation', 'les données de plusieurs fichiers, sites ou logiciels réunies et rapprochées automatiquement.'],
        ['La génération de documents', 'rapports Word et présentations PowerPoint produits directement depuis Excel.'],
        ['La diffusion', 'envois Outlook programmés : les bons fichiers aux bons destinataires.'],
      ],
    },
    apport: {
      titre: 'Ce que ça change',
      texte: "Le reporting ne dépend plus d'une personne ni d'une série de manipulations fragiles : il suit toujours les mêmes étapes, dans le même ordre. Vos équipes passent leur temps à analyser les chiffres plutôt qu'à les recopier. Et puisque les données sont rapprochées par un programme, on peut y ajouter des [contrôles automatiques](/services/controle-donnees-excel-vba) avant chaque diffusion.",
    },
    secteurs: [
      ['Finance et contrôle de gestion', 'reportings de gestion automatisés et modèles financiers.'],
      ['BTP et génie civil', "reporting d'avancement pour de grands projets de construction."],
      ['Industrie lourde', 'traitement de données issues de systèmes industriels.'],
      ['Tertiaire et services', 'automatisation administrative et optimisation de processus bureautiques.'],
    ],
    outils: [
      ['VBA Excel', 'macros avancées et automatisation complète des tâches répétitives.'],
      ['Power Query', 'connexions multi-sources et transformations complexes, directement dans Excel.'],
      ['Word et PowerPoint', 'génération automatique de documents et de présentations depuis Excel.'],
      ['Outlook VBA', "automatisation d'envois, gestion d'agenda, traitement de messagerie."],
    ],
    exemple: {
      fichier: 'ExportRapports.bas',
      legende: "Exemple type : le même rapport décliné pour chaque site, en PDF, en une action. La liste des sites et le dossier de sortie se règlent dans le classeur, pas dans le code.",
      code: `Option Explicit

' Un rapport PDF par site : choisir le site, recalculer, exporter
Public Sub ExporterParSite()
    Dim rapport As Worksheet, sites As Range, site As Range
    Dim dossier As String

    With ThisWorkbook
        Set rapport = .Worksheets("Rapport")
        Set sites = .Worksheets("Réglages").ListObjects("tblSites") _
                    .ListColumns("Site").DataBodyRange
        dossier = .Worksheets("Réglages").Range("DossierSortie").Value
    End With

    On Error GoTo Fin
    Application.ScreenUpdating = False
    For Each site In sites
        rapport.Range("B2").Value = site.Value   ' les formules suivent
        Application.Calculate
        rapport.ExportAsFixedFormat Type:=xlTypePDF, _
            Filename:=dossier & "\\Rapport " & site.Value & " " & _
                      Format$(Date, "yyyy-mm") & ".pdf"
    Next site

Fin:
    Application.ScreenUpdating = True
    If Err.Number <> 0 Then
        MsgBox "Export interrompu : " & Err.Description, vbExclamation
    End If
End Sub`,
    },
    questions: [
      ['VBA, Power Query ou Power BI pour un reporting ?', "Power Query collecte et transforme les données. Power BI sert à publier des tableaux de bord interactifs. VBA pilote ce qui se passe autour : mettre en page, produire un PDF, un document Word ou une présentation PowerPoint, envoyer les e-mails. Pour un reporting qui sort d'Excel, Power Query et VBA vont bien ensemble."],
      ['Les envois automatiques marchent-ils avec le nouvel Outlook ?', "Pas avec des macros : le nouvel Outlook pour Windows ne prend pas en charge VBA. Les envois depuis Excel passent par l'Outlook classique, que Microsoft a annoncé en décembre 2026 maintenir au moins jusqu'en 2035."],
      ['Un reporting peut-il se lancer tout seul ?', "Oui, sur un poste allumé avec une session ouverte : le Planificateur de tâches de Windows ouvre le classeur à l'heure dite, la macro fait son travail, puis referme. Sinon, un bouton suffit : la mise à jour tient en une action."],
    ],
    motsCles: ['reporting', 'rapport', 'consolidation', 'automatis', 'outlook', 'email', 'word', 'powerpoint', 'tableau-de-bord', 'indicateur', 'kpi', 'import', 'csv', 'power-query', 'fusionner', 'graphique', 'tableaux-croises', 'tableaux-de-bord', 'performance'],
  },
  {
    slug: 'access-sql-excel-vba',
    etiquette: 'Données',
    titreCarte: 'Bases de données & interopérabilité',
    titreCourt: 'Access et SQL',
    resumeCarte: 'Bases Access (.MDB, .ACCDB, .MDE), requêtes SQL depuis Excel, migrations et transformations entre logiciels métier, traitement de sources hétérogènes.',
    tags: ['Access multi-formats', 'SQL / VBA', 'Migration données', 'Sources hétérogènes'],
    titre: 'Bases Access, SQL et migration de données avec Excel',
    titreSeo: 'Access, SQL et migration de données avec Excel VBA · Tirexe',
    description: 'Bases Access (.mdb, .accdb, .mde), requêtes SQL depuis Excel VBA, migrations entre logiciels métier et sources hétérogènes. En régie, PACA ou à distance.',
    accroche: 'Quand Excel ne suffit plus à stocker vos données, ou quand vos logiciels ne se parlent pas, je fais le lien : bases Access, requêtes SQL depuis Excel, migrations et transformations entre logiciels métier.',
    besoin: {
      titre: 'Les situations typiques',
      intro: 'Ce besoin apparaît souvent quand :',
      points: [
        'un classeur Excel sert de base de données et devient lourd, lent et fragile ;',
        'une base Access ancienne (.mdb, .mde) tourne encore et doit évoluer ;',
        "les données passent d'un logiciel métier à un autre au prix de retraitements manuels ;",
        'les sources sont hétérogènes : exports, fichiers et bases de formats différents.',
      ],
    },
    prestations: {
      titre: 'Ce que je fais',
      points: [
        ['Bases Access multi-formats', 'des bases .mdb, .accdb et .mde, avec des liaisons entre tables.'],
        ['SQL depuis Excel et VBA', "Excel interroge directement la base par des requêtes SQL, au lieu d'empiler des copies de données."],
        ['Migration de données', 'migrations et transformations entre logiciels métier, sans ressaisie.'],
        ['Sources hétérogènes', 'fichiers, exports et bases de formats différents, traités dans un même flux.'],
      ],
    },
    apport: {
      titre: 'Excel et Access, chacun son rôle',
      texte: "Excel est fait pour calculer, analyser et présenter. Une base Access ou SQL garde les données à un seul endroit, propres et partagées. En reliant les deux, vos équipes gardent les classeurs qu'elles connaissent, branchés sur des données fiables. C'est aussi le socle des [applications Excel sur mesure](/services/application-excel-sur-mesure) et du [reporting automatisé](/services/automatisation-reporting-excel) quand les volumes grandissent.",
    },
    secteurs: [
      ['Industrie lourde', 'traitement de données issues de systèmes industriels.'],
      ['Génie électrique et infrastructure', 'gestion de données techniques complexes.'],
      ['Nucléaire et énergie', 'vérification de données techniques critiques.'],
    ],
    outils: [
      ['Access et SQL', 'bases .mdb, .accdb et .mde, requêtes SQL depuis VBA, liaisons multi-tables.'],
      ['VBA Excel', 'macros avancées et automatisation complète.'],
      ['Power Query', 'connexions multi-sources et transformations complexes.'],
    ],
    exemple: {
      fichier: 'ChargementBase.bas',
      legende: "Exemple type : Excel interroge la base par une requête paramétrée. Seules les lignes utiles arrivent dans la feuille, et la date ne se mélange jamais au texte SQL.",
      code: `Option Explicit

Private Const CHEMIN_BASE As String = "\\\\serveur\\donnees\\gestion.accdb"

' Les commandes depuis une date, lues directement dans la base
Public Sub ChargerCommandes(ByVal depuis As Date)
    Const adDate As Long = 7, adParamInput As Long = 1
    Dim connexion As Object, commande As Object, lignes As Object

    Set connexion = CreateObject("ADODB.Connection")
    connexion.Open "Provider=Microsoft.ACE.OLEDB.16.0;" & _
                   "Data Source=" & CHEMIN_BASE

    Set commande = CreateObject("ADODB.Command")
    Set commande.ActiveConnection = connexion
    commande.CommandText = _
        "SELECT Reference, DateCommande, Montant FROM Commandes " & _
        "WHERE DateCommande >= ? ORDER BY DateCommande"
    commande.Parameters.Append _
        commande.CreateParameter("depuis", adDate, adParamInput, , depuis)

    Set lignes = commande.Execute
    With ThisWorkbook.Worksheets("Commandes")
        .Range("A2:C" & .Rows.Count).ClearContents
        .Range("A2").CopyFromRecordset lignes
    End With

    lignes.Close
    connexion.Close
End Sub`,
    },
    questions: [
      ["Quand passer d'Excel à Access ?", "Quand plusieurs personnes doivent saisir en même temps, quand les mêmes informations sont recopiées d'un onglet à l'autre, ou quand le classeur devient lourd au point de ralentir. Excel reste alors l'outil d'analyse, branché sur la base."],
      ['Access ou SQL Server ?', "Une base Access tient dans un seul fichier, limité à 2 Go, et convient à une équipe. SQL Server s'impose pour de gros volumes, beaucoup d'utilisateurs ou des exigences de sécurité plus fortes. Dans les deux cas, Excel peut interroger la base en SQL depuis VBA."],
      ['Peut-on garder une ancienne base .mdb ou .mde ?', "Souvent, oui : les versions actuelles d'Access ouvrent encore les bases .mdb d'Access 2000 à 2003. Deux points à vérifier : l'ancien pilote Jet n'existe pas en 64 bits, donc le code VBA qui l'appelle doit passer au pilote ACE ; et un fichier .mde est verrouillé, il faut retrouver le .mdb d'origine pour le faire évoluer."],
    ],
    articlesLies: ['controle-de-coherence-des-donnees-excel', 'les-dictionnaires-vba-scriptingdictionary-pour-la-performance', 'fusionner-des-tables-avec-power-query-guide-pas-a-pas', 'faire-reprendre-des-macros-vba-existantes-par-ou-commencer', 'automatiser-limport-de-fichiers-csv-avec-power-query'],
    motsCles: ['access', 'sql', 'base-de-donnees', 'requete', 'migration'],
  },
  {
    slug: 'reprise-macros-vba',
    etiquette: 'Reprise & maintenance',
    titreCarte: 'Reprise de macros existantes',
    titreCourt: 'Reprise de macros VBA',
    resumeCarte: "Un fichier qui plante, une macro devenue lente, un auteur parti ? Je relis le code existant, je le corrige et je le fais évoluer, sans tout reconstruire quand ce n'est pas nécessaire.",
    tags: ['Lecture du code', 'Correction', 'Accélération', 'Passage en 64 bits', 'Évolution'],
    titre: 'Reprise et maintenance de macros VBA existantes',
    titreSeo: 'Reprise et maintenance de macros VBA Excel · Tirexe',
    description: 'Macro Excel qui plante, trop lente ou sans auteur ? Lecture du code VBA, correction, accélération, passage en 64 bits, évolution. PACA ou à distance.',
    accroche: "Vos macros tournent depuis des années, mais plus personne n'ose y toucher. Je relis le code, je corrige ce qui bloque et je le fais évoluer, en gardant ce qui fonctionne.",
    besoin: {
      titre: 'Quand faire reprendre un fichier',
      intro: "Un fichier critique devient un risque dès que l'un de ces cas se présente :",
      points: [
        "la personne qui a écrit les macros est partie, et le code n'a pas de documentation ;",
        "une erreur apparaît depuis un changement de poste ou de version d'Office ;",
        'un traitement qui prenait quelques secondes dure maintenant plusieurs minutes ;',
        'une règle métier a changé, et le code ne suit plus.',
      ],
    },
    prestations: {
      titre: 'Ce que je fais sur votre code',
      points: [
        ['Lecture du code existant', "ce que font les macros, ce qu'elles lisent, ce qu'elles modifient et ce dont elles dépendent, avant de changer quoi que ce soit."],
        ['Correction des erreurs', "la cause est traitée, au lieu d'être masquée par un « On Error Resume Next »."],
        ['Accélération', 'lecture et écriture par blocs en mémoire, recalculs maîtrisés, boucles inutiles supprimées.'],
        ['Compatibilité', "passage d'Office 32 bits à 64 bits, références manquantes, composants que Microsoft retire, comme VBScript."],
        ['Évolution', 'nouvelles règles, nouveaux formats de fichiers, nouveaux contrôles, sans casser ce qui marche.'],
      ],
    },
    apport: {
      titre: 'Reprendre ou réécrire ?',
      texte: "Réécrire n'est pas toujours la bonne réponse : un code ancien contient souvent des règles métier que personne n'a notées ailleurs. Mieux vaut partir de l'existant, garder ce qui fonctionne et ne réécrire que ce qui bloque. Quand la structure elle-même est en cause, par exemple un classeur qui sert de base de données, on peut passer à une [base Access ou SQL](/services/access-sql-excel-vba) ou à une [application sur mesure](/services/application-excel-sur-mesure). Et pour que les erreurs ne reviennent pas, on ajoute des [contrôles automatiques](/services/controle-donnees-excel-vba).",
    },
    outils: [
      ['VBA Excel', "macros avancées, API Windows, gestion d'événements."],
      ['Access et SQL', 'bases .mdb, .accdb et .mde reliées au classeur.'],
      ['Power Query', "pour remplacer certaines macros d'import par une requête plus simple à maintenir."],
      ['Word, PowerPoint et Outlook', 'macros qui pilotent les autres logiciels Office depuis Excel.'],
    ],
    exemple: {
      fichier: 'CalculMontants.bas',
      legende: "Exemple type : le même calcul, sans aller-retour avec la feuille à chaque ligne. C'est la première cause de lenteur à chercher dans une macro.",
      code: `Option Explicit

' Avant : à chaque ligne, deux lectures et une écriture dans la feuille
'     Cells(i, "E").Value = Cells(i, "C").Value * Cells(i, "D").Value

' Après : une lecture, le calcul en mémoire, une écriture
Public Sub CalculerMontants()
    Dim feuille As Worksheet, derniere As Long, i As Long
    Dim donnees As Variant, montants() As Variant

    Set feuille = ThisWorkbook.Worksheets("Lignes")
    derniere = feuille.Cells(feuille.Rows.Count, "C").End(xlUp).Row
    If derniere < 2 Then Exit Sub

    donnees = feuille.Range("C2:D" & derniere).Value2
    ReDim montants(1 To UBound(donnees, 1), 1 To 1)

    For i = 1 To UBound(donnees, 1)
        If IsNumeric(donnees(i, 1)) And IsNumeric(donnees(i, 2)) Then
            montants(i, 1) = donnees(i, 1) * donnees(i, 2)
        End If
    Next i

    feuille.Range("E2").Resize(UBound(montants, 1), 1).Value2 = montants
End Sub`,
    },
    questions: [
      ["Peut-on reprendre un fichier dont l'auteur est parti ?", "Oui. Le code est dans le fichier : il se lit, même sans son auteur. Pensez seulement à récupérer le mot de passe du projet VBA s'il y en a un, et les fichiers ou bases auxquels les macros se connectent."],
      ['Nos macros marcheront-elles avec Office 64 bits ?', "Les macros simples, oui. Celles qui appellent l'API Windows doivent être adaptées (mot clé PtrSafe, type LongPtr), et certains composants ActiveX 32 bits n'existent pas en 64 bits. Cela se vérifie en lisant le code, avant la migration."],
      ['VBScript disparaît de Windows : sommes-nous concernés ?', "Peut-être. Microsoft prévoit de désactiver VBScript par défaut dans la version annuelle de Windows 11 attendue en 2027. Sont touchées les macros qui lancent un fichier .vbs et, avec les anciennes versions d'Office, celles qui utilisent les expressions régulières (VBScript.RegExp). Les versions récentes de Microsoft 365 les intègrent directement dans VBA."],
    ],
    articlesLies: ['fiabiliser-un-fichier-excel-critique-la-methode-pas-a-pas', 'les-dictionnaires-vba-scriptingdictionary-pour-la-performance', 'vba-excel-lire-et-ecrire-dans-une-base-access-depuis-une-macro'],
    motsCles: ['reprendre', 'reprise', 'maintenance', '64-bits', 'ptrsafe', 'deboguer', 'debogage', 'optimiser-une-macro', 'accelerer', 'vbscript'],
  },
]

export function getService(slug) {
  return SERVICES.find(s => s.slug === slug) || null
}

// Le service d'un article : celui de son en-tête (champ facultatif « service », écrit par
// le robot du blog), sinon le plus proche d'après son adresse. Les tutoriels de formules,
// qui ne parlent d'aucun service en particulier, renvoient vers les applications sur mesure.
export function serviceDeLArticle(article) {
  const choisi = article.service && getService(article.service)
  if (choisi) return choisi
  const adresse = article.slug || ''
  let meilleur = null
  let meilleurScore = 0
  for (const service of SERVICES) {
    const score = service.motsCles.filter(m => adresse.includes(m)).length
    if (score > meilleurScore) { meilleur = service; meilleurScore = score }
  }
  return meilleur || getService('application-excel-sur-mesure')
}
