import os

class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY")
    if not SECRET_KEY:
        raise RuntimeError("SECRET_KEY is required. Generate one with: python -c \"import secrets; print(secrets.token_hex(32))\"")

    DATABASE_URL = os.environ.get("DATABASE_URL")
    DB_NAME = os.environ.get("DB_NAME", "agrimarket")
    DB_USER = os.environ.get("DB_USER", "agrimarket_user")
    DB_PASSWORD = os.environ.get("DB_PASSWORD")
    DB_HOST = os.environ.get("DB_HOST", "localhost")
    DB_PORT = int(os.environ.get("DB_PORT", "5432"))

    AI_API_URL = os.environ.get("AI_API_URL", "https://api.openai.com/v1/responses")
    AI_API_KEY = os.environ.get("AI_API_KEY")
    AI_MODEL = os.environ.get("AI_MODEL", "gpt-5-mini")
    BLOCKCHAIN_RPC_URL = os.environ.get("BLOCKCHAIN_RPC_URL")
    ESCROW_CONTRACT_ADDRESS = os.environ.get("ESCROW_CONTRACT_ADDRESS")
