
import { useCallback, useEffect, useState } from "react";

// i don't want to define the API_URL in multiple files, so i will define it here and import it in other files
export const API_URL = "https://ticketboard-backend.onrender.com/api/tickets";

const statuses = ["Open", "In-Progress", "Resolved"];
const priorities = ["Low", "Medium", "High"];

const AllTickets = () => {
  const [tickets, setTickets] = useState([]);

  // Filters
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [priority, setPriority] = useState("All");

  // Pagination
  const [page, setPage] = useState(1);
  const limit = 5;

  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalTickets: 0,
  });

  // Loading and errors
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  // Fetch all tickets
  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        status: status === "All" ? "" : status,
        priority: priority === "All" ? "" : priority,
        search,
        page: String(page),
        limit: String(limit),
      });

      const response = await fetch(`${API_URL}?${params}`);

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to fetch tickets");
      }

      setTickets(result.data || []);

      setPagination({
        currentPage: result.pagination.currentPage,
        totalPages: result.pagination.totalPages,
        totalTickets: result.pagination.totalTickets,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, status, priority, page]);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  // Search handler
  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  // Status filter handler
  const handleStatusFilter = (value) => {
    setStatus(value);
    setPage(1);
  };

  // Priority filter handler
  const handlePriorityFilter = (value) => {
    setPriority(value);
    setPage(1);
  };

  // Update ticket status or priority
  const handleTicketUpdate = async (ticketId, updates) => {
    try {
      setUpdatingId(ticketId);
      setError("");

      const response = await fetch(`${API_URL}/${ticketId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(updates),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to update ticket");
      }

      await fetchTickets();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete ticket
  const handleDeleteTicket = async (ticketId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this ticket?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(ticketId);
      setError("");

      const response = await fetch(`${API_URL}/${ticketId}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete ticket");
      }

      // If last ticket on current page, move to previous page
      if (tickets.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchTickets();
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  // Status badge styling
  const getStatusClass = (value) => {
    switch (value) {
      case "Open":
        return "status-open";
      case "In-Progress":
        return "status-progress";
      case "Resolved":
        return "status-resolved";
      default:
        return "";
    }
  };

  // Priority badge styling
  const getPriorityClass = (value) => {
    switch (value) {
      case "Low":
        return "priority-low";
      case "Medium":
        return "priority-medium";
      case "High":
        return "priority-high";
      default:
        return "";
    }
  };

  return (
    <div className="tickets-container">

      {/* Header */}
      <div className="tickets-header">
        <div>
          <h2>Ticket Board</h2>
          <p>Manage and track all your support tickets.</p>
        </div>

        <button
          className="refresh-btn"
          onClick={fetchTickets}
          disabled={loading}
        >
          ↻ Refresh
        </button>
      </div>

      {/* Search and Filters */}
      <div className="ticket-filters">

        <input
          type="text"
          placeholder="Search tickets by title or description..."
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
        />

        <select
          value={status}
          onChange={(e) => handleStatusFilter(e.target.value)}
        >
          <option value="All">All Statuses</option>

          {statuses.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

        <select
          value={priority}
          onChange={(e) => handlePriorityFilter(e.target.value)}
        >
          <option value="All">All Priorities</option>

          {priorities.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>

      </div>

      {/* Error Message */}
      {error && (
        <div className="ticket-error">
          {error}
        </div>
      )}

      {/* Ticket Count */}
      <div className="ticket-count">
        Total Tickets: <strong>{pagination.totalTickets}</strong>
      </div>

      {/* Tickets */}
      {loading ? (
        <div className="ticket-empty">
          Loading tickets...
        </div>
      ) : tickets.length === 0 ? (
        <div className="ticket-empty">
          <h3>No tickets found</h3>
          <p>Try changing your search or filters.</p>
        </div>
      ) : (
        <div className="ticket-list">

          {tickets.map((ticket) => (
            <div className="ticket-card" key={ticket._id}>

              {/* Ticket Header */}
              <div className="ticket-card-header">
                <div>
                  <h3>{ticket.title}</h3>

                  <span className="ticket-id">
                    ID: {ticket._id}
                  </span>
                </div>

                <span
                  className={`badge ${getPriorityClass(ticket.priority)}`}
                >
                  {ticket.priority}
                </span>
              </div>

              {/* Description */}
              <p className="ticket-description">
                {ticket.description}
              </p>

              {/* Ticket Details */}
              <div className="ticket-card-footer">

                {/* Current Status */}
                <div className="ticket-status">
                  <span className="footer-label">
                    Status
                  </span>

                  <span
                    className={`badge ${getStatusClass(ticket.status)}`}
                  >
                    {ticket.status}
                  </span>
                </div>

                {/* Update Status */}
                <div className="status-switcher">
                  <label htmlFor={`status-${ticket._id}`}>
                    Change Status
                  </label>

                  <select
                    id={`status-${ticket._id}`}
                    value={ticket.status}
                    disabled={
                      updatingId === ticket._id ||
                      deletingId === ticket._id
                    }
                    onChange={(e) =>
                      handleTicketUpdate(ticket._id, {
                        status: e.target.value,
                      })
                    }
                  >
                    {statuses.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Update Priority */}
                <div className="status-switcher">
                  <label htmlFor={`priority-${ticket._id}`}>
                    Change Priority
                  </label>

                  <select
                    id={`priority-${ticket._id}`}
                    value={ticket.priority}
                    disabled={
                      updatingId === ticket._id ||
                      deletingId === ticket._id
                    }
                    onChange={(e) =>
                      handleTicketUpdate(ticket._id, {
                        priority: e.target.value,
                      })
                    }
                  >
                    {priorities.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Delete Ticket */}
                <button
                  className="delete-btn"
                  disabled={
                    deletingId === ticket._id ||
                    updatingId === ticket._id
                  }
                  onClick={() => handleDeleteTicket(ticket._id)}
                >
                  {deletingId === ticket._id
                    ? "Deleting..."
                    : "Delete"}
                </button>

              </div>
            </div>
          ))}

        </div>
      )}

      {/* Pagination */}
      {!loading && (
        <div className="pagination">

          <button
            disabled={page <= 1}
            onClick={() => setPage((prev) => prev - 1)}
          >
            Previous
          </button>

          <span>
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>

          <button
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((prev) => prev + 1)}
          >
            Next
          </button>

        </div>
      )}

    </div>
  );
};

export default AllTickets;
