# Yashwant Pratishthan blood donor registry
## Run the integrated app locally

The bundled registry.jar includes the website, server, approved PDF and database migration. No separate Node server is needed.

### Java 21 with MySQL 8.4

Extract the ZIP and create an empty MySQL database named blood_bank (utf8mb4) on localhost port 3306. Create a dedicated local MySQL account named registry with permissions on blood_bank only. See backend/README.md for alternate settings and existing schemas. The application creates tables automatically.

For example, run these statements in MySQL as a database administrator on a fresh installation. Save the generated database password securely.

    CREATE DATABASE blood_bank CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_as_ci;
    CREATE USER 'registry'@'localhost' IDENTIFIED BY RANDOM PASSWORD;
    GRANT ALL PRIVILEGES ON blood_bank.* TO 'registry'@'localhost';

In Bash, from the extracted folder, run the following. Choose a new admin password of 24 to 48 random letters and numbers. Save it in a password manager.

    read -rsp 'Database password ' DB_PASSWORD
    read -rsp 'First admin password ' INITIAL_ADMIN_PASSWORD
    export DB_PASSWORD INITIAL_ADMIN_PASSWORD
    java -jar registry.jar

On Windows PowerShell 7 use the following instead.

    $env:DB_PASSWORD = Read-Host -MaskInput 'Database password'
    $env:INITIAL_ADMIN_PASSWORD = Read-Host -MaskInput 'First admin password'
    java -jar registry.jar

Open http://localhost:8080/ and http://localhost:8080/admindonor after startup. Sign in as admin. Stop with Ctrl+C. On later starts set only DB_PASSWORD in a new terminal. The initial admin password is used only when the admin table is empty.

### Optional Docker Compose setup

This alternative starts its own separate database and application. Choose only one setup at a time. Install Docker Desktop (or Docker Engine with Compose v2). Extract the ZIP into a private directory. Keep registry.jar beside compose.yaml.

1. Create a plain text file named .env in that directory. Set DB_PASSWORD and INITIAL_ADMIN_PASSWORD on separate lines, each followed by an equals sign and a different random password. Use 24–48 random letters and digits. Do not include spaces or share this file. On Linux or macOS, this command creates the file if absent.

       test -e .env || (umask 077; printf 'DB_PASSWORD=%s\nINITIAL_ADMIN_PASSWORD=%s\n' "$(openssl rand -hex 24)" "$(openssl rand -hex 24)" > .env)

2. From the extracted folder run docker compose up -d. The first start downloads images. Check docker compose logs application for "Started Registry". Wait for admin provisioning to finish.
3. Open http://localhost:8080/ for registration or http://localhost:8080/admindonor for administration. The footer also links to the admin login. Sign in with username admin and the INITIAL_ADMIN_PASSWORD value. Save this password in a password manager. Remove its line from .env after successful login and run docker compose up -d again. Removing the line does not reset the account.
4. Stop with docker compose down. Restart in the same folder with docker compose up -d. MySQL records and templates reside in a named Docker volume. Do not use down -v unless permanently deleting the database. The ZIP contains no database contents, passwords or backups.

## Using the application

Register a fictional donor with a unique 10-digit Indian mobile number. Download the Marathi Sankalp Patra on the confirmation screen before leaving it. Switching languages changes the website. The PDF uses the approved Marathi template. The date and dashboard reports use India time.

Use the dashboard to view registration counts. Donor data supports search, filters, editing, permanent deletion, Excel export of matching results, and PDF reprints. In PDF format editor, save to publish for subsequent registrations. Restore defaults requires Save. Old records retain the earlier template but use current donor details. Editing a PDF layout does not change form requirements. No previous demo data is imported.

## Rebuild

The packaged registry.jar contains React and Spring Boot. With Node 22.12+, npm, Java 21 JDK and Maven 3.9, run sh build.sh, then copy backend/target/registry-1.0.jar over registry.jar and recreate the application container. For independent Vite development run npm run dev in donor with the backend running on port 8080. The frontend proxies /api. See backend/README.md for standalone Java configuration.

## Verification and limits

Use fictional details on an isolated local instance. This is not approved for public deployment or real donor data. The duplicate message discloses registration status. Add phone ownership verification, abuse controls, HTTPS, least privilege credentials, privacy and retention procedures, backups, and a medical review of the supplied pledge before deployment. Users sharing a mobile number cannot register separately. The PDF is a pledge, not a medical clearance.

The optional tests write data. Use only a disposable instance with a separate database. For e2e.py install Python playwright, pymupdf and openpyxl plus Chromium. Set INITIAL_ADMIN_PASSWORD in the shell and run python e2e.py against a fresh instance on port 8080. It changes the published template and deletes its test donor. For API checks see backend/smoke.py.
