from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from models import Todo, TodoCreate, TodoUpdate

app = FastAPI(title="Todo API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory store
_todos: list[Todo] = []
_next_id = 1


@app.get("/api/todos", response_model=list[Todo])
def list_todos():
    return _todos


@app.post("/api/todos", response_model=Todo, status_code=201)
def create_todo(payload: TodoCreate):
    global _next_id
    todo = Todo(id=_next_id, title=payload.title, done=False, priority=payload.priority)
    _todos.append(todo)
    _next_id += 1
    return todo


@app.patch("/api/todos/{todo_id}", response_model=Todo)
def update_todo(todo_id: int, payload: TodoUpdate):
    for todo in _todos:
        if todo.id == todo_id:
            if payload.title is not None:
                todo.title = payload.title
            if payload.done is not None:
                todo.done = payload.done
            if payload.priority is not None:
                todo.priority = payload.priority
            return todo
    raise HTTPException(status_code=404, detail="Todo not found")


@app.delete("/api/todos/{todo_id}", status_code=204)
def delete_todo(todo_id: int):
    global _todos
    original_len = len(_todos)
    _todos = [t for t in _todos if t.id != todo_id]
    if len(_todos) == original_len:
        raise HTTPException(status_code=404, detail="Todo not found")
