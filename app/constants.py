COLUMNS = ["Backlog", "In Progress", "Review", "Done"]
PRIORITIES = ["Low", "Medium", "High"]
ALLOWED_PATCH_FIELDS = {
    "title", "assignee", "priority", "status",
    "start_date", "end_date", "progress",
}
STATUS_DEFAULT = "Backlog"
PRIORITY_DEFAULT = "Medium"
ASSIGNEE_DEFAULT = "Raj Gautam"
PROGRESS_MIN = 0
PROGRESS_MAX = 100
