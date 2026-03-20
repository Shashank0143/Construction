"use client";

import React, { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { addTodo, toggleTodo, removeTodo } from "@/store/slices/crmSlice";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { X } from "lucide-react";

const TodoList = () => {
  const dispatch = useDispatch();
  const todos = useSelector((state) => state.crm.todos);
  const [newTask, setNewTask] = useState("");

  const handleAddTodo = () => {
    if (newTask.trim() === "") return;

    dispatch(
      addTodo({
        id: Date.now(),
        task: newTask,
        done: false,
      })
    );
    setNewTask("");
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") {
      handleAddTodo();
    }
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg">To-Do List</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex gap-2 mb-4">
          <Input
            type="text"
            placeholder="Add new task..."
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            onKeyPress={handleKeyPress}
          />
          <Button onClick={handleAddTodo}>Add</Button>
        </div>

        <div className="space-y-2">
          {todos.length === 0 && (
            <p className="text-muted-foreground text-sm">No tasks added yet.</p>
          )}

          {todos.map((todo) => (
            <div
              key={todo.id}
              className="flex items-center justify-between p-3 border rounded-lg bg-muted/50"
            >
              <div className="flex items-center gap-3">
                <Checkbox
                  checked={todo.done}
                  onCheckedChange={() => dispatch(toggleTodo(todo.id))}
                />
                <span className={todo.done ? "line-through text-muted-foreground" : ""}>
                  {todo.task}
                </span>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                onClick={() => dispatch(removeTodo(todo.id))}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default TodoList;
