import psycopg2
from flask import g
from config import Config

def get_db():
    if "db" not in g:
        if Config.DATABASE_URL:
            g.db = psycopg2.connect(Config.DATABASE_URL)
        else:
            if not Config.DB_PASSWORD:
                raise RuntimeError("Set DATABASE_URL or DB_PASSWORD before starting AgriMarket")
            g.db = psycopg2.connect(
                dbname=Config.DB_NAME,
                user=Config.DB_USER,
                password=Config.DB_PASSWORD,
                host=Config.DB_HOST,
                port=Config.DB_PORT
            )
    return g.db


def close_db(exception=None):
    db = g.pop("db", None)
    if db is not None:
        db.close()
