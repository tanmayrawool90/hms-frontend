import { useEffect, useMemo, useState } from "react";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

import {
  deleteMedicineById,
  fetchAllMedicines,
  fetchMedicineById,
  searchMedicineByName,
  updateMedicineById,
} from "../../../services/MedicineService";

function ManageMedicines() {
  const navigate = useNavigate();

  const [medicines, setMedicines] = useState([]);
  const [loading, setLoading] = useState(false);

  const [searchName, setSearchName] = useState("");
  const [searchId, setSearchId] = useState("");

  const [selectedMedicine, setSelectedMedicine] = useState(null);
  const [editMedicine, setEditMedicine] = useState(null);

  const [searchLoading, setSearchLoading] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState(null);

  /* ✅ IMAGE URL BUILDER (ENV SAFE) */
  const getMedicineImageUrl = (imageName) =>
    `${import.meta.env.VITE_API_BASE_URL}/medicine-images/${imageName}`;

  /* ✅ LOAD ALL MEDICINES */
  const loadAll = async () => {
    try {
      setLoading(true);
      const res = await fetchAllMedicines();
      setMedicines(res.data || []);
    } catch {
      Swal.fire("Error", "Unable to fetch medicines", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  /* ✅ SEARCH BY NAME */
  const handleSearchByName = async () => {
    if (!searchName.trim()) {
      toast.warning("Enter medicine name!");
      return;
    }

    try {
      setSearchLoading(true);
      const res = await searchMedicineByName(searchName);
      setMedicines(res.data || []);
      toast.success("Search results loaded");
    } catch {
      Swal.fire("Not Found", "No medicine found", "warning");
    } finally {
      setSearchLoading(false);
    }
  };

  /* ✅ VIEW BY ID */
  const handleViewById = async () => {
    if (!searchId) {
      toast.warning("Enter medicine ID");
      return;
    }

    try {
      setSearchLoading(true);
      const res = await fetchMedicineById(searchId);
      setSelectedMedicine(res.data);
    } catch {
      Swal.fire("Not Found", "Medicine not found", "error");
    } finally {
      setSearchLoading(false);
    }
  };

  /* ✅ DELETE */
  const handleDelete = async (id) => {
    const confirm = await Swal.fire({
      title: "Delete Medicine?",
      text: "This action cannot be undone!",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc3545",
      cancelButtonColor: "#198754",
      confirmButtonText: "Yes, Delete",
    });

    if (!confirm.isConfirmed) return;

    try {
      setActionLoadingId(id);
      await deleteMedicineById(id);
      toast.success("Medicine deleted");
      loadAll();
    } catch {
      Swal.fire("Error", "Unable to delete medicine", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  /* ✅ OPEN EDIT */
  const openEdit = (m) => {
    setEditMedicine({
      medicineid: m.medicineid,
      name: m.name,
      type: m.type,
      quantity: m.quantity,
      price: m.price,
      expiryDate: m.expiryDate,
    });
  };

  /* ✅ UPDATE (NO EXPIRY DATE) */
  const handleUpdate = async () => {
    try {
      setActionLoadingId(editMedicine.medicineid);

      await updateMedicineById(editMedicine.medicineid, {
        name: editMedicine.name,
        type: editMedicine.type,
        quantity: Number(editMedicine.quantity),
        price: Number(editMedicine.price),
      });

      toast.success("Medicine updated");
      setEditMedicine(null);
      loadAll();
    } catch {
      Swal.fire("Error", "Unable to update medicine", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  const filteredMedicines = useMemo(() => medicines, [medicines]);

  return (
    <div className="container">
      <div className="card shadow-sm border-0 rounded-4">
        <div className="card-body p-4">

          {/* HEADER */}
          <div className="d-flex justify-content-between flex-wrap gap-2">
            <div>
              <h4 className="fw-bold">💊 Manage Medicines</h4>
              <p className="text-muted mb-0">
                View, search, update & delete medicines
              </p>
            </div>

            <div className="d-flex gap-2">
              <button
                className="btn btn-outline-success"
                onClick={() => navigate("/admin")}
              >
                ⬅ Back
              </button>
              <button className="btn btn-success" onClick={loadAll}>
                🔄 Refresh
              </button>
            </div>
          </div>

          <hr />

          {/* SEARCH */}
          <div className="row g-3">
            <div className="col-md-5">
              <input
                className="form-control"
                placeholder="Search by name"
                value={searchName}
                onChange={(e) => setSearchName(e.target.value)}
              />
              <button
                className="btn btn-success mt-2 w-100"
                onClick={handleSearchByName}
              >
                Search
              </button>
            </div>

            <div className="col-md-4">
              <input
                className="form-control"
                placeholder="View by ID"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
              />
              <button
                className="btn btn-primary mt-2 w-100"
                onClick={handleViewById}
              >
                View
              </button>
            </div>

            <div className="col-md-3">
              <button
                className="btn btn-outline-dark w-100 h-100"
                onClick={() => {
                  setSearchName("");
                  setSearchId("");
                  setSelectedMedicine(null);
                  loadAll();
                }}
              >
                View All
              </button>
            </div>
          </div>

          {/* TABLE */}
          <div className="table-responsive mt-4">
            <table className="table table-hover align-middle">
              <thead className="table-success">
                <tr>
                  <th>Image</th>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Qty</th>
                  <th>Price</th>
                  <th>Expiry</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredMedicines.map((m) => (
                  <tr key={m.medicineid}>
                    <td>
                      <img
                        src={getMedicineImageUrl(m.image)}
                        alt={m.name}
                        width="55"
                        height="55"
                        style={{ borderRadius: "10px", objectFit: "cover" }}
                        onError={(e) => {
                          e.currentTarget.src = "/medicine-placeholder.png";
                        }}
                      />
                    </td>
                    <td>{m.medicineid}</td>
                    <td>{m.name}</td>
                    <td>{m.type}</td>
                    <td>{m.quantity}</td>
                    <td>₹{m.price}</td>
                    <td>{m.expiryDate}</td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => openEdit(m)}
                      >
                        ✏️
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleDelete(m.medicineid)}
                      >
                        🗑
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* EDIT MODAL */}
          {editMedicine && (
            <div className="modal show fade d-block">
              <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content">
                  <div className="modal-header">
                    <h5>Edit Medicine</h5>
                    <button
                      className="btn-close"
                      onClick={() => setEditMedicine(null)}
                    />
                  </div>

                  <div className="modal-body">
                    <input
                      className="form-control mb-2"
                      value={editMedicine.name}
                      onChange={(e) =>
                        setEditMedicine({ ...editMedicine, name: e.target.value })
                      }
                    />
                    <input
                      className="form-control mb-2"
                      value={editMedicine.type}
                      onChange={(e) =>
                        setEditMedicine({ ...editMedicine, type: e.target.value })
                      }
                    />
                    <input
                      type="number"
                      className="form-control mb-2"
                      value={editMedicine.quantity}
                      onChange={(e) =>
                        setEditMedicine({
                          ...editMedicine,
                          quantity: e.target.value,
                        })
                      }
                    />
                    <input
                      type="number"
                      className="form-control"
                      value={editMedicine.price}
                      onChange={(e) =>
                        setEditMedicine({
                          ...editMedicine,
                          price: e.target.value,
                        })
                      }
                    />
                  </div>

                  <div className="modal-footer">
                    <button
                      className="btn btn-secondary"
                      onClick={() => setEditMedicine(null)}
                    >
                      Cancel
                    </button>
                    <button className="btn btn-success" onClick={handleUpdate}>
                      Update
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default ManageMedicines;
