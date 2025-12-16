from typing import Union
import json

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException, status
from sqlalchemy import text

from app.models.car import Car
from app.schemas.car import CarCreate
from app.gemini_llm.generation import create_query, summary_response


async def create_car(db: AsyncSession, car: CarCreate) -> Car:
    try:
        db_car = Car(**car.model_dump())
        db.add(db_car)
        await db.commit()
        await db.refresh(db_car)
        return db_car
    except IntegrityError as e:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail=str(e))

    except Exception as e:
        await db.rollback()
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


async def get_car(db: AsyncSession, car_id: int) -> Union[Car, HTTPException]:
    try:
        res = await db.execute(select(Car).filter_by(id=car_id))
        db_car = res.scalar_one_or_none()
        if not db_car:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Car not found")
        return db_car
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


async def get_cars(
        db: AsyncSession,
        sql_query: str
):
    try:
        res = await db.execute(text(sql_query))
        db_cars = res.mappings().all()
        return db_cars
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


async def user_prompt_car(prompt: str, db: AsyncSession):
    try:
        query = create_query(prompt)
        if not query:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Could not generate SQL query from your message")

        # Handle off-topic questions
        if "__OFF_TOPIC__" in query:
            return {
                "type": "response",
                "query": None,
                "data": [],
                "summary": "I'm a car database assistant. I can only answer questions about cars in our database. Please ask me something about cars, such as prices, models, colors, or availability."
            }

        # Handle not allowed operations (DELETE, UPDATE, INSERT)
        if "__OPERATION_NOT_ALLOWED__" in query:
            return {
                "type": "response",
                "query": None,
                "data": [],
                "summary": "I can only provide information about cars. I cannot perform operations like adding, updating, or deleting records. Please ask me a question about the existing car data."
            }

        db_cars = await get_cars(sql_query=query, db=db)
        cars_list = [dict(car) for car in db_cars]
        car_data = json.dumps(cars_list, default=str)

        summary = summary_response(car_data, prompt)

        return {
            "type": "response",
            "query": query,
            "data": cars_list,
            "summary": summary if summary else f"Found {len(cars_list)} car(s) in the database."
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))

