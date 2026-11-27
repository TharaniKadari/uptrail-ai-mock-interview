import { useState, useEffect } from "react";
import {
  UserRound,
  GraduationCap,
  BriefcaseBusiness,
  Target,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

import { API_URL } from "../config";
import "./CareerProfile.css";

function CareerProfile() {
  const [formData, setFormData] = useState({
    fullName: "",
    education: "",
    degree: "",
    college: "",
    currentYear: "",
    graduationYear: "",
    skills: "",
    interests: "",
    careerGoal: "",
    preferredRole: "",
  });

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  // Profile completion calculation
  const requiredFields = [
    "fullName",
    "education",
    "degree",
    "college",
    "currentYear",
    "graduationYear",
    "skills",
    "interests",
    "careerGoal",
    "preferredRole",
  ];

  const completedFields = requiredFields.filter((field) =>
    String(formData[field]).trim() !== ""
  ).length;

  const completionPercentage = Math.round(
    (completedFields / requiredFields.length) * 100
  );

  // Load saved career profile
  useEffect(() => {
    const loadProfile = async () => {
      try {
        const token = localStorage.getItem("uptrail_token");
        const savedUser = localStorage.getItem("uptrail_user");

        if (!token) {
          throw new Error("Please log in to access your career profile.");
        }

        if (savedUser) {
          const user = JSON.parse(savedUser);

          setFormData((previous) => ({
            ...previous,
            fullName: user.full_name || "",
          }));
        }

        const response = await fetch(
          `${API_URL}/career/profile`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 404) {
          return;
        }

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.detail || "Unable to load career profile."
          );
        }

        setFormData((previous) => ({
          ...previous,
          ...data,
        }));
      } catch (err) {
        setError(err.message);
      } finally {
        setFetching(false);
      }
    };

    loadProfile();
  }, []);

  // Handle form changes
  const handleChange = (e) => {
    setFormData((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));

    setMessage("");
    setError("");
  };

  // Save career profile
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const token = localStorage.getItem("uptrail_token");

      if (!token) {
        throw new Error("Please log in before saving your profile.");
      }

      const { fullName, ...profileData } = formData;

      const response = await fetch(
        `${API_URL}/career/profile`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            ...profileData,
            graduationYear: Number(profileData.graduationYear),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail || "Unable to save your career profile."
        );
      }

      setMessage("Your career profile has been saved successfully!");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Loading screen
  if (fetching) {
    return (
      <div className="career-profile-page">
        <div className="career-profile-container">
          <p>Loading your career profile...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="career-profile-page">
      <div className="career-profile-container">

        {/* Profile Completion */}
        <div className="profile-completion-card">

          <div className="profile-completion-header">
            <div>
              <h3>Profile Completion</h3>

              <p>
                {completionPercentage === 100
                  ? "Your career profile is complete!"
                  : "Complete your profile to receive better career guidance."}
              </p>
            </div>

            <span className="profile-completion-percentage">
              {completionPercentage}%
            </span>
          </div>

          <div className="profile-progress-track">
            <div
              className="profile-progress-fill"
              style={{
                width: `${completionPercentage}%`,
              }}
            />
          </div>

          <div className="profile-completion-footer">
            {completionPercentage === 100 ? (
              <span className="profile-complete-status">
                <CheckCircle2 size={15} />
                Profile Complete
              </span>
            ) : (
              <span className="profile-incomplete-status">
                {completedFields} of {requiredFields.length} fields completed
              </span>
            )}
          </div>

        </div>

        {/* Page Heading */}
        <div className="career-profile-heading">

          <div className="career-profile-icon">
            <Sparkles size={27} />
          </div>

          <span className="career-profile-label">
            AI CAREER MENTOR
          </span>

          <h1>Let's understand your career journey.</h1>

          <p>
            Tell us about yourself, your skills and your ambitions.
            We'll use this information to guide your next steps.
          </p>

        </div>

        <form onSubmit={handleSubmit}>

          {/* Personal Information */}
          <section className="profile-section">

            <h2>
              <UserRound size={20} />
              Personal Information
            </h2>

            <label>Full Name</label>

            <input
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
            />

          </section>

          {/* Education */}
          <section className="profile-section">

            <h2>
              <GraduationCap size={20} />
              Education
            </h2>

            <label>Education Level</label>

            <select
              name="education"
              value={formData.education}
              onChange={handleChange}
              required
            >
              <option value="">Select education level</option>
              <option value="Undergraduate">Undergraduate</option>
              <option value="Postgraduate">Postgraduate</option>
              <option value="Graduate">Graduate</option>
              <option value="Diploma">Diploma</option>
              <option value="Other">Other</option>
            </select>

            <label>Degree / Course</label>

            <input
              name="degree"
              value={formData.degree}
              onChange={handleChange}
              placeholder="e.g. B.Tech Computer Science"
              required
            />

            <label>College / University</label>

            <input
              name="college"
              value={formData.college}
              onChange={handleChange}
              placeholder="Enter your institution"
              required
            />

            <div className="profile-form-row">

              <div>
                <label>Current Year</label>

                <select
                  name="currentYear"
                  value={formData.currentYear}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select year</option>
                  <option value="1st Year">1st Year</option>
                  <option value="2nd Year">2nd Year</option>
                  <option value="3rd Year">3rd Year</option>
                  <option value="4th Year">4th Year</option>
                  <option value="Graduated">Graduated</option>
                </select>
              </div>

              <div>
                <label>Graduation Year</label>

                <input
                  type="number"
                  name="graduationYear"
                  value={formData.graduationYear}
                  onChange={handleChange}
                  placeholder="e.g. 2027"
                  min="2000"
                  max="2100"
                  required
                />
              </div>

            </div>

          </section>

          {/* Skills and Interests */}
          <section className="profile-section">

            <h2>
              <BriefcaseBusiness size={20} />
              Skills & Interests
            </h2>

            <label>Your Skills</label>

            <textarea
              name="skills"
              value={formData.skills}
              onChange={handleChange}
              placeholder="e.g. Python, Java, SQL, Machine Learning, Communication"
              required
            />

            <label>Areas of Interest</label>

            <textarea
              name="interests"
              value={formData.interests}
              onChange={handleChange}
              placeholder="e.g. Artificial Intelligence, Web Development, Data Science"
              required
            />

          </section>

          {/* Career Goals */}
          <section className="profile-section">

            <h2>
              <Target size={20} />
              Career Goals
            </h2>

            <label>What is your career goal?</label>

            <select
              name="careerGoal"
              value={formData.careerGoal}
              onChange={handleChange}
              required
            >
              <option value="">Select your goal</option>
              <option value="Get my first job">Get my first job</option>
              <option value="Prepare for campus placements">
                Prepare for campus placements
              </option>
              <option value="Switch careers">Switch careers</option>
              <option value="Improve my technical skills">
                Improve my technical skills
              </option>
              <option value="Explore career opportunities">
                Explore career opportunities
              </option>
              <option value="Grow in my current career">
                Grow in my current career
              </option>
            </select>

            <label>Preferred Job Role</label>

            <input
              name="preferredRole"
              value={formData.preferredRole}
              onChange={handleChange}
              placeholder="e.g. AI Engineer, Software Developer"
              required
            />

          </section>

          {/* Feedback */}
          {message && (
            <p className="career-success-message">
              {message}
            </p>
          )}

          {error && (
            <p className="career-error-message">
              {error}
            </p>
          )}

          {/* Save Button */}
          <button
            type="submit"
            className="career-profile-submit"
            disabled={loading}
          >
            {loading ? "Saving..." : "Save Career Profile"}
            <Sparkles size={18} />
          </button>

        </form>

      </div>
    </div>
  );
}

export default CareerProfile;