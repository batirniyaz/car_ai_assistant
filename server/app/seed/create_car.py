import asyncio
import httpx
import random
from faker import Faker


class CarGenerator:
    def __init__(self, base_url: str = "http://127.0.0.1:8000"):
        self.base_url = base_url
        self.fake = Faker()
        self.session = httpx.AsyncClient()
        self.car_data = {
            "Toyota": ["Camry", "Corolla", "RAV4", "Highlander", "Prius", "Land Cruiser"],
            "Honda": ["Civic", "Accord", "CR-V", "Pilot", "HR-V", "Odyssey"],
            "BMW": ["3 Series", "5 Series", "X3", "X5", "7 Series", "X1"],
            "Mercedes": ["C-Class", "E-Class", "S-Class", "GLC", "GLE", "A-Class"],
            "Chevrolet": ["Malibu", "Equinox", "Tahoe", "Silverado", "Camaro", "Traverse"],
            "Ford": ["Focus", "Mustang", "Explorer", "F-150", "Escape", "Edge"],
            "Hyundai": ["Elantra", "Sonata", "Tucson", "Santa Fe", "Kona", "Palisade"],
            "Kia": ["Optima", "Sportage", "Sorento", "Forte", "Seltos", "Telluride"],
            "Nissan": ["Altima", "Sentra", "Rogue", "Pathfinder", "Murano", "Maxima"],
            "Volkswagen": ["Golf", "Passat", "Tiguan", "Atlas", "Jetta", "Arteon"],
        }
        self.colors = [
            "White", "Black", "Silver", "Gray", "Red", "Blue",
            "Green", "Yellow", "Orange", "Brown", "Beige", "Navy"
        ]
        self.price_ranges = {
            "Toyota": (15000, 45000),
            "Honda": (14000, 42000),
            "BMW": (35000, 85000),
            "Mercedes": (40000, 95000),
            "Chevrolet": (18000, 55000),
            "Ford": (16000, 50000),
            "Hyundai": (12000, 38000),
            "Kia": (13000, 40000),
            "Nissan": (14000, 40000),
            "Volkswagen": (18000, 45000),
        }

    async def close(self):
        await self.session.aclose()

    def generate_license_plate(self) -> str:
        letters = "ABCDEFGHJKLMNPRSTUVWXYZ"
        regions = [1, 10, 20, 25, 35, 45, 55, 65, 70, 75, 85, 90, 95]
        region = random.choice(regions)
        letter1 = random.choice(letters)
        numbers = random.randint(100, 999)
        letter2 = random.choice(letters)
        letter3 = random.choice(letters)
        return f"{region}{letter1}{numbers}{letter2}{letter3}"

    def generate_phone(self) -> str:
        prefixes = ["90", "91", "93", "94", "95", "97", "99"]
        prefix = random.choice(prefixes)
        number = random.randint(1000000, 9999999)
        return f"+998{prefix}{number}"

    def generate_car_data(self) -> dict:
        brand = random.choice(list(self.car_data.keys()))
        model = random.choice(self.car_data[brand])
        color = random.choice(self.colors)
        year = random.randint(2010, 2024)
        min_price, max_price = self.price_ranges[brand]
        year_factor = (year - 2010) / 14
        price = min_price + (max_price - min_price) * (0.3 + 0.7 * year_factor)
        price = round(price + random.uniform(-2000, 2000), 2)
        return {
            "name": brand,
            "model": model,
            "color": color,
            "year": year,
            "number": self.generate_license_plate(),
            "price": max(price, min_price),
            "owner_name": self.fake.name(),
            "owner_phone": self.generate_phone()
        }

    async def create_car(self, car_data: dict) -> dict:
        try:
            response = await self.session.post(
                f"{self.base_url}/car/",
                json=car_data,
                timeout=30.0,
                follow_redirects=True
            )
            response.raise_for_status()
            return {"success": True, "data": response.json()}
        except httpx.HTTPStatusError as e:
            return {"success": False, "error": f"HTTP {e.response.status_code}: {e.response.text}"}
        except Exception as e:
            return {"success": False, "error": str(e)}

    async def seed_cars(self, count: int = 50):
        print(f"Starting to seed {count} cars...")
        success_count = 0
        fail_count = 0
        for i in range(count):
            car_data = self.generate_car_data()
            result = await self.create_car(car_data)
            if result["success"]:
                success_count += 1
                print(f"[{i+1}/{count}] Created: {car_data['name']} {car_data['model']} ({car_data['year']})")
            else:
                fail_count += 1
                print(f"[{i+1}/{count}] Failed: {result['error']}")
        print(f"\n{'='*50}")
        print(f"Seeding complete! Success: {success_count}, Failed: {fail_count}")
        print(f"{'='*50}")


async def main():
    generator = CarGenerator(base_url="http://127.0.0.1:8000")
    try:
        await generator.seed_cars(count=1000)
    finally:
        await generator.close()


if __name__ == "__main__":
    asyncio.run(main())
