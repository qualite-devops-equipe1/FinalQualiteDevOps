// Variables d'environnement des tests, chargées avant l'application.
// Valeurs factices, sans secret : ce fichier est commité.
// Les tests utilisent une base de test dédiée, jamais la base de développement ni Atlas.
// Par défaut : un MongoDB local sans mot de passe (127.0.0.1:27017), comme celui du pipeline.
// MONGODB_URI_TEST permet de pointer vers une autre base de test.
process.env.MONGODB_URI =
process.env.MONGODB_URI_TEST ?? "mongodb://127.0.0.1:27017/gestion_pfe_test";
process.env.JWT_SECRET = process.env.JWT_SECRET ?? "secret-de-test-uniquement"
process.env.CORS_ORIGIN = process.env.CORS_ORIGIN ?? "http://localhost:5173"
process.env.API_BASE_URL = process.env.API_BASE_URL ?? "http://localhost:3000"
process.env.SWAGGER_SERVER_URL =
  process.env.SWAGGER_SERVER_URL ?? "http://localhost:3000"
// Jest force NODE_ENV="test", valeur refusée par src/config/env.ts (development ou production).
process.env.NODE_ENV = "development"