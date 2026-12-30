
// import { useState } from "react";
// import { User, Mail, Phone, Save, RotateCcw } from "lucide-react";
// import "../App.css";

// const defaultProfile = {
//   name: "Lavanya",
//   email: "",
//   phone: "",
//   occupation: "Personal Account",
// };

// function Account({profile,setProfile}) {
//   const [profile, setProfile] = useState(() => {
//     try {
//       const saved = localStorage.getItem("expenseWiseProfile");
//       return saved
//         ? { ...defaultProfile, ...JSON.parse(saved) }
//         : defaultProfile;
//     } catch {
//       return defaultProfile;
//     }
//   });

//   const [message, setMessage] = useState("");

//   function handleChange(event) {
//     const { name, value } = event.target;

//     setProfile((previous) => ({
//       ...previous,
//       [name]: value,
//     }));

//     setMessage("");
//   }

//   function handleSave(event) {
//     event.preventDefault();

//     if (!profile.name.trim()) {
//       setMessage("Please enter your name.");
//       return;
//     }

//     localStorage.setItem(
//       "expenseWiseProfile",
//       JSON.stringify(profile)
//     );

//     setMessage("Profile updated successfully!");
//   }

//   function handleReset() {
//     setProfile(defaultProfile);
//     localStorage.setItem(
//       "expenseWiseProfile",
//       JSON.stringify(defaultProfile)
//     );
//     setMessage("Profile restored to default.");
//   }

//   const initials = profile.name
//     .trim()
//     .split(" ")
//     .filter(Boolean)
//     .map((word) => word[0])
//     .join("")
//     .slice(0, 2)
//     .toUpperCase();

//   return (
//     <div className="account-page">
//       <div className="account-heading">
//         <h1>My Account</h1>
//         <p>View and manage your personal information.</p>
//       </div>

//       <div className="account-profile-card">
//         <div className="account-avatar">
//           {initials || "U"}
//         </div>

//         <div>
//           <h2>{profile.name || "Your Name"}</h2>
//           <p>{profile.occupation}</p>
//           <span className="account-status">Personal Profile</span>
//         </div>
//       </div>

//       <form className="account-form" onSubmit={handleSave}>
//         <h3>Personal Information</h3>
//         <p className="account-description">
//           Update the details associated with your ExpenseWise profile.
//         </p>

//         <div className="account-field">
//           <label htmlFor="profile-name">
//             <User size={17} /> Full Name
//           </label>
//           <input
//             id="profile-name"
//             name="name"
//             type="text"
//             value={profile.name}
//             onChange={handleChange}
//             placeholder="Enter your name"
//             required
//           />
//         </div>

//         <div className="account-field">
//           <label htmlFor="profile-email">
//             <Mail size={17} /> Email Address
//           </label>
//           <input
//             id="profile-email"
//             name="email"
//             type="email"
//             value={profile.email}
//             onChange={handleChange}
//             placeholder="Enter your email"
//           />
//         </div>

//         <div className="account-field">
//           <label htmlFor="profile-phone">
//             <Phone size={17} /> Phone Number
//           </label>
//           <input
//             id="profile-phone"
//             name="phone"
//             type="tel"
//             value={profile.phone}
//             onChange={handleChange}
//             placeholder="Enter your phone number"
//           />
//         </div>

//         <div className="account-field">
//           <label htmlFor="profile-occupation">
//             Account Type
//           </label>
//           <input
//             id="profile-occupation"
//             name="occupation"
//             type="text"
//             value={profile.occupation}
//             onChange={handleChange}
//             placeholder="Enter account type"
//           />
//         </div>

//         <div className="account-actions">
//           <button type="submit" className="account-save-btn">
//             <Save size={17} />
//             Save Changes
//           </button>

//           <button
//             type="button"
//             className="account-reset-btn"
//             onClick={handleReset}
//           >
//             <RotateCcw size={17} />
//             Reset
//           </button>
//         </div>

