from google import genai
from google.genai.types import GenerateContentConfig
from app.gemini_llm.system_prompts import system_query_prompt, system_summary_prompt
from app.gemini_llm.util import clean_markdown_response
from app.config import GEMINI_API_KEY

client = genai.Client(api_key=GEMINI_API_KEY)
model_name = "gemini-2.5-flash-lite"

def create_query(prompt: str):
    try:
        response = client.models.generate_content(
            model=model_name,
            config=GenerateContentConfig(system_instruction=system_query_prompt),
            contents=prompt
        )
        return response.text
    except Exception as e:
        print(f"Query generation error: {e}")
        return False


def summary_response(car_data: str, user_prompt: str):
    try:
        contents = f"User Prompt (Question): {user_prompt}\n\nCar Data (Database results): {car_data}"
        response = client.models.generate_content(
            model=model_name,
            config=GenerateContentConfig(system_instruction=system_summary_prompt),
            contents=contents
        )
        return clean_markdown_response(response.text)
    except Exception as e:
        print(f"Summary generation error: {e}")
        return None
