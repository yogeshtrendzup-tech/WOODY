import React, { useState, useEffect } from "react";
import {
  Search,
  MessageSquare,
  Clock,
  CheckCircle,
  Mail,
  Eye,
  X,
  Phone,
  CalendarDays,
  UserRound,
  Send,
} from "lucide-react";

import "./ManageEnquiries.css";
import { fetchEnquiries, updateEnquiryStatusApi } from "../../api/index";

const ManageEnquiries = () => {
  const [enquiries, setEnquiries] = useState([]);

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch enquiries from backend
  useEffect(() => {
    const loadEnquiries = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchEnquiries();
        const mapped = data.enquiries.map((enquiry) => ({
          id: enquiry._id,
          name: enquiry.name,
          email: enquiry.email,
          phone: enquiry.phone || "",
          subject: enquiry.subject,
          message: enquiry.message,
          date: enquiry.createdAt ? enquiry.createdAt.split("T")[0] : "",
          status: enquiry.status === "Pending" ? "In Progress" : enquiry.status,
        }));
        setEnquiries(mapped);
      } catch (err) {
        setError(err.message);
        setEnquiries([]);
      } finally {
        setLoading(false);
      }
    };
    loadEnquiries();
  }, []);

  // Search and filter enquiries
  const filteredEnquiries = enquiries.filter((enquiry) => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
      enquiry.name.toLowerCase().includes(search) ||
      enquiry.email.toLowerCase().includes(search) ||
      enquiry.subject.toLowerCase().includes(search) ||
      enquiry.id.toLowerCase().includes(search);

    const matchesStatus =
      statusFilter === "All" ||
      enquiry.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Update enquiry status
  const handleStatusChange = async (enquiryId, newStatus) => {
    const backendStatus = newStatus === "In Progress" ? "Pending" : newStatus;
    try {
      await updateEnquiryStatusApi(enquiryId, backendStatus);
      setEnquiries((prev) =>
        prev.map((enquiry) =>
          enquiry.id === enquiryId
            ? { ...enquiry, status: newStatus }
            : enquiry
        )
      );

      setSelectedEnquiry((prev) =>
        prev && prev.id === enquiryId
          ? { ...prev, status: newStatus }
          : prev
      );
    } catch (err) {
      setError(err.message);
    }
  };

  // Statistics
  const totalEnquiries = enquiries.length;

  const newEnquiries = enquiries.filter(
    (enquiry) => enquiry.status === "New"
  ).length;

  const inProgressEnquiries = enquiries.filter(
    (enquiry) => enquiry.status === "In Progress"
  ).length;

  const resolvedEnquiries = enquiries.filter(
    (enquiry) => enquiry.status === "Resolved"
  ).length;

  // Format date
  const formatDate = (date) =>
    new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

  return (
    <div className="manage-enquiries-page">

      {loading && (
        <div className="enquiry-loading">
          <Clock size={30} />
          <h3>Loading enquiries...</h3>
        </div>
      )}

      {error && !loading && (
        <div className="enquiry-error">
          <MessageSquare size={30} />
          <h3>Failed to load enquiries</h3>
          <p>{error}</p>
        </div>
      )}

      {!loading && !error && (
        <>
          {/* PAGE HEADER */}
      <div className="enquiries-page-header">
        <div>
          <h1>Manage Enquiries</h1>
          <p>
            Manage customer questions, requests and messages.
          </p>
        </div>
      </div>

      {/* STATISTICS */}
      <div className="enquiries-stats">

        <div className="enquiry-stat-card">
          <div className="enquiry-stat-icon total">
            <MessageSquare size={22} />
          </div>

          <div>
            <p>Total Enquiries</p>
            <h3>{totalEnquiries}</h3>
          </div>
        </div>

        <div className="enquiry-stat-card">
          <div className="enquiry-stat-icon new">
            <Mail size={22} />
          </div>

          <div>
            <p>New Enquiries</p>
            <h3>{newEnquiries}</h3>
          </div>
        </div>

        <div className="enquiry-stat-card">
          <div className="enquiry-stat-icon progress">
            <Clock size={22} />
          </div>

          <div>
            <p>In Progress</p>
            <h3>{inProgressEnquiries}</h3>
          </div>
        </div>

        <div className="enquiry-stat-card">
          <div className="enquiry-stat-icon resolved">
            <CheckCircle size={22} />
          </div>

          <div>
            <p>Resolved</p>
            <h3>{resolvedEnquiries}</h3>
          </div>
        </div>

      </div>

      {/* ENQUIRIES TABLE */}
      <div className="enquiries-table-container">

        <div className="enquiries-table-header">
          <div>
            <h2>Customer Enquiries</h2>
            <p>View and respond to customer messages.</p>
          </div>

          <span className="enquiries-count">
            {filteredEnquiries.length} Enquiries
          </span>
        </div>

        {/* SEARCH AND FILTER */}
        <div className="enquiries-filters">

          <div className="enquiries-search">
            <Search size={19} />

            <input
              type="text"
              placeholder="Search name, email or subject..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="New">New</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>

        </div>

        {/* TABLE */}
        <div className="enquiries-table-wrapper">

          <table className="enquiries-table">

            <thead>
              <tr>
                <th>Enquiry ID</th>
                <th>Customer</th>
                <th>Subject</th>
                <th>Date</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>

              {filteredEnquiries.length > 0 ? (
                filteredEnquiries.map((enquiry) => (
                  <tr key={enquiry.id}>

                    <td className="enquiry-id">
                      #{enquiry.id}
                    </td>

                    <td>
                      <div className="enquiry-customer">
                        <div className="enquiry-avatar">
                          {enquiry.name.charAt(0)}
                        </div>

                        <div>
                          <h4>{enquiry.name}</h4>
                          <p>{enquiry.email}</p>
                        </div>
                      </div>
                    </td>

                    <td className="enquiry-subject">
                      {enquiry.subject}
                    </td>

                    <td>{formatDate(enquiry.date)}</td>

                    <td>
                      <span
                        className={`enquiry-status ${enquiry.status
                          .toLowerCase()
                          .replaceAll(" ", "-")}`}
                      >
                        {enquiry.status}
                      </span>
                    </td>

                    <td>
                      <button
                        className="view-enquiry-btn"
                        title="View Enquiry"
                        onClick={() =>
                          setSelectedEnquiry(enquiry)
                        }
                      >
                        <Eye size={17} />
                      </button>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">
                    <div className="no-enquiries">
                      <MessageSquare size={35} />
                      <h3>No Enquiries Found</h3>
                      <p>
                        Try changing your search or filter.
                      </p>
                    </div>
                  </td>
                </tr>
              )}

            </tbody>

          </table>

        </div>

      </div>

      {/* ENQUIRY DETAILS MODAL */}
      {selectedEnquiry && (
        <div
          className="enquiry-modal-overlay"
          onClick={() => setSelectedEnquiry(null)}
        >

          <div
            className="enquiry-details-modal"
            onClick={(e) => e.stopPropagation()}
          >

            {/* MODAL HEADER */}
            <div className="enquiry-modal-header">

              <div>
                <h2>Enquiry Details</h2>
                <p>Enquiry #{selectedEnquiry.id}</p>
              </div>

              <button
                className="close-enquiry-modal"
                onClick={() => setSelectedEnquiry(null)}
              >
                <X size={21} />
              </button>

            </div>

            {/* CUSTOMER INFORMATION */}
            <div className="enquiry-detail-section">

              <h3>Customer Information</h3>

              <div className="enquiry-customer-details">

                <div>
                  <UserRound size={17} />
                  <span>{selectedEnquiry.name}</span>
                </div>

                <div>
                  <Mail size={17} />
                  <span>{selectedEnquiry.email}</span>
                </div>

                <div>
                  <Phone size={17} />
                  <span>{selectedEnquiry.phone}</span>
                </div>

                <div>
                  <CalendarDays size={17} />
                  <span>{formatDate(selectedEnquiry.date)}</span>
                </div>

              </div>

            </div>

            {/* MESSAGE */}
            <div className="enquiry-message-section">

              <div>
                <span>Subject</span>
                <h3>{selectedEnquiry.subject}</h3>
              </div>

              <div className="enquiry-message-box">
                <h4>Customer Message</h4>
                <p>{selectedEnquiry.message}</p>
              </div>

            </div>

            {/* STATUS UPDATE */}
            <div className="enquiry-status-update">

              <label htmlFor="enquiry-status">
                Update Enquiry Status
              </label>

              <select
                id="enquiry-status"
                value={selectedEnquiry.status}
                onChange={(e) =>
                  handleStatusChange(
                    selectedEnquiry.id,
                    e.target.value
                  )
                }
              >
                <option value="New">New</option>
                <option value="In Progress">In Progress</option>
                <option value="Resolved">Resolved</option>
              </select>

            </div>

            {/* ACTION BUTTONS */}
            <div className="enquiry-modal-actions">

          

              <button
                className="close-enquiry-details-btn"
                onClick={() => setSelectedEnquiry(null)}
              >
                Close
              </button>

            </div>

          </div>

        </div>
      )}

      </>
      )}
    </div>
  );
};

export default ManageEnquiries;