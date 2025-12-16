import json
from datetime import datetime
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from app.functions.car import user_prompt_car
from app.db.db import async_session_maker

router = APIRouter(tags=["Chat"])


def json_serializer(obj):
    """Custom JSON serializer for objects not serializable by default."""
    if isinstance(obj, datetime):
        return obj.isoformat()
    raise TypeError(f"Object of type {type(obj).__name__} is not JSON serializable")


@router.websocket("/ws/chat")
async def websocket_chat(websocket: WebSocket):

    await websocket.accept()

    # Send welcome message
    await websocket.send_json({
        "type": "system",
        "content": "Connected! Ask me anything about cars in our database."
    })

    try:
        while True:

            data = await websocket.receive_text()

            try:
                message_data = json.loads(data)
                user_message = message_data.get("message", "").strip()
            except json.JSONDecodeError:

                user_message = data.strip()

            if not user_message:
                await websocket.send_json({
                    "type": "error",
                    "content": "Empty message received."
                })
                continue


            await websocket.send_json({
                "type": "status",
                "content": "Processing your request..."
            })

            async with async_session_maker() as db:
                response = await user_prompt_car(user_message, db)

            # Use custom serializer for datetime handling
            await websocket.send_text(json.dumps(response, default=json_serializer))

    except WebSocketDisconnect:

        pass
    except Exception as e:

        try:
            await websocket.send_json({
                "type": "error",
                "content": f"Connection error: {str(e)}"
            })
        except:
            pass

