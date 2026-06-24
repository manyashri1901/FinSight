from fastapi import FastAPI

app = FastAPI(
    title="FinSight API",
    description="Personal Finance Intelligence Platform API",
    version="1.0.0"
)


@app.get("/")
def home():
    return {
        "message": "FinSight API is running 🚀"
    }