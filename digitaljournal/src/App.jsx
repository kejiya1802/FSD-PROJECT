import { useState, useEffect } from "react";
import "./styles.css";

export default function App() {
  // 🔐 Auth
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [users, setUsers] = useState(() => JSON.parse(localStorage.getItem("users")) || []);
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem("activeUser")) || null);

  // 📝 Journal
  const [entries, setEntries] = useState([]);
  const [text, setText] = useState("");
  const [activeTab, setActiveTab] = useState("entries");
  const [title, setTitle] = useState("");
  const [fontSize, setFontSize] = useState("16");
  const [fontFamily, setFontFamily] = useState("Arial");
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(false);
  const [underline, setUnderline] = useState(false);
  const [color, setColor] = useState("#000000");
  const [image, setImage] = useState(null);
  const [location, setLocation] = useState("");
  const [pin, setPin] = useState("");
  const [folders, setFolders] = useState(["Personal", "Work"]);
  const [newFolder, setNewFolder] = useState("");
  const [selectedFolder, setSelectedFolder] = useState("Personal");
  const [selectedEntry, setSelectedEntry] = useState(null);
  const [mood, setMood] = useState("😊");

  // 🔄 Load entries for active user
  useEffect(() => {
    if (user) {
      const data = JSON.parse(localStorage.getItem(user.email)) || [];
      setEntries(data);
      const savedFolders = JSON.parse(localStorage.getItem(user.email + "_folders"));
      if (savedFolders) setFolders(savedFolders);
    }
  }, [user]);

  // ================= AUTH =================
  const handleSignup = () => {
    if (!email || !password) return alert("Fill all fields");

    if (users.find(u => u.email === email)) return alert("User already exists");

    const newUsers = [...users, { email, password }];
    setUsers(newUsers);
    localStorage.setItem("users", JSON.stringify(newUsers));
    alert("Account created!");
    setIsSignup(false);
  };

  const handleLogin = () => {
    const valid = users.find(u => u.email === email && u.password === password);
    if (!valid) return alert("Invalid credentials");

    setUser(valid);
    localStorage.setItem("activeUser", JSON.stringify(valid));
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("activeUser");
  };

  // ================= ENTRY =================
  const handleSave = () => {
    if (!title && !text) return alert("Cannot save empty entry");

    const newEntry = {
      id: Date.now(),
      title,
      text,
      folder: selectedFolder,
      image,
      location,
      pin,
      mood,
      time: new Date().toLocaleString(),
    };

    const updated = [newEntry, ...entries];
    setEntries(updated);
    localStorage.setItem(user.email, JSON.stringify(updated));

    // Clear editor
    setTitle("");
    setText("");
    setImage(null);
    setLocation("");
    setPin("");
    setMood("😊");
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation(`${pos.coords.latitude}, ${pos.coords.longitude}`),
        () => alert("Location denied")
      );
    }
  };

// Delete an entry
const handleDeleteEntry = (id) => {
  const updated = entries.filter((e) => e.id !== id);
  setEntries(updated);
  localStorage.setItem(user.email, JSON.stringify(updated));
};

