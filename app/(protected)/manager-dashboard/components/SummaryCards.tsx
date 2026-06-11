type Task = {
  TaskId: number;
  Status: string;
  DueDate: string;
};

type Props = {
  tasks: Task[];
};

export default function SummaryCards({ tasks }: Props) {
  const today = new Date();

  const total = tasks.length;

  const inProgress = tasks.filter(
    (t) => t.Status === "In Progress"
  ).length;

  const completed = tasks.filter(
    (t) => t.Status === "Completed"
  ).length;

  const overdue = tasks.filter(
    (t) => new Date(t.DueDate) < today && t.Status !== "Completed"
  ).length;

  return (
    <div className="card-container">
      <div className="card">
        <h3>Total Tasks</h3>
        <p>{total}</p>
      </div>

      <div className="card">
        <h3>In Progress</h3>
        <p>{inProgress}</p>
      </div>

      <div className="card">
        <h3>Completed</h3>
        <p>{completed}</p>
      </div>

      <div className="card">
        <h3>Overdue</h3>
        <p>{overdue}</p>
      </div>
    </div>
  );
}