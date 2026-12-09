ik heb in dit porject een aantal keuzens gemaakt, hierbij zal ik deze toelichten:

- Docker: lijkt mij handig om te gebruiken voor de database en uberhaupt om het optestraten hier was mijn doel het dan ook om de backend en database met 1 docker command te kunnen opstarten. 
- nextjs: ik heb nog niet met een andere typescript framework gewerkt dus ik koos om gelijk in het diepen te gaan en het te proberen. daar is dit project ook perfect voor om mij zelf uit te dagen.
- swaggerapi: heb ik eens eerder mee gewerkt hierdoor het ik een account en kan ik hem nog gebruiken.

- typeOrm synchronize: true: ik heb gekozen voor synchronize: true. Hierdoor past TypeORM bij het opstarten de database automatisch aan op wat in de entities staat. Dat is handig: als ik een entity of relatie toevoeg of verander, hoef ik geen migratiebestanden te maken. Docker kan dan ook met één command alles opstarten, inclusief een werkende database.

Het nadeel is dat synchronize geen rekening houdt met bestaande data. Als ik bijvoorbeeld een kolom hernoem, verwijdert TypeORM de oude kolom met de data erin. Daarom wordt het afgeraden voor productie. Voor dit project is dat geen probleem, omdat het een MVP is met alleen testdata die ik opnieuw kan aanmaken. Als dit een echte app met echte gebruikers zou worden, zou ik overstappen op migraties, zodat elke wijziging aan de database bewust en terug te draaien is.