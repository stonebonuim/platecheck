openapi: 3.0.3
info:
  title: Restaurant Tracker API (PlateCheck)
  description: >-
    API voor het bijhouden van restaurants, individuele statussen in `intresserestaurant`
    (`wil_nog_heen` / `geweest`), bezoeken op een datum en één optionele rating per bezoek (`0..1`).

    **Ontwerpkeuzes (MVP):**
    - Geen authenticatie/login in deze versie: acties worden uitgevoerd op basis van `gebruiker_id`.
    - Veldnamen in de API sluiten direct aan op `datamodelv2.png` (met tabelnaam `intresserestaurant` voor `gebruiker_restaurants`).
    - Elke `(gebruiker_id, restaurant_id)`-combinatie heeft maximaal 1 statusrij (`UNIQUE(gebruiker_id, restaurant_id)`).
    - Het vastleggen van een bezoek (`POST /visits`) zet of werkt de status van die gebruiker voor dat restaurant automatisch bij naar `geweest` (een bestaande `persoonlijke_notitie` blijft behouden).
    - Elk bezoek heeft maximaal 1 rating (`UNIQUE(bezoek_id)`). Verwijderen van een bezoek verwijdert ook de bijbehorende rating (`CASCADE`).
    - Lege strings in optionele velden worden opgeslagen als `null`.
  version: 1.0.0

servers:
  - url: http://localhost:3000/api/v1
    description: Lokale ontwikkelserver

