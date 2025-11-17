import React, { useEffect, useState } from "react";
import "./VolunteerForm.css";

const initialForm = {
  name: "",
  email: "",
  mobile: "",
  address: "",
  state: "",
  city: "",
};

function validate(values) {
  const errors = {};

  if (!values.name.trim()) errors.name = "Name is required";

  if (!values.email.trim()) errors.email = "Email is required";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = "Invalid email";
  }

  if (!values.mobile.trim()) errors.mobile = "Mobile is required";
  else {
    const digits = values.mobile.replace(/\D/g, "");
    if (digits.length < 10) errors.mobile = "Enter at least 10 digits";
  }

  if (!values.address.trim()) errors.address = "Address is required";
  if (!values.state.trim()) errors.state = "State is required";
  if (!values.city.trim()) errors.city = "City is required";

  return errors;
}

export default function VolunteerForm() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [warningMsg, setWarningMsg] = useState("");

  useEffect(() => {
    const draft = localStorage.getItem("volunteerDraft");
    if (draft) setForm(JSON.parse(draft));
  }, []);

  useEffect(() => {
    localStorage.setItem("volunteerDraft", JSON.stringify(form));
  }, [form]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (e) => {
    setTouched((prev) => ({ ...prev, [e.target.name]: true }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const currentErrors = validate(form);
    setErrors(currentErrors);
    setTouched({
      name: true,
      email: true,
      mobile: true,
      address: true,
      state: true,
      city: true,
    });

    if (Object.keys(currentErrors).length > 0) {
      setWarningMsg("⚠ Please fill out all fields correctly before submitting.");
      return;
    }

    setSubmitting(true);
    setWarningMsg("");

    try {
      const res = await fetch("http://localhost:5000/api/volunteer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      // Try to parse JSON even if status is not ok
      const data = await res.json();

      if (res.ok) {
        setSavedMsg(data.message || "Thanks — your volunteering request was recorded!");
        localStorage.removeItem("volunteerDraft");
        setForm(initialForm);
        setTouched({});
        setErrors({});
        setTimeout(() => setSavedMsg(""), 4000);
      } else {
        setWarningMsg(data.message || "Something went wrong!");
      }
    } catch (err) {
      console.error("Submission error:", err);
      setWarningMsg("❌ Failed to submit form. Backend not responding.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(initialForm);
    setTouched({});
    setErrors({});
    setWarningMsg("");
  };

  return (
    <div className="form-wrapper">
      <h2>Volunteer to Help Dogs 🐶</h2>

      {warningMsg && <p className="warning">{warningMsg}</p>}

      <form onSubmit={handleSubmit} className="form">
        <div className="form-group">
          <label>Name</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {touched.name && errors.name && <p className="error">{errors.name}</p>}
        </div>

        <div className="form-group">
          <label>Email</label>
          <input
            name="email"
            value={form.email}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {touched.email && errors.email && <p className="error">{errors.email}</p>}
        </div>

        <div className="form-group">
          <label>Mobile</label>
          <input
            name="mobile"
            value={form.mobile}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {touched.mobile && errors.mobile && <p className="error">{errors.mobile}</p>}
        </div>

        <div className="form-group">
          <label>Address</label>
          <textarea
            name="address"
            value={form.address}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {touched.address && errors.address && <p className="error">{errors.address}</p>}
        </div>

        <div className="form-group">
          <label>State</label>
          <input
            name="state"
            value={form.state}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {touched.state && errors.state && <p className="error">{errors.state}</p>}
        </div>

        <div className="form-group">
          <label>City</label>
          <input
            name="city"
            value={form.city}
            onChange={handleChange}
            onBlur={handleBlur}
          />
          {touched.city && errors.city && <p className="error">{errors.city}</p>}
        </div>

        <div className="form-actions">
          <button type="submit" disabled={submitting}>
            {submitting ? "Submitting..." : "Submit"}
          </button>
          <button type="button" onClick={handleReset}>
            Reset
          </button>
        </div>

        {savedMsg && <p className="success">{savedMsg}</p>}
      </form>
    </div>
  );
}
