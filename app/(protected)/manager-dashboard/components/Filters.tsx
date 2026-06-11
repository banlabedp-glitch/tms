type FiltersType = {
  scope: string;
  status: string;
  priority: string;
  due: string;
};

type Props = {
  filters: FiltersType;
  setFilters: (filters: FiltersType) => void;
};

export default function Filters({ filters, setFilters }: Props) {
  
  // ✅ handle change
  const handleChange = (key: keyof FiltersType, value: string) => {
    setFilters({
      ...filters,
      [key]: value,
    });
  };

  return (
    <div className="manager-filters">
      
      {/* ✅ Task Scope */}
      <select
        value={filters.scope}
        onChange={(e) => handleChange("scope", e.target.value)}
      >
        <option value="ALL">All Tasks</option>
        <option value="SELF">My Tasks</option>
        <option value="TEAM">Team Tasks</option>
        <option value="STAKEHOLDER">Stakeholder Tasks</option>
      </select>

      {/* ✅ Status */}
      <select
        value={filters.status}
        onChange={(e) => handleChange("status", e.target.value)}
      >
        <option value="ALL">All Status</option>
        <option value="Assigned">Assigned</option>
        <option value="In Progress">In Progress</option>
        <option value="Completed">Completed</option>
        <option value="Reassigned">Reassigned</option>
      </select>

      {/* ✅ Priority */}
      <select
        value={filters.priority}
        onChange={(e) => handleChange("priority", e.target.value)}
      >
        <option value="ALL">All Priority</option>
        <option value="Low">Low</option>
        <option value="Medium">Medium</option>
        <option value="High">High</option>
        <option value="Critical">Critical</option>
      </select>

      {/* ✅ Due Filter */}
      <select
        value={filters.due}
        onChange={(e) => handleChange("due", e.target.value)}
      >
        <option value="ALL">All Dates</option>
        <option value="TODAY">Due Today</option>
        <option value="OVERDUE">Overdue</option>
      </select>

    </div>
  );
}