paths:
  /health:
    get:
      summary: Controleer server- en databaseverbinding
      tags:
        - System
      responses:
        '200':
          description: Backend en SQLite-database zijn bereikbaar
          content:
            application/json:
              schema:
                type: object
                required: [ok, database, timestamp]
                properties:
                  ok:
                    type: boolean
                    example: true
                  database:
                    type: string
                    example: connected
                  timestamp:
                    type: string
                    format: date-time
                    example: '2026-11-29T20:25:00Z'
        '500':
          $ref: '#/components/responses/InternalServerError'

  /users:
    get:
      summary: Haal alle gebruikers op
      tags:
        - Users
      parameters:
        - $ref: '#/components/parameters/LimitParam'
        - $ref: '#/components/parameters/OffsetParam'
      responses:
        '200':
          description: Lijst met gebruikers (gesorteerd op naam)
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/User'
        '400':
          $ref: '#/components/responses/BadRequest'
        '500':
          $ref: '#/components/responses/InternalServerError'
    post:
      summary: Maak een nieuwe gebruiker aan
      tags:
        - Users
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/UserInput'
      responses:
        '201':
          description: Gebruiker aangemaakt
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
        '400':
          $ref: '#/components/responses/BadRequest'
        '500':
          $ref: '#/components/responses/InternalServerError'

  /users/{userId}:
    get:
      summary: Haal één gebruiker op
      tags:
        - Users
      parameters:
        - $ref: '#/components/parameters/UserIdParam'
      responses:
        '200':
          description: Gebruikersgegevens
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
        '400':
          $ref: '#/components/responses/BadRequest'
        '404':
          $ref: '#/components/responses/NotFound'
        '500':
          $ref: '#/components/responses/InternalServerError'
    patch:
      summary: Werk een gebruiker bij
      tags:
        - Users
      parameters:
        - $ref: '#/components/parameters/UserIdParam'
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/UserUpdateInput'
      responses:
        '200':
          description: Gebruiker bijgewerkt
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/User'
        '400':
          $ref: '#/components/responses/BadRequest'
        '404':
          $ref: '#/components/responses/NotFound'
        '500':
          $ref: '#/components/responses/InternalServerError'
    delete:
      summary: Verwijder een gebruiker (inclusief intresserestaurant, bezoeken en ratings)
      tags:
        - Users
      parameters:
        - $ref: '#/components/parameters/UserIdParam'
      responses:
        '204':
          description: Gebruiker verwijderd
        '400':
          $ref: '#/components/responses/BadRequest'
        '404':
          $ref: '#/components/responses/NotFound'
        '500':
          $ref: '#/components/responses/InternalServerError'

  /users/{userId}/restaurants:
    get:
      summary: Haal restaurants met individuele status op voor een gebruiker (`intresserestaurant`)
      tags:
        - IntresseRestaurant
      parameters:
        - $ref: '#/components/parameters/UserIdParam'
        - name: status
          in: query
          required: false
          description: Filter op status (`wil_nog_heen` of `geweest`)
          schema:
            $ref: '#/components/schemas/VisitStatus'
      responses:
        '200':
          description: Lijst met statuskoppelingen inclusief restaurantgegevens
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/IntresseRestaurant'
        '400':
          $ref: '#/components/responses/BadRequest'
        '404':
          $ref: '#/components/responses/NotFound'
        '500':
          $ref: '#/components/responses/InternalServerError'

  /users/{userId}/restaurants/{restaurantId}/status:
    put:
      summary: Zet of wijzig de individuele status van een gebruiker voor een restaurant (upsert)
      tags:
        - IntresseRestaurant
      parameters:
        - $ref: '#/components/parameters/UserIdParam'
        - $ref: '#/components/parameters/RestaurantIdParam'
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/IntresseRestaurantStatusInput'
      responses:
        '200':
          description: Bestaande status bijgewerkt
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/IntresseRestaurant'
        '201':
          description: Nieuwe status aangemaakt
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/IntresseRestaurant'
        '400':
          $ref: '#/components/responses/BadRequest'
        '404':
          $ref: '#/components/responses/NotFound'
        '500':
          $ref: '#/components/responses/InternalServerError'
    delete:
      summary: Verwijder de restaurantstatus van een gebruiker
      tags:
        - IntresseRestaurant
      parameters:
        - $ref: '#/components/parameters/UserIdParam'
        - $ref: '#/components/parameters/RestaurantIdParam'
      responses:
        '204':
          description: Statuskoppeling verwijderd
        '400':
          $ref: '#/components/responses/BadRequest'
        '404':
          $ref: '#/components/responses/NotFound'
        '500':
          $ref: '#/components/responses/InternalServerError'

  /restaurants:
    get:
      summary: Haal alle restaurants op (optioneel filteren en pagineren)
      tags:
        - Restaurants
      parameters:
        - name: search
          in: query
          required: false
          description: Zoek op restaurantnaam of stad (case-insensitive)
          schema:
            type: string
            minLength: 1
            example: ramen
        - name: stad
          in: query
          required: false
          description: Filter exact op stad (case-insensitive)
          schema:
            type: string
            minLength: 1
            example: Arnhem
        - $ref: '#/components/parameters/LimitParam'
        - $ref: '#/components/parameters/OffsetParam'
      responses:
        '200':
          description: Lijst met restaurants (inclusief bezoekersaantal en gemiddelde score)
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/Restaurant'
        '400':
          $ref: '#/components/responses/BadRequest'
        '500':
          $ref: '#/components/responses/InternalServerError'
    post:
      summary: Leg een nieuw restaurant vast
      tags:
        - Restaurants
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/RestaurantInput'
      responses:
        '201':
          description: Restaurant aangemaakt
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Restaurant'
        '400':
          $ref: '#/components/responses/BadRequest'
        '409':
          $ref: '#/components/responses/Conflict'
        '500':
          $ref: '#/components/responses/InternalServerError'

  /restaurants/{restaurantId}:
    get:
      summary: Haal één restaurant op
      tags:
        - Restaurants
      parameters:
        - $ref: '#/components/parameters/RestaurantIdParam'
      responses:
        '200':
          description: Restaurantgegevens
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Restaurant'
        '400':
          $ref: '#/components/responses/BadRequest'
        '404':
          $ref: '#/components/responses/NotFound'
        '500':
          $ref: '#/components/responses/InternalServerError'
    patch:
      summary: Werk restaurantgegevens bij
      tags:
        - Restaurants
      parameters:
        - $ref: '#/components/parameters/RestaurantIdParam'
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/RestaurantUpdateInput'
      responses:
        '200':
          description: Restaurant bijgewerkt
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Restaurant'
        '400':
          $ref: '#/components/responses/BadRequest'
        '404':
          $ref: '#/components/responses/NotFound'
        '409':
          $ref: '#/components/responses/Conflict'
        '500':
          $ref: '#/components/responses/InternalServerError'
    delete:
      summary: Verwijder een restaurant (inclusief intresserestaurant, bezoeken en ratings)
      tags:
        - Restaurants
      parameters:
        - $ref: '#/components/parameters/RestaurantIdParam'
      responses:
        '204':
          description: Restaurant verwijderd
        '400':
          $ref: '#/components/responses/BadRequest'
        '404':
          $ref: '#/components/responses/NotFound'
        '500':
          $ref: '#/components/responses/InternalServerError'

  /restaurants/{restaurantId}/ratings:
    get:
      summary: Haal alle ratings van een restaurant op (nieuwste bezoek eerst)
      tags:
        - Ratings
      parameters:
        - $ref: '#/components/parameters/RestaurantIdParam'
        - $ref: '#/components/parameters/LimitParam'
        - $ref: '#/components/parameters/OffsetParam'
      responses:
        '200':
          description: Lijst met ratings bij bezoeken aan dit restaurant
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/RestaurantRating'
        '400':
          $ref: '#/components/responses/BadRequest'
        '404':
          $ref: '#/components/responses/NotFound'
        '500':
          $ref: '#/components/responses/InternalServerError'

  /visits:
    get:
      summary: Haal bezoeken op (optioneel gefilterd op gebruiker of restaurant, nieuwste eerst)
      tags:
        - Visits
      parameters:
        - name: gebruiker_id
          in: query
          required: false
          schema:
            type: integer
            minimum: 1
            example: 1
        - name: restaurant_id
          in: query
          required: false
          schema:
            type: integer
            minimum: 1
            example: 2
        - $ref: '#/components/parameters/LimitParam'
        - $ref: '#/components/parameters/OffsetParam'
      responses:
        '200':
          description: Lijst met bezoeken inclusief basisinfo van gebruiker, restaurant en eventuele rating
          content:
            application/json:
              schema:
                type: array
                items:
                  $ref: '#/components/schemas/Visit'
        '400':
          $ref: '#/components/responses/BadRequest'
        '500':
          $ref: '#/components/responses/InternalServerError'
    post:
      summary: Leg een nieuw bezoek vast en zet gebruikersstatus op `geweest`
      tags:
        - Visits
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/VisitInput'
      responses:
        '201':
          description: Bezoek vastgelegd
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Visit'
        '400':
          $ref: '#/components/responses/BadRequest'
        '404':
          $ref: '#/components/responses/NotFound'
        '500':
          $ref: '#/components/responses/InternalServerError'

  /visits/{visitId}:
    get:
      summary: Haal één bezoek op
      tags:
        - Visits
      parameters:
        - $ref: '#/components/parameters/VisitIdParam'
      responses:
        '200':
          description: Bezoekgegevens
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Visit'
        '400':
          $ref: '#/components/responses/BadRequest'
        '404':
          $ref: '#/components/responses/NotFound'
        '500':
          $ref: '#/components/responses/InternalServerError'
    patch:
      summary: Werk datum of notitie van een bezoek bij
      tags:
        - Visits
      parameters:
        - $ref: '#/components/parameters/VisitIdParam'
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/VisitUpdateInput'
      responses:
        '200':
          description: Bezoek bijgewerkt
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Visit'
        '400':
          $ref: '#/components/responses/BadRequest'
        '404':
          $ref: '#/components/responses/NotFound'
        '500':
          $ref: '#/components/responses/InternalServerError'
    delete:
      summary: Verwijder een bezoek en de bijbehorende rating
      tags:
        - Visits
      parameters:
        - $ref: '#/components/parameters/VisitIdParam'
      responses:
        '204':
          description: Bezoek verwijderd
        '400':
          $ref: '#/components/responses/BadRequest'
        '404':
          $ref: '#/components/responses/NotFound'
        '500':
          $ref: '#/components/responses/InternalServerError'

  /visits/{visitId}/rating:
    get:
      summary: Haal de rating (`0..1`) bij een bezoek op
      tags:
        - Ratings
      parameters:
        - $ref: '#/components/parameters/VisitIdParam'
      responses:
        '200':
          description: Rating voor dit bezoek
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Rating'
        '400':
          $ref: '#/components/responses/BadRequest'
        '404':
          $ref: '#/components/responses/NotFound'
        '500':
          $ref: '#/components/responses/InternalServerError'
    put:
      summary: Sla de rating op voor een bezoek of werk deze bij (upsert)
      tags:
        - Ratings
      parameters:
        - $ref: '#/components/parameters/VisitIdParam'
      requestBody:
        required: true
        content:
          application/json:
            schema:
              $ref: '#/components/schemas/RatingInput'
      responses:
        '200':
          description: Bestaande rating bijgewerkt
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Rating'
        '201':
          description: Rating aangemaakt
          content:
            application/json:
              schema:
                $ref: '#/components/schemas/Rating'
        '400':
          $ref: '#/components/responses/BadRequest'
        '404':
          $ref: '#/components/responses/NotFound'
        '500':
          $ref: '#/components/responses/InternalServerError'
    delete:
      summary: Verwijder de rating van een bezoek
      tags:
        - Ratings
      parameters:
        - $ref: '#/components/parameters/VisitIdParam'
      responses:
        '204':
          description: Rating verwijderd
        '400':
          $ref: '#/components/responses/BadRequest'
        '404':
          $ref: '#/components/responses/NotFound'
        '500':
          $ref: '#/components/responses/InternalServerError'

