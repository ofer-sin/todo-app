from pydantic import BaseModel
from typing import Literal, Optional

Priority = Literal["low", "medium", "high"]


class TodoCreate(BaseModel):
    title: str
    priority: Priority = "medium"


class TodoUpdate(BaseModel):
    title: Optional[str] = None
    done: Optional[bool] = None
    priority: Optional[Priority] = None


class Todo(BaseModel):
    id: int
    title: str
    done: bool
    priority: Priority
