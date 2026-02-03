#!/bin/sh

echo "Running migrations and seeds..."

# Optional: Wait for database to be ready (simple retry logic)
# until nc -z -v -w30 $DB_HOST $DB_PORT; do
#   echo "Waiting for database connection..."
#   sleep 5
# done

# Run Sequelize migrations and seeds
npx sequelize db:migrate
npx sequelize db:seed:all

echo "Starting the app..."
node dist/src/main
