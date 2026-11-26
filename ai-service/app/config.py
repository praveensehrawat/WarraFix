from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    mongodb_uri: str = "mongodb://admin:warrafix_dev@localhost:27017/warrafix?authSource=admin"
    mongodb_database: str = "warrafix"
    embedding_model: str = "all-MiniLM-L6-v2"
    xai_api_key: str = ""
    log_level: str = "info"

    class Config:
        env_file = ".env"
        extra = "allow"

settings = Settings()
