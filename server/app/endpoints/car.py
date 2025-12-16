from fastapi import APIRouter
from app.db.get_db import SessionDep
from app.functions.car import create_car, get_car, user_prompt_car
from app.schemas.car import Car, CarCreate, CarQueryResponse

router = APIRouter(tags=["Car"], prefix="/car")

@router.post("/", response_model=Car)
async def create_car_endpoint(
        db: SessionDep,
        car: CarCreate
):
    db_car = await create_car(db, car)
    return Car.model_validate(db_car)


@router.get("/{car_id}", response_model=Car)
async def get_car_endpoint(
        db: SessionDep,
        car_id: int
):
    db_car = await get_car(db, car_id)
    return Car.model_validate(db_car)


@router.post("/query", response_model=CarQueryResponse)
async def user_prompt_car_endpoint(
        db: SessionDep,
        prompt: str
):
    result = await user_prompt_car(prompt, db)
    return result
