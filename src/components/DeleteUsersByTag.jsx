import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import "../styles/deletebytags.css"; // You'll need to create this CSS file

// const API_URL = "http://localhost:5000";
const API_URL = "https://be.vmsnapbook.com";

const DeleteUsersByTag = ({ onUsersDeleted }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [allTags, setAllTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedTag, setSelectedTag] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [affectedUserCount, setAffectedUserCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch all unique tags from the database
  const fetchTags = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/folder/users/tags`);
      setAllTags(response.data.tags);
    } catch (error) {
      console.error("Error fetching tags:", error);
      toast.error("Failed to load tags");
    } finally {
      setLoading(false);
    }
  };

  // Get count of users with selected tag
  const fetchUserCountByTag = async (tag) => {
    if (!tag) {
      setAffectedUserCount(0);
      return;
    }

    try {
      const response = await axios.get(
        `${API_URL}/api/folder/users/count-by-tag/${tag}`
      );
      setAffectedUserCount(response.data.count);
    } catch (error) {
      console.error("Error fetching user count:", error);
      setAffectedUserCount(0);
    }
  };

  // Handle tag selection
  const handleTagSelect = (tag) => {
    setSelectedTag(tag);
    fetchUserCountByTag(tag);
    setConfirmDelete(false);
  };

  // Delete users by tag
  const deleteUsersByTag = async () => {
    if (!selectedTag || !confirmDelete) return;

    setIsDeleting(true);
    try {
      const response = await axios.delete(
        `${API_URL}/api/folder/users/by-tag/${selectedTag}`
      );

      if (response.status === 200) {
        toast.success(
          `Successfully deleted ${response.data.deletedCount} users with tag "${selectedTag}"`
        );

        // Close modal and refresh parent component
        setIsModalOpen(false);
        if (onUsersDeleted && typeof onUsersDeleted === "function") {
          onUsersDeleted();
        }
      }
    } catch (error) {
      console.error("Error deleting users:", error);
      toast.error(
        `Failed to delete users: ${
          error.response?.data?.message || "Unknown error"
        }`
      );
    } finally {
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  };

  // When modal is opened, fetch tags
  const openModal = () => {
    setIsModalOpen(true);
    fetchTags();
    setSelectedTag("");
    setConfirmDelete(false);
    setAffectedUserCount(0);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  return (
    <div className="delete-by-tags-container">
      <button onClick={openModal} className="delete-by-tags-button">
        Delete Users by Tag
      </button>

      {isModalOpen && (
        <div className="modal-overlay">
          <div className="modal-content">
            <div className="modal-header">
              <h3>Delete Users by Tag</h3>
              <button onClick={closeModal} className="close-button">
                &times;
              </button>
            </div>

            <div className="modal-body">
              {loading ? (
                <div className="loading-spinner">Loading tags...</div>
              ) : allTags.length === 0 ? (
                <div className="no-tags-message">
                  No tags found in the system.
                </div>
              ) : (
                <div className="tags-container">
                  <h4>Select a tag to delete users:</h4>
                  <div className="tags-list">
                    {allTags.map((tag, index) => (
                      <div
                        key={index}
                        className={`tag-item ${
                          selectedTag === tag ? "selected" : ""
                        }`}
                        onClick={() => handleTagSelect(tag)}
                      >
                        {tag}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedTag && (
                <div className="confirmation-container">
                  <div className="affected-users-count">
                    This action will delete <strong>{affectedUserCount}</strong>{" "}
                    users with tag: <strong>"{selectedTag}"</strong>
                  </div>

                  <div className="confirm-checkbox">
                    <input
                      type="checkbox"
                      id="confirm-delete"
                      checked={confirmDelete}
                      onChange={(e) => setConfirmDelete(e.target.checked)}
                    />
                    <label htmlFor="confirm-delete">
                      I understand this action is irreversible
                    </label>
                  </div>

                  <button
                    onClick={deleteUsersByTag}
                    disabled={!confirmDelete || isDeleting}
                    className={`delete-button ${
                      confirmDelete ? "confirm" : "disabled"
                    }`}
                  >
                    {isDeleting ? "Deleting..." : "Delete Users"}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeleteUsersByTag;