// Edit an entry
const handleEditEntry = (entry) => {
  // Remove the old entry from entries
  const updated = entries.filter((e) => e.id !== entry.id);
  setEntries(updated);
  localStorage.setItem(user.email, JSON.stringify(updated));

  // Pre-fill editor
  setTitle(entry.title);
  setText(entry.text);
  setImage(entry.image || null);
  setLocation(entry.location || "");
  setPin(entry.pin || "");
  setMood(entry.mood || "😊");
  setActiveTab("entries"); // Switch to entries tab
};

  // ➕ Create Folder
  const handleAddFolder = () => {
    if (!newFolder.trim()) return alert("Enter folder name");
    if (folders.includes(newFolder)) return alert("Folder already exists");

    const updated = [...folders, newFolder];
    setFolders(updated);
    localStorage.setItem(user.email + "_folders", JSON.stringify(updated));
    setNewFolder("");
  };

  // ❌ Delete Folder
  const handleDeleteFolder = (folder) => {
    const updatedFolders = folders.filter((f) => f !== folder);
    setFolders(updatedFolders);
    localStorage.setItem(user.email + "_folders", JSON.stringify(updatedFolders));

    const updatedEntries = entries.filter((e) => e.folder !== folder);
    setEntries(updatedEntries);
    localStorage.setItem(user.email, JSON.stringify(updatedEntries));

    if (selectedFolder === folder) setSelectedFolder(updatedFolders[0] || "");
  };

  // ================= LOGIN UI =================
  if (!user) {
    return (
      <div className="login-container">
        <div className="login-card">
          <h2>{isSignup ? "Create Account" : "Login"}</h2>

          <input placeholder="Email" onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder="Password" onChange={(e) => setPassword(e.target.value)} />

          {isSignup ? (
            <button onClick={handleSignup}>Sign Up</button>
          ) : (
            <button onClick={handleLogin}>Login</button>
          )}

          <p onClick={() => setIsSignup(!isSignup)}>
            {isSignup ? "Login instead" : "Create account"}
          </p>
        </div>
      </div>
    );
  }

  // ================= MAIN UI =================
  return (
    <div className="journal-container">
      <header>
        <h1>✨ Inkify</h1>
        <button onClick={handleLogout}>Logout</button>
      </header>

      {/* NAV TABS */}
      <div className="nav-tabs">
        <button onClick={() => setActiveTab("entries")}>📒 Entries</button>
        <button onClick={() => setActiveTab("folders")}>📂 Folders</button>
        <button onClick={() => setActiveTab("saved")}>💾 Saved</button>
      </div>

      {/* CONTENT */}
      <div className="entries-section">

        {/* ENTRIES TAB */}
        {activeTab === "entries" && (
          <div>
            <div className="journal-entry">
              <h2>New Entry</h2>

              <div className="toolbar">
                <select value={fontFamily} onChange={(e) => setFontFamily(e.target.value)}>
                  <option>Arial</option>
                  <option>Verdana</option>
                  <option>Times New Roman</option>
                  <option>Courier New</option>
                </select>

                <select value={fontSize} onChange={(e) => setFontSize(e.target.value)}>
                  <option value="12">12</option>
                  <option value="14">14</option>
                  <option value="16">16</option>
                  <option value="18">18</option>
                  <option value="20">20</option>
                  <option value="24">24</option>
                </select>

                <button onClick={() => setBold(!bold)}>B</button>
                <button onClick={() => setItalic(!italic)}>I</button>
                <button onClick={() => setUnderline(!underline)}>U</button>

                <input type="color" value={color} onChange={(e) => setColor(e.target.value)} />
              </div>

              <div
                contentEditable
                className="text-editor"
                style={{
                  fontSize: `${fontSize}px`,
                  fontFamily,
                  fontWeight: bold ? "bold" : "normal",
                  fontStyle: italic ? "italic" : "normal",
                  textDecoration: underline ? "underline" : "none",
                  color,
                }}
                onInput={(e) => setText(e.currentTarget.innerHTML)}
              ></div>

              <div className="mini-card">
                <label>📝 Entry Title:</label>
                <input type="text" placeholder="Enter title..." value={title} onChange={(e) => setTitle(e.target.value)} />
              </div>

              <div className="mini-card">
                <label>😊 Mood:</label>
                <select value={mood} onChange={(e) => setMood(e.target.value)}>
                  <option>😊 Happy</option>
                  <option>😢 Sad</option>
                  <option>😡 Angry</option>
                  <option>😴 Tired</option>
                  <option>😍 Loved</option>
                  <option>😎 Cool</option>
                  <option>😰 Stressed</option>
                  <option>🤩 Excited</option>
                  <option>😌 Peaceful</option>
                  <option>🤔 Thinking</option>
                </select>
              </div>

              <div className="mini-card">
                <label>📷 Image:</label>
                <input type="file" onChange={handleImageUpload} />
                {image && <img src={image} alt="preview" />}
              </div>

              <div className="mini-card">
                <label>📍 Location:</label>
                <button onClick={handleLocation}>Add</button>
                {location && <span>{location}</span>}
              </div>

              <div className="mini-card">
                <label>🔒 PIN:</label>
                <input type="password" value={pin} onChange={(e) => setPin(e.target.value)} />
              </div>

              <div className="mini-card">
                <label>📂 Save to Folder:</label>
                <select value={selectedFolder} onChange={(e) => setSelectedFolder(e.target.value)}>
                  {folders.map((folder, index) => (
                    <option key={index} value={folder}>{folder}</option>
                  ))}
                </select>
              </div>

              <button onClick={handleSave}>Save Entry</button>
            </div>
          </div>
        )}

        {/* FOLDERS TAB */}
        {activeTab === "folders" && (
          <div className="folders-section">
            <h4>📂Folders</h4>
            <input placeholder="New folder" value={newFolder} onChange={(e) => setNewFolder(e.target.value)} />
            <button onClick={handleAddFolder}>Add</button>

            {folders.map((folder, i) => (
              <div key={i} className="folder-box">
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <h3 onClick={() => setSelectedFolder(folder)}>📁 {folder}</h3>
                  <button onClick={() => handleDeleteFolder(folder)} style={{ background: "none", border: "none", cursor: "pointer" }}>❌</button>
                </div>

                {selectedFolder === folder && (
                  <div>
                    {entries.filter(e => e.folder === folder).length === 0 ? (
                      <p>No entries</p>
                    ) : (
                      entries.filter(e => e.folder === folder).map(entry => (
                        <div key={entry.id} className="entry">
                          <h4 style={{ cursor: "pointer", color: "blue" }} onClick={() => setSelectedEntry(entry)}>📄 {entry.title || "Untitled"}</h4>
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            ))}

            {selectedEntry && (
              <div className="entry-view">
                <h2>{selectedEntry.title}</h2>
                <div dangerouslySetInnerHTML={{ __html: selectedEntry.text }} />
                <p>{selectedEntry.time}</p>
                <button onClick={() => setSelectedEntry(null)}>Close</button>
              </div>
            )}
          </div>
        )}

        {/* SAVED TAB */}
{activeTab === "saved" && (
  <div className="saved-section">
    <h2>📌 Saved Entries</h2>

    {entries.length === 0 ? (
      <p>No saved entries</p>
    ) : (
      entries.map((entry) => (
        <div key={entry.id} className="entry">
          <h4>{entry.title || "Untitled"}</h4>
          <div dangerouslySetInnerHTML={{ __html: entry.text }} />
          <small>{entry.time}</small>
          <div style={{ marginTop: "10px" }}>
            <button onClick={() => handleEditEntry(entry)}>✏️ Edit</button>
            <button
              onClick={() => handleDeleteEntry(entry.id)}
              style={{ marginLeft: "10px", color: "red" }}
            >
              ❌ Delete
            </button>
          </div>
        </div>
      ))
    )}
  </div>
)}
      </div>
    </div>
  );
}