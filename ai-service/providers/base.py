from abc import ABC, abstractmethod
class Planner(ABC):
    @abstractmethod
    async def make_plan(self, question: str, columns: list[dict]) -> dict: ...
