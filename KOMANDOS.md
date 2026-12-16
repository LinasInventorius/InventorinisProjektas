# Projekto valdymo komandos ir instrukcijos

Projektą sudaro 4 Docker konteineriai, aprašyti faile `docker-compose.yml`:

| Servisas   | Konteinerio vardas | Adresas naršyklėje / prievadas      | Paskirtis                         |
|------------|--------------------|-------------------------------------|-----------------------------------|
| `front`    | `client-api`       | http://localhost:5173               | React + Vite (frontend)           |
| `back`     | `server-api`       | http://localhost:3000 (viduje 5000) | Node.js + Express (backend, API)  |
| `postgres` | `postgres-db`      | prievadas į išorę neatidarytas      | PostgreSQL 16 duomenų bazė        |
| `pgadmin`  | `pgadmin-api`      | http://localhost:5050               | pgAdmin – DB valdymas naršyklėje  |

> Visos `docker compose ...` komandos vykdomos **projekto šakniniame aplanke** (ten, kur yra `docker-compose.yml`).
> Prieš pradedant turi būti paleistas **Docker Desktop**.

---

## 1. Pirmas paleidimas

```bash
docker compose up --build
```

Patikrinimas:

- Frontend: http://localhost:5173
- Backend gyvas: http://localhost:3000/health/live → `{"status":"ok"}`
- Backend prisijungęs prie DB: http://localhost:3000/health/ready → `{"status":"ready"}`
  (jei `{"status":"not_ready"}` / 503 – backend nepasiekia DB, žr. `docker compose logs back`)
- pgAdmin: http://localhost:5050

> `http://localhost:3000/` grąžina 404 – tai normalu, šakniniam keliui maršruto nėra.
> API keliai: `/api/v1/auth`, `/api/v1/users`, `/api/v1/profile`.

Sustabdyti terminale: `Ctrl + C`.

---

## 2. Pagrindinės Docker Compose komandos

| Komanda | Kada naudoti |
|---------|--------------|
| `docker compose up --build` | Perkurti vaizdus (images) ir iškart paleisti. Patogu kūrimo metu – logai matomi terminale. |
| `docker compose up -d --build` | Perkurti viską ir paleisti fone (terminalas lieka laisvas). |
| `docker compose up -d` | Vaizdai jau sukurti – tiesiog paleisti fone. |
| `docker compose build` | Pakeitėte `Dockerfile` arba priklausomybes (`package.json`) – perkurti vaizdus jų nepaleidžiant. |
| `docker compose stop` | Sustabdyti konteinerius jų neištrinant. |
| `docker compose start` | Vėl paleisti sustabdytus konteinerius. |
| `docker compose restart back` | Perkrauti vieną servisą (pvz., pakeitus `.env`). |
| `docker compose down` | Sustabdyti ir ištrinti konteinerius. **Duomenys volume'uose išlieka.** |
| `docker compose down -v` | Kaip aukščiau, bet **ištrina ir volume'us** – DB tampa tuščia (žr. 5 skyrių). |
| `docker compose ps` | Parodyti, kurie konteineriai veikia ir jų būseną. |

Vieno serviso paleidimas / perkūrimas:

```bash
docker compose up -d --build back
docker compose up -d front
```

---

## 3. Logai (žurnalai)

```bash
docker compose logs -f            # visų servisų logai, sekami realiu laiku
docker compose logs -f back       # tik backend
docker compose logs -f front      # tik frontend
docker compose logs -f postgres   # tik DB
docker compose logs --tail=50 back  # paskutinės 50 eilučių
```

Išeiti iš sekimo: `Ctrl + C` (konteineriai toliau veikia).

---

## 4. Darbas konteinerio viduje

```bash
docker compose exec back sh       # atidaryti terminalą backend konteineryje
docker compose exec front sh      # atidaryti terminalą frontend konteineryje
exit                              # išeiti
```

### NPM paketų diegimas

Kodas (`./back`, `./front`) yra susietas su konteineriu per volume, todėl pakeitimai matomi iškart
(backend perkrauna `node --watch`, frontend – Vite HMR). **Bet `node_modules` gyvena atskirame (anoniminiame)
volume'e konteinerio viduje**, todėl naują paketą reikia įdiegti taip.

> Backend naudoja **pnpm**, frontend – **npm**.

