# Yashwant donor registry API

Java 21, Maven 3.9, Spring Boot 3.5.16, MySQL 8.4. Spring Data JPA manages admin accounts. Spring JDBC runs bound donor and template queries. This is a local development API. The packaged server serves the React frontend at / and /admindonor.

## Start on localhost

Create an empty MySQL database named blood_bank with utf8mb4 and a dedicated account named registry with privileges on that database only. Flyway installs the bundled V1 migration on startup. Do not also run install.sql. For a database already created from Step 6, verify it matches V1 exactly and baseline at version 1 using Flyway before launching. Back up any existing data first.

From this directory use Bash. Skip the Maven command if you downloaded the built JAR and use its path instead.

    (cd ../donor && npm ci && npm run build)
    mvn clean package
    read -rsp 'MySQL password ' DB_PASSWORD
    export DB_PASSWORD
    read -rsp 'New admin password ' INITIAL_ADMIN_PASSWORD
    export INITIAL_ADMIN_PASSWORD
    java -jar target/registry-1.0.jar

The first launch creates admin only if the admin table is empty and INITIAL_ADMIN_PASSWORD is supplied (14+ characters, 72 UTF-8 bytes maximum). Unset INITIAL_ADMIN_PASSWORD after provisioning and restart without it. No credentials are included. DB_USER and DB_URL override the defaults. Keep UTC session settings in the JDBC URL. For a separate migration user configure SPRING_FLYWAY_USER and SPRING_FLYWAY_PASSWORD.

## API contract

Base URL http://127.0.0.1:8080/api. Retain the session cookie. GET /csrf returns header and token. Include that header with every POST, PUT and DELETE. Refresh it after login or logout. Login uses form encoding. Other writes accept JSON. The bundled React frontend uses the same origin.

* POST /register returns 201 and the template version with JSON overrides. Merge over bundled defaults. Invalid data returns 400 and duplicate normalized mobile returns 409. Example body below.
* POST /login with username and password returns 204 or 401. POST /logout returns 204.
* GET /admin/donors accepts search, district, group, date (YYYY-MM-DD in India), page (zero-based), size (1–100). Returns total, matches and items with database column names. For Excel retrieve all matching pages.
* GET, PUT or DELETE /admin/donors/{id}. PUT uses the full registration payload. DELETE permanently removes a record. Never infer consent from editing a donor.
* GET /admin/dashboard returns counts per group (total, today, month_count) and six recent records. Sum groups for totals.
* GET /admin/templates/latest or /admin/templates/{id}. POST /admin/templates with editor overrides creates a new version, returning its id. Older donors retain template_id. PDF rendering stays in React.

Example registration

    {"name":"अनया पाटील","phone":"9000000000","age":29,"group":"A-","city":"रावेर","district":"जळगाव","state":"महाराष्ट्र","before":false,"urgent":true,"consent":true}

Optional email, gender (FEMALE, MALE, OTHER, UNDISCLOSED), date (previous donation YYYY-MM-DD). Use UNKNOWN for unknown group.

## Verification and deployment limits

Run python3 smoke.py with requests installed, the initial admin password exported, and an isolated disposable database only. It writes a template version and exercises registration and permanent deletion of a fictional record. Tested with Java 21 and MySQL 8.4.13.

Before using real data, verify mobile ownership before returning duplicate status (the current response reveals membership), rate-limit login and public requests, enforce HTTPS and secure cookies, configure request-size limits and least privilege, and define consent withdrawal, retention, audit and backup procedures. Protect database access and secrets. Use fictional data until these controls and frontend integration are complete.
