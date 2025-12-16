import datetime

from pydantic import Field, ConfigDict

from app.schemas.util import TashkentBaseModel


class CarBase(TashkentBaseModel):
    name: str = Field(..., min_length=1, max_length=255, description="The name of car the user wants to add")
    model: str = Field(..., min_length=1, max_length=255, description="The model of car the user wants to add")
    color: str = Field(..., min_length=1, max_length=255, description="The color of car the user wants to add")
    year: int = Field(..., ge=1900, le=datetime.datetime.now().year, description="The year of car the user wants to add")
    number: str = Field(..., min_length=1, max_length=255, description="The number of car the user wants to add")
    price: float = Field(..., ge=0, description="The price of car the user wants to add")
    owner_name: str = Field(..., min_length=1, max_length=255, description="The name of owner the user wants to add")
    owner_phone: str = Field(..., min_length=1, max_length=255, description="The phone of owner the user wants to add")


class CarCreate(CarBase):
    pass

class CarUpdate(CarBase):
    pass

class Car(CarBase):
    id: int = Field(..., description="The id of the car")
    created_at: datetime.datetime = Field(..., description="The created date of car")
    updated_at: datetime.datetime = Field(..., description="The updated date of car")

    model_config = ConfigDict(
        populate_by_name=True,
        from_attributes=True,
        arbitrary_types_allowed=True,
        validate_assignment=True,
    )


class CarQueryResponse(TashkentBaseModel):
    query: str = Field(..., description="The SQL query generated from user prompt")
    data: list[dict] = Field(..., description="The car data returned from database")
    summary: str = Field(..., description="LLM generated summary of the data")