components:
  parameters:
    UserIdParam:
      name: userId
      in: path
      required: true
      schema:
        type: integer
        minimum: 1
        example: 1
    RestaurantIdParam:
      name: restaurantId
      in: path
      required: true
      schema:
        type: integer
        minimum: 1
        example: 2
    VisitIdParam:
      name: visitId
      in: path
      required: true
      schema:
        type: integer
        minimum: 1
        example: 10
    LimitParam:
      name: limit
      in: query
      required: false
      description: Maximaal aantal resultaten per pagina
      schema:
        type: integer
        minimum: 1
        maximum: 100
        default: 50
        example: 50
    OffsetParam:
      name: offset
      in: query
      required: false
      description: Aantal resultaten om over te slaan
      schema:
        type: integer
        minimum: 0
        default: 0
        example: 0

  schemas:
    VisitStatus:
      type: string
      enum: [wil_nog_heen, geweest]
      example: wil_nog_heen

    Error:
      type: object
      required:
        - statusCode
        - error
        - message
        - timestamp
      properties:
        statusCode:
          type: integer
          readOnly: true
          example: 400
        error:
          type: string
          readOnly: true
          example: Bad Request
        message:
          type: string
          readOnly: true
          example: Ongeldige invoer.
        details:
          type: array
          readOnly: true
          nullable: true
          items:
            type: string
          example:
            - "naam mag niet leeg zijn"
        timestamp:
          type: string
          format: date-time
          readOnly: true
          example: '2026-11-29T20:25:00Z'

    UserInput:
      type: object
      required:
        - naam
      properties:
        naam:
          type: string
          minLength: 1
          maxLength: 100
          example: Sam

    UserUpdateInput:
      type: object
      minProperties: 1
      properties:
        naam:
          type: string
          minLength: 1
          maxLength: 100
          example: Sam de Vries

    UserSummary:
      type: object
      required:
        - gebruiker_id
        - naam
      properties:
        gebruiker_id:
          type: integer
          readOnly: true
          example: 1
        naam:
          type: string
          example: Sam

    User:
      allOf:
        - $ref: '#/components/schemas/UserInput'
        - type: object
          required:
            - gebruiker_id
            - aangemaakt_op
            - bijgewerkt_op
          properties:
            gebruiker_id:
              type: integer
              readOnly: true
              example: 1
            aangemaakt_op:
              type: string
              format: date-time
              readOnly: true
              example: '2026-11-29T19:00:00Z'
            bijgewerkt_op:
              type: string
              format: date-time
              readOnly: true
              example: '2026-11-29T20:10:00Z'

    RestaurantInput:
      type: object
      required:
        - naam
      properties:
        naam:
          type: string
          minLength: 1
          maxLength: 150
          example: Ramen Plaza
        notitie:
          type: string
          nullable: true
          description: Algemene beschrijving of tip over het restaurant
          example: De tonkotsu ramen is een aanrader
        stad:
          type: string
          minLength: 1
          maxLength: 100
          nullable: true
          example: Arnhem
        adres:
          type: string
          minLength: 1
          maxLength: 200
          nullable: true
          example: Kerkstraat 12

    RestaurantUpdateInput:
      type: object
      minProperties: 1
      properties:
        naam:
          type: string
          minLength: 1
          maxLength: 150
          example: Ramen Plaza Arnhem
        notitie:
          type: string
          nullable: true
          example: Reserveren aanbevolen in het weekend
        stad:
          type: string
          minLength: 1
          maxLength: 100
          nullable: true
          example: Arnhem
        adres:
          type: string
          minLength: 1
          maxLength: 200
          nullable: true
          example: Kerkstraat 12

    RestaurantSummary:
      type: object
      required:
        - restaurant_id
        - naam
      properties:
        restaurant_id:
          type: integer
          readOnly: true
          example: 2
        naam:
          type: string
          example: Ramen Plaza
        stad:
          type: string
          nullable: true
          example: Arnhem
        adres:
          type: string
          nullable: true
          example: Kerkstraat 12

    Restaurant:
      allOf:
        - $ref: '#/components/schemas/RestaurantInput'
        - type: object
          required:
            - restaurant_id
            - bezoek_aantal
            - gemiddelde_score
            - aangemaakt_op
            - bijgewerkt_op
          properties:
            restaurant_id:
              type: integer
              readOnly: true
              example: 2
            bezoek_aantal:
              type: integer
              readOnly: true
              example: 3
            gemiddelde_score:
              type: number
              format: float
              nullable: true
              readOnly: true
              example: 4.5
            aangemaakt_op:
              type: string
              format: date-time
              readOnly: true
              example: '2026-11-29T19:05:00Z'
            bijgewerkt_op:
              type: string
              format: date-time
              readOnly: true
              example: '2026-11-29T20:10:00Z'

    IntresseRestaurantStatusInput:
      type: object
      required:
        - status
      properties:
        status:
          $ref: '#/components/schemas/VisitStatus'
        persoonlijke_notitie:
          type: string
          nullable: true
          example: Samen met Kim heen

    IntresseRestaurant:
      allOf:
        - $ref: '#/components/schemas/IntresseRestaurantStatusInput'
        - type: object
          required:
            - intresserestaurant_id
            - gebruiker_id
            - restaurant_id
            - restaurant
            - aangemaakt_op
            - bijgewerkt_op
          properties:
            intresserestaurant_id:
              type: integer
              readOnly: true
              example: 5
            gebruiker_id:
              type: integer
              readOnly: true
              example: 1
            restaurant_id:
              type: integer
              readOnly: true
              example: 2
            restaurant:
              $ref: '#/components/schemas/RestaurantSummary'
            aangemaakt_op:
              type: string
              format: date-time
              readOnly: true
              example: '2026-11-29T19:08:00Z'
            bijgewerkt_op:
              type: string
              format: date-time
              readOnly: true
              example: '2026-11-29T20:10:00Z'

    VisitInput:
      type: object
      required:
        - gebruiker_id
        - restaurant_id
        - datum
      properties:
        gebruiker_id:
          type: integer
          minimum: 1
          example: 1
        restaurant_id:
          type: integer
          minimum: 1
          example: 2
        datum:
          type: string
          format: date
          description: Datum van bezoek (`YYYY-MM-DD`, niet in de toekomst)
          example: '2026-11-20'
        notitie:
          type: string
          nullable: true
          example: Heerlijke tonkotsu gehad

    VisitUpdateInput:
      type: object
      minProperties: 1
      properties:
        datum:
          type: string
          format: date
          description: Datum van bezoek (`YYYY-MM-DD`, niet in de toekomst)
          example: '2026-11-21'
        notitie:
          type: string
          nullable: true
          example: Toch met extra gyoza erbij

    Visit:
      type: object
      required:
        - bezoek_id
        - gebruiker_id
        - restaurant_id
        - datum
        - notitie
        - gebruiker
        - restaurant
        - rating
        - aangemaakt_op
        - bijgewerkt_op
      properties:
        bezoek_id:
          type: integer
          readOnly: true
          example: 10
        gebruiker_id:
          type: integer
          readOnly: true
          example: 1
        restaurant_id:
          type: integer
          readOnly: true
          example: 2
        datum:
          type: string
          format: date
          example: '2026-11-20'
        notitie:
          type: string
          nullable: true
          example: Heerlijke tonkotsu gehad
        gebruiker:
          $ref: '#/components/schemas/UserSummary'
        restaurant:
          $ref: '#/components/schemas/RestaurantSummary'
        rating:
          allOf:
            - $ref: '#/components/schemas/Rating'
          nullable: true
        aangemaakt_op:
          type: string
          format: date-time
          readOnly: true
          example: '2026-11-29T19:10:00Z'
        bijgewerkt_op:
          type: string
          format: date-time
          readOnly: true
          example: '2026-11-29T19:10:00Z'

    RatingInput:
      type: object
      required:
        - score
      properties:
        score:
          type: integer
          minimum: 1
          maximum: 5
          example: 5
        titel:
          type: string
          minLength: 1
          maxLength: 120
          nullable: true
          example: Topavond
        beschrijving:
          type: string
          nullable: true
          example: Snelle service en super smaakvolle bouillon

    Rating:
      allOf:
        - $ref: '#/components/schemas/RatingInput'
        - type: object
          required:
            - rating_id
            - bezoek_id
            - aangemaakt_op
            - bijgewerkt_op
          properties:
            rating_id:
              type: integer
              readOnly: true
              example: 25
            bezoek_id:
              type: integer
              readOnly: true
              example: 10
            aangemaakt_op:
              type: string
              format: date-time
              readOnly: true
              example: '2026-11-29T19:15:00Z'
            bijgewerkt_op:
              type: string
              format: date-time
              readOnly: true
              example: '2026-11-29T19:15:00Z'

    RestaurantRating:
      allOf:
        - $ref: '#/components/schemas/Rating'
        - type: object
          required:
            - datum
            - gebruiker
          properties:
            datum:
              type: string
              format: date
              readOnly: true
              example: '2026-11-20'
            gebruiker:
              $ref: '#/components/schemas/UserSummary'

  responses:
    BadRequest:
      description: Verkeerde of onvolledige invoer door de gebruiker
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
          example:
            statusCode: 400
            error: Bad Request
            message: Ongeldige invoer.
            details:
              - "naam mag niet leeg zijn"
            timestamp: '2026-11-29T20:25:00Z'

    NotFound:
      description: Het opgevraagde item bestaat niet
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
          example:
            statusCode: 404
            error: Not Found
            message: Het opgevraagde record is niet gevonden.
            details: null
            timestamp: '2026-11-29T20:25:00Z'

    Conflict:
      description: Record bestaat al of conflicteert met een unieke constraint
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
          example:
            statusCode: 409
            error: Conflict
            message: Er bestaat al een restaurant met deze naam en locatie.
            details: null
            timestamp: '2026-11-29T20:25:00Z'

    InternalServerError:
      description: Onverwachte serverfout of databasefout
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Error'
          example:
            statusCode: 500
            error: Internal Server Error
            message: Er is een onverwachte fout opgetreden op de server. Probeer het later opnieuw.
            details: null
            timestamp: '2026-11-29T20:25:00Z'