```bash
# 1 būdas – įdiegti veikiančiame konteineryje (atnaujina ir package.json kompiuteryje)
docker compose exec back pnpm add paketo-pavadinimas
docker compose exec front npm install paketo-pavadinimas

# 2 būdas – įdiegti lokaliai ir perkurti konteinerį su naujais node_modules
cd back && pnpm add paketo-pavadinimas && cd ..
docker compose up -d --build -V back
```

`-V` (`--renew-anon-volumes`) sukuria naują `node_modules` volume'ą – be jo konteineris naudotų senus paketus.

---

## 5. Duomenų bazė (PostgreSQL)

Prisijungimo duomenys imami iš `.env` (`POSTGRES_*`):

| Parametras | Reikšmė    |
|------------|------------|
| Host (iš kitų konteinerių) | `postgres` |
| Host (iš kompiuterio, jei atidarytas prievadas) | `localhost` |
| Port       | `5432`     |
| Vartotojas | `postgres` |
| Slaptažodis| `postgres` |
| DB vardas  | `postgres` |

### psql konsolė

```bash
docker compose exec postgres psql -U postgres -d postgres
```

Naudingos `psql` komandos:

```sql
\dt                 -- lentelių sąrašas
\d users            -- lentelės struktūra
SELECT * FROM users;
\q                  -- išeiti
```

### `init.sql` – lentelių sukūrimas

Failas `back/db/init.sql` sukuria lenteles `users`, `profiles`, `roles`, `user_roles`,
`permissions`, `role_permissions` ir įrašo testinius duomenis:

| El. paštas | Slaptažodis | Rolė |
|------------|-------------|------|
| `admin@example.com` | `Admin123!` | `admin` (visi leidimai) |
| `user@example.com` | `User123!` | `user` (`profile` read/create) |

> Slaptažodžiai įrašyti atviru tekstu – tik testavimui.

Failas vykdomas **tik tada, kai DB volume'as tuščias**, t. y. pirmą kartą paleidus projektą.
Jei pakeitėte `init.sql` ir norite, kad pakeitimai įsigaliotų:

```bash
docker compose down -v      # DĖMESIO: ištrins visus DB duomenis
docker compose up --build
```

Arba, neištrinant duomenų, įvykdyti SQL failą rankiniu būdu:

```bash
docker compose exec -T postgres psql -U postgres -d postgres < back/db/init.sql
```

### Atsarginė kopija ir atkūrimas

```bash
docker compose exec -T postgres pg_dump -U postgres postgres > backup.sql
docker compose exec -T postgres psql -U postgres -d postgres < backup.sql
```

---

## 6. pgAdmin

1. Atidaryti http://localhost:5050
2. Prisijungti: el. paštas `admin@admin.com`, slaptažodis `admin`
3. **Register → Server**:
   - *General → Name*: bet koks (pvz., `projektas`)
   - *Connection → Host name/address*: `postgres` (**ne** `localhost`!)
   - *Port*: `5432`
   - *Username*: `postgres`, *Password*: `postgres`
4. Lentelės: `Servers → projektas → Databases → postgres → Schemas → public → Tables`

---

## 7. Aplinkos kintamieji (`.env`)

| Kintamasis | Kam naudojamas |
|------------|----------------|
| `PORT` | Backend prievadas konteinerio viduje (`5000`) |
| `NODE_ENV` | `development` / `production` |
| `DATABASE_URL` | **Vienintelis** backend prisijungimo prie DB nustatymas: `postgresql://<user>:<pass>@postgres:5432/<db>` (host – `postgres`, t. y. serviso vardas). Vartotojas, slaptažodis ir DB vardas turi sutapti su `POSTGRES_*`. |
| `CLIENT_URL` | Frontend adresas, leidžiamas CORS nustatymuose |
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | DB vartotojas, slaptažodis, DB vardas |
| `VITE_API_URL` | Backend adresas, kurį naudoja frontend (`http://localhost:3000`) |

Pakeitus `.env`, konteinerius reikia perkurti (vien `restart` naujų reikšmių nepaims):

```bash
docker compose up -d
```

> Frontend'e kintamieji pasiekiami per `import.meta.env.VITE_API_URL`, backend'e – per `process.env.PORT`.
> Pakeitus `POSTGRES_*` reikšmes, esama DB jų nepaims – reikia `docker compose down -v`.

### Backend `.env.*` failai

