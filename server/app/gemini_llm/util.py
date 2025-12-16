

def clean_markdown_response(text: str) -> str:

    if not text:
        return text

    text = text.replace('\\n', '\n')
    text = text.replace('\\t', ' ')
    text = text.replace('\\r', '')
    return text.strip()