//         {message && (
//           <p className="account-message" role="status">
//             {message}
//           </p>
//         )}
//       </form>
//     </div>
//   );
// }

// export default Account;





import { useState } from "react";
import {
  User,
  Mail,
  Phone,
  Save,
  RotateCcw,
} from "lucide-react";

import "../App.css";

const defaultProfile = {
  name: "Lavanya",
  email: "",
  phone: "",
  occupation: "Personal Account",
};

function Account({ profile, setProfile }) {
  const [message, setMessage] = useState("");

  // Handle input changes
  function handleChange(event) {
    const { name, value } = event.target;

    setProfile((previous) => ({
      ...previous,
      [name]: value,
    }));

    setMessage("");
  }

  // Save profile details
  function handleSave(event) {
    event.preventDefault();

    if (!profile.name.trim()) {
      setMessage("Please enter your name.");
      return;
    }

    if (
      profile.email &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(profile.email)
    ) {
      setMessage("Please enter a valid email address.");
      return;
    }

    localStorage.setItem(
      "expenseWiseProfile",
      JSON.stringify(profile)
    );

    setMessage("Profile updated successfully!");
  }

  // Reset profile details
  function handleReset() {
    setProfile({ ...defaultProfile });

    localStorage.setItem(
      "expenseWiseProfile",
      JSON.stringify(defaultProfile)
    );

    setMessage("Profile restored to default.");
  }

  // Generate initials from name
  const initials = (profile.name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="account-page">

      {/* Page Heading */}
      <div className="account-heading">
        <h1>My Account</h1>
        <p>View and manage your personal information.</p>
      </div>

      {/* Profile Card */}
      <div className="account-profile-card">
        <div className="account-avatar">
          {initials || "U"}
        </div>

        <div>
          <h2>{profile.name || "Your Name"}</h2>
          <p>{profile.occupation || "Personal Account"}</p>
          <span className="account-status">
            Personal Profile
          </span>
        </div>
      </div>

      {/* Profile Form */}
      <form className="account-form" onSubmit={handleSave}>

        <h3>Personal Information</h3>

        <p className="account-description">
          Update the details associated with your ExpenseWise profile.
        </p>

        {/* Full Name */}
        <div className="account-field">
          <label htmlFor="profile-name">
            <User size={17} />
            Full Name
          </label>

          <input
            id="profile-name"
            name="name"
            type="text"
            value={profile.name}
            onChange={handleChange}
            placeholder="Enter your name"
            required
          />
        </div>

        {/* Email */}
        <div className="account-field">
          <label htmlFor="profile-email">
            <Mail size={17} />
            Email Address
          </label>

          <input
            id="profile-email"
            name="email"
            type="email"
            value={profile.email}
            onChange={handleChange}
            placeholder="Enter your email"
          />
        </div>

        {/* Phone */}
        <div className="account-field">
          <label htmlFor="profile-phone">
            <Phone size={17} />
            Phone Number
          </label>

          <input
            id="profile-phone"
            name="phone"
            type="tel"
            value={profile.phone}
            onChange={handleChange}
            placeholder="Enter your phone number"
          />
        </div>

        {/* Account Type */}
        <div className="account-field">
          <label htmlFor="profile-occupation">
            Account Type
          </label>

          <input
            id="profile-occupation"
            name="occupation"
            type="text"
            value={profile.occupation}
            onChange={handleChange}
            placeholder="Enter account type"
          />
        </div>

        {/* Action Buttons */}
        <div className="account-actions">

          <button
            type="submit"
            className="account-save-btn"
          >
            <Save size={17} />
            Save Changes
          </button>

          <button
            type="button"
            className="account-reset-btn"
            onClick={handleReset}
          >
            <RotateCcw size={17} />
            Reset
          </button>

        </div>

        {/* Success/Error Message */}
        {message && (
          <p className="account-message" role="status">
            {message}
          </p>
        )}

      </form>
    </div>
  );
}

export default Account;
