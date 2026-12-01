
import { useState } from "react";
import { API_URL } from "./updateTicker";



const CreateTicket = () => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    priority: "Low",
    status: "Open",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({
    type: "",
    text: "",
  });

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Clear field error when user starts correcting it
    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));

    setMessage({ type: "", text: "" });
  };

  // Client-side validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = "Title is required";
    }

    if (!formData.description.trim()) {
      newErrors.description = "Description is required";
    }

    if (!["Low", "Medium", "High"].includes(formData.priority)) {
      newErrors.priority = "Please select a valid priority";
    }

    if (!["Open", "In-Progress", "Resolved"].includes(formData.status)) {
      newErrors.status = "Please select a valid status";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  // Submit ticket using fetch
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage({ type: "", text: "" });

    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Failed to create ticket"
        );
      }

      setMessage({
        type: "success",
        text: data.message || "Ticket created successfully!",
      });

      // Reset form
      setFormData({
        title: "",
        description: "",
        priority: "Low",
        status: "Open",
      });

      setErrors({});
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Something went wrong",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ticket-form-container">
      <h2>Create New Ticket</h2>
      <p>Fill in the details to create a support ticket.</p>

      {message.text && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        {/* Title */}
        <div className="form-group">
          <label htmlFor="title">Ticket Title *</label>

          <input
            id="title"
            type="text"
            name="title"
            placeholder="Enter ticket title"
            value={formData.title}
            onChange={handleChange}
          />

          {errors.title && (
            <span className="error">{errors.title}</span>
          )}
        </div>

        {/* Description */}
        <div className="form-group">
          <label htmlFor="description">Description *</label>

          <textarea
            id="description"
            name="description"
            placeholder="Describe your issue..."
            rows="5"
            value={formData.description}
            onChange={handleChange}
          />

          {errors.description && (
            <span className="error">{errors.description}</span>
          )}
        </div>

        {/* Priority */}
        <div className="form-group">
          <label htmlFor="priority">Priority</label>

          <select
            id="priority"
            name="priority"
            value={formData.priority}
            onChange={handleChange}
          >
            <option value="Low">Low</option>
            <option value="Medium">Medium</option>
            <option value="High">High</option>
          </select>
        </div>

        {/* Status */}
        <div className="form-group">
          <label htmlFor="status">Status</label>

          <select
            id="status"
            name="status"
            value={formData.status}
            onChange={handleChange}
          >
            <option value="Open">Open</option>
            <option value="In-Progress">In-Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        {/* Submit */}
        <button type="submit" disabled={loading}>
          {loading ? "Creating..." : "Create Ticket"}
        </button>
      </form>
    </div>
  );
};

export default CreateTicket;
