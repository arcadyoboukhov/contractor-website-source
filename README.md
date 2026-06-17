
Simple Node.js + Express web application (EJS views, static assets, optional TLS).

## Prerequisites

- Node.js and npm installed

## Install

Install dependencies:

```
npm install
```

## Run

- Development (auto-reload):

```
npm run dev
```

- Production:

```
npm start
```

## Environment

The project uses `dotenv` for environment variables. Create a `.env` file with the required settings (DB connection, `SESSION_SECRET`, etc.). See `app.mjs` for exact variable names used by the application.

## Project structure

- **app.mjs**: Application entry point (Express server and route setup)
- **package.json**: Scripts and dependencies (`dev` = `nodemon app.mjs`, `start` = `node app.mjs`)
- **public/**: Static assets (css, js, images)
- **views/**: EJS templates (pages/, partials/)
- **cert/**: TLS certificate(s) (e.g., `server.cert`)
- **greenlock-config/**: greenlock configuration for automated TLS
- **setup_database.sql**: SQL script for initializing the database (MySQL)
- **sql/**, **json/**, **mp3/**: Additional assets and data

## Database

This project includes drivers for MySQL (`mysql2`), MongoDB (`mongoose`), SQLite (`sqlite3`) and Redis. Configure the database connection in your `.env` and run any setup scripts (for MySQL, `setup_database.sql`) as needed.

## TLS / HTTPS

For production HTTPS the project can use Greenlock (`greenlock-express`) or manual certificates placed in the `cert/` folder. Check `greenlock-config/config.json` when using Let's Encrypt.

## Notes

- `nodemon` is included as a dev dependency; use `npm run dev` while developing.
- Review `app.mjs` and `greenlock-config/` for deployment-specific configuration.

## Contributing

Please open issues or pull requests on the repository for suggestions or fixes.

## License

ISC (see `package.json`)
