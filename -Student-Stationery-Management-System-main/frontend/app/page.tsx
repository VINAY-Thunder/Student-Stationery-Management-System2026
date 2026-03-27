"use client";

import { useState, useEffect, useCallback } from "react";
import { api, GeometryBox } from "@/lib/api";
import {
  Plus, Pencil, Trash2, Package, Search, X,
  ChevronRight, Layers, DollarSign, Palette, Tag,
  AlertCircle, CheckCircle, Loader2, BarChart3, ShoppingBag
} from "lucide-react";

type FormData = Omit<GeometryBox, "geometryId">;

const emptyForm: FormData = { shape: "", colour: "", brand: "", cost: 0 };

// ──────────────────────────────────────────────
// Stat Card
// ──────────────────────────────────────────────
function StatCard({ icon: Icon, label, value, color }: {
  icon: React.ElementType; label: string; value: string | number; color: string;
}) {
  return (
    <div className="glass-card p-5 group cursor-default animate-fade-in-up" style={{ opacity: 0 }}>
      <div className="flex items-center gap-3 mb-3">
        <div className="p-2 rounded-10" style={{ background: color + "22" }}>
          <Icon size={18} style={{ color }} />
        </div>
        <span style={{ color: "var(--text-secondary)", fontSize: 13 }}>{label}</span>
      </div>
      <p className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>{value}</p>
    </div>
  );
}

// ──────────────────────────────────────────────
// Toast
// ──────────────────────────────────────────────
function Toast({ message, type, onClose }: { message: string; type: "success" | "error"; onClose: () => void }) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div
      className="animate-slide-in-right"
      style={{
        position: "fixed", bottom: 24, right: 24, zIndex: 1000,
        background: type === "success" ? "rgba(0,212,170,0.12)" : "rgba(255,77,109,0.12)",
        border: `1px solid ${type === "success" ? "var(--success)" : "var(--danger)"}`,
        borderRadius: 12, padding: "14px 18px", display: "flex", alignItems: "center", gap: 10,
        backdropFilter: "blur(12px)", minWidth: 260, maxWidth: 360,
      }}
    >
      {type === "success"
        ? <CheckCircle size={18} style={{ color: "var(--success)", flexShrink: 0 }} />
        : <AlertCircle size={18} style={{ color: "var(--danger)", flexShrink: 0 }} />}
      <span style={{ color: "var(--text-primary)", fontSize: 14, flex: 1 }}>{message}</span>
      <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)" }}>
        <X size={14} />
      </button>
    </div>
  );
}

