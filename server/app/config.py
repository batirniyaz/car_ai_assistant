
import datetime

from dotenv import load_dotenv
import os
import pytz

TASHKENT_TZ = pytz.timezone("Asia/Tashkent")


load_dotenv()

DB_USER = os.getenv("DB_USER")
DB_PASS = os.getenv("DB_PASS")
DB_HOST = os.getenv("DB_HOST")
DB_PORT = os.getenv("DB_PORT")
DB_NAME = os.getenv("DB_NAME")

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")




def now_tashkent():
    return datetime.datetime.now(TASHKENT_TZ)