Aplanke `back/` yra `.env.development`, `.env.production`, `.env.staging`, `.env.test`
(įkeliamas pagal `NODE_ENV`, šablonas – `.env.example`). Juose `DATABASE_URL` hostas yra `localhost` –
jie skirti paleidimui **be Docker**.

Docker'yje jie DB nustatymams įtakos neturi: `docker-compose.yml` perduoda `DATABASE_URL` iš šakninio `.env`,
o `dotenv` jau nustatytų kintamųjų neperrašo.

---

## 8. Prievadai (`ports: išorė:konteineris`)

| Kompiuteryje | Konteineryje | Servisas |
|--------------|--------------|----------|
| `3000`       | `5000`       | back     |
| `5173`       | `5173`       | front    |
| `5050`       | `80`         | pgadmin  |

Jei prievadas užimtas (`port is already allocated`), pakeiskite kairiąją pusę `docker-compose.yml`,
pvz., `"3001:5000"`, ir atitinkamai `VITE_API_URL` faile `.env`.

---

## 9. Volume'ai – kam jie reikalingi

Konteineris yra laikinas: jį ištrynus (`docker compose down`) dingsta viskas, kas buvo įrašyta jo viduje.
Volume yra saugykla už konteinerio ribų – duomenys lieka ir ištrynus konteinerį, o naujas konteineris
prisijungia prie to paties volume ir mato senus duomenis.

| Volume | Kas saugoma |
|--------|-------------|
| `pgdata` | PostgreSQL duomenys |
| `pgadmin_data` | pgAdmin nustatymai (užregistruoti serveriai) |
| `./back:/app`, `./front:/app` | Kodas iš kompiuterio – pakeitimai matomi iškart |
| `/app/node_modules` | Konteinerio `node_modules` (kad jų neperrašytų kompiuterio aplankas) |

```bash
docker volume ls                 # visi volume'ai
docker volume inspect <vardas>   # informacija apie volume'ą
```

---

## 10. Dažnos problemos

| Problema | Sprendimas |
|----------|------------|
| `Cannot find module 'xxx'` backend/frontend loguose | Paketas neįdiegtas konteineryje – žr. 4 skyrių (`exec ... npm install` arba `up --build -V`). |
| Lentelių nėra DB | `init.sql` vykdomas tik ant tuščio volume'o → `docker compose down -v` ir `up --build`. |
| `/health/ready` → 503, loguose `ECONNREFUSED 127.0.0.1:5432` | Backend jungiasi prie `localhost` vietoj `postgres`. Patikrinti, ar šakniniame `.env` `DATABASE_URL` hostas yra `postgres`, ir `docker compose up -d back`. |
| `password authentication failed` backend loguose | `DATABASE_URL` vartotojas / slaptažodis / DB vardas nesutampa su `POSTGRES_*`. |
| Frontend negauna atsakymo iš backend (CORS) | Patikrinti `CLIENT_URL` ir `VITE_API_URL` `.env` faile, perkurti konteinerius. |
| Kodo pakeitimai neatsinaujina (Windows) | Backend naudoja `node --watch`; jei per Docker volume pakeitimai nepasiekia, perkrauti: `docker compose restart back`. Frontend'ui galima `vite.config.js` pridėti `server: { watch: { usePolling: true } }`. |
| `port is already allocated` | Prievadas užimtas – žr. 8 skyrių. |
| Viską norisi išvalyti „nuo nulio“ | `docker compose down -v --rmi local` ir `docker compose up --build`. |

### Docker valymas

```bash
docker compose down -v --rmi local   # konteineriai + volume'ai + projekto vaizdai
docker system prune                  # nenaudojami konteineriai, tinklai, vaizdai
docker system df                     # kiek vietos užima Docker
```

---

## 11. Paleidimas be Docker (lokaliai, pasirinktinai)

Reikia Node.js 22, pnpm ir veikiančios PostgreSQL. Backend'as naudoja `back/.env.development`,
kurio `DATABASE_URL` hostas jau yra `localhost`. Jei DB veikia Docker'yje, `postgres` servisui
`docker-compose.yml` reikia atidaryti prievadą `"5432:5432"`.

```bash
cd back  && pnpm install && pnpm dev       # backend
cd front && npm install && npm run dev     # frontend
cd front && npm run build                  # produkcinis frontend build'as
cd front && npm run lint                   # ESLint patikra
```
