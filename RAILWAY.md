# Railway staging guide

This package adds Railway deployment files to the source edition. It builds the React site and bundles it in Spring Boot. No separate frontend service, Nginx, JAR upload, manual database import or Docker Compose is needed.

Use fictional test data only. Railway may charge for compute, MySQL storage and backups. Check your plan and budget before creating any services.

1. Extract the source ZIP. Create a private GitHub repository containing the extracted files. The top level should contain Dockerfile, railway.json, railway.properties, backend and donor. Do not upload a ZIP as the repository content. Do not commit passwords, .env files or database dumps.
2. In Railway, create a new empty staging project, then add MySQL with persistent storage. Use a fresh database. Confirm its service name and that its generated MySQL variables use the private endpoint. Avoid exposing the database to the internet. This configuration requires a TLS-enabled MySQL server.
3. Add the GitHub repository to the same project as a service. Use the repository root and the included Dockerfile. No custom build command, start command or fixed port is necessary. The app needs these Railway variables before startup. Use the Variables reference picker for your MySQL service. The example below assumes its name is MySQL.

```text
MYSQLHOST=${{MySQL.MYSQLHOST}}
MYSQLPORT=${{MySQL.MYSQLPORT}}
MYSQLDATABASE=${{MySQL.MYSQLDATABASE}}
MYSQLUSER=${{MySQL.MYSQLUSER}}
MYSQLPASSWORD=${{MySQL.MYSQLPASSWORD}}
```

4. In the app service only, add INITIAL_ADMIN_PASSWORD as a separate secret with 24–48 random letters and digits. Store it in a password manager. Do not send it in chat. Deploy. Flyway creates tables at first startup. If an earlier automatic deploy failed before variables were added, deploy again. Check the logs for a successful Registry startup and health check.
5. Under the app service's Networking settings generate an HTTPS domain for a controlled test. Anyone with access to the public URL can submit registrations. Use restricted access for staging. Test / and /admindonor with the username admin. Once login succeeds remove INITIAL_ADMIN_PASSWORD from the service and redeploy. Removing it does not change the saved password. Confirm login still works.
6. Test with fictional data. Verify duplicate detection, admin search, Excel export, Marathi PDF, template edits and persistence across a redeploy. Use a single application replica because sessions are in memory.

Before public launch, address the membership disclosure in the duplicate response, phone verification, rate limits, least-privilege database access, backup and restore testing, privacy and consent withdrawal, retention and medical review. The local README describes separate development options. Never connect staging to live donor records.
