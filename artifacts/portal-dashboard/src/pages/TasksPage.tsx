import { useState } from "react";
import { tasks as initialTasks } from "../data/mockData";

interface Props { onBack: () => void; }

type TaskList = { title: string; checked: boolean }[];

export default function TasksPage({ onBack }: Props) {
  const [shopping, setShopping] = useState<TaskList>(initialTasks.shopping);
  const [todo, setTodo] = useState<TaskList>(initialTasks.todo);
  const [longterm, setLongterm] = useState<TaskList>(initialTasks.longterm);

  const toggle = (list: TaskList, setList: (l: TaskList) => void, i: number) => {
    const next = list.map((t, idx) => idx === i ? { ...t, checked: !t.checked } : t);
    setList(next);
  };

  const renderList = (list: TaskList, setList: (l: TaskList) => void) => (
    <ul className="task-items">
      {list.map((t, i) => (
        <li key={i} className={t.checked ? "checked" : ""} onClick={() => toggle(list, setList, i)}>
          <span className="check" />
          <span className="ti-title">{t.title}</span>
        </li>
      ))}
    </ul>
  );

  return (
    <div className="page page-tasks active" id="page-tasks">
      <div className="bg" />
      <div className="overlay" />
      <button className="back-btn" onClick={onBack}>
        <i className="fa fa-chevron-left" /> Home
      </button>
      <div className="page-title">Tasks</div>

      <div className="tasks-wrap">
        <div className="panel panel-tasklist">
          <div className="list-header"><i className="fa fa-shopping-basket" style={{ marginRight: 6 }} />Shopping ({shopping.filter(t => !t.checked).length})</div>
          {renderList(shopping, setShopping)}
        </div>
        <div className="panel panel-tasklist">
          <div className="list-header"><i className="fa fa-check-square" style={{ marginRight: 6 }} />To-Do ({todo.filter(t => !t.checked).length})</div>
          {renderList(todo, setTodo)}
        </div>
        <div className="panel panel-tasklist">
          <div className="list-header"><i className="fa fa-flag" style={{ marginRight: 6 }} />Long-Term ({longterm.filter(t => !t.checked).length})</div>
          {renderList(longterm, setLongterm)}
        </div>
      </div>
    </div>
  );
}