// ──────────────────────────────────────────────
// Modal
// ──────────────────────────────────────────────
function Modal({
  open, title, onClose, children,
}: { open: boolean; title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    if (open) window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="animate-fade-in"
      style={{
        position: "fixed", inset: 0, zIndex: 50,
        background: "rgba(0,0,0,0.6)", backdropFilter: "blur(8px)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: 16,
      }}
      onClick={onClose}
    >
      <div
        className="animate-fade-in-up"
        style={{
          background: "var(--bg-card)", border: "1px solid var(--border-light)",
          borderRadius: 20, padding: 28, width: "100%", maxWidth: 460,
          boxShadow: "0 24px 80px rgba(0,0,0,0.5)", opacity: 0,
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
          <h2 style={{ fontSize: 18, fontWeight: 700, color: "var(--text-primary)" }}>{title}</h2>
          <button onClick={onClose} style={{
            background: "var(--bg-secondary)", border: "1px solid var(--border)",
            borderRadius: 8, padding: "4px 8px", cursor: "pointer", color: "var(--text-secondary)",
            transition: "all 0.2s",
          }}>
            <X size={16} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────
// Item Form
// ──────────────────────────────────────────────
function ItemForm({ initial, onSubmit, loading, submitLabel }: {
  initial: FormData;
  onSubmit: (data: FormData) => void;
  loading: boolean;
  submitLabel: string;
}) {
  const [form, setForm] = useState<FormData>(initial);

  const set = (key: keyof FormData, val: string | number) =>
    setForm((prev) => ({ ...prev, [key]: val }));

  const fields: { key: keyof FormData; label: string; icon: React.ElementType; type?: string; placeholder: string }[] = [
    { key: "shape", label: "Shape", icon: Layers, placeholder: "e.g. Triangle, Circle, Square" },
    { key: "colour", label: "Colour", icon: Palette, placeholder: "e.g. Red, Blue, Multicolor" },
    { key: "brand", label: "Brand", icon: Tag, placeholder: "e.g. Camlin, Staedtler, Apsara" },
    { key: "cost", label: "Cost (₹)", icon: DollarSign, type: "number", placeholder: "0.00" },
  ];

  return (
    <form
      onSubmit={(e) => { e.preventDefault(); onSubmit(form); }}
      style={{ display: "flex", flexDirection: "column", gap: 16 }}
    >
      {fields.map(({ key, label, icon: Icon, type, placeholder }) => (
        <div key={key}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-secondary)", marginBottom: 6, textTransform: "uppercase", letterSpacing: 1 }}>
            {label}
          </label>
          <div style={{ position: "relative" }}>
            <Icon size={15} style={{
              position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)",
              color: "var(--accent)", pointerEvents: "none",
            }} />
            <input
              type={type || "text"}
              step={type === "number" ? "0.01" : undefined}
              min={type === "number" ? "0" : undefined}
              value={form[key] as string | number}
              onChange={(e) => set(key, type === "number" ? parseFloat(e.target.value) || 0 : e.target.value)}
              required
              placeholder={placeholder}
              style={{
                width: "100%", padding: "10px 12px 10px 36px",
                background: "var(--bg-secondary)", border: "1px solid var(--border)",
                borderRadius: 10, color: "var(--text-primary)", fontSize: 14,
                outline: "none", transition: "border-color 0.2s",
              }}
              onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
              onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
            />
          </div>
        </div>
      ))}

      <button
        type="submit"
        disabled={loading}
        style={{
          marginTop: 8, padding: "12px 20px",
          background: loading ? "var(--border)" : "linear-gradient(135deg, var(--accent), var(--accent-light))",
          border: "none", borderRadius: 10, color: "#fff",
          fontSize: 14, fontWeight: 600, cursor: loading ? "not-allowed" : "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
          transition: "all 0.25s", boxShadow: loading ? "none" : "0 4px 20px var(--accent-glow)",
        }}
      >
        {loading ? <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} /> : null}
        {submitLabel}
      </button>
    </form>
  );
}

// ──────────────────────────────────────────────
// Delete Confirm
// ──────────────────────────────────────────────
function DeleteConfirm({ item, onConfirm, onCancel, loading }: {
  item: GeometryBox | null; onConfirm: () => void; onCancel: () => void; loading: boolean;
}) {
  if (!item) return null;
  return (
    <div style={{ textAlign: "center" }}>
      <div style={{
        width: 56, height: 56, borderRadius: "50%",
        background: "rgba(255,77,109,0.12)", border: "1px solid var(--danger)",
        display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px",
      }}>
        <Trash2 size={22} style={{ color: "var(--danger)" }} />
      </div>
      <p style={{ color: "var(--text-secondary)", marginBottom: 20, fontSize: 14 }}>
        Are you sure you want to delete <strong style={{ color: "var(--text-primary)" }}>{item.brand}</strong> — {item.shape}?
        This action cannot be undone.
      </p>
      <div style={{ display: "flex", gap: 10 }}>
        <button onClick={onCancel} style={{
          flex: 1, padding: "10px", background: "var(--bg-secondary)",
          border: "1px solid var(--border)", borderRadius: 10,
          color: "var(--text-secondary)", cursor: "pointer", fontWeight: 600, fontSize: 14,
        }}>
          Cancel
        </button>
        <button onClick={onConfirm} disabled={loading} style={{
          flex: 1, padding: "10px", background: "var(--danger)",
          border: "none", borderRadius: 10, color: "#fff",
          cursor: loading ? "not-allowed" : "pointer", fontWeight: 600, fontSize: 14,
          display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
        }}>
          {loading ? <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} /> : <Trash2 size={14} />}
          Delete
        </button>
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────
// Main Page
// ──────────────────────────────────────────────
export default function HomePage() {
  const [items, setItems] = useState<GeometryBox[]>([]);
  const [filtered, setFiltered] = useState<GeometryBox[]>([]);
  const [search, setSearch] = useState("");
  const [loadingData, setLoadingData] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  // Modals
  const [showAdd, setShowAdd] = useState(false);
  const [editItem, setEditItem] = useState<GeometryBox | null>(null);
  const [deleteItem, setDeleteItem] = useState<GeometryBox | null>(null);

  // Toast
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const showToast = (msg: string, type: "success" | "error") => setToast({ msg, type });

  const fetchAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const data = await api.getAll();
      setItems(data);
      setFiltered(data);
    } catch {
      showToast("Could not connect to backend. Is the Spring Boot server running on port 8081?", "error");
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(items.filter((i) =>
      i.brand.toLowerCase().includes(q) ||
      i.shape.toLowerCase().includes(q) ||
      i.colour.toLowerCase().includes(q)
    ));
  }, [search, items]);

  const handleCreate = async (data: FormData) => {
    setActionLoading(true);
    try {
      await api.create(data);
      await fetchAll();
      setShowAdd(false);
      showToast("Item added successfully!", "success");
    } catch {
      showToast("Failed to add item.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdate = async (data: FormData) => {
    if (!editItem?.geometryId) return;
    setActionLoading(true);
    try {
      await api.update(editItem.geometryId, { ...data, geometryId: editItem.geometryId });
      await fetchAll();
      setEditItem(null);
      showToast("Item updated successfully!", "success");
    } catch {
      showToast("Failed to update item.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteItem?.geometryId) return;
    setActionLoading(true);
    try {
      await api.delete(deleteItem.geometryId);
      await fetchAll();
      setDeleteItem(null);
      showToast("Item deleted.", "success");
    } catch {
      showToast("Failed to delete item.", "error");
    } finally {
      setActionLoading(false);
    }
  };

  const totalValue = items.reduce((acc, i) => acc + (i.cost || 0), 0);
  const brands = new Set(items.map((i) => i.brand)).size;
  const avgCost = items.length ? (totalValue / items.length).toFixed(2) : "0.00";

  return (
    <div style={{ position: "relative", zIndex: 1, minHeight: "100vh" }}>
      {/* ── HEADER ── */}
      <header style={{
        borderBottom: "1px solid var(--border)",
        background: "rgba(10,10,15,0.8)", backdropFilter: "blur(20px)",
        position: "sticky", top: 0, zIndex: 10,
      }}>
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 64 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div style={{
              padding: 8, borderRadius: 10,
              background: "linear-gradient(135deg, var(--accent), var(--accent-light))",
              boxShadow: "0 0 20px var(--accent-glow)",
            }}>
              <Package size={20} style={{ color: "#fff" }} />
            </div>
            <div>
              <h1 style={{ fontSize: 18, fontWeight: 800, color: "var(--text-primary)", letterSpacing: -0.5 }}>
                StationeryPro
              </h1>
              <p style={{ fontSize: 11, color: "var(--text-secondary)", marginTop: -2 }}>Student Stationery Management</p>
            </div>
          </div>
          <button
            id="add-item-btn"
            onClick={() => setShowAdd(true)}
            style={{
              padding: "9px 18px",
              background: "linear-gradient(135deg, var(--accent), var(--accent-light))",
              border: "none", borderRadius: 10, color: "#fff",
              fontSize: 13, fontWeight: 600, cursor: "pointer",
              display: "flex", alignItems: "center", gap: 6,
              boxShadow: "0 4px 16px var(--accent-glow)", transition: "all 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = "translateY(-1px)")}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "translateY(0)")}
          >
            <Plus size={15} /> Add Item
          </button>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px" }}>
        {/* ── STATS ── */}
        <div
          className="stagger-children"
          style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 16, marginBottom: 32 }}
        >
          <StatCard icon={ShoppingBag} label="Total Items" value={items.length} color="var(--accent)" />
          <StatCard icon={BarChart3} label="Total Brands" value={brands} color="var(--accent-secondary)" />
          <StatCard icon={DollarSign} label="Total Value" value={`₹${totalValue.toFixed(2)}`} color="var(--warning)" />
          <StatCard icon={Tag} label="Avg. Cost" value={`₹${avgCost}`} color="var(--danger)" />
        </div>

        {/* ── SEARCH ── */}
        <div style={{ marginBottom: 24, position: "relative", maxWidth: 400 }}>
          <Search size={16} style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "var(--text-secondary)", pointerEvents: "none" }} />
          <input
            id="search-input"
            type="text"
            placeholder="Search by brand, shape, colour…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%", padding: "11px 14px 11px 40px",
              background: "var(--bg-card)", border: "1px solid var(--border)",
              borderRadius: 12, color: "var(--text-primary)", fontSize: 14,
              outline: "none", transition: "border-color 0.2s",
            }}
            onFocus={(e) => (e.target.style.borderColor = "var(--accent)")}
            onBlur={(e) => (e.target.style.borderColor = "var(--border)")}
          />
          {search && (
            <button onClick={() => setSearch("")} style={{
              position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)",
              background: "none", border: "none", cursor: "pointer", color: "var(--text-secondary)",
            }}>
              <X size={14} />
            </button>
          )}
        </div>

        {/* ── TABLE ── */}
        <div className="glass-card" style={{ overflow: "hidden" }}>
          <div style={{
            padding: "16px 20px", borderBottom: "1px solid var(--border)",
            display: "flex", alignItems: "center", justifyContent: "space-between",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Layers size={16} style={{ color: "var(--accent)" }} />
              <span style={{ fontWeight: 600, fontSize: 14 }}>Geometry Box Inventory</span>
            </div>
            <span style={{
              background: "rgba(108,99,255,0.15)", border: "1px solid rgba(108,99,255,0.3)",
              borderRadius: 20, padding: "2px 10px", fontSize: 12, color: "var(--accent)",
            }}>
              {filtered.length} item{filtered.length !== 1 ? "s" : ""}
            </span>
          </div>

          {loadingData ? (
            <div style={{ padding: 32, display: "flex", flexDirection: "column", gap: 12 }}>
              {[...Array(5)].map((_, i) => (
                <div key={i} className="skeleton" style={{ height: 52, opacity: 1 - i * 0.15 }} />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ padding: 64, textAlign: "center" }}>
              <Package size={48} style={{ color: "var(--border-light)", margin: "0 auto 16px" }} />
              <p style={{ color: "var(--text-secondary)", fontSize: 15 }}>
                {search ? "No items match your search." : "No items yet. Add your first geometry box!"}
              </p>
            </div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border)" }}>
                    {["ID", "Brand", "Shape", "Colour", "Cost", "Actions"].map((h) => (
                      <th key={h} style={{
                        padding: "12px 20px", textAlign: "left",
                        fontSize: 11, fontWeight: 700, color: "var(--text-secondary)",
                        textTransform: "uppercase", letterSpacing: 1,
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="stagger-children">
                  {filtered.map((item) => (
                    <tr
                      key={item.geometryId}
                      className="animate-fade-in-up"
                      style={{
                        borderBottom: "1px solid var(--border)", transition: "background 0.2s", opacity: 0,
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = "var(--bg-card-hover)")}
                      onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    >
                      <td style={{ padding: "14px 20px" }}>
                        <span style={{
                          background: "var(--bg-secondary)", border: "1px solid var(--border)",
                          borderRadius: 6, padding: "2px 8px", fontSize: 12, color: "var(--text-secondary)",
                          fontFamily: "monospace",
                        }}>#{item.geometryId}</span>
                      </td>
                      <td style={{ padding: "14px 20px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          <div style={{
                            width: 30, height: 30, borderRadius: 8,
                            background: `linear-gradient(135deg, var(--accent), var(--accent-secondary))`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 12, fontWeight: 700, color: "#fff",
                          }}>
                            {item.brand?.[0]?.toUpperCase()}
                          </div>
                          <span style={{ fontWeight: 600, fontSize: 14 }}>{item.brand}</span>
                        </div>
                      </td>
                      <td style={{ padding: "14px 20px" }}>
                        <span style={{
                          background: "rgba(108,99,255,0.1)", border: "1px solid rgba(108,99,255,0.2)",
                          borderRadius: 6, padding: "3px 10px", fontSize: 12, color: "var(--accent)",
                        }}>{item.shape}</span>
                      </td>
                      <td style={{ padding: "14px 20px" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <div style={{
                            width: 10, height: 10, borderRadius: "50%",
                            background: item.colour?.toLowerCase() === "red" ? "#ff4d6d"
                              : item.colour?.toLowerCase() === "blue" ? "#4d79ff"
                              : item.colour?.toLowerCase() === "green" ? "#00d4aa"
                              : item.colour?.toLowerCase() === "yellow" ? "#ffa726"
                              : item.colour?.toLowerCase() === "black" ? "#555"
                              : "var(--accent-light)",
                            border: "1px solid rgba(255,255,255,0.1)",
                          }} />
                          <span style={{ fontSize: 14, color: "var(--text-secondary)" }}>{item.colour}</span>
                        </div>
                      </td>
                      <td style={{ padding: "14px 20px" }}>
                        <span style={{ fontWeight: 700, fontSize: 15, color: "var(--accent-secondary)" }}>
                          ₹{item.cost?.toFixed(2)}
                        </span>
                      </td>
                      <td style={{ padding: "14px 20px" }}>
                        <div style={{ display: "flex", gap: 8 }}>
                          <button
                            id={`edit-${item.geometryId}`}
                            onClick={() => setEditItem(item)}
                            title="Edit"
                            style={{
                              padding: "7px 14px",
                              background: "rgba(108,99,255,0.1)", border: "1px solid rgba(108,99,255,0.25)",
                              borderRadius: 8, color: "var(--accent)", cursor: "pointer",
                              display: "flex", alignItems: "center", gap: 5,
                              fontSize: 12, fontWeight: 600, transition: "all 0.2s",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = "rgba(108,99,255,0.2)";
                              e.currentTarget.style.borderColor = "var(--accent)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = "rgba(108,99,255,0.1)";
                              e.currentTarget.style.borderColor = "rgba(108,99,255,0.25)";
                            }}
                          >
                            <Pencil size={12} /> Edit
                          </button>
                          <button
                            id={`delete-${item.geometryId}`}
                            onClick={() => setDeleteItem(item)}
                            title="Delete"
                            style={{
                              padding: "7px 14px",
                              background: "rgba(255,77,109,0.1)", border: "1px solid rgba(255,77,109,0.25)",
                              borderRadius: 8, color: "var(--danger)", cursor: "pointer",
                              display: "flex", alignItems: "center", gap: 5,
                              fontSize: 12, fontWeight: 600, transition: "all 0.2s",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = "rgba(255,77,109,0.2)";
                              e.currentTarget.style.borderColor = "var(--danger)";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = "rgba(255,77,109,0.1)";
                              e.currentTarget.style.borderColor = "rgba(255,77,109,0.25)";
                            }}
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* ── FOOTER ── */}
        <div style={{ marginTop: 32, textAlign: "center", color: "var(--text-secondary)", fontSize: 12 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 6 }}>
            <ChevronRight size={12} />
            <span>Spring Boot REST API on <code style={{ color: "var(--accent)", fontSize: 11 }}>:8081</code> · Next.js 15 on <code style={{ color: "var(--accent)", fontSize: 11 }}>:3000</code></span>
          </div>
        </div>
      </main>

      {/* ── MODALS ── */}
      <Modal open={showAdd} title="✦ Add New Item" onClose={() => setShowAdd(false)}>
        <ItemForm initial={emptyForm} onSubmit={handleCreate} loading={actionLoading} submitLabel="Add Item" />
      </Modal>

      <Modal open={!!editItem} title="✦ Edit Item" onClose={() => setEditItem(null)}>
        {editItem && (
          <ItemForm
            initial={{ shape: editItem.shape, colour: editItem.colour, brand: editItem.brand, cost: editItem.cost }}
            onSubmit={handleUpdate}
            loading={actionLoading}
            submitLabel="Save Changes"
          />
        )}
      </Modal>

      <Modal open={!!deleteItem} title="Confirm Delete" onClose={() => setDeleteItem(null)}>
        <DeleteConfirm item={deleteItem} onConfirm={handleDelete} onCancel={() => setDeleteItem(null)} loading={actionLoading} />
      </Modal>

      {/* ── TOAST ── */}
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    </div>
  );
}